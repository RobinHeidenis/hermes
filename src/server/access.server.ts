import { setResponseStatus } from "@tanstack/react-start/server";
import { and, eq } from "drizzle-orm";
import { db } from "~/server/db.server";
import {
  expenses,
  invites,
  items,
  lists,
  loyaltyCards,
  usersToWorkspaces,
  workspaces,
} from "~/server/schema.server";

type Role = "member" | "owner";

export const fail = (status: number, message: string): never => {
  setResponseStatus(status);
  throw new Error(message);
};

export const requireWorkspace = (
  userId: string,
  workspaceId: string | undefined,
  role: Role = "member",
) => {
  const workspace =
    workspaceId === undefined
      ? undefined
      : db
          .select({
            id: workspaces.id,
            ownerId: workspaces.ownerId,
            memberId: usersToWorkspaces.userId,
          })
          .from(workspaces)
          .leftJoin(
            usersToWorkspaces,
            and(
              eq(usersToWorkspaces.workspaceId, workspaces.id),
              eq(usersToWorkspaces.userId, userId),
            ),
          )
          .where(eq(workspaces.id, workspaceId))
          .get();

  const isOwner = workspace?.ownerId === userId;
  if (!workspace || (!isOwner && !workspace.memberId)) {
    return fail(404, "Not found, or you don't have access to it");
  }
  if (role === "owner" && !isOwner) {
    return fail(403, "Only the workspace owner can do that");
  }
  return workspace;
};

const workspaceOf = {
  list: (id: string) =>
    db
      .select({ workspaceId: lists.workspaceId })
      .from(lists)
      .where(eq(lists.id, id))
      .get(),
  item: (id: string) =>
    db
      .select({ workspaceId: lists.workspaceId })
      .from(items)
      .innerJoin(lists, eq(items.listId, lists.id))
      .where(eq(items.id, id))
      .get(),
  loyaltyCard: (id: string) =>
    db
      .select({ workspaceId: loyaltyCards.workspaceId })
      .from(loyaltyCards)
      .where(eq(loyaltyCards.id, id))
      .get(),
  expense: (id: string) =>
    db
      .select({ workspaceId: expenses.workspaceId })
      .from(expenses)
      .where(eq(expenses.id, id))
      .get(),
  invite: (id: string) =>
    db
      .select({ workspaceId: invites.workspaceId })
      .from(invites)
      .where(eq(invites.id, id))
      .get(),
};

export const requireAccessTo = (
  userId: string,
  resource: keyof typeof workspaceOf,
  id: string,
  role: Role = "member",
) => requireWorkspace(userId, workspaceOf[resource](id)?.workspaceId, role);
