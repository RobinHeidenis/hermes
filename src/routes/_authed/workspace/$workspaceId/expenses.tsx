import {
  ActionIcon,
  Affix,
  Button,
  SimpleGrid,
  Text,
  Title,
} from "@mantine/core";
import { useHotkeys } from "@mantine/hooks";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon } from "lucide-react";
import { Fragment } from "react";
import { openCreateExpenseModal } from "~/components/modals/ExpenseForm";
import { ExpenseCard } from "~/components/pages/expenses/ExpenseCard";
import { OverviewCard } from "~/components/pages/expenses/OverviewCard";
import { groupExpensesByDate } from "~/lib/groupExpenses";
import { expensesQuery, monthStatsQuery } from "~/lib/queries";

export const Route = createFileRoute(
  "/_authed/workspace/$workspaceId/expenses",
)({
  ssr: "data-only",
  validateSearch: (
    search: Record<string, unknown>,
  ): { page?: number | undefined } => {
    const page = Number(search.page);
    return { page: Number.isSafeInteger(page) && page > 0 ? page : undefined };
  },
  loaderDeps: ({ search }) => ({ page: search.page ?? 0 }),
  loader: async ({ context: { queryClient }, params, deps }) => {
    await Promise.all([
      queryClient.query({
        ...expensesQuery(params.workspaceId, deps.page),
        staleTime: "static",
      }),
      queryClient.query({
        ...monthStatsQuery(params.workspaceId),
        staleTime: "static",
      }),
    ]);
  },
  component: ExpensesPage,
});

function ExpensesPage() {
  const { workspaceId } = Route.useParams();
  const { page = 0 } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data } = useSuspenseQuery(expensesQuery(workspaceId, page));
  const { data: stats } = useSuspenseQuery(monthStatsQuery(workspaceId));

  const goToPage = (newPage: number, resetScroll = false) =>
    navigate({
      search: newPage > 0 ? { page: newPage } : {},
      replace: true,
      resetScroll,
      viewTransition: false,
    });
  const createExpense = () => openCreateExpenseModal({ workspaceId });

  useHotkeys([
    ["shift+N", createExpense],
    ["ctrl+ArrowRight", () => data.hasNextPage && void goToPage(page + 1)],
    ["ctrl+ArrowLeft", () => data.hasPreviousPage && void goToPage(page - 1)],
  ]);

  const previousButton = (resetScroll: boolean) => (
    <Button
      justify={"space-between"}
      leftSection={<ChevronLeftIcon />}
      className={"w-32"}
      variant={"light"}
      onClick={() => goToPage(page - 1, resetScroll)}
      disabled={!data.hasPreviousPage}
    >
      Previous
    </Button>
  );
  const nextButton = (resetScroll: boolean) => (
    <Button
      justify={"space-between"}
      rightSection={<ChevronRightIcon />}
      className={"w-32"}
      variant={"light"}
      onClick={() => goToPage(page + 1, resetScroll)}
      disabled={!data.hasNextPage}
    >
      Next
    </Button>
  );

  return (
    <>
      <Affix position={{ bottom: 20, right: 20 }}>
        <ActionIcon
          size="xl"
          radius={"xl"}
          aria-label={"Add an expense"}
          onClick={createExpense}
        >
          <PlusIcon />
        </ActionIcon>
      </Affix>
      <div
        className={"flex w-full items-center justify-between sm:justify-center"}
      >
        <div
          className={
            "3xl:w-1/4 w-full max-w-2xl justify-center sm:w-2/3 md:w-1/2"
          }
        >
          <Text
            c={"dimmed"}
            mt={{ base: 11, md: 0 }}
            style={{ viewTransitionName: "workspace-header" }}
          >
            Expenses
          </Text>
          <div className={"flex justify-between"}>
            <Title
              visibleFrom={"sm"}
              style={{ viewTransitionName: "expenses-page-title" }}
            >
              Your workspace expenses
            </Title>
            <Button
              variant={"light"}
              onClick={createExpense}
              visibleFrom={"xl"}
              className={"shrink-0"}
              leftSection={<PlusIcon className={"h-5 w-5"} />}
            >
              New expense
            </Button>
          </div>
          <div className={"flex flex-col items-center"}>
            <div className={"w-full max-w-lg"}>
              <Title
                style={{ viewTransitionName: "expenses-page-title" }}
                className={"mt-1"}
                hiddenFrom={"sm"}
              >
                Your expenses
              </Title>
              <Title order={4} className={"mt-3"}>
                Overview for this month
              </Title>
              <SimpleGrid cols={2} className={"mt-2 w-full max-w-lg"}>
                <OverviewCard
                  thisMonth={stats.thisMonth.spent}
                  previousMonth={stats.previousMonth.spent}
                  label={"Total spent"}
                  money
                />
                <OverviewCard
                  thisMonth={stats.thisMonth.amount}
                  previousMonth={stats.previousMonth.amount}
                  label={"Total expenses"}
                />
              </SimpleGrid>
            </div>
            <div className={"mt-3 w-full max-w-lg"}>
              {(data.hasNextPage || data.hasPreviousPage) &&
                data.expenses.length > 0 && (
                  <div
                    className={
                      "my-5 flex w-full items-center justify-between gap-x-10"
                    }
                  >
                    {previousButton(false)}
                    {nextButton(false)}
                  </div>
                )}
              <Title order={4}>Expenses</Title>
              {data.expenses.length === 0 && (
                <Text c={"dimmed"}>No expenses yet</Text>
              )}
              {groupExpensesByDate(data.expenses).map(([period, expenses]) => (
                <Fragment key={period}>
                  <Text c={"dimmed"}>{period}</Text>
                  {expenses.map((expense) => (
                    <ExpenseCard key={expense.id} expense={expense} />
                  ))}
                </Fragment>
              ))}
            </div>
            <div className={"mt-5 mb-20 flex items-center gap-x-10"}>
              {previousButton(true)}
              <Text>{page + 1}</Text>
              {nextButton(true)}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
