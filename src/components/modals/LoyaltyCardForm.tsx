import { Button, Checkbox, TextInput } from "@mantine/core";
import { schemaResolver, useForm } from "@mantine/form";
import { modals } from "@mantine/modals";
import { useMutation } from "@tanstack/react-query";
import { CheckIcon, PlusIcon } from "lucide-react";
import type { LoyaltyCard } from "~/lib/types";
import { loyaltyCardFieldsSchema } from "~/schemas/loyaltyCard";
import {
  createLoyaltyCard,
  editLoyaltyCard,
} from "~/server/functions/loyaltyCards";

interface LoyaltyCardFormProps {
  workspaceId: string;
  card?: LoyaltyCard;
}

const LoyaltyCardForm = ({ workspaceId, card }: LoyaltyCardFormProps) => {
  const form = useForm({
    initialValues: {
      name: card?.name ?? "Loyalty card",
      store: card?.store ?? "",
      barcode: card?.barcode ?? "",
      isQR: card?.isQR ?? false,
    },
    validate: schemaResolver(loyaltyCardFieldsSchema, { sync: true }),
  });
  const { mutate, isPending } = useMutation({
    mutationFn: (values: typeof form.values) =>
      card
        ? editLoyaltyCard({ data: { ...values, loyaltyCardId: card.id } })
        : createLoyaltyCard({ data: { ...values, workspaceId } }),
    onSuccess: () => modals.closeAll(),
  });

  return (
    <form
      className={"flex flex-col"}
      onSubmit={form.onSubmit((values) => mutate(values))}
    >
      <TextInput
        label={"Store"}
        withAsterisk
        data-autofocus
        placeholder={"Albert Heijn"}
        {...form.getInputProps("store")}
      />
      <TextInput
        label={"Name"}
        withAsterisk
        placeholder={"Bonuscard"}
        className={"mt-3"}
        {...form.getInputProps("name")}
      />
      <TextInput
        label={"Barcode"}
        withAsterisk
        placeholder={"0000000000000"}
        className={"mt-3"}
        {...form.getInputProps("barcode")}
      />
      <Checkbox
        label={"QR Code"}
        description={
          "This loyalty card should be shown as a QR Code instead of a barcode"
        }
        className={"mt-5"}
        {...form.getInputProps("isQR", { type: "checkbox" })}
      />
      <Button
        type={"submit"}
        className={"mt-5 self-end"}
        disabled={!form.isDirty() || !form.isValid()}
        loading={isPending}
        leftSection={
          card ? (
            <CheckIcon className={"h-4 w-4"} />
          ) : (
            <PlusIcon className={"h-4 w-4"} />
          )
        }
      >
        {card ? "Update" : "Create"}
      </Button>
    </form>
  );
};

export const openCreateLoyaltyCardModal = (props: { workspaceId: string }) =>
  modals.open({
    title: "Create a new loyalty card",
    children: <LoyaltyCardForm {...props} />,
  });

export const openEditLoyaltyCardModal = (
  props: Required<LoyaltyCardFormProps>,
) =>
  modals.open({
    title: "Edit loyalty card",
    children: <LoyaltyCardForm {...props} />,
  });
