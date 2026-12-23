import { Collapse, Flex, Title, UnstyledButton } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { ChevronDownIcon, type LucideIcon } from "lucide-react";
import type { PropsWithChildren } from "react";

export const Section = ({
  title,
  Icon,
  transitionName,
  children,
}: PropsWithChildren<{
  title: string;
  Icon: LucideIcon;
  transitionName?: string;
}>) => {
  const [opened, { toggle }] = useDisclosure(true);
  return (
    <>
      <UnstyledButton
        className={
          "mt-3 flex w-full items-center justify-center md:justify-start"
        }
        aria-expanded={opened}
        onClick={toggle}
      >
        <Icon className={"mr-2"} />
        <Title order={2} style={{ viewTransitionName: transitionName }}>
          {title}
        </Title>
        <ChevronDownIcon
          className={`ml-3 h-5 w-5 transition-all ${
            opened ? "rotate-180" : "rotate-0"
          }`}
        />
      </UnstyledButton>
      <Collapse expanded={opened}>
        <Flex
          gap={30}
          className={"mt-5 flex-wrap justify-center md:justify-start"}
        >
          {children}
        </Flex>
      </Collapse>
    </>
  );
};
