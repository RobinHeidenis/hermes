import { useLocalStorage } from "@mantine/hooks";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckIcon, UndoIcon } from "lucide-react";
import { LeadingActions, SwipeAction } from "react-swipeable-list";
import { listQuery, updateOptimistically } from "~/lib/queries";
import { checkItem } from "~/server/functions/lists";

export const LeftActions = ({
  itemChecked,
  itemId,
  listId,
}: {
  itemChecked: boolean;
  itemId: string;
  listId: string;
}) => {
  const queryClient = useQueryClient();
  const [, setHasCheckedItems] = useLocalStorage({
    key: "hasCheckedItems",
    defaultValue: false,
  });

  const { mutate } = useMutation({
    mutationFn: (checked: boolean) => checkItem({ data: { itemId, checked } }),
    onMutate: (checked) => {
      setHasCheckedItems(true);
      return updateOptimistically(queryClient, listQuery(listId), (list) => ({
        ...list,
        items: list.items.map((item) =>
          item.id === itemId ? { ...item, checked } : item,
        ),
      }));
    },
    onError: (_error, _checked, result) => result?.rollback(),
  });

  return (
    <LeadingActions>
      <SwipeAction onClick={() => mutate(!itemChecked)}>
        <div
          className={`flex h-full flex-col justify-center! ${
            itemChecked ? "bg-yellow-700" : "bg-green-800"
          } pl-5`}
        >
          <div className={"flex w-fit flex-col items-center"}>
            {itemChecked ? <UndoIcon /> : <CheckIcon className={"h-7 w-7"} />}
            {itemChecked ? "Undo" : "Check"}
          </div>
        </div>
      </SwipeAction>
    </LeadingActions>
  );
};
