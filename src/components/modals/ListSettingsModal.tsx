import {
  Button,
  CloseButton,
  Combobox,
  Input,
  InputBase,
  LoadingOverlay,
  Text,
  TextInput,
  Title,
  useCombobox,
} from "@mantine/core";
import { schemaResolver, useForm } from "@mantine/form";
import { modals } from "@mantine/modals";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { CheckIcon, StoreIcon, Trash2Icon } from "lucide-react";
import { DangerZone } from "~/components/modals/DangerZone";
import { listQuery, workspaceQuery } from "~/lib/queries";
import type { List, LoyaltyCard } from "~/lib/types";
import { updateListSchema } from "~/schemas/list";
import { deleteList, updateList } from "~/server/functions/lists";

interface ListSettingsProps {
  listId: string;
  workspaceId: string;
}

const settingsSchema = updateListSchema.omit({ listId: true });

const ListSettingsModal = ({ listId, workspaceId }: ListSettingsProps) => {
  const { data: list } = useQuery(listQuery(listId));
  const { data: workspace } = useQuery(workspaceQuery(workspaceId));

  if (!list || !workspace) {
    return (
      <div className={"relative h-72"}>
        <LoadingOverlay visible />
      </div>
    );
  }

  return (
    <div className={"flex flex-col"}>
      <SettingsForm list={list} loyaltyCards={workspace.loyaltyCards} />
      <DeleteListSection listId={listId} workspaceId={workspaceId} />
    </div>
  );
};

const SettingsForm = ({
  list,
  loyaltyCards,
}: {
  list: List;
  loyaltyCards: LoyaltyCard[];
}) => {
  const form = useForm({
    initialValues: {
      name: list.name,
      defaultLoyaltyCardId: list.defaultLoyaltyCard?.id ?? null,
    },
    validate: schemaResolver(settingsSchema, { sync: true }),
  });
  const { mutate, isPending } = useMutation({
    mutationFn: (values: typeof form.values) =>
      updateList({ data: { ...values, listId: list.id } }),
    onSuccess: (_data, values) => form.resetDirty(values),
  });
  const combobox = useCombobox({
    onDropdownClose: () => combobox.resetSelectedOption(),
  });
  const selectedCard = loyaltyCards.find(
    ({ id }) => id === form.values.defaultLoyaltyCardId,
  );

  return (
    <form
      className={"flex flex-col"}
      onSubmit={form.onSubmit((values) => mutate(values))}
    >
      <Title order={5}>Settings</Title>
      <TextInput
        label={"List name"}
        className={"mt-1"}
        placeholder={"List name"}
        {...form.getInputProps("name")}
      />
      <Combobox
        store={combobox}
        withinPortal={false}
        onOptionSubmit={(cardId) => {
          form.setFieldValue("defaultLoyaltyCardId", cardId);
          combobox.closeDropdown();
        }}
      >
        <Combobox.Target>
          <InputBase
            label={"Default loyalty card"}
            component={"button"}
            type={"button"}
            className={"mt-3"}
            pointer
            rightSection={
              selectedCard ? (
                <CloseButton
                  size="sm"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() =>
                    form.setFieldValue("defaultLoyaltyCardId", null)
                  }
                  aria-label="Clear value"
                />
              ) : (
                <Combobox.Chevron />
              )
            }
            rightSectionPointerEvents={selectedCard ? "all" : "none"}
            onClick={() => combobox.toggleDropdown()}
            multiline
          >
            {selectedCard ? (
              <CardOption card={selectedCard} />
            ) : (
              <Input.Placeholder>None</Input.Placeholder>
            )}
          </InputBase>
        </Combobox.Target>

        <Combobox.Dropdown>
          <Combobox.Options>
            {loyaltyCards.length === 0 && (
              <Combobox.Empty>No loyalty cards yet</Combobox.Empty>
            )}
            {loyaltyCards.map((card) => (
              <Combobox.Option value={card.id} key={card.id}>
                <CardOption card={card} />
              </Combobox.Option>
            ))}
          </Combobox.Options>
        </Combobox.Dropdown>
      </Combobox>
      <Button
        type={"submit"}
        leftSection={<CheckIcon className={"h-4 w-4"} />}
        className={"mt-5 self-end"}
        disabled={!form.isValid() || !form.isDirty()}
        loading={isPending}
      >
        Save
      </Button>
    </form>
  );
};

const DeleteListSection = ({ listId, workspaceId }: ListSettingsProps) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: () => deleteList({ data: { listId } }),
    onSuccess: async () => {
      await navigate({
        to: "/workspace/$workspaceId",
        params: { workspaceId },
      });
      queryClient.removeQueries(listQuery(listId));
    },
  });

  return (
    <DangerZone
      title={"Delete this list"}
      description={"This action is irreversible!"}
      action={"Delete list"}
      Icon={Trash2Icon}
      isPending={isPending}
      confirmTitle={"Delete list?"}
      confirmText={
        "Are you sure you want to delete this list? This action cannot be undone!"
      }
      onConfirm={mutate}
    />
  );
};

const CardOption = ({ card }: { card: LoyaltyCard }) => (
  <div className={"flex flex-col"}>
    <Text className={"flex flex-row items-center"}>
      <StoreIcon className={"mr-2 h-4 w-4"} />
      {card.store}
    </Text>
    <Text c={"dimmed"} size={"sm"}>
      {card.name}
    </Text>
  </div>
);

export const openListSettingsModal = (props: ListSettingsProps) =>
  modals.open({
    title: "List settings",
    children: <ListSettingsModal {...props} />,
  });
