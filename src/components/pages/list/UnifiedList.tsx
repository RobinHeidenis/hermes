import { Title } from "@mantine/core";
import { CheckIcon } from "lucide-react";
import { SortableListItem } from "~/components/pages/list/sortable/SortableListItem";
import { SortingListWrapper } from "~/components/pages/list/sortable/SortingListWrapper";
import { SwipeableListItem } from "~/components/pages/list/swipeable/SwipeableListItem";
import { SwipeableListWrapper } from "~/components/pages/list/swipeable/SwipeableListWrapper";
import type { ListItem } from "~/lib/types";

export interface ListItemProps {
  item: ListItem;
  showLinkSpace: boolean;
  listId: string;
}

export const UnifiedList = ({
  items,
  listId,
  onReorder,
  isReordering,
}: {
  items: ListItem[];
  listId: string;
  onReorder: () => void;
  isReordering: boolean;
}) => {
  const showLinkSpace = items.some((item) => item.externalUrl);

  if (isReordering) {
    return (
      <SortingListWrapper listId={listId} onReorder={onReorder}>
        {items.map((item, index) => (
          <SortableListItem
            key={item.id}
            item={item}
            showLinkSpace={showLinkSpace}
            listId={listId}
            index={index}
          />
        ))}
      </SortingListWrapper>
    );
  }

  const checkedItems = items.filter((item) => item.checked);
  const renderItem = (item: ListItem) => (
    <SwipeableListItem
      key={item.id}
      item={item}
      showLinkSpace={showLinkSpace}
      listId={listId}
    />
  );

  return (
    <SwipeableListWrapper>
      {items.filter((item) => !item.checked).map(renderItem)}
      {checkedItems.length > 0 && (
        <div className={"flex items-center py-2"}>
          <CheckIcon className={"mr-2 h-5 w-5"} />
          <Title order={4}>Checked items</Title>
        </div>
      )}
      {checkedItems.map(renderItem)}
    </SwipeableListWrapper>
  );
};
