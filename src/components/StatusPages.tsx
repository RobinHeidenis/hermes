import { Button, Center, Loader, Stack, Text, Title } from "@mantine/core";
import { type ErrorComponentProps, useRouter } from "@tanstack/react-router";
import { ButtonLink } from "~/components/navigation/links";

export const LoadingPage = () => (
  <Center className={"h-[calc(100dvh-136px)]"}>
    <Loader />
  </Center>
);

export const NotFoundPage = () => (
  <Center className={"h-[calc(100dvh-136px)]"}>
    <Stack align={"center"}>
      <Title order={2}>Page not found</Title>
      <ButtonLink to={"/workspace"}>Go to your workspaces</ButtonLink>
    </Stack>
  </Center>
);

export const ErrorPage = ({ error }: ErrorComponentProps) => {
  const router = useRouter();
  return (
    <Center className={"h-[calc(100dvh-136px)]"}>
      <Stack align={"center"}>
        <Title order={2}>Something went wrong</Title>
        <Text c={"dimmed"}>
          {error instanceof Error ? error.message : String(error)}
        </Text>
        <Button onClick={() => router.invalidate()}>Try again</Button>
        <ButtonLink to={"/workspace"} variant={"light"}>
          Go to your workspaces
        </ButtonLink>
      </Stack>
    </Center>
  );
};
