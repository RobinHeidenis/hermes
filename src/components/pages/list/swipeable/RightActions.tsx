import { useMutation, useQueryClient } from "@tanstack/react-query";
import { TrashIcon } from "lucide-react";
import { SwipeAction, TrailingActions } from "react-swipeable-list";
import { listQuery, updateOptimistically } from "~/lib/queries";
import { deleteItem } from "~/server/functions/lists";

export const RightActions = ({
  listId,
  itemId,
}: {
  listId: string;
  itemId: string;
}) => {
  const queryClient = useQueryClient();
  const { mutate } = useMutation({
    mutationFn: () => deleteItem({ data: { itemId } }),
    onMutate: () =>
      updateOptimistically(queryClient, listQuery(listId), (list) => ({
        ...list,
        items: list.items.filter((item) => item.id !== itemId),
      })),
    onError: (_error, _variables, result) => result?.rollback(),
  });

  return (
    <TrailingActions>
      <SwipeAction destructive onClick={() => mutate()}>
        <div
          className={
            "flex h-full flex-col items-end justify-center! bg-red-700 pr-5"
          }
        >
          <div className={"flex w-fit flex-col items-center"}>
            <TrashIcon />
            Delete
          </div>
        </div>
      </SwipeAction>
    </TrailingActions>
  );
};
