import {
  ActionIcon,
  Button,
  Card,
  Menu,
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowRightIcon,
  ChartNoAxesColumnIcon,
  ChevronDownIcon,
  CreditCardIcon,
  ListTodoIcon,
  PlusIcon,
  SettingsIcon,
  StoreIcon,
  WalletCardsIcon,
} from "lucide-react";
import { openCreateListModal } from "~/components/modals/CreateListModal";
import { openCreateLoyaltyCardModal } from "~/components/modals/LoyaltyCardForm";
import { openLoyaltyCardModal } from "~/components/modals/LoyaltyCardModal";
import { openWorkspaceSettingsModal } from "~/components/modals/WorkspaceSettingsModal";
import { CardLink } from "~/components/navigation/links";
import { ContributorsCard } from "~/components/pages/workspace/ContributorsCard";
import { ListCard } from "~/components/pages/workspace/ListCard";
import { Section } from "~/components/pages/workspace/Section";
import { UserAvatar } from "~/components/pages/workspace/UserAvatar";
import { workspaceQuery } from "~/lib/queries";
import type { LoyaltyCard as LoyaltyCardType } from "~/lib/types";

export const Route = createFileRoute("/_authed/workspace/$workspaceId/")({
  loader: async ({ context, params }) => {
    await context.queryClient.query({
      ...workspaceQuery(params.workspaceId),
      staleTime: "static",
    });
  },
  component: WorkspacePage,
});

function WorkspacePage() {
  const { user } = Route.useRouteContext();
  const { workspaceId } = Route.useParams();
  const { data: workspace } = useSuspenseQuery(workspaceQuery(workspaceId));

  return (
    <>
      <div className={"flex items-center justify-between"}>
        <div>
          <Text
            c={"dimmed"}
            mt={{ base: 11, md: 0 }}
            style={{ viewTransitionName: "workspace-header" }}
          >
            Workspace
          </Text>
          <Title
            visibleFrom={"sm"}
            style={{ viewTransitionName: `workspace-title-${workspaceId}` }}
          >
            {workspace.name}
          </Title>
        </div>
        <div className={"flex flex-row self-start"}>
          <Menu>
            <Menu.Target>
              <Button
                variant={"light"}
                leftSection={<PlusIcon className={"h-5 w-5"} />}
                rightSection={<ChevronDownIcon className={"h-4 w-4"} />}
              >
                Create new
              </Button>
            </Menu.Target>

            <Menu.Dropdown>
              <Menu.Item
                leftSection={<ListTodoIcon className={"h-4 w-4"} />}
                onClick={() => openCreateListModal({ workspaceId })}
              >
                List
              </Menu.Item>
              <Menu.Item
                leftSection={<CreditCardIcon className={"h-4 w-4"} />}
                onClick={() => openCreateLoyaltyCardModal({ workspaceId })}
              >
                Loyalty card
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
          <ActionIcon
            color={"gray"}
            variant={"transparent"}
            className={"ml-3"}
            size={"lg"}
            aria-label={"Workspace settings"}
            onClick={() =>
              openWorkspaceSettingsModal({ workspaceId, userId: user.id })
            }
          >
            <SettingsIcon className={"h-5 w-5"} />
          </ActionIcon>
        </div>
      </div>
      <Title
        style={{ viewTransitionName: `workspace-title-${workspaceId}` }}
        className={"mt-1"}
        hiddenFrom={"sm"}
      >
        {workspace.name}
      </Title>
      <div className={"mt-3 flex"}>
        <Card className={"flex flex-row items-center justify-center"}>
          <Text className={"mr-2"}>Owner:</Text>
          <UserAvatar
            name={workspace.users.owner.name}
            image={workspace.users.owner.image}
          />
        </Card>
        {workspace.users.contributors.length > 0 && (
          <ContributorsCard contributors={workspace.users.contributors} />
        )}
      </div>
      <Section
        title={"Lists"}
        Icon={ListTodoIcon}
        transitionName={"list-header"}
      >
        {workspace.lists.length === 0 && "No lists yet"}
        {workspace.lists.map((list) => (
          <ListCard key={list.id} workspaceId={workspaceId} {...list} />
        ))}
      </Section>
      <Section title={"Loyalty cards"} Icon={WalletCardsIcon}>
        {workspace.loyaltyCards.length === 0 && "No loyalty cards yet"}
        {workspace.loyaltyCards.map((card) => (
          <LoyaltyCard card={card} workspaceId={workspaceId} key={card.id} />
        ))}
      </Section>
      <Section title={"Expense report"} Icon={ChartNoAxesColumnIcon}>
        <CardLink
          to={"/workspace/$workspaceId/expenses"}
          params={{ workspaceId }}
          maw={"20rem"}
          miw={"20rem"}
          withBorder
          radius={"md"}
          className={
            "mantine-focus-auto flex transform flex-row justify-between shadow-xs transition hover:scale-105 hover:cursor-pointer hover:shadow-md focus:scale-105"
          }
        >
          <Title order={5}>See your expenses</Title>
          <ArrowRightIcon />
        </CardLink>
      </Section>
    </>
  );
}

const LoyaltyCard = ({
  card,
  workspaceId,
}: {
  card: LoyaltyCardType;
  workspaceId: string;
}) => (
  <Card
    component={"button"}
    maw={"20rem"}
    miw={"20rem"}
    mah={"7rem"}
    mih={"7rem"}
    className={
      "mantine-focus-auto flex transform flex-col justify-between text-start shadow-xs transition hover:scale-105 hover:cursor-pointer hover:bg-(--mantine-color-dark-5) hover:shadow-md focus:scale-105"
    }
    withBorder
    onClick={() => openLoyaltyCardModal({ card, workspaceId })}
    radius="md"
  >
    <div className={"flex h-auto items-start justify-start"}>
      <ThemeIcon className={"mr-4 p-3"} size={"xl"} color={"dark.7"}>
        <CreditCardIcon size={30} />
      </ThemeIcon>
      <div className={"flex flex-col"}>
        <div className={"flex flex-row items-start"}>
          <StoreIcon className={"mt-1 mr-2 h-4 w-4 shrink-0"} />
          <Title order={4}>{card.store}</Title>
        </div>
        <Title order={5} c={"dimmed"}>
          {card.name}
        </Title>
      </div>
    </div>
  </Card>
);
