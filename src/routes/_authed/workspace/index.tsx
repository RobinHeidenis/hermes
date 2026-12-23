import { Button, Flex, Text, Title } from "@mantine/core";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { PlusIcon, ShieldIcon, UsersIcon } from "lucide-react";
import { openCreateWorkspaceModal } from "~/components/modals/CreateWorkspaceModal";
import { WorkspaceCard } from "~/components/pages/workspace/WorkspaceCard";
import { workspacesQuery } from "~/lib/queries";

export const Route = createFileRoute("/_authed/workspace/")({
  loader: async ({ context }) => {
    await context.queryClient.query({
      ...workspacesQuery,
      staleTime: "static",
    });
  },
  component: WorkspacesPage,
});

function WorkspacesPage() {
  const {
    data: { ownedWorkspaces, collaboratingWorkspaces },
  } = useSuspenseQuery(workspacesQuery);

  return (
    <>
      <div className={"flex items-center justify-between"}>
        <div>
          <Text c={"dimmed"}>Overview</Text>
          <Title style={{ viewTransitionName: "workspace-header" }}>
            Workspaces
          </Title>
        </div>
        <Button
          variant={"light"}
          className={"self-start"}
          leftSection={<PlusIcon className={"h-5 w-5"} />}
          onClick={openCreateWorkspaceModal}
        >
          <Text hiddenFrom={"sm"} size={"sm"} fw={700}>
            New
          </Text>
          <Text visibleFrom={"sm"} size={"sm"} fw={700}>
            New workspace
          </Text>
        </Button>
      </div>
      <div className={"mt-5 flex items-center justify-center md:justify-start"}>
        <ShieldIcon className={"mr-2"} />
        <Title order={2}>My workspaces</Title>
      </div>
      <Flex
        gap={30}
        className={"mt-5 flex-wrap justify-center md:justify-start"}
      >
        {ownedWorkspaces.length === 0 && (
          <Text>You don&apos;t own any workspaces</Text>
        )}
        {ownedWorkspaces.map((workspace) => (
          <WorkspaceCard {...workspace} key={workspace.id} />
        ))}
      </Flex>
      <div className={"mt-5 flex items-center justify-center md:justify-start"}>
        <UsersIcon className={"mr-2"} />
        <Title order={2} visibleFrom={"sm"}>
          Contributing workspaces
        </Title>
        <Title order={2} hiddenFrom={"sm"}>
          Contributing
        </Title>
      </div>
      <Flex
        gap={30}
        className={"mt-3 flex-wrap justify-center md:justify-start"}
      >
        {collaboratingWorkspaces.length === 0 && (
          <Text>You&apos;re not part of any workspaces</Text>
        )}
        {collaboratingWorkspaces.map((workspace) => (
          <WorkspaceCard {...workspace} key={workspace.id} />
        ))}
      </Flex>
    </>
  );
}
