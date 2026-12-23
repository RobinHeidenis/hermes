import { Text, ThemeIcon, Title } from "@mantine/core";
import { ListTodoIcon, StretchHorizontalIcon } from "lucide-react";
import { CardLink } from "~/components/navigation/links";
import { pluralize } from "~/lib/format";

export const ListCard = ({
  workspaceId,
  id,
  name,
  itemCount,
}: {
  workspaceId: string;
  id: string;
  name: string;
  itemCount: number;
}) => (
  <CardLink
    to={"/workspace/$workspaceId/list/$listId"}
    params={{ workspaceId, listId: id }}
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
        <ListTodoIcon size={30} />
      </ThemeIcon>
      <Title
        order={4}
        style={{ viewTransitionName: `list-title-${id}` }}
        className={"line-clamp-3 [overflow-wrap:anywhere] text-ellipsis"}
      >
        {name}
      </Title>
    </div>
    <div className={"flex items-center"}>
      <StretchHorizontalIcon className={"mr-1 h-5 w-5"} />
      <Text>{pluralize(itemCount, "item")}</Text>
    </div>
  </CardLink>
);
