import {
  Button,
  Card,
  Center,
  Text,
  ThemeIcon,
  Title,
  Tooltip,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { StoreIcon, UserPlusIcon } from "lucide-react";
import type { PropsWithChildren } from "react";
import { CustomAppShell } from "~/components/appshell/CustomAppShell";
import { ButtonLink } from "~/components/navigation/links";
import { UserAvatarGroup } from "~/components/pages/workspace/UserAvatarGroup";
import { UserCard } from "~/components/user/UserCard";
import { inviteQuery } from "~/lib/queries";
import { acceptInvite } from "~/server/functions/invites";

export const Route = createFileRoute("/invite/$inviteId")({
  loader: async ({ context: { user, queryClient }, params }) => {
    if (user) await queryClient.query(inviteQuery(params.inviteId));
  },
  component: InvitePage,
});

function InvitePage() {
  const { user } = Route.useRouteContext();

  return (
    <CustomAppShell user={user}>
      <Center className={"h-[calc(100dvh-136px)]"}>
        <Card className={"text-center"}>
          {user ? <Invite /> : <LoginPrompt />}
        </Card>
      </Center>
    </CustomAppShell>
  );
}

const Message = ({
  title,
  description,
  children,
}: PropsWithChildren<{ title: string; description: string }>) => (
  <>
    <Title order={2}>{title}</Title>
    <Title order={5} className={"mt-3"}>
      {description}
    </Title>
    <div className={"mt-5"}>{children}</div>
  </>
);

const LoginPrompt = () => {
  const { inviteId } = Route.useParams();

  return (
    <Message
      title={"You've been invited to join a workspace!"}
      description={"Please log in to join"}
    >
      <ButtonLink
        to={"/auth/login"}
        search={{ returnTo: `/invite/${inviteId}` }}
        className={"w-32"}
      >
        Log in
      </ButtonLink>
    </Message>
  );
};

const Invite = () => {
  const { inviteId } = Route.useParams();
  const navigate = Route.useNavigate();
  const { data: invite } = useQuery(inviteQuery(inviteId));
  const { mutate, isPending } = useMutation({
    mutationFn: () => acceptInvite({ data: { inviteId } }),
    onSuccess: async ({ workspaceId }) => {
      notifications.show({
        title: "Accepted invite!",
        message:
          "You've successfully accepted the invite. Welcome to the team!",
        color: "green",
      });
      await navigate({
        to: "/workspace/$workspaceId",
        params: { workspaceId },
      });
    },
  });

  if (!invite) {
    return (
      <Message
        title={"Invite not found"}
        description={
          "Ask the person who sent you the link to resend it or to create a new invite"
        }
      >
        <ButtonLink to={"/workspace"}>Go to your workspaces</ButtonLink>
      </Message>
    );
  }

  const { workspaceId, workspaceName, owner, contributors } = invite;

  if (invite.alreadyMember && !isPending) {
    return (
      <Message
        title={"You're already in this workspace!"}
        description={workspaceName}
      >
        <ButtonLink to={"/workspace/$workspaceId"} params={{ workspaceId }}>
          Go to the workspace
        </ButtonLink>
      </Message>
    );
  }

  return (
    <div className={"flex flex-col items-center"}>
      <UserCard name={owner.name} image={owner.image} />
      <Title order={4} className={"mt-3"}>
        invited you to a workspace
      </Title>
      <Card className={"mt-5 flex w-80 flex-col"} p={"sm"}>
        <div className={"flex flex-row items-center"}>
          <ThemeIcon className={"mr-4 p-3"} size={"xl"} color={"dark.8"}>
            <StoreIcon size={30} />
          </ThemeIcon>
          <div className={"flex flex-col items-start justify-center"}>
            <Title order={5} className={"text-start"}>
              {workspaceName}
            </Title>
            <div className={"mt-2 flex flex-row items-center"}>
              <Text className={"mr-2"}>Collaborators:</Text>
              {contributors.length === 0 ? (
                <Tooltip label={"You'll be the first!"}>
                  <Text fw={700}>none</Text>
                </Tooltip>
              ) : (
                <UserAvatarGroup users={contributors} />
              )}
            </div>
          </div>
        </div>
      </Card>
      <Button
        className={"mt-5"}
        onClick={() => mutate()}
        loading={isPending}
        leftSection={<UserPlusIcon className={"h-5 w-5"} />}
      >
        Accept invite
      </Button>
    </div>
  );
};
