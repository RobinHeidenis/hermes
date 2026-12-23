import {
  ActionIcon,
  Avatar,
  Badge,
  Button,
  Card,
  CopyButton,
  LoadingOverlay,
  Select,
  Skeleton,
  Table,
  Text,
  TextInput,
  Title,
  Tooltip,
} from "@mantine/core";
import { schemaResolver, useForm } from "@mantine/form";
import { modals } from "@mantine/modals";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  CheckIcon,
  ClipboardIcon,
  LogOutIcon,
  PlusIcon,
  RefreshCcwIcon,
  Trash2Icon,
  UserMinusIcon,
} from "lucide-react";
import { DangerZone } from "~/components/modals/DangerZone";
import {
  updateOptimistically,
  workspaceInviteQuery,
  workspaceQuery,
} from "~/lib/queries";
import type { Workspace } from "~/lib/types";
import { updateWorkspaceSchema } from "~/schemas/workspace";
import { deleteInvite, refreshInvite } from "~/server/functions/invites";
import {
  deleteWorkspace,
  kickUser,
  leaveWorkspace,
  updateWorkspace,
} from "~/server/functions/workspaces";

const settingsSchema = updateWorkspaceSchema.omit({ workspaceId: true });

interface WorkspaceSettingsProps {
  workspaceId: string;
  userId: string;
}

const WorkspaceSettingsModal = ({
  workspaceId,
  userId,
}: WorkspaceSettingsProps) => {
  const { data: workspace } = useQuery(workspaceQuery(workspaceId));
  if (!workspace) {
    return (
      <div className={"relative h-96"}>
        <LoadingOverlay visible />
      </div>
    );
  }

  const { owner, contributors } = workspace.users;
  const currentUserIsOwner = userId === owner.id;

  return (
    <div className={"flex flex-col"}>
      {currentUserIsOwner && <SettingsForm workspace={workspace} />}
      <Title order={5}>Users in this workspace</Title>
      {[owner, ...contributors].map((user) => (
        <UserRow
          key={user.id}
          user={user}
          isOwner={user.id === owner.id}
          isCurrentUser={user.id === userId}
          isRemovable={currentUserIsOwner}
          workspaceId={workspaceId}
        />
      ))}
      <InviteSection
        workspaceId={workspaceId}
        currentUserIsOwner={currentUserIsOwner}
      />
      <DangerZoneSection
        workspaceId={workspaceId}
        currentUserIsOwner={currentUserIsOwner}
      />
    </div>
  );
};

const SettingsForm = ({ workspace }: { workspace: Workspace }) => {
  const form = useForm({
    initialValues: {
      name: workspace.name,
      defaultListId: workspace.defaultListId,
    },
    validate: schemaResolver(settingsSchema, { sync: true }),
  });
  const { mutate, isPending } = useMutation({
    mutationFn: (values: typeof form.values) =>
      updateWorkspace({ data: { ...values, workspaceId: workspace.id } }),
    onSuccess: (_data, values) => form.resetDirty(values),
  });

  return (
    <form
      className={"flex flex-col"}
      onSubmit={form.onSubmit((values) => mutate(values))}
    >
      <Title order={5}>Settings</Title>
      <TextInput
        label={"Workspace name"}
        className={"mt-1"}
        placeholder={"My household"}
        {...form.getInputProps("name")}
      />
      <Select
        label={"Default list"}
        placeholder={"None"}
        className={"mt-2"}
        clearable
        data={workspace.lists.map(({ id, name }) => ({
          label: name,
          value: id,
        }))}
        {...form.getInputProps("defaultListId")}
      />
      <Button
        leftSection={<CheckIcon className={"h-4 w-4"} />}
        disabled={!form.isValid() || !form.isDirty()}
        loading={isPending}
        className={"mt-5 self-end"}
        type={"submit"}
      >
        Save
      </Button>
    </form>
  );
};

