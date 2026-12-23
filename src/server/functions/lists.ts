import { createServerFn } from "@tanstack/react-start";
import { and, asc, eq, max } from "drizzle-orm";
import {
  checkItemSchema,
  createItemSchema,
  createListSchema,
  editItemSchema,
  itemIdSchema,
  listIdSchema,
  reorderItemsSchema,
  updateListSchema,
} from "~/schemas/list";
import {
  fail,
  requireAccessTo,
  requireWorkspace,
} from "~/server/access.server";
import { db } from "~/server/db.server";
import { authMiddleware } from "~/server/middleware";
import { items, lists, loyaltyCards } from "~/server/schema.server";

export const getList = createServerFn()
  .middleware([authMiddleware])
  .validator(listIdSchema)
  .handler(async ({ data, context }) => {
    requireAccessTo(context.userId, "list", data.listId);

    const list = await db.query.lists.findFirst({
      where: eq(lists.id, data.listId),
      columns: { id: true, name: true, workspaceId: true },
      with: {
        workspace: { columns: { ownerId: true } },
        items: {
          columns: {
            id: true,
            name: true,
            price: true,
            quantity: true,
            checked: true,
            externalUrl: true,
          },
          orderBy: [asc(items.position), asc(items.createdAt)],
        },
        defaultLoyaltyCard: {
          columns: {
            id: true,
            name: true,
            store: true,
            barcode: true,
            isQR: true,
          },
        },
      },
    });
    return list ?? fail(404, "List not found");
  });

export const createList = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(createListSchema)
  .handler(({ data, context }) => {
    requireWorkspace(context.userId, data.workspaceId);
    return db
      .insert(lists)
      .values({ name: data.name, workspaceId: data.workspaceId })
      .returning({ id: lists.id })
      .get();
  });

export const updateList = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(updateListSchema)
  .handler(({ data, context }) => {
    const workspace = requireAccessTo(context.userId, "list", data.listId);

    if (data.defaultLoyaltyCardId) {
      const card = db
        .select({ id: loyaltyCards.id })
        .from(loyaltyCards)
        .where(
          and(
            eq(loyaltyCards.id, data.defaultLoyaltyCardId),
            eq(loyaltyCards.workspaceId, workspace.id),
          ),
        )
        .get();
      if (!card) return fail(404, "That loyalty card is not in this workspace");
    }

    db.update(lists)
      .set({
        name: data.name,
        defaultLoyaltyCardId: data.defaultLoyaltyCardId,
      })
      .where(eq(lists.id, data.listId))
      .run();
  });

export const deleteList = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(listIdSchema)
  .handler(({ data, context }) => {
    requireAccessTo(context.userId, "list", data.listId);
    db.delete(lists).where(eq(lists.id, data.listId)).run();
  });

export const reorderItems = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(reorderItemsSchema)
  .handler(({ data, context }) => {
    requireAccessTo(context.userId, "list", data.listId);
    db.transaction((tx) => {
      data.itemIds.forEach((itemId, position) =>
        tx
          .update(items)
          .set({ position })
          .where(and(eq(items.id, itemId), eq(items.listId, data.listId)))
          .run(),
      );
    });
  });

export const deleteCheckedItems = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(listIdSchema)
  .handler(({ data, context }) => {
    requireAccessTo(context.userId, "list", data.listId);
    db.delete(items)
      .where(and(eq(items.listId, data.listId), eq(items.checked, true)))
      .run();
  });

export const deleteAllItems = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(listIdSchema)
  .handler(({ data, context }) => {
    requireAccessTo(context.userId, "list", data.listId);
    db.delete(items).where(eq(items.listId, data.listId)).run();
  });

export const createItem = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(createItemSchema)
  .handler(({ data, context }) => {
    requireAccessTo(context.userId, "list", data.listId);
    const last = db
      .select({ position: max(items.position) })
      .from(items)
      .where(eq(items.listId, data.listId))
      .get();
    db.insert(items)
      .values({
        listId: data.listId,
        name: data.name,
        quantity: data.quantity,
        price: data.price,
        externalUrl: data.url,
        position: (last?.position ?? -1) + 1,
      })
      .run();
  });

export const editItem = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(editItemSchema)
  .handler(({ data, context }) => {
    requireAccessTo(context.userId, "item", data.itemId);
    db.update(items)
      .set({
        name: data.name,
        quantity: data.quantity,
        price: data.price,
        externalUrl: data.url,
      })
      .where(eq(items.id, data.itemId))
      .run();
  });

export const checkItem = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(checkItemSchema)
  .handler(({ data, context }) => {
    requireAccessTo(context.userId, "item", data.itemId);
    db.update(items)
      .set({ checked: data.checked })
      .where(eq(items.id, data.itemId))
      .run();
  });

export const deleteItem = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(itemIdSchema)
  .handler(({ data, context }) => {
    requireAccessTo(context.userId, "item", data.itemId);
    db.delete(items).where(eq(items.id, data.itemId)).run();
  });
