import {
  type DataTag,
  type QueryClient,
  type QueryKey,
  queryOptions,
} from "@tanstack/react-query";
import { getAuthConfig, getCurrentUser } from "~/server/functions/auth";
import { getExpenses, getMonthStats } from "~/server/functions/expenses";
import { getInvite, getWorkspaceInvite } from "~/server/functions/invites";
import { getList } from "~/server/functions/lists";
import {
  getMenu,
  getWorkspace,
  getWorkspaces,
} from "~/server/functions/workspaces";

export const userQuery = queryOptions({
  queryKey: ["user"],
  queryFn: () => getCurrentUser(),
  staleTime: Infinity,
});

export const authConfigQuery = queryOptions({
  queryKey: ["authConfig"],
  queryFn: () => getAuthConfig(),
  staleTime: Infinity,
});

const SESSION_KEYS: unknown[] = [
  userQuery.queryKey[0],
  authConfigQuery.queryKey[0],
];

export const isAppData = ({ queryKey }: { queryKey: QueryKey }) =>
  !SESSION_KEYS.includes(queryKey[0]);

export const menuQuery = queryOptions({
  queryKey: ["menu"],
  queryFn: () => getMenu(),
});

export const workspacesQuery = queryOptions({
  queryKey: ["workspaces"],
  queryFn: () => getWorkspaces(),
});

export const workspaceQuery = (workspaceId: string) =>
  queryOptions({
    queryKey: ["workspace", workspaceId],
    queryFn: () => getWorkspace({ data: { workspaceId } }),
  });

export const workspaceInviteQuery = (workspaceId: string) =>
  queryOptions({
    queryKey: ["workspaceInvite", workspaceId],
    queryFn: () => getWorkspaceInvite({ data: { workspaceId } }),
  });

export const inviteQuery = (inviteId: string) =>
  queryOptions({
    queryKey: ["invite", inviteId],
    queryFn: () => getInvite({ data: { inviteId } }),
  });

export const listQuery = (listId: string) =>
  queryOptions({
    queryKey: ["list", listId],
    queryFn: () => getList({ data: { listId } }),
  });

export const expensesQuery = (workspaceId: string, page: number) =>
  queryOptions({
    queryKey: ["expenses", workspaceId, page],
    queryFn: () => getExpenses({ data: { workspaceId, page } }),
  });

export const monthStatsQuery = (workspaceId: string) =>
  queryOptions({
    queryKey: ["monthStats", workspaceId],
    queryFn: () => getMonthStats({ data: { workspaceId } }),
  });

export const updateOptimistically = async <T>(
  queryClient: QueryClient,
  { queryKey }: { queryKey: DataTag<QueryKey, T, Error> },
  update: (data: T) => T,
) => {
  await queryClient.cancelQueries({ queryKey });
  const previous = queryClient.getQueryData<T>(queryKey);
  if (previous !== undefined) {
    queryClient.setQueryData<T>(queryKey, update(previous));
  }
  return { rollback: () => queryClient.setQueryData<T>(queryKey, previous) };
};
