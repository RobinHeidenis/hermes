import type { DraggableProvidedDragHandleProps } from "@hello-pangea/dnd";
import { ActionIcon, Card, Loader, Text } from "@mantine/core";
import { GripVerticalIcon, LinkIcon, PencilIcon } from "lucide-react";
import {
  isTemporaryItem,
  openEditItemModal,
} from "~/components/modals/ItemModals";
import { formatPrice } from "~/lib/format";
import type { ListItem } from "~/lib/types";

export const ListItemCard = ({
  item,
  listId,
  sortable,
  showLinkSpace,
  handleProps,
  showAnimation,
}: {
  item: ListItem;
  listId: string;
  sortable?: boolean;
  showLinkSpace?: boolean;
  handleProps?: DraggableProvidedDragHandleProps | null | undefined;
  showAnimation?: boolean;
}) => {
  const isTemporary = isTemporaryItem(item);
  const isCrossedOut = item.checked && !sortable;

  return (
    <Card
      className={`${
        showAnimation ? "slide-animation" : ""
      } flex w-full flex-row justify-between`}
      bg={isTemporary ? "dark.4" : isCrossedOut ? "dark.8" : "dark.6"}
    >
      <div className={"flex flex-row items-center"}>
        {isTemporary ? (
          <Loader color={"white"} size={"xs"} className={"mr-5"} />
        ) : (
          item.externalUrl && (
            <ActionIcon
              component={"a"}
              href={item.externalUrl}
              target={"_blank"}
              rel={"noreferrer"}
              tabIndex={-1}
              aria-label={`Open link for ${item.name}`}
              variant={"transparent"}
              color={"gray"}
              className={"mr-3"}
            >
              <LinkIcon className={"h-4 w-4"} />
            </ActionIcon>
          )
        )}
        <div className={`flex flex-col ${showLinkSpace ? "first:ml-10" : ""}`}>
          <Text td={isCrossedOut ? "line-through" : ""}>{item.name}</Text>
          <Text c={"dimmed"}>{item.quantity}</Text>
        </div>
      </div>
      <div className={"flex items-center"}>
        {item.price !== null && <Text fw={500}>{formatPrice(item.price)}</Text>}
        {sortable ? (
          <div {...handleProps}>
            <GripVerticalIcon className={"ml-5 cursor-move touch-none"} />
          </div>
        ) : (
          <ActionIcon
            variant={"transparent"}
            color={"white"}
            className={"ml-3"}
            disabled={isTemporary}
            aria-label={`Edit ${item.name}`}
            onClick={() => openEditItemModal({ listId, item })}
          >
            <PencilIcon className={"h-4 w-4"} />
          </ActionIcon>
        )}
      </div>
    </Card>
  );
};
