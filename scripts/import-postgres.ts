import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { createHash } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import pg from "pg";

const source = process.env.DATABASE_URL;
const target = process.env.DATABASE_PATH ?? "./data/hermes.db";

if (!source) {
  console.error(
    "Set DATABASE_URL to the connection string of the old database",
  );
  process.exit(1);
}

const milliseconds = (column: string) =>
  `(extract(epoch from coalesce(${column}, now())) * 1000)::bigint::text`;
const cents = (column: string) => `round(${column} * 100)::int`;
const flag = (column: string) => `coalesce(${column}, false)::int`;

const tables: Record<string, string> = {
  users: `
    select id, discord_id::text, username, hashed_password,
      coalesce(name, username, 'Unknown') as name, email,
      case when image like '%/null.png'
        then 'https://cdn.discordapp.com/embed/avatars/0.png'
        else image end as image,
      (select w.id from workspaces w where w.id = default_workspace_id)
        as default_workspace_id,
      ${milliseconds("created_at")} as created_at
    from users`,
  sessions: `
    select id, user_id, ${milliseconds("expires_at")} as expires_at
    from sessions where expires_at > now()`,
  workspaces: `
    select id, name, owner_id,
      (select l.id from lists l
        where l.id = default_list_id and l.workspace_id = workspaces.id)
        as default_list_id,
      ${milliseconds("created_at")} as created_at
    from workspaces`,
  users_to_workspaces: `select user_id, workspace_id from users_to_workspaces`,
  invites: `
    select id, workspace_id, ${milliseconds("created_at")} as created_at
    from invites`,
  loyalty_cards: `
    select id, workspace_id, name, store, barcode, ${flag("is_qr")} as is_qr,
      ${milliseconds("created_at")} as created_at
    from loyalty_cards`,
  lists: `
    select id, workspace_id, coalesce(name, 'Shopping List') as name,
      default_loyalty_card, ${milliseconds("created_at")} as created_at
    from lists`,
  items: `
    select id, list_id, name, quantity, ${cents("price")} as price,
      external_url, position, ${flag("checked")} as checked,
      ${milliseconds("created_at")} as created_at
    from items`,
  expenses: `
    select id, workspace_id, name, ${cents("price")} as price,
      category::text as category, ${flag("monthly")} as monthly,
      ${milliseconds("created_at")} as created_at
    from receipts`,
};

mkdirSync(dirname(target), { recursive: true });
const sqlite = new Database(target);
sqlite.pragma("journal_mode = WAL");
sqlite.pragma("foreign_keys = ON");
migrate(drizzle(sqlite), { migrationsFolder: "./drizzle" });

if (sqlite.prepare("select 1 from users limit 1").get()) {
  sqlite.close();
  console.error(`${target} already contains data, so nothing was imported`);
  process.exit(1);
}

const postgres = new pg.Client({ connectionString: source });
await postgres.connect();
await postgres.query(
  "begin transaction isolation level repeatable read read only",
);

const data = new Map<string, Record<string, unknown>[]>();
for (const [table, query] of Object.entries(tables)) {
  data.set(table, (await postgres.query(query)).rows);
}
const receiptItems = await postgres.query(
  "select count(*)::int as amount from receipt_items",
);
await postgres.end();

for (const session of data.get("sessions") ?? []) {
  session.id = createHash("sha256").update(String(session.id)).digest("hex");
}

sqlite.transaction(() => {
  for (const [table, rows] of data) {
    const [first] = rows;
    if (first) {
      const columns = Object.keys(first);
      const insert = sqlite.prepare(
        `insert into ${table} (${columns.join(", ")})
         values (${columns.map((column) => `@${column}`).join(", ")})`,
      );
      for (const row of rows) insert.run(row);
    }
    console.log(`${table}: ${rows.length}`);
  }
})();
sqlite.close();

if (receiptItems.rows[0].amount > 0) {
  console.warn(
    `Not imported: ${receiptItems.rows[0].amount} rows from receipt_items, a table the app never used`,
  );
}
console.log(`Imported into ${target}`);
