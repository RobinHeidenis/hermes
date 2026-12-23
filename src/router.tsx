import { notifications } from "@mantine/notifications";
import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";
import { ErrorPage, LoadingPage, NotFoundPage } from "~/components/StatusPages";
import { UNAUTHENTICATED } from "~/lib/errors";
import { isAppData, userQuery } from "~/lib/queries";
import { routeTree } from "~/routeTree.gen";

const isNetworkError = (error: Error): boolean => error instanceof TypeError;

export const getRouter = () => {
  const handleExpiredSession = (error: Error) => {
    if (typeof window === "undefined" || error.message !== UNAUTHENTICATED) {
      return false;
    }
    queryClient.setQueryData(userQuery.queryKey, null);
    void router.invalidate();
    return true;
  };

  const queryClient: QueryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: (count, error) => count < 2 && isNetworkError(error) },
    },
    queryCache: new QueryCache({ onError: handleExpiredSession }),
    mutationCache: new MutationCache({
      onError: (error, _variables, _result, mutation) => {
        if (handleExpiredSession(error) || mutation.meta?.showsOwnError) return;
        notifications.show({
          title: "Something went wrong",
          message: isNetworkError(error)
            ? "Could not reach the server"
            : error.message,
          color: "red",
        });
      },
      onSettled: () => {
        if (queryClient.isMutating() === 1) {
          return queryClient.invalidateQueries({ predicate: isAppData });
        }
      },
    }),
  });

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
    defaultViewTransition: true,
    defaultErrorComponent: ErrorPage,
    defaultNotFoundComponent: NotFoundPage,
    defaultPendingComponent: LoadingPage,
  });

  setupRouterSsrQueryIntegration({ router, queryClient });

  return router;
};

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}

declare module "@tanstack/react-query" {
  interface Register {
    mutationMeta: { showsOwnError?: boolean };
  }
}
