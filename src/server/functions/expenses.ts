import { createServerFn } from "@tanstack/react-start";
import dayjs from "dayjs";
import { and, asc, count, desc, eq, gte, lt, sql } from "drizzle-orm";
import {
  createExpenseSchema,
  expenseIdSchema,
  expensesPageSchema,
  updateExpenseSchema,
} from "~/schemas/expense";
import { workspaceIdSchema } from "~/schemas/workspace";
import { requireAccessTo, requireWorkspace } from "~/server/access.server";
import { db } from "~/server/db.server";
import { authMiddleware } from "~/server/middleware";
import { expenses } from "~/server/schema.server";

const PAGE_SIZE = 50;

const toExpenseDate = (date: string, monthly: boolean, previous?: Date) => {
  if (monthly) return dayjs(date).endOf("month").hour(12).toDate();
  if (previous && dayjs(previous).isSame(date, "day")) return previous;
  if (dayjs().isSame(date, "day")) return new Date();
  return dayjs(date).hour(12).toDate();
};

const totalsBetween = (workspaceId: string, from: Date, to: Date) => {
  const totals = db
    .select({
      amount: count(),
      cents: sql<number>`coalesce(sum(${expenses.price}), 0)`.mapWith(Number),
    })
    .from(expenses)
    .where(
      and(
        eq(expenses.workspaceId, workspaceId),
        gte(expenses.createdAt, from),
        lt(expenses.createdAt, to),
      ),
    )
    .get();
  return { amount: totals?.amount ?? 0, spent: (totals?.cents ?? 0) / 100 };
};

export const getMonthStats = createServerFn()
  .middleware([authMiddleware])
  .validator(workspaceIdSchema)
  .handler(({ data, context }) => {
    requireWorkspace(context.userId, data.workspaceId);

    const thisMonth = dayjs().startOf("month");
    const months = [
      thisMonth.subtract(1, "month"),
      thisMonth,
      thisMonth.add(1, "month"),
    ].map((month) => month.toDate()) as [Date, Date, Date];

    return {
      previousMonth: totalsBetween(data.workspaceId, months[0], months[1]),
      thisMonth: totalsBetween(data.workspaceId, months[1], months[2]),
    };
  });

export const getExpenses = createServerFn()
  .middleware([authMiddleware])
  .validator(expensesPageSchema)
  .handler(({ data, context }) => {
    requireWorkspace(context.userId, data.workspaceId);

    const rows = db
      .select()
      .from(expenses)
      .where(eq(expenses.workspaceId, data.workspaceId))
      .orderBy(desc(expenses.createdAt), asc(expenses.name))
      .offset(data.page * PAGE_SIZE)
      .limit(PAGE_SIZE + 1)
      .all();

    return {
      expenses: rows.slice(0, PAGE_SIZE),
      hasNextPage: rows.length > PAGE_SIZE,
      hasPreviousPage: data.page > 0,
    };
  });

export const createExpense = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(createExpenseSchema)
  .handler(({ data: { date, ...expense }, context }) => {
    requireWorkspace(context.userId, expense.workspaceId);
    db.insert(expenses)
      .values({ ...expense, createdAt: toExpenseDate(date, expense.monthly) })
      .run();
  });

export const updateExpense = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(updateExpenseSchema)
  .handler(({ data: { expenseId, date, ...expense }, context }) => {
    requireAccessTo(context.userId, "expense", expenseId);
    const previous = db
      .select({ createdAt: expenses.createdAt })
      .from(expenses)
      .where(eq(expenses.id, expenseId))
      .get();
    db.update(expenses)
      .set({
        ...expense,
        createdAt: toExpenseDate(date, expense.monthly, previous?.createdAt),
      })
      .where(eq(expenses.id, expenseId))
      .run();
  });

export const deleteExpense = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(expenseIdSchema)
  .handler(({ data, context }) => {
    requireAccessTo(context.userId, "expense", data.expenseId);
    db.delete(expenses).where(eq(expenses.id, data.expenseId)).run();
  });
