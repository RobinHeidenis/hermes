import { z } from "zod";
import { priceInputSchema } from "~/schemas/price";
import { workspaceIdSchema } from "~/schemas/workspace";

export const listIdSchema = z.object({ listId: z.uuid() });

export const createListSchema = workspaceIdSchema.extend({
  name: z.string().min(2),
});

export const updateListSchema = listIdSchema.extend({
  name: z.string().min(1),
  defaultLoyaltyCardId: z.uuid().nullable(),
});

export const reorderItemsSchema = listIdSchema.extend({
  itemIds: z.array(z.uuid()),
});

export const itemIdSchema = z.object({ itemId: z.uuid() });

export const itemFieldsSchema = z.object({
  name: z.string().min(2),
  quantity: z.string().transform((value) => value || null),
  price: priceInputSchema.pipe(z.number().max(99999.99).nullable()),
  url: z
    .union([z.httpUrl("Invalid URL"), z.literal("")])
    .transform((value) => value || null),
});

export const createItemSchema = listIdSchema.extend(itemFieldsSchema.shape);

export const editItemSchema = itemIdSchema.extend(itemFieldsSchema.shape);

export const checkItemSchema = itemIdSchema.extend({ checked: z.boolean() });
