import { Text, ThemeIcon, Title } from "@mantine/core";
import { ListIcon, StoreIcon, UserIcon } from "lucide-react";
import { CardLink } from "~/components/navigation/links";
import { pluralize } from "~/lib/format";

export const WorkspaceCard = ({
  id,
  name,
  users,
  lists,
}: {
  id: string;
  name: string;
  users: number;
  lists: number;
}) => (
  <CardLink
    to={"/workspace/$workspaceId"}
    params={{ workspaceId: id }}
    maw={"20rem"}
    miw={"20rem"}
    mah={"10rem"}
    mih={"10rem"}
    className={
      "mantine-focus-auto flex transform flex-col justify-between shadow-xs transition hover:scale-105 hover:bg-(--mantine-color-dark-5) hover:shadow-md focus:scale-105"
    }
    withBorder
    radius="md"
  >
    <div className={"flex h-auto items-start justify-start"}>
      <ThemeIcon className={"mr-4 p-3"} size={"xl"} color={"dark.7"}>
        <StoreIcon size={30} />
      </ThemeIcon>
      <Title
        order={4}
        style={{ viewTransitionName: `workspace-title-${id}` }}
        className={"line-clamp-3 [overflow-wrap:anywhere] text-ellipsis"}
      >
        {name}
      </Title>
    </div>
    <div className={"flex items-center"}>
      <UserIcon className={"mr-1 h-5 w-5"} />
      <Text>{pluralize(users, "user")}</Text>
      <Text className={"mr-2 ml-2"} span>
        •
      </Text>
      <ListIcon className={"mr-1 h-5 w-5"} />
      <Text>{pluralize(lists, "list")}</Text>
    </div>
  </CardLink>
);
