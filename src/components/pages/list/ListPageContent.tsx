import { Button, Image, Text, Title } from "@mantine/core";
import { modals } from "@mantine/modals";
import { useMutation } from "@tanstack/react-query";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { CheckIcon, CreditCardIcon } from "lucide-react";
import { useEffect, useState } from "react";
import {
  LOYALTY_CARD_MODAL,
  openLoyaltyCardModal,
} from "~/components/modals/LoyaltyCardModal";
import { ListMenu } from "~/components/pages/list/ListMenu";
import { UnifiedList } from "~/components/pages/list/UnifiedList";
import type { List } from "~/lib/types";
import { reorderItems } from "~/server/functions/lists";

const LOYALTY_CARD_HASH = "loyaltyCard";

const useLoyaltyCardFromHash = ({
  defaultLoyaltyCard: card,
  workspaceId,
}: List) => {
  const navigate = useNavigate();
  const isOpen = useLocation({
    select: ({ hash }) => hash === LOYALTY_CARD_HASH,
  });

  useEffect(() => {
    if (!isOpen || !card) return;

    let closedByNavigation = false;
    openLoyaltyCardModal({
      card,
      workspaceId,
      hideButtons: true,
      onClose: () => {
        if (closedByNavigation) return;
        void navigate({
          to: ".",
          hash: "",
          replace: true,
          resetScroll: false,
          viewTransition: false,
        });
      },
    });

    return () => {
      closedByNavigation = true;
      modals.close(LOYALTY_CARD_MODAL);
    };
  }, [isOpen, card, workspaceId, navigate]);

  return () =>
    navigate({
      to: ".",
      hash: LOYALTY_CARD_HASH,
      resetScroll: false,
      viewTransition: false,
    });
};

export const ListPageContent = ({
  list,
  isReordering,
  setIsReordering,
  userId,
}: {
  list: List;
  isReordering: boolean;
  setIsReordering: (isReordering: boolean) => void;
  userId: string;
}) => {
  const [hasReordered, setHasReordered] = useState(false);
  const showLoyaltyCard = useLoyaltyCardFromHash(list);

  const { mutate, isPending } = useMutation({
    mutationFn: () =>
      reorderItems({
        data: { listId: list.id, itemIds: list.items.map(({ id }) => id) },
      }),
    onSuccess: () => {
      setHasReordered(false);
      setIsReordering(false);
    },
  });

  return (
    <div>
      <div className={"flex justify-between"}>
        <div>
          <Text
            c={"dimmed"}
            mt={{ base: 11, md: 0 }}
            style={{ viewTransitionName: "list-header" }}
          >
            List
          </Text>
          <Title
            visibleFrom={"sm"}
            style={{ viewTransitionName: `list-title-${list.id}` }}
          >
            {list.name}
          </Title>
        </div>
        <div className={"flex"}>
          {isReordering ? (
            <Button
              variant={"light"}
              leftSection={<CheckIcon />}
              loading={isPending}
              onClick={() => (hasReordered ? mutate() : setIsReordering(false))}
            >
              Done
            </Button>
          ) : (
            list.defaultLoyaltyCard && (
              <Button
                variant={"light"}
                color={"green"}
                leftSection={<CreditCardIcon className={"h-4 w-4"} />}
                onClick={showLoyaltyCard}
              >
                Store card
              </Button>
            )
          )}
          <ListMenu
            listId={list.id}
            hasItems={list.items.length > 0}
            hasCheckedItems={list.items.some((item) => item.checked)}
            workspaceId={list.workspaceId}
            currentUserIsOwner={userId === list.workspace.ownerId}
            setIsReordering={setIsReordering}
          />
        </div>
      </div>
      <Title
        hiddenFrom={"sm"}
        style={{ viewTransitionName: `list-title-${list.id}` }}
        className={"mt-1"}
      >
        {list.name}
      </Title>
      {list.items.length === 0 ? (
        <div className={"mt-10 flex flex-col items-center"}>
          <Image src={"/no_data.svg"} alt={""} className={"h-80 w-80"} />
          <Title order={3} className={"mt-12"}>
            No items
          </Title>
          <Text className={"mt-5 text-center"}>
            This list is empty. Add items by clicking the plus button
          </Text>
        </div>
      ) : (
        <div className={"mt-4"}>
          <UnifiedList
            items={list.items}
            listId={list.id}
            onReorder={() => setHasReordered(true)}
            isReordering={isReordering}
          />
        </div>
      )}
    </div>
  );
};
