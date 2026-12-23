import { useLocalStorage } from "@mantine/hooks";
import { SwipeableListItem as ReactSwipeableListItem } from "react-swipeable-list";
import { isTemporaryItem } from "~/components/modals/ItemModals";
import { ListItemCard } from "~/components/pages/list/ListItemCard";
import { LeftActions } from "~/components/pages/list/swipeable/LeftActions";
import { RightActions } from "~/components/pages/list/swipeable/RightActions";
import type { ListItemProps } from "~/components/pages/list/UnifiedList";

export const SwipeableListItem = ({
  item,
  showLinkSpace,
  listId,
}: ListItemProps) => {
  const [hasCheckedItems] = useLocalStorage({
    key: "hasCheckedItems",
    defaultValue: false,
  });

  return (
    <ReactSwipeableListItem
      maxSwipe={1}
      threshold={0.2}
      className={"mb-2"}
      blockSwipe={isTemporaryItem(item)}
      leadingActions={
        <LeftActions
          itemChecked={item.checked}
          listId={listId}
          itemId={item.id}
        />
      }
      trailingActions={<RightActions listId={listId} itemId={item.id} />}
    >
      <ListItemCard
        item={item}
        listId={listId}
        showLinkSpace={showLinkSpace}
        showAnimation={!hasCheckedItems}
      />
    </ReactSwipeableListItem>
  );
};
