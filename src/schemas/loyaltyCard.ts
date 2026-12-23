import { z } from "zod";
import { workspaceIdSchema } from "~/schemas/workspace";

export const loyaltyCardFieldsSchema = z.object({
  name: z.string().min(1).max(25),
  store: z.string().min(1).max(40),
  barcode: z.string().min(1),
  isQR: z.boolean(),
});

export const loyaltyCardIdSchema = z.object({ loyaltyCardId: z.uuid() });

export const createLoyaltyCardSchema = workspaceIdSchema.extend(
  loyaltyCardFieldsSchema.shape,
);

export const editLoyaltyCardSchema = loyaltyCardIdSchema.extend(
  loyaltyCardFieldsSchema.shape,
);
