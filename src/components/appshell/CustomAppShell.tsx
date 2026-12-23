import {
  AppShell,
  Avatar,
  Burger,
  Group,
  Image,
  Menu,
  NavLink,
  ScrollArea,
  Text,
  Title,
  UnstyledButton,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "@tanstack/react-router";
import {
  ChartNoAxesColumnIcon,
  ChevronRight,
  CreditCardIcon,
  HomeIcon,
  LayoutDashboardIcon,
  ListTodoIcon,
  LogOutIcon,
  StoreIcon,
  UserIcon,
} from "lucide-react";
import type { PropsWithChildren } from "react";
import { openLoyaltyCardModal } from "~/components/modals/LoyaltyCardModal";
import { MenuLink } from "~/components/navigation/links";
import { SignOutForm } from "~/components/navigation/SignOutForm";
import { menuQuery } from "~/lib/queries";
import type { User } from "~/lib/types";

const icon = "h-4 w-4";
const exact = { exact: true };

export const CustomAppShell = ({
  children,
  user,
}: PropsWithChildren<{ user: User | null }>) => {
  const { workspaceId } = useParams({ strict: false });
  const [opened, { toggle, close }] = useDisclosure();
  const { data: menu } = useQuery({ ...menuQuery, enabled: !!user });

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{
        width: 300,
        breakpoint: "md",
        collapsed: { desktop: false, mobile: !opened },
      }}
      padding="md"
    >
      <AppShell.Header
        pl={"sm"}
        className={"flex flex-row items-center justify-between"}
      >
        <Burger
          opened={opened}
          onClick={toggle}
          hiddenFrom="md"
          size="sm"
          aria-label={"Toggle navigation"}
        />
        <Group justify={"space-between"} className={"flex items-center"}>
          <Link
            to={"/workspace"}
            className={"flex items-center rounded-md px-2 py-1"}
          >
            <Image
              src={"/logo.png"}
              width={80}
              height={80}
              className={"mr-2 w-16"}
              alt={""}
            />
            <Title>Hermes</Title>
          </Link>
          <Group ml="xl" gap={0} visibleFrom={"md"}>
            {menu?.defaultWorkspaceId && (
              <MenuLink
                to={"/workspace/$workspaceId"}
                params={{ workspaceId: menu.defaultWorkspaceId }}
                activeOptions={exact}
                label={"Default workspace"}
                className={"mr-2 w-fit"}
                leftSection={<HomeIcon className={icon} />}
              />
            )}
            <MenuLink
              to={"/workspace"}
              activeOptions={exact}
              label={"Workspaces"}
              className={"w-fit"}
              leftSection={<StoreIcon className={icon} />}
            />
          </Group>
        </Group>

        {user ? (
          <Menu zIndex={400}>
            <Menu.Target>
              <UnstyledButton
                className={
                  "mr-5 flex items-center rounded-md p-2 hover:bg-(--mantine-color-default-hover)"
                }
              >
                <Avatar src={user.image} />
                <Text visibleFrom={"sm"} className={"ml-3"}>
                  {user.name}
                </Text>
              </UnstyledButton>
            </Menu.Target>

            <Menu.Dropdown>
              <Menu.Label className={"flex items-center"}>
                <Avatar src={user.image} className={"mr-3"} />
                <div>
                  <Text c={"white"}>{user.name}</Text>
                  {user.email}
                </div>
              </Menu.Label>
              <Menu.Divider />
              <Menu.Item
                leftSection={<UserIcon className={"h-4 w-4"} />}
                renderRoot={(props) => <Link to={"/me"} {...props} />}
              >
                Profile
              </Menu.Item>
              <Menu.Item
                leftSection={<LayoutDashboardIcon className={"h-4 w-4"} />}
                renderRoot={(props) => <Link to={"/workspace"} {...props} />}
              >
                Workspaces
              </Menu.Item>
              <Menu.Divider />
              <SignOutForm>
                <Menu.Item
                  color="red"
                  leftSection={<LogOutIcon className={"h-4 w-4"} />}
                  type={"submit"}
                >
                  Sign out
                </Menu.Item>
              </SignOutForm>
            </Menu.Dropdown>
          </Menu>
        ) : (
          <div />
        )}
      </AppShell.Header>

      <AppShell.Navbar p="sm" px={4}>
        {user && (
          <>
            <AppShell.Section className={"mb-3 w-full"}>
              <Link
                to={"/me"}
                onClick={close}
                className={
                  "flex w-full items-center justify-between rounded-md px-3 py-2"
                }
                activeProps={{
                  className:
                    "bg-(--mantine-primary-color-light) text-(--mantine-primary-color-light-color) hover:bg-(--mantine-primary-color-light-hover)",
                }}
                inactiveProps={{
                  className: "hover:bg-(--mantine-color-default-hover)",
                }}
              >
                <Group>
                  <Avatar src={user.image} radius={"xl"} />
                  <div className={"flex flex-col"}>
                    <Text size="md" fw={500}>
                      {user.name}
                    </Text>
                    <Text c="dimmed" size={"xs"}>
                      {user.email}
                    </Text>
                  </div>
                </Group>
                <ChevronRight className={"h-5 w-5 text-gray-400"} />
              </Link>
            </AppShell.Section>
            <AppShell.Section className={"ml-3"}>
              Where do you want to go?
            </AppShell.Section>
            <MenuLink
              to={"/workspace"}
              activeOptions={exact}
              onClick={close}
              label={"Workspaces overview"}
              leftSection={<StoreIcon className={icon} />}
            />
            <AppShell.Section grow component={ScrollArea} className={"mb-10"}>
              {menu?.workspaces.map((workspace) => {
                const isCurrent = workspace.id === workspaceId;
                return (
                  <NavLink
                    className={"flex items-center rounded-md"}
                    key={`${workspace.id}-${isCurrent}`}
                    component={"button"}
                    leftSection={<StoreIcon className={"h-4 w-4"} />}
                    label={workspace.name}
                    defaultOpened={isCurrent}
                    active={isCurrent}
                  >
                    <MenuLink
                      to={"/workspace/$workspaceId"}
                      params={{ workspaceId: workspace.id }}
                      activeOptions={exact}
                      onClick={close}
                      leftSection={<HomeIcon className={"h-4 w-4"} />}
                      label={"Workspace"}
                    />
                    <MenuHeading>Lists</MenuHeading>
                    {workspace.lists.map((list) => (
                      <MenuLink
                        key={list.id}
                        to={"/workspace/$workspaceId/list/$listId"}
                        params={{ workspaceId: workspace.id, listId: list.id }}
                        onClick={close}
                        leftSection={<ListTodoIcon className={"h-4 w-4"} />}
                        label={list.name}
                      />
                    ))}
                    <MenuHeading>Loyalty cards</MenuHeading>
                    {workspace.loyaltyCards.map((card) => (
                      <NavLink
                        key={card.id}
                        component={"button"}
                        className={"flex items-center rounded-md"}
                        leftSection={<CreditCardIcon className={"h-4 w-4"} />}
                        label={card.name}
                        onClick={() => {
                          close();
                          openLoyaltyCardModal({
                            card,
                            workspaceId: workspace.id,
                          });
                        }}
                      />
                    ))}
                    <MenuHeading>Expenses</MenuHeading>
                    <MenuLink
                      to={"/workspace/$workspaceId/expenses"}
                      params={{ workspaceId: workspace.id }}
                      onClick={close}
                      leftSection={
                        <ChartNoAxesColumnIcon className={"h-4 w-4"} />
                      }
                      label={"Expense overview"}
                    />
                  </NavLink>
                );
              })}
            </AppShell.Section>
            <AppShell.Section>
              <SignOutForm>
                <NavLink
                  leftSection={<LogOutIcon className={"h-4 w-4"} />}
                  label={"Sign out"}
                  component={"button"}
                  className={
                    "self-end text-red-500 hover:bg-(--mantine-color-red-light-hover)"
                  }
                  type={"submit"}
                />
              </SignOutForm>
            </AppShell.Section>
          </>
        )}
      </AppShell.Navbar>

      <AppShell.Main>{children}</AppShell.Main>
    </AppShell>
  );
};

const MenuHeading = ({ children }: PropsWithChildren) => (
  <Text className={"mt-2 mb-1 ml-3"} size={"sm"} fw={700}>
    {children}
  </Text>
);
