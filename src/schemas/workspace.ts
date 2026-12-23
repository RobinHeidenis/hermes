import { z } from "zod";

export const workspaceIdSchema = z.object({ workspaceId: z.uuid() });

export const createWorkspaceSchema = z.object({
  name: z.string().min(2).max(50),
});

export const updateWorkspaceSchema = workspaceIdSchema.extend({
  name: z.string().min(2).max(50),
  defaultListId: z.uuid().nullable(),
});

export const kickUserSchema = workspaceIdSchema.extend({
  userId: z.string().min(1),
});

export const defaultWorkspaceSchema = z.object({
  workspaceId: z.uuid().nullable(),
});

export const inviteIdSchema = z.object({
  inviteId: z.string().min(5).max(32),
});
