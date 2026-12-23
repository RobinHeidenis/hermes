import { modals } from "@mantine/modals";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { NameForm } from "~/components/modals/NameForm";
import { createWorkspaceSchema } from "~/schemas/workspace";
import { createWorkspace } from "~/server/functions/workspaces";

const CreateWorkspaceModal = () => {
  const navigate = useNavigate();
  const { mutate, isPending } = useMutation({
    mutationFn: (name: string) => createWorkspace({ data: { name } }),
    onSuccess: ({ id }) =>
      navigate({
        to: "/workspace/$workspaceId",
        params: { workspaceId: id },
      }),
  });

  return (
    <NameForm
      schema={createWorkspaceSchema}
      placeholder={"My household"}
      isPending={isPending}
      onSubmit={mutate}
    />
  );
};

export const openCreateWorkspaceModal = () =>
  modals.open({
    title: "Create a new workspace",
    children: <CreateWorkspaceModal />,
  });
