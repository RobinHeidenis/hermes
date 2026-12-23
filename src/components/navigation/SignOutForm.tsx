import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import type { PropsWithChildren } from "react";
import { isAppData, userQuery } from "~/lib/queries";
import { logout } from "~/server/functions/auth";

export const SignOutForm = ({ children }: PropsWithChildren) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { mutate } = useMutation({
    mutationFn: () => logout(),
    onSuccess: async () => {
      queryClient.setQueryData(userQuery.queryKey, null);
      await navigate({ to: "/auth/login" });
      queryClient.removeQueries({ predicate: isAppData });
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
