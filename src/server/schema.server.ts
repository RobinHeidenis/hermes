import { relations } from "drizzle-orm";
import {
  customType,
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";
import { randomBytes, randomUUID } from "node:crypto";
import { categories } from "../schemas/expense";

const id = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID());

const timestamp = (name: string) => integer(name, { mode: "timestamp_ms" });

const createdAt = () =>
  timestamp("created_at")
    .notNull()
    .$defaultFn(() => new Date());

const euros = customType<{ data: number; driverData: number }>({
  dataType: () => "integer",
  toDriver: (value) => Math.round(value * 100),
  fromDriver: (cents) => cents / 100,
});

export const users = sqliteTable("users", {
  id: id(),
  discordId: text("discord_id").unique(),
  username: text("username").unique(),
  hashedPassword: text("hashed_password"),
  name: text("name").notNull(),
  email: text("email").notNull(),
  image: text("image"),
  defaultWorkspaceId: text("default_workspace_id"),
  createdAt: createdAt(),
});

export const sessions = sqliteTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at").notNull(),
  },
  (t) => [index("sessions_user_id").on(t.userId)],
);

export const workspaces = sqliteTable(
  "workspaces",
  {
    id: id(),
    name: text("name").notNull(),
    defaultListId: text("default_list_id"),
    ownerId: text("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [index("workspaces_owner_id").on(t.ownerId)],
);

export const usersToWorkspaces = sqliteTable(
  "users_to_workspaces",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    workspaceId: text("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.workspaceId] }),
    index("users_to_workspaces_workspace_id").on(t.workspaceId),
  ],
);

export const invites = sqliteTable("invites", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomBytes(5).toString("hex")),
  workspaceId: text("workspace_id")
    .notNull()
    .unique()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  createdAt: createdAt(),
});

export const loyaltyCards = sqliteTable(
  "loyalty_cards",
  {
    id: id(),
    workspaceId: text("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    store: text("store").notNull(),
    barcode: text("barcode").notNull(),
    isQR: integer("is_qr", { mode: "boolean" }).notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [index("loyalty_cards_workspace_id").on(t.workspaceId)],
);

export const lists = sqliteTable(
  "lists",
  {
    id: id(),
    workspaceId: text("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    defaultLoyaltyCardId: text("default_loyalty_card").references(
      () => loyaltyCards.id,
      { onDelete: "set null" },
    ),
    createdAt: createdAt(),
  },
  (t) => [index("lists_workspace_id").on(t.workspaceId)],
);

export const items = sqliteTable(
  "items",
  {
    id: id(),
    listId: text("list_id")
      .notNull()
      .references(() => lists.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    quantity: text("quantity"),
    price: euros("price"),
    externalUrl: text("external_url"),
    position: integer("position").notNull(),
    checked: integer("checked", { mode: "boolean" }).notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [index("items_list_id_position").on(t.listId, t.position)],
);

export const expenses = sqliteTable(
  "expenses",
  {
    id: id(),
    workspaceId: text("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    price: euros("price").notNull(),
    category: text("category", { enum: categories }).notNull(),
    monthly: integer("monthly", { mode: "boolean" }).notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [
    index("expenses_workspace_id_created_at").on(t.workspaceId, t.createdAt),
  ],
);

export const usersRelations = relations(users, ({ many }) => ({
  usersToWorkspaces: many(usersToWorkspaces),
  ownedWorkspaces: many(workspaces),
}));

export const workspacesRelations = relations(workspaces, ({ many, one }) => ({
  usersToWorkspaces: many(usersToWorkspaces),
  owner: one(users, { fields: [workspaces.ownerId], references: [users.id] }),
  lists: many(lists),
  loyaltyCards: many(loyaltyCards),
}));

export const usersToWorkspacesRelations = relations(
  usersToWorkspaces,
  ({ one }) => ({
    workspace: one(workspaces, {
      fields: [usersToWorkspaces.workspaceId],
      references: [workspaces.id],
    }),
    user: one(users, {
      fields: [usersToWorkspaces.userId],
      references: [users.id],
    }),
  }),
);

export const invitesRelations = relations(invites, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [invites.workspaceId],
    references: [workspaces.id],
  }),
}));

export const loyaltyCardsRelations = relations(loyaltyCards, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [loyaltyCards.workspaceId],
    references: [workspaces.id],
  }),
}));

export const listsRelations = relations(lists, ({ many, one }) => ({
  workspace: one(workspaces, {
    fields: [lists.workspaceId],
    references: [workspaces.id],
  }),
  defaultLoyaltyCard: one(loyaltyCards, {
    fields: [lists.defaultLoyaltyCardId],
    references: [loyaltyCards.id],
  }),
  items: many(items),
}));

export const itemsRelations = relations(items, ({ one }) => ({
  list: one(lists, { fields: [items.listId], references: [lists.id] }),
}));
