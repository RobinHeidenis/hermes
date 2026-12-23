import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import type { PropsWithChildren } from "react";
import { authConfigQuery, userQuery } from "~/lib/queries";
import { logout } from "~/server/functions/auth";

const PUBLIC_QUERIES: unknown[] = [
  userQuery.queryKey[0],
  authConfigQuery.queryKey[0],
];

export const SignOutForm = ({ children }: PropsWithChildren) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { mutate } = useMutation({
    mutationFn: () => logout(),
    onSuccess: async () => {
      queryClient.setQueryData(userQuery.queryKey, null);
      await navigate({ to: "/auth/login" });
      queryClient.removeQueries({
        predicate: ({ queryKey }) => !PUBLIC_QUERIES.includes(queryKey[0]),
      });
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        mutate();
      }}
    >
      {children}
    </form>
  );
};
