import type { getCurrentUser } from "~/server/functions/auth";
import type { getExpenses } from "~/server/functions/expenses";
import type { getList } from "~/server/functions/lists";
import type { getWorkspace } from "~/server/functions/workspaces";

type Result<T extends (...args: never[]) => unknown> = Awaited<ReturnType<T>>;

export type User = NonNullable<Result<typeof getCurrentUser>>;
export type Workspace = Result<typeof getWorkspace>;
export type LoyaltyCard = Workspace["loyaltyCards"][number];
export type List = Result<typeof getList>;
export type ListItem = List["items"][number];
export type Expense = Result<typeof getExpenses>["expenses"][number];
