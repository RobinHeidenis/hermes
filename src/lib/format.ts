import dayjs from "dayjs";
import type { Expense } from "~/lib/types";

const euros = new Intl.NumberFormat("nl-NL", {
  style: "currency",
  currency: "EUR",
});

export const formatPrice = (price: number) => euros.format(price);

export const pluralize = (amount: number, singular: string) =>
  `${amount} ${singular}${amount === 1 ? "" : "s"}`;

export const formatExpenseDate = ({ createdAt, monthly }: Expense) => {
  const date = dayjs(createdAt);
  if (!monthly) return date.format("DD/MM/YYYY");
  return date.format(date.isSame(dayjs(), "year") ? "MMMM" : "MMMM YYYY");
};
