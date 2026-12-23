import dayjs from "dayjs";
import type { Expense } from "~/lib/types";

const getPeriod = ({ createdAt }: Expense) => {
  const date = dayjs(createdAt);
  const now = dayjs();
  const startOfMonth = now.startOf("month");

  if (date.isAfter(now.add(1, "day"), "day")) return "Coming up";
  if (date.isSame(now, "day")) return "Today";
  if (date.isAfter(now, "day")) return "Tomorrow";
  if (date.isBefore(startOfMonth.subtract(1, "month"))) return "Older";
  if (date.isBefore(startOfMonth)) return "Last month";
  if (date.isSame(now.subtract(1, "day"), "day")) return "Yesterday";
  if (date.isSame(now, "week")) return "Earlier this week";
  if (date.isSame(now.subtract(1, "week"), "week")) return "Last week";
  return "Earlier this month";
};

export const groupExpensesByDate = (expenses: Expense[]) => [
  ...Map.groupBy(expenses, getPeriod),
];
