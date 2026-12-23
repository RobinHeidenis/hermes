import { ActionIcon, Menu } from "@mantine/core";
import { modals } from "@mantine/modals";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowDownWideNarrowIcon,
  CheckIcon,
  EllipsisVerticalIcon,
  SettingsIcon,
  Trash2Icon,
} from "lucide-react";
import { openListSettingsModal } from "~/components/modals/ListSettingsModal";
import { listQuery, updateOptimistically } from "~/lib/queries";
import { deleteAllItems, deleteCheckedItems } from "~/server/functions/lists";

const confirmDelete = (what: string, onConfirm: () => void) =>
  modals.openConfirmModal({
    title: `Delete ${what}?`,
    children: `Are you sure you want to delete all ${what.replace(/^all /, "")}?`,
    labels: { confirm: "Delete", cancel: "Cancel" },
    confirmProps: {
      color: "red",
      leftSection: <Trash2Icon className={"h-5 w-5"} />,
    },
    onConfirm,
  });

export const ListMenu = ({
  listId,
  hasCheckedItems,
  hasItems,
  workspaceId,
  currentUserIsOwner,
  setIsReordering,
}: {
  listId: string;
  hasCheckedItems: boolean;
  hasItems: boolean;
  workspaceId: string;
  currentUserIsOwner: boolean;
  setIsReordering: (isReordering: boolean) => void;
}) => {
  const queryClient = useQueryClient();
  const deleteChecked = useMutation({
    mutationFn: () => deleteCheckedItems({ data: { listId } }),
    onMutate: () =>
      updateOptimistically(queryClient, listQuery(listId), (list) => ({
        ...list,
        items: list.items.filter((item) => !item.checked),
      })),
    onError: (_error, _variables, result) => result?.rollback(),
  });
  const deleteAll = useMutation({
    mutationFn: () => deleteAllItems({ data: { listId } }),
    onMutate: () =>
      updateOptimistically(queryClient, listQuery(listId), (list) => ({
        ...list,
        items: [],
      })),
    onError: (_error, _variables, result) => result?.rollback(),
  });

  return (
    <Menu>
      <Menu.Target>
        <ActionIcon
          variant={"subtle"}
          color={"gray"}
          className={"ml-3"}
          size={"lg"}
          aria-label={"List menu"}
        >
          <EllipsisVerticalIcon className={"h-4 w-4"} />
        </ActionIcon>
      </Menu.Target>

      <Menu.Dropdown>
        {currentUserIsOwner && (
          <>
            <Menu.Label>Settings</Menu.Label>
            <Menu.Item
              leftSection={<SettingsIcon className={"h-4 w-4"} />}
              onClick={() => openListSettingsModal({ listId, workspaceId })}
            >
              List settings
            </Menu.Item>
          </>
        )}
        <Menu.Label>Actions</Menu.Label>
        <Menu.Item
          leftSection={<ArrowDownWideNarrowIcon className={"h-4 w-4"} />}
          onClick={() => setIsReordering(true)}
          color={"blue"}
        >
          Reorder
        </Menu.Item>
        <Menu.Item
          leftSection={<CheckIcon className={"h-4 w-4"} />}
          color={"orange"}
          disabled={!hasCheckedItems}
          onClick={() =>
            confirmDelete("checked items", () => deleteChecked.mutate())
          }
        >
          Delete checked items
        </Menu.Item>
        <Menu.Item
          leftSection={<Trash2Icon className={"h-4 w-4"} />}
          color={"orange"}
          disabled={!hasItems}
          onClick={() => confirmDelete("all items", () => deleteAll.mutate())}
        >
          Delete all items
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
};
