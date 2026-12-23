import {
  Button,
  NumberInput,
  Select,
  Switch,
  Text,
  TextInput,
  Tooltip,
} from "@mantine/core";
import { DateInput, MonthPickerInput } from "@mantine/dates";
import { schemaResolver, useForm } from "@mantine/form";
import { modals } from "@mantine/modals";
import { useMutation } from "@tanstack/react-query";
import dayjs from "dayjs";
import { CheckIcon, CircleQuestionMarkIcon, PlusIcon } from "lucide-react";
import type { z } from "zod";
import { categoryDisplay } from "~/lib/categories";
import type { Expense } from "~/lib/types";
import { categories, expenseFieldsSchema } from "~/schemas/expense";
import { createExpense, updateExpense } from "~/server/functions/expenses";

interface ExpenseFormProps {
  workspaceId: string;
  expense?: Expense;
}

const categoryOptions = categories.map((value) => ({
  value,
  label: categoryDisplay[value].label,
}));

const ExpenseForm = ({ workspaceId, expense }: ExpenseFormProps) => {
  const form = useForm<z.input<typeof expenseFieldsSchema>>({
    initialValues: {
      name: expense?.name ?? "",
      price: expense?.price ?? 0,
      category: expense?.category ?? "other",
      monthly: expense?.monthly ?? false,
      date: dayjs(expense?.createdAt).format("YYYY-MM-DD"),
    },
    validate: schemaResolver(expenseFieldsSchema, { sync: true }),
  });
  const { mutate, isPending } = useMutation({
    mutationFn: (values: typeof form.values) =>
      expense
        ? updateExpense({ data: { ...values, expenseId: expense.id } })
        : createExpense({ data: { ...values, workspaceId } }),
    onSuccess: () => modals.closeAll(),
  });

  return (
    <form
      className={"flex flex-col gap-y-3"}
      onSubmit={form.onSubmit((values) => mutate(values))}
    >
      <div className={"flex"}>
        <TextInput
          label={"Name"}
          className={"mr-5 w-4/6"}
          withAsterisk
          data-autofocus
          placeholder={"Milk"}
          {...form.getInputProps("name")}
        />
        <NumberInput
          label={"Price"}
          placeholder={"5.99"}
          className={"w-2/6"}
          decimalScale={2}
          fixedDecimalScale
          required
          {...form.getInputProps("price")}
        />
      </div>
      <Select
        label={"Category"}
        placeholder={"Groceries"}
        required
        data={categoryOptions}
        searchable
        allowDeselect={false}
        {...form.getInputProps("category")}
      />
      {form.values.monthly ? (
        <MonthPickerInput label={"Month"} {...form.getInputProps("date")} />
      ) : (
        <DateInput label={"Date"} {...form.getInputProps("date")} />
      )}
      <Switch
        label={
          <Text className={"inline-flex items-center gap-x-2"}>
            Monthly
            <Tooltip label={"If this expense is for a whole month or not"}>
              <CircleQuestionMarkIcon className={"mb-1 h-4 w-4"} />
            </Tooltip>
          </Text>
        }
        {...form.getInputProps("monthly", { type: "checkbox" })}
      />
      <Button
        type={"submit"}
        className={"mt-5 self-end"}
        disabled={!!expense && (!form.isDirty() || !form.isValid())}
        loading={isPending}
        leftSection={
          expense ? (
            <CheckIcon className={"h-4 w-4"} />
          ) : (
            <PlusIcon className={"h-4 w-4"} />
          )
        }
      >
        {expense ? "Update" : "Create"}
      </Button>
    </form>
  );
};

export const openCreateExpenseModal = (props: { workspaceId: string }) =>
  modals.open({
    title: "Add a new expense",
    children: <ExpenseForm {...props} />,
  });

export const openEditExpenseModal = (expense: Expense) =>
  modals.open({
    title: "Edit expense",
    children: (
      <ExpenseForm workspaceId={expense.workspaceId} expense={expense} />
    ),
  });
