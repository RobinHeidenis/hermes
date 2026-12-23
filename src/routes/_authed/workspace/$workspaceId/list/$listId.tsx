import { ActionIcon } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { openCreateItemModal } from "~/components/modals/ItemModals";
import { ListPageContent } from "~/components/pages/list/ListPageContent";
import { listQuery } from "~/lib/queries";

export const Route = createFileRoute(
  "/_authed/workspace/$workspaceId/list/$listId",
)({
  loader: async ({ context, params }) => {
    await context.queryClient.query({
      ...listQuery(params.listId),
      staleTime: "static",
    });
  },
  remountDeps: ({ params }) => params,
  component: ListPage,
});

function ListPage() {
  const { user } = Route.useRouteContext();
  const { listId } = Route.useParams();
  const [isReordering, setIsReordering] = useState(false);
  const { data: list } = useQuery({
    ...listQuery(listId),
    enabled: !isReordering,
  });
  if (!list) return null;

  return (
    <>
      <div
        className={"flex w-full items-center justify-between sm:justify-center"}
      >
        <div className={"3xl:w-1/4 w-full sm:w-2/3 md:w-1/2"}>
          <ListPageContent
            list={list}
            userId={user.id}
            isReordering={isReordering}
            setIsReordering={setIsReordering}
          />
        </div>
      </div>
      {!isReordering && (
        <ActionIcon
          radius={"xl"}
          size={"xl"}
          className={"fixed right-8 bottom-8 z-99"}
          aria-label={"Add an item"}
          onClick={() => openCreateItemModal({ listId })}
        >
          <PlusIcon />
        </ActionIcon>
      )}
    </>
  );
}
