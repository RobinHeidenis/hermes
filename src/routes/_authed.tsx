import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { CustomAppShell } from "~/components/appshell/CustomAppShell";
import { menuQuery } from "~/lib/queries";

export const Route = createFileRoute("/_authed")({
  beforeLoad: ({ context, location }) => {
    if (!context.user) {
      throw redirect({
        to: "/auth/login",
        search: { returnTo: location.href },
      });
    }
    return { user: context.user };
  },
  loader: ({ context }) =>
    context.queryClient
      .query({ ...menuQuery, staleTime: "static" })
      .then(() => undefined),
  component: AuthedLayout,
});

function AuthedLayout() {
  const { user } = Route.useRouteContext();

  return (
    <CustomAppShell user={user}>
      <Outlet />
    </CustomAppShell>
  );
}
