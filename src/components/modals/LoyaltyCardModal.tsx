import { Button, Code, Text, Title } from "@mantine/core";
import { modals } from "@mantine/modals";
import { useMutation } from "@tanstack/react-query";
import { PencilIcon, StoreIcon, Trash2Icon } from "lucide-react";
import Barcode from "react-barcode";
import QRCode from "react-qr-code";
import { openEditLoyaltyCardModal } from "~/components/modals/LoyaltyCardForm";
import type { LoyaltyCard } from "~/lib/types";
import { deleteLoyaltyCard } from "~/server/functions/loyaltyCards";

export const LOYALTY_CARD_MODAL = "LoyaltyCardModal";

const LoyaltyCardModal = ({
  workspaceId,
  card,
  hideButtons,
  isMobile,
}: {
  workspaceId: string;
  card: LoyaltyCard;
  hideButtons?: boolean;
  isMobile: boolean;
}) => {
  const { mutate, isPending } = useMutation({
    mutationFn: () => deleteLoyaltyCard({ data: { loyaltyCardId: card.id } }),
    onSuccess: () => modals.closeAll(),
  });

  const confirmDelete = () =>
    modals.openConfirmModal({
      title: "Delete loyalty card?",
      children: (
        <Text>
          Are you sure you want to delete your loyalty card for
          <Code className={"mr-1 ml-1"}>{card.store}</Code>called
          <Code className={"ml-1"}>{card.name}</Code>? This action cannot be
          undone!
        </Text>
      ),
      labels: { confirm: "Delete", cancel: "Cancel" },
      confirmProps: {
        leftSection: <Trash2Icon className={"h-4 w-4"} />,
        color: "red",
      },
      onConfirm: mutate,
    });

  return (
    <div
      className={`flex flex-col items-center ${isMobile ? "" : "px-16 pb-16"}`}
    >
      <Title order={3} className={"text-center"}>
        <StoreIcon className={"mr-2 mb-1.5 inline-block h-5 w-5"} />
        {card.store}
      </Title>
      <Title order={4} c={"dimmed"}>
        {card.name}
      </Title>
      <div className={"mt-5 flex justify-center bg-white p-5"}>
        {card.isQR ? (
          <QRCode value={card.barcode} level={"L"} size={128} />
        ) : (
          <Barcode value={card.barcode} format={"EAN13"} />
        )}
      </div>
      {hideButtons ? (
        <Text c={"dimmed"} size={"xs"} className={"mt-3"}>
          Loyalty card can be edited on the workspace page
        </Text>
      ) : (
        <div
          className={"mt-5 flex w-full flex-row items-center justify-center"}
        >
          <Button
            leftSection={<Trash2Icon className={"h-4 w-4"} />}
            loading={isPending}
            onClick={confirmDelete}
            color={"red"}
            className={"w-28"}
          >
            Delete
          </Button>
          <Button
            leftSection={<PencilIcon className={"h-4 w-4"} />}
            onClick={() => {
              modals.closeAll();
              openEditLoyaltyCardModal({ workspaceId, card });
            }}
            className={"ml-10 w-28"}
          >
            Edit
          </Button>
        </div>
      )}
    </div>
  );
};

export const openLoyaltyCardModal = ({
  onClose,
  ...props
}: {
  card: LoyaltyCard;
  workspaceId: string;
  onClose?: () => void;
  hideButtons?: boolean;
}) => {
  const isMobile = matchMedia("(max-width: 50em)").matches;

  modals.open({
    modalId: LOYALTY_CARD_MODAL,
    children: <LoyaltyCardModal {...props} isMobile={isMobile} />,
    size: "auto",
    centered: !isMobile,
    fullScreen: isMobile,
    transitionProps: isMobile ? { transition: "slide-up" } : {},
    padding: isMobile ? "xs" : "xl",
    onClose,
  });
};
