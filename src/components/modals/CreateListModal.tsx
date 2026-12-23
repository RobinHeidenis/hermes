import { modals } from "@mantine/modals";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { NameForm } from "~/components/modals/NameForm";
import { createListSchema } from "~/schemas/list";
import { createList } from "~/server/functions/lists";

const nameSchema = createListSchema.pick({ name: true });

const CreateListModal = ({ workspaceId }: { workspaceId: string }) => {
  const navigate = useNavigate();
  const { mutate, isPending } = useMutation({
    mutationFn: (name: string) => createList({ data: { name, workspaceId } }),
    onSuccess: ({ id }) =>
      navigate({
        to: "/workspace/$workspaceId/list/$listId",
        params: { workspaceId, listId: id },
      }),
  });

  return (
    <NameForm
      schema={nameSchema}
      placeholder={"Groceries"}
      isPending={isPending}
      onSubmit={mutate}
    />
  );
};

export const openCreateListModal = (props: { workspaceId: string }) =>
  modals.open({
    title: "Create a new list",
    children: <CreateListModal {...props} />,
  });
