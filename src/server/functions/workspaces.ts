import { createServerFn } from "@tanstack/react-start";
import { and, eq } from "drizzle-orm";
import {
  createWorkspaceSchema,
  defaultWorkspaceSchema,
  kickUserSchema,
  updateWorkspaceSchema,
  workspaceIdSchema,
} from "~/schemas/workspace";
import { fail, requireWorkspace } from "~/server/access.server";
import { db } from "~/server/db.server";
import { authMiddleware } from "~/server/middleware";
import {
  lists,
  users,
  usersToWorkspaces,
  workspaces,
} from "~/server/schema.server";

const publicUser = { id: true, name: true, image: true } as const;

const loyaltyCardColumns = {
  id: true,
  name: true,
  store: true,
  barcode: true,
  isQR: true,
} as const;

const removeMember = (userId: string, workspaceId: string) =>
  db.transaction((tx) => {
    tx.delete(usersToWorkspaces)
      .where(
        and(
          eq(usersToWorkspaces.userId, userId),
          eq(usersToWorkspaces.workspaceId, workspaceId),
        ),
      )
      .run();
    tx.update(users)
      .set({ defaultWorkspaceId: null })
      .where(
        and(eq(users.id, userId), eq(users.defaultWorkspaceId, workspaceId)),
      )
      .run();
  });

export const getWorkspaces = createServerFn()
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const withCounts = {
      columns: { id: true, name: true },
      with: {
        usersToWorkspaces: { columns: { userId: true } },
        lists: { columns: { id: true } },
      },
    } as const;

    const owned = await db.query.workspaces.findMany({
      ...withCounts,
      where: eq(workspaces.ownerId, context.userId),
    });
    const memberships = await db.query.usersToWorkspaces.findMany({
      where: eq(usersToWorkspaces.userId, context.userId),
      with: { workspace: withCounts },
    });

    const summarize = (workspace: (typeof owned)[number]) => ({
      id: workspace.id,
      name: workspace.name,
      lists: workspace.lists.length,
      users: workspace.usersToWorkspaces.length + 1,
    });

    return {
      ownedWorkspaces: owned.map(summarize),
      collaboratingWorkspaces: memberships.map(({ workspace }) =>
        summarize(workspace),
      ),
    };
  });

export const getWorkspace = createServerFn()
  .middleware([authMiddleware])
  .validator(workspaceIdSchema)
  .handler(async ({ data, context }) => {
    requireWorkspace(context.userId, data.workspaceId);

    const workspace = await db.query.workspaces.findFirst({
      where: eq(workspaces.id, data.workspaceId),
      columns: { id: true, name: true, defaultListId: true },
      with: {
        owner: { columns: publicUser },
        usersToWorkspaces: {
          columns: {},
          with: { user: { columns: publicUser } },
        },
        lists: {
          columns: { id: true, name: true },
          with: { items: { columns: { id: true } } },
        },
        loyaltyCards: { columns: loyaltyCardColumns },
      },
    });
    if (!workspace) return fail(404, "Workspace not found");

    return {
      id: workspace.id,
      name: workspace.name,
      defaultListId: workspace.defaultListId,
      users: {
        owner: workspace.owner,
        contributors: workspace.usersToWorkspaces.map(({ user }) => user),
      },
      lists: workspace.lists.map(({ id, name, items }) => ({
        id,
        name,
        itemCount: items.length,
      })),
      loyaltyCards: workspace.loyaltyCards,
    };
  });

export const getMenu = createServerFn()
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const menuColumns = {
      columns: { id: true, name: true },
      with: {
        lists: { columns: { id: true, name: true } },
        loyaltyCards: { columns: loyaltyCardColumns },
      },
    } as const;

    const user = await db.query.users.findFirst({
      where: eq(users.id, context.userId),
      columns: { defaultWorkspaceId: true },
      with: {
        ownedWorkspaces: menuColumns,
        usersToWorkspaces: { with: { workspace: menuColumns } },
      },
    });
    if (!user) return fail(404, "User not found");

    const allWorkspaces = [
      ...user.ownedWorkspaces,
      ...user.usersToWorkspaces.map(({ workspace }) => workspace),
    ];

    return {
      workspaces: allWorkspaces,
      defaultWorkspaceId:
        allWorkspaces.find(({ id }) => id === user.defaultWorkspaceId)?.id ??
        null,
    };
  });

export const createWorkspace = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(createWorkspaceSchema)
  .handler(({ data, context }) =>
    db
      .insert(workspaces)
      .values({ name: data.name, ownerId: context.userId })
      .returning({ id: workspaces.id })
      .get(),
  );

export const updateWorkspace = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(updateWorkspaceSchema)
  .handler(({ data, context }) => {
    requireWorkspace(context.userId, data.workspaceId, "owner");

    if (data.defaultListId) {
      const list = db
        .select({ id: lists.id })
        .from(lists)
        .where(
          and(
            eq(lists.id, data.defaultListId),
            eq(lists.workspaceId, data.workspaceId),
          ),
        )
        .get();
      if (!list) return fail(404, "That list is not in this workspace");
    }

    db.update(workspaces)
      .set({ name: data.name, defaultListId: data.defaultListId })
      .where(eq(workspaces.id, data.workspaceId))
      .run();
  });

export const deleteWorkspace = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(workspaceIdSchema)
  .handler(({ data, context }) => {
    requireWorkspace(context.userId, data.workspaceId, "owner");
    db.delete(workspaces).where(eq(workspaces.id, data.workspaceId)).run();
  });

export const leaveWorkspace = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(workspaceIdSchema)
  .handler(({ data, context }) => {
    const workspace = requireWorkspace(context.userId, data.workspaceId);
    if (workspace.ownerId === context.userId) {
      return fail(403, "You can't leave a workspace you own");
    }
    removeMember(context.userId, data.workspaceId);
  });

export const kickUser = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(kickUserSchema)
  .handler(({ data, context }) => {
    requireWorkspace(context.userId, data.workspaceId, "owner");
    removeMember(data.userId, data.workspaceId);
  });

export const setDefaultWorkspace = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(defaultWorkspaceSchema)
  .handler(({ data, context }) => {
    if (data.workspaceId) requireWorkspace(context.userId, data.workspaceId);
    db.update(users)
      .set({ defaultWorkspaceId: data.workspaceId })
      .where(eq(users.id, context.userId))
      .run();
  });
