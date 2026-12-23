import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { userQuery } from "~/lib/queries";

export const useCompleteLogin = (returnTo = "/workspace") => {
  const router = useRouter();
  const queryClient = useQueryClient();

  return async () => {
    await queryClient.invalidateQueries(userQuery);
    router.history.push(returnTo);
  };
};
