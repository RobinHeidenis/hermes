import { Draggable } from "@hello-pangea/dnd";
import { ListItemCard } from "~/components/pages/list/ListItemCard";
import type { ListItemProps } from "~/components/pages/list/UnifiedList";

export const SortableListItem = ({
  item,
  showLinkSpace,
  listId,
  index,
}: ListItemProps & { index: number }) => (
  <Draggable draggableId={item.id} index={index}>
    {(provided) => (
      <div
        ref={provided.innerRef}
        {...provided.draggableProps}
        className={"mb-2"}
      >
        <ListItemCard
          listId={listId}
          item={item}
          showLinkSpace={showLinkSpace}
          sortable
          handleProps={provided.dragHandleProps}
        />
      </div>
    )}
  </Draggable>
);
