import { createServerFn } from "@tanstack/react-start";
import { eq } from "drizzle-orm";
import {
  createLoyaltyCardSchema,
  editLoyaltyCardSchema,
  loyaltyCardIdSchema,
} from "~/schemas/loyaltyCard";
import { requireAccessTo, requireWorkspace } from "~/server/access.server";
import { db } from "~/server/db.server";
import { authMiddleware } from "~/server/middleware";
import { loyaltyCards } from "~/server/schema.server";

export const createLoyaltyCard = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(createLoyaltyCardSchema)
  .handler(({ data, context }) => {
    requireWorkspace(context.userId, data.workspaceId);
    db.insert(loyaltyCards).values(data).run();
  });

export const editLoyaltyCard = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(editLoyaltyCardSchema)
  .handler(({ data: { loyaltyCardId, ...card }, context }) => {
    requireAccessTo(context.userId, "loyaltyCard", loyaltyCardId);
    db.update(loyaltyCards)
      .set(card)
      .where(eq(loyaltyCards.id, loyaltyCardId))
      .run();
  });

export const deleteLoyaltyCard = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(loyaltyCardIdSchema)
  .handler(({ data, context }) => {
    requireAccessTo(context.userId, "loyaltyCard", data.loyaltyCardId);
    db.delete(loyaltyCards)
      .where(eq(loyaltyCards.id, data.loyaltyCardId))
      .run();
  });
