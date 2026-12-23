import { mkdirSync, readdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";

const BACKUPS_TO_KEEP = 14;

const database = process.env.DATABASE_PATH ?? "./data/hermes.db";
const directory = join(dirname(database), "backups");
const file = join(
  directory,
  `hermes-${new Date().toISOString().slice(0, 10)}.db`,
);

mkdirSync(directory, { recursive: true });
rmSync(file, { force: true });

const db = new DatabaseSync(database);
db.exec("PRAGMA busy_timeout = 5000");
db.prepare("VACUUM INTO ?").run(file);
db.close();

readdirSync(directory)
  .filter((name) => /^hermes-\d{4}-\d{2}-\d{2}\.db$/.test(name))
  .sort()
  .slice(0, -BACKUPS_TO_KEEP)
  .forEach((name) => rmSync(join(directory, name)));

console.log(`Backed up to ${file}`);
