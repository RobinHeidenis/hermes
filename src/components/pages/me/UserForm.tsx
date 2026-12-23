import { Avatar, Button, TextInput } from "@mantine/core";
import type { UseFormReturnType } from "@mantine/form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { AtSignIcon, CheckIcon, UserIcon } from "lucide-react";
import type { z } from "zod";
import { userQuery } from "~/lib/queries";
import type { updateUserSchema } from "~/schemas/auth";
import { updateUser } from "~/server/functions/auth";

type UserFields = z.infer<typeof updateUserSchema>;

export const UserForm = ({
  form,
  image,
}: {
  form: UseFormReturnType<UserFields>;
  image: string | null;
}) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: (data: UserFields) => updateUser({ data }),
    onSuccess: async (_data, values) => {
      form.resetDirty(values);
      await queryClient.invalidateQueries(userQuery);
      await router.invalidate();
    },
  });

  return (
    <form
      onSubmit={form.onSubmit((values) => mutate(values))}
      className={"flex flex-col"}
    >
      <Avatar
        src={image}
        name={form.values.name}
        alt={"Profile picture"}
        className={"self-center"}
        size={128}
        radius={"md"}
      />
      <TextInput
        label="Username"
        placeholder={"DrFractum"}
        leftSectionPointerEvents={"none"}
        leftSection={<UserIcon className={"h-4 w-4"} />}
        className={"mt-2"}
        {...form.getInputProps("name")}
      />
      <TextInput
        label={"Email"}
        leftSectionPointerEvents={"none"}
        leftSection={<AtSignIcon className={"h-4 w-4"} />}
        className={"mt-2"}
        {...form.getInputProps("email")}
      />
      <Button
        className={"mt-5 w-32 self-end"}
        leftSection={<CheckIcon />}
        type={"submit"}
        disabled={!form.isDirty() || !form.isValid()}
        loading={isPending}
      >
        Save
      </Button>
    </form>
  );
};
