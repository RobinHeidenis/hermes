import { Badge, Button, Text, ThemeIcon, Title, Tooltip } from "@mantine/core";
import { modals } from "@mantine/modals";
import { useMutation } from "@tanstack/react-query";
import { CalendarIcon, PencilIcon, TagIcon, Trash2Icon } from "lucide-react";
import { openEditExpenseModal } from "~/components/modals/ExpenseForm";
import { categoryDisplay } from "~/lib/categories";
import { formatExpenseDate, formatPrice } from "~/lib/format";
import type { Expense } from "~/lib/types";
import { deleteExpense } from "~/server/functions/expenses";

const ExpenseModal = ({ expense }: { expense: Expense }) => {
  const { Icon, color } = categoryDisplay[expense.category];
  const { mutate, isPending } = useMutation({
    mutationFn: () => deleteExpense({ data: { expenseId: expense.id } }),
    onSuccess: () => modals.closeAll(),
  });

  const confirmDelete = () =>
    modals.openConfirmModal({
      title: "Delete expense?",
      children: "Are you sure you want to delete this expense?",
      labels: { confirm: "Delete", cancel: "Cancel" },
      confirmProps: {
        color: "red",
        leftSection: <Trash2Icon className={"h-4 w-4"} />,
      },
      onConfirm: mutate,
    });

  return (
    <div className={"flex flex-col"}>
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
        <Text size={"lg"} fw={700}>
          {formatPrice(expense.price)}
        </Text>
      </div>
      <div className={"mt-3 flex items-center gap-x-2"}>
        {expense.monthly && (
          <Tooltip label={"This expense is for a whole month"} color={"gray"}>
            <Badge
              color={"lime"}
              variant={"light"}
              leftSection={<CalendarIcon className={"h-3 w-3"} />}
            >
              Monthly
            </Badge>
          </Tooltip>
        )}
        <Badge
          color={color}
          variant={"light"}
          leftSection={<TagIcon className={"h-3 w-3"} />}
        >
          {expense.category}
        </Badge>
      </div>
      <div className={"mt-6"}>
        <Title order={6} fw={500} c={"dimmed"}>
          Actions
        </Title>
        <Button
          onClick={() => openEditExpenseModal(expense)}
          variant={"light"}
          className={"mt-1 mb-3 w-full"}
          leftSection={<PencilIcon className={"h-4 w-4"} />}
        >
          Edit
        </Button>
        <Button
          onClick={confirmDelete}
          loading={isPending}
          bg={"dark.5"}
          c="gray.3"
          className={"w-full"}
          leftSection={<Trash2Icon className={"h-4 w-4"} />}
        >
          Delete expense
        </Button>
      </div>
    </div>
  );
};

export const openExpenseModal = (expense: Expense) =>
  modals.open({
    title: "View expense",
    children: <ExpenseModal expense={expense} />,
  });
