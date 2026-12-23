import { Button, Card, HoverCard, Select, Text, Title } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { CheckIcon, CircleQuestionMarkIcon } from "lucide-react";
import { menuQuery, workspacesQuery } from "~/lib/queries";
import { setDefaultWorkspace } from "~/server/functions/workspaces";

const toOptions = (workspaces: { id: string; name: string }[]) =>
  workspaces.map(({ id, name }) => ({ value: id, label: name }));

export const DefaultWorkspaceCard = () => (
  <Card className={"mt-5"}>
    <div className={"flex items-center"}>
      <Title order={5}>Default workspace</Title>
      <HoverCard withArrow position={"top"}>
        <HoverCard.Target>
          <CircleQuestionMarkIcon className={"ml-2 h-4 w-4"} />
        </HoverCard.Target>
        <HoverCard.Dropdown w={"24rem"} maw={"90vw"}>
          <Text>The workspace that gets its own shortcut in the header.</Text>
        </HoverCard.Dropdown>
      </HoverCard>
    </div>
    <DefaultWorkspaceForm />
  </Card>
);

const DefaultWorkspaceForm = () => {
  const { data: workspaces } = useSuspenseQuery(workspacesQuery);
  const { data: menu } = useSuspenseQuery(menuQuery);
  const form = useForm({
    initialValues: { workspaceId: menu.defaultWorkspaceId },
  });
  const { mutate, isPending } = useMutation({
    mutationFn: (values: typeof form.values) =>
      setDefaultWorkspace({ data: values }),
    onSuccess: (_data, values) => form.resetDirty(values),
  });

  return (
    <form
      className={"flex flex-col"}
      onSubmit={form.onSubmit((values) => mutate(values))}
    >
      <Select
        className={"mt-3"}
        placeholder={"None"}
        aria-label={"Default workspace"}
        clearable
        data={[
          {
            group: "Your workspaces",
            items: toOptions(workspaces.ownedWorkspaces),
          },
          {
            group: "Collaborating workspaces",
            items: toOptions(workspaces.collaboratingWorkspaces),
          },
        ]}
        {...form.getInputProps("workspaceId")}
      />
      <Button
        className={"mt-5 w-32 self-end"}
        leftSection={<CheckIcon />}
        disabled={!form.isDirty()}
        loading={isPending}
        type={"submit"}
      >
        Save
      </Button>
    </form>
  );
};
