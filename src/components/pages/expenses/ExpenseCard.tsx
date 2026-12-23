import { Badge, Card, Text, ThemeIcon } from "@mantine/core";
import { TagIcon } from "lucide-react";
import { openExpenseModal } from "~/components/modals/ExpenseModal";
import { categoryDisplay } from "~/lib/categories";
import { formatExpenseDate, formatPrice } from "~/lib/format";
import type { Expense } from "~/lib/types";

export const ExpenseCard = ({ expense }: { expense: Expense }) => {
  const { color, Icon } = categoryDisplay[expense.category];

  return (
    <Card
      component={"button"}
      onClick={() => openExpenseModal(expense)}
      radius={"md"}
      className={
        "mb-3 w-full max-w-lg cursor-pointer text-start hover:bg-(--mantine-color-default-hover)"
      }
    >
      <div className={"flex flex-row items-center justify-between"}>
        <div className={"flex items-center"}>
          <ThemeIcon
            variant={"light"}
            className={"mr-3"}
            size={"xl"}
            color={color}
          >
            <Icon />
          </ThemeIcon>
          <div>
            <Text size={"md"} fw={700}>
              {expense.name}
            </Text>
            <Text c={"dimmed"}>{formatExpenseDate(expense)}</Text>
          </div>
        </div>
        <div className={"flex items-center"}>
          <Badge
            visibleFrom={"md"}
            color={color}
            variant={"light"}
            className={"mr-5"}
            leftSection={<TagIcon className={"h-3 w-3"} />}
          >
            {expense.category}
          </Badge>
          <Text size={"lg"} fw={700}>
            {formatPrice(expense.price)}
          </Text>
        </div>
      </div>
      <Badge
        hiddenFrom={"md"}
        color={color}
        variant={"light"}
        className={"mt-5"}
        leftSection={<TagIcon className={"h-3 w-3"} />}
      >
        {expense.category}
      </Badge>
    </Card>
  );
};
