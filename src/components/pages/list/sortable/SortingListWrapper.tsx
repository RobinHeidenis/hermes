import { DragDropContext, Droppable, type DropResult } from "@hello-pangea/dnd";
import { useQueryClient } from "@tanstack/react-query";
import type { PropsWithChildren } from "react";
import { listQuery } from "~/lib/queries";

export const SortingListWrapper = ({
  children,
  listId,
  onReorder,
}: PropsWithChildren<{ listId: string; onReorder: () => void }>) => {
  const queryClient = useQueryClient();

  const handleDragEnd = ({ source, destination }: DropResult) => {
    if (!destination || destination.index === source.index) return;

    queryClient.setQueryData(listQuery(listId).queryKey, (list) => {
      const moved = list?.items[source.index];
      if (!list || !moved) return list;
      return {
        ...list,
        items: list.items
          .toSpliced(source.index, 1)
          .toSpliced(destination.index, 0, moved),
      };
    });
    onReorder();
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <Droppable droppableId={"list"}>
        {(provided) => (
          <div ref={provided.innerRef} {...provided.droppableProps}>
            {children}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
};
