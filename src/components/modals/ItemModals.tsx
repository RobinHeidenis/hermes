import { Button, NumberInput, TextInput } from "@mantine/core";
import { schemaResolver, useForm } from "@mantine/form";
import { modals } from "@mantine/modals";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckIcon, PlusIcon } from "lucide-react";
import type { z } from "zod";
import { listQuery, updateOptimistically } from "~/lib/queries";
import type { ListItem } from "~/lib/types";
import { itemFieldsSchema } from "~/schemas/list";
import { createItem, editItem } from "~/server/functions/lists";

interface ItemFormProps {
  listId: string;
  item?: ListItem;
}

const TEMPORARY_ID = "temp-";

export const isTemporaryItem = (item: ListItem) =>
  item.id.startsWith(TEMPORARY_ID);

const ItemForm = ({ listId, item }: ItemFormProps) => {
  const queryClient = useQueryClient();
  const form = useForm<z.input<typeof itemFieldsSchema>>({
    initialValues: {
      name: item?.name ?? "",
      quantity: item?.quantity ?? "",
      price: item?.price ?? "",
      url: item?.externalUrl ?? "",
    },
    validate: schemaResolver(itemFieldsSchema, { sync: true }),
  });
  const { mutate } = useMutation({
    mutationFn: (values: typeof form.values) =>
      item
        ? editItem({ data: { ...values, itemId: item.id } })
        : createItem({ data: { ...values, listId } }),
    onMutate: (values) => {
      modals.closeAll();
      const { url, ...fields } = itemFieldsSchema.parse(values);
      const newFields = { ...fields, externalUrl: url };

      return updateOptimistically(queryClient, listQuery(listId), (list) => ({
        ...list,
        items: item
          ? list.items.map((current) =>
              current.id === item.id ? { ...current, ...newFields } : current,
            )
          : [
              ...list.items,
              {
                id: `${TEMPORARY_ID}${Date.now()}`,
                checked: false,
                ...newFields,
              },
            ],
      }));
    },
    onError: (_error, _values, result) => result?.rollback(),
  });

  return (
    <form
      className={"flex flex-col"}
      onSubmit={form.onSubmit((values) => mutate(values))}
    >
      <TextInput
        label={"Name"}
        withAsterisk
        data-autofocus
        placeholder={"Milk"}
        {...form.getInputProps("name")}
      />
      <div className={"mt-3 flex flex-row"}>
        <TextInput
          label={"Quantity"}
          placeholder={"3 bottles"}
          className={"mr-3 w-4/6"}
          {...form.getInputProps("quantity")}
        />
        <NumberInput
          label={"Price"}
          placeholder={"5.99"}
          className={"w-2/6"}
          decimalScale={2}
          fixedDecimalScale
          {...form.getInputProps("price")}
        />
      </div>
      <TextInput
        label={"URL"}
        placeholder={"https://ah.nl/product/melk"}
        className={"mt-3"}
        {...form.getInputProps("url")}
      />
      <Button
        type={"submit"}
        className={"mt-5 self-end"}
        leftSection={
          item ? (
            <CheckIcon className={"h-4 w-4"} />
          ) : (
            <PlusIcon className={"h-4 w-4"} />
          )
        }
      >
        {item ? "Update" : "Create"}
      </Button>
    </form>
  );
};

export const openCreateItemModal = (props: { listId: string }) =>
  modals.open({
    title: "Add a new item",
    children: <ItemForm {...props} />,
  });

export const openEditItemModal = (props: Required<ItemFormProps>) =>
  modals.open({
    title: "Edit item",
    children: <ItemForm {...props} />,
  });
