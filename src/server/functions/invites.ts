import { createServerFn } from "@tanstack/react-start";
import { eq } from "drizzle-orm";
import { inviteIdSchema, workspaceIdSchema } from "~/schemas/workspace";
import {
  fail,
  requireAccessTo,
  requireWorkspace,
} from "~/server/access.server";
import { db } from "~/server/db.server";
import { authMiddleware } from "~/server/middleware";
import { invites, usersToWorkspaces } from "~/server/schema.server";

const publicUser = { id: true, name: true, image: true } as const;

const findInvite = async (inviteId: string, userId: string) => {
  const invite = await db.query.invites.findFirst({
    where: eq(invites.id, inviteId),
    with: {
      workspace: {
        columns: { id: true, name: true },
        with: {
          owner: { columns: publicUser },
          usersToWorkspaces: {
            columns: {},
            with: { user: { columns: publicUser } },
          },
        },
      },
    },
  });
  if (!invite) return null;

  const { id, name, owner, usersToWorkspaces: members } = invite.workspace;
  const contributors = members.map(({ user }) => user);
  return {
    workspaceId: id,
    workspaceName: name,
    owner,
    contributors,
    alreadyMember: [owner, ...contributors].some((user) => user.id === userId),
  };
};

export const getInvite = createServerFn()
  .middleware([authMiddleware])
  .validator(inviteIdSchema)
  .handler(({ data, context }) => findInvite(data.inviteId, context.userId));

export const acceptInvite = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(inviteIdSchema)
  .handler(async ({ data, context }) => {
    const invite = await findInvite(data.inviteId, context.userId);
    if (!invite) return fail(404, "That invite was not found");

    if (!invite.alreadyMember) {
      db.insert(usersToWorkspaces)
        .values({ workspaceId: invite.workspaceId, userId: context.userId })
        .onConflictDoNothing()
        .run();
    }
    return { workspaceId: invite.workspaceId };
  });

export const getWorkspaceInvite = createServerFn()
  .middleware([authMiddleware])
  .validator(workspaceIdSchema)
  .handler(({ data, context }) => {
    requireWorkspace(context.userId, data.workspaceId);
    return (
      db
        .select({ id: invites.id, createdAt: invites.createdAt })
        .from(invites)
        .where(eq(invites.workspaceId, data.workspaceId))
        .get() ?? null
    );
  });

export const refreshInvite = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(workspaceIdSchema)
  .handler(({ data, context }) => {
    requireWorkspace(context.userId, data.workspaceId, "owner");
    db.transaction((tx) => {
      tx.delete(invites).where(eq(invites.workspaceId, data.workspaceId)).run();
      tx.insert(invites).values({ workspaceId: data.workspaceId }).run();
    });
  });

export const deleteInvite = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(inviteIdSchema)
  .handler(({ data, context }) => {
    requireAccessTo(context.userId, "invite", data.inviteId, "owner");
    db.delete(invites).where(eq(invites.id, data.inviteId)).run();
  });