const UserRow = ({
  user,
  isOwner,
  isCurrentUser,
  isRemovable,
  workspaceId,
}: {
  user: Workspace["users"]["owner"];
  isOwner: boolean;
  isCurrentUser: boolean;
  isRemovable: boolean;
  workspaceId: string;
}) => {
  const queryClient = useQueryClient();
  const { mutate } = useMutation({
    mutationFn: () => kickUser({ data: { userId: user.id, workspaceId } }),
    onMutate: () =>
      updateOptimistically(
        queryClient,
        workspaceQuery(workspaceId),
        (workspace) => ({
          ...workspace,
          users: {
            ...workspace.users,
            contributors: workspace.users.contributors.filter(
              ({ id }) => id !== user.id,
            ),
          },
        }),
      ),
    onError: (_error, _variables, result) => result?.rollback(),
  });

  const confirmRemoval = () =>
    modals.openConfirmModal({
      title: "Remove user? :(",
      children: (
        <div className={"flex flex-col items-center justify-center"}>
          <Avatar src={user.image} name={user.name} size={"xl"} />
          <Text className={"mt-2"}>{user.name}</Text>
          <Text className={"mt-5"}>
            Are you sure you want to remove {user.name} from this workspace?
          </Text>
        </div>
      ),
      labels: { confirm: "Remove", cancel: "Cancel" },
      confirmProps: {
        color: "red",
        leftSection: <UserMinusIcon className={"h-4 w-4"} />,
      },
      onConfirm: mutate,
    });

  return (
    <Card
      className={"mt-2 flex flex-row items-center justify-between"}
      padding={"xs"}
    >
      <div className={"flex flex-row items-center"}>
        <Avatar
          src={user.image}
          name={user.name}
          size={"sm"}
          className={"mr-2"}
        />
        <Text>{user.name}</Text>
      </div>
      <div>
        {isOwner && (
          <Badge variant={"light"} color={"green"}>
            Workspace owner
          </Badge>
        )}
        {isCurrentUser && (
          <Tooltip
            label={"You can't remove yourself from your own workspace"}
            disabled={!isOwner}
            bg={"dark.5"}
            c={"white"}
          >
            <Badge variant={"light"} className={"ml-3"}>
              You
            </Badge>
          </Tooltip>
        )}
        {isRemovable && !isCurrentUser && (
          <ActionIcon
            variant={"light"}
            color={"red"}
            aria-label={`Remove ${user.name}`}
            onClick={confirmRemoval}
          >
            <UserMinusIcon className={"h-4 w-4"} />
          </ActionIcon>
        )}
      </div>
    </Card>
  );
};

