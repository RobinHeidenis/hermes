import { z } from "zod";
import { priceInputSchema } from "~/schemas/price";
import { workspaceIdSchema } from "~/schemas/workspace";

export const categories = [
  "groceries",
  "household",
  "snacks",
  "leisure",
  "restaurant",
  "fixed",
  "transport",
  "professional",
  "pets",
  "other",
] as const;

export type Category = (typeof categories)[number];

export const expenseFieldsSchema = z.object({
  name: z.string().min(2).max(50),
  price: priceInputSchema.pipe(z.number("Enter a price").max(999999.99)),
  category: z.enum(categories),
  monthly: z.boolean(),
  date: z.iso.date(),
});

export const expenseIdSchema = z.object({ expenseId: z.uuid() });

export const createExpenseSchema = workspaceIdSchema.extend(
  expenseFieldsSchema.shape,
);

export const updateExpenseSchema = expenseIdSchema.extend(
  expenseFieldsSchema.shape,
);

export const expensesPageSchema = workspaceIdSchema.extend({
  page: z.number().int().min(0),
});
