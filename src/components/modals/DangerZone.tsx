import { Button, Text, Title } from "@mantine/core";
import { modals } from "@mantine/modals";
import type { LucideIcon } from "lucide-react";

export const DangerZone = ({
  title,
  description,
  action,
  Icon,
  isPending,
  confirmTitle,
  confirmText,
  onConfirm,
}: {
  title: string;
  description: string;
  action: string;
  Icon: LucideIcon;
  isPending: boolean;
  confirmTitle: string;
  confirmText: string;
  onConfirm: () => void;
}) => {
  const icon = <Icon className={"h-4 w-4"} />;

  return (
    <>
      <Title order={5} className={"mt-5"}>
        Danger zone
      </Title>
      <div
        className={
          "mt-1 flex flex-row items-center justify-between bg-(--mantine-color-red-light) p-3"
        }
      >
        <div>
          <Title order={6}>{title}</Title>
          <Text size={"md"}>{description}</Text>
        </div>
        <Button
          color={"red"}
          variant={"outline"}
          className={"ml-3 shrink-0"}
          loading={isPending}
          leftSection={icon}
          onClick={() =>
            modals.openConfirmModal({
              title: confirmTitle,
              children: <Text>{confirmText}</Text>,
              onConfirm,
              labels: {
                confirm: action.split(" ")[0] ?? action,
                cancel: "Cancel",
              },
              confirmProps: { color: "red", leftSection: icon },
            })
          }
        >
          {action}
        </Button>
      </div>
    </>
  );
};
