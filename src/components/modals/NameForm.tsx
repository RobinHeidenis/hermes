import { Button, TextInput } from "@mantine/core";
import { schemaResolver, useForm } from "@mantine/form";
import { PlusIcon } from "lucide-react";
import type { z } from "zod";

export const NameForm = ({
  schema,
  placeholder,
  isPending,
  onSubmit,
}: {
  schema: z.ZodObject<{ name: z.ZodString }>;
  placeholder: string;
  isPending: boolean;
  onSubmit: (name: string) => void;
}) => {
  const form = useForm({
    initialValues: { name: "" },
    validate: schemaResolver(schema, { sync: true }),
  });

  return (
    <form
      onSubmit={form.onSubmit(({ name }) => onSubmit(name))}
      className={"flex flex-col"}
    >
      <TextInput
        label={"Name"}
        placeholder={placeholder}
        data-autofocus
        {...form.getInputProps("name")}
      />
      <Button
        type={"submit"}
        className={"mt-5 self-end"}
        disabled={!form.isValid()}
        loading={isPending}
        leftSection={<PlusIcon className={"h-4 w-4"} />}
      >
        Create
      </Button>
    </form>
  );
};
