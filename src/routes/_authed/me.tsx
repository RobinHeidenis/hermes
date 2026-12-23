import { Card, Grid, Text, Title } from "@mantine/core";
import { schemaResolver, useForm } from "@mantine/form";
import { createFileRoute } from "@tanstack/react-router";
import { DefaultWorkspaceCard } from "~/components/pages/me/DefaultWorkspaceCard";
import { UserCardPreview } from "~/components/pages/me/UserCardPreview";
import { UserForm } from "~/components/pages/me/UserForm";
import { menuQuery, workspacesQuery } from "~/lib/queries";
import { updateUserSchema } from "~/schemas/auth";

export const Route = createFileRoute("/_authed/me")({
  loader: async ({ context: { queryClient } }) => {
    await Promise.all([
      queryClient.query({ ...menuQuery, staleTime: "static" }),
      queryClient.query({ ...workspacesQuery, staleTime: "static" }),
    ]);
  },
  component: ProfilePage,
});

function ProfilePage() {
  const { user } = Route.useRouteContext();
  const form = useForm({
    initialValues: { name: user.name, email: user.email ?? "" },
    validateInputOnBlur: true,
    validate: schemaResolver(updateUserSchema, { sync: true }),
  });

  return (
    <div className={"flex flex-col items-center"}>
      <div className={"3xl:w-1/3"}>
        <Title>Your profile</Title>
        <Grid className={"w-full p-2"} justify={"space-between"}>
          <Grid.Col
            span={{ base: 12, sm: 6 }}
            order={{ base: 2, sm: 1 }}
            className={"mt-20 sm:mt-0"}
          >
            <Card className={"xs:w-72 mt-3"}>
              <UserForm form={form} image={user.image} />
            </Card>
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6 }} order={{ base: 1, sm: 2 }}>
            <div className={"xs:w-72"}>
              <Title order={4}>Your user card</Title>
              <Text>This is how you appear to other users</Text>
              <UserCardPreview
                name={form.values.name || user.name}
                image={user.image}
              />
            </div>
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6 }} order={3}>
            <div className={"xs:w-72"}>
              <DefaultWorkspaceCard />
            </div>
          </Grid.Col>
        </Grid>
      </div>
    </div>
  );
}