const InviteSection = ({
  workspaceId,
  currentUserIsOwner,
}: {
  workspaceId: string;
  currentUserIsOwner: boolean;
}) => {
  const { data: invite, isPending: isLoading } = useQuery(
    workspaceInviteQuery(workspaceId),
  );
  const refresh = useMutation({
    mutationFn: () => refreshInvite({ data: { workspaceId } }),
  });
  const remove = useMutation({
    mutationFn: (inviteId: string) => deleteInvite({ data: { inviteId } }),
  });

  const confirmDelete = (inviteId: string) =>
    modals.openConfirmModal({
      title: "Delete invite?",
      children:
        "Are you sure you want to delete this invite? Anyone that has this link will not be able to join your workspace!",
      confirmProps: {
        color: "red",
        leftSection: <Trash2Icon className={"h-4 w-4"} />,
      },
      labels: { confirm: "Delete", cancel: "Cancel" },
      onConfirm: () => remove.mutate(inviteId),
    });

  const confirmRefresh = () =>
    modals.openConfirmModal({
      title: "Refresh invite?",
      children:
        "Are you sure you want to refresh this invite? Anyone with the old link cannot join your workspace anymore!",
      labels: { confirm: "Refresh", cancel: "Cancel" },
      confirmProps: {
        leftSection: <RefreshCcwIcon className={"h-5 w-5"} />,
        color: "orange",
      },
      onConfirm: refresh.mutate,
    });

  return (
    <>
      <Title order={5} className={"mt-5"}>
        Invite
      </Title>
      <Table>
        <Table.Thead>
          <Table.Tr>
            <Table.Th className={"w-16"}>Code</Table.Th>
            <Table.Th>Created at</Table.Th>
            <Table.Th className={"text-end"}>Actions</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {invite ? (
            <Table.Tr>
              <Table.Td>{invite.id}</Table.Td>
              <Table.Td>{invite.createdAt.toLocaleString()}</Table.Td>
              <Table.Td className={"text-end"}>
                <CopyButton
                  value={`${window.location.origin}/invite/${invite.id}`}
                >
                  {({ copied, copy }) => (
                    <ActionIcon
                      onClick={copy}
                      variant={"light"}
                      color={copied ? "teal" : "blue"}
                      aria-label={"Copy invite link"}
                    >
                      {copied ? (
                        <CheckIcon className={"h-4 w-4"} />
                      ) : (
                        <ClipboardIcon className={"h-4 w-4"} />
                      )}
                    </ActionIcon>
                  )}
                </CopyButton>
                {currentUserIsOwner && (
                  <ActionIcon
                    onClick={() => confirmDelete(invite.id)}
                    variant={"light"}
                    className={"ml-3"}
                    color={"red"}
                    loading={remove.isPending}
                    aria-label={"Delete invite"}
                  >
                    <Trash2Icon className={"h-4 w-4"} />
                  </ActionIcon>
                )}
              </Table.Td>
            </Table.Tr>
          ) : (
            <Table.Tr>
              <Table.Td colSpan={3}>
                {isLoading ? (
                  <Skeleton className={"h-7 w-full"} />
                ) : (
                  <Text>This workspace has no invites</Text>
                )}
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>
      {currentUserIsOwner && !isLoading && (
        <Button
          variant={"light"}
          className={"mt-2"}
          color={invite ? "orange" : undefined}
          loading={refresh.isPending}
          leftSection={
            invite ? (
              <RefreshCcwIcon className={"h-5 w-5"} />
            ) : (
              <PlusIcon className={"h-5 w-5"} />
            )
          }
          onClick={() => (invite ? confirmRefresh() : refresh.mutate())}
        >
          {invite ? "Refresh invite" : "Create an invite"}
        </Button>
      )}
    </>
  );
};

const DangerZoneSection = ({
  workspaceId,
  currentUserIsOwner,
}: {
  workspaceId: string;
  currentUserIsOwner: boolean;
}) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: () =>
      currentUserIsOwner
        ? deleteWorkspace({ data: { workspaceId } })
        : leaveWorkspace({ data: { workspaceId } }),
    onSuccess: async () => {
      await navigate({ to: "/workspace" });
      queryClient.removeQueries(workspaceQuery(workspaceId));
      queryClient.removeQueries(workspaceInviteQuery(workspaceId));
    },
  });

  return currentUserIsOwner ? (
    <DangerZone
      title={"Delete this workspace"}
      description={"This action is irreversible!"}
      action={"Delete workspace"}
      Icon={Trash2Icon}
      isPending={isPending}
      confirmTitle={"Delete workspace?"}
      confirmText={
        "Are you sure you want to delete this workspace, with all its lists, loyalty cards and expenses? This action cannot be undone!"
      }
      onConfirm={mutate}
    />
  ) : (
    <DangerZone
      title={"Leave this workspace"}
      description={"This action is permanent!"}
      action={"Leave workspace"}
      Icon={LogOutIcon}
      isPending={isPending}
      confirmTitle={"Leave workspace?"}
      confirmText={
        "Are you sure you want to leave this workspace? You'll have to get a new invite from the workspace owner to rejoin the workspace!"
      }
      onConfirm={mutate}
    />
  );
};

export const openWorkspaceSettingsModal = (props: WorkspaceSettingsProps) =>
  modals.open({
    title: "Workspace settings",
    children: <WorkspaceSettingsModal {...props} />,
  });
