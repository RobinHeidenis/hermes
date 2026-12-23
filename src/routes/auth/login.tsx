import {
  Button,
  Card,
  Divider,
  Image,
  PasswordInput,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { schemaResolver, useForm } from "@mantine/form";
import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { LockIcon, LogInIcon, UserIcon } from "lucide-react";
import type { z } from "zod";
import { DiscordButton } from "~/components/DiscordButton";
import { type AuthError, authErrors, isAuthError } from "~/lib/authErrors";
import { authConfigQuery } from "~/lib/queries";
import { safeReturnTo } from "~/lib/returnTo";
import { useCompleteLogin } from "~/lib/useCompleteLogin";
import { loginSchema } from "~/schemas/auth";
import { login } from "~/server/functions/auth";

export const Route = createFileRoute("/auth/login")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { returnTo?: string | undefined; error?: AuthError | undefined } => ({
    returnTo: safeReturnTo(search.returnTo),
    error: isAuthError(search.error) ? search.error : undefined,
  }),
  loader: async ({ context }) => {
    await context.queryClient.query(authConfigQuery);
  },
  component: LoginPage,
});

function LoginPage() {
  const { returnTo, error } = Route.useSearch();
  const { data: config } = useSuspenseQuery(authConfigQuery);
  const completeLogin = useCompleteLogin(returnTo);
  const {
    mutate,
    isPending,
    error: loginError,
  } = useMutation({
    mutationFn: (data: z.infer<typeof loginSchema>) => login({ data }),
    onSuccess: completeLogin,
    meta: { showsOwnError: true },
  });
  const form = useForm({
    initialValues: { username: "", password: "" },
    validate: schemaResolver(loginSchema, { sync: true }),
  });
  const message = loginError?.message ?? (error && authErrors[error]);

  return (
    <div className={"flex h-dvh items-center justify-center"}>
      <Card className={"flex w-96 flex-col items-center pb-12"} withBorder>
        <Image
          src={"/logo.png"}
          alt={"hermes logo"}
          className={"w-32"}
          width={30}
          height={30}
        />
        <Title order={2}>Welcome</Title>
        <Text>Sign in to Hermes to continue</Text>
        {message && (
          <Text c={"red"} className={"mt-2"} role={"alert"}>
            {message}
          </Text>
        )}
        {config.discordEnabled && (
          <>
            <DiscordButton returnTo={returnTo}>
              Sign in with Discord
            </DiscordButton>
            <Divider
              className={"mt-5 mb-3 w-full"}
              label={"OR"}
              color={"gray.6"}
            />
          </>
        )}
        <form
          onSubmit={form.onSubmit((values) => mutate(values))}
          className={"flex flex-col gap-y-3"}
        >
          <TextInput
            label={"Username"}
            autoComplete={"username"}
            leftSection={<UserIcon className={"h-4 w-4"} />}
            placeholder={"DrFractum"}
            {...form.getInputProps("username")}
          />
          <PasswordInput
            label={"Password"}
            autoComplete={"current-password"}
            leftSection={<LockIcon className={"h-4 w-4"} />}
            {...form.getInputProps("password")}
          />
          <Button
            className={"mt-2 flex w-full flex-row justify-center"}
            leftSection={<LogInIcon className={"h-4 w-4"} />}
            loading={isPending}
            type={"submit"}
          >
            Sign in
          </Button>
        </form>
        {config.signupEnabled && (
          <Link
            to={"/auth/signup"}
            search={returnTo ? { returnTo } : {}}
            className={"mt-3 ml-14 self-start"}
          >
            <Text size={"xs"}>Don&apos;t have an account yet? </Text>
            <Text size={"xs"} c={"blue"}>
              Create an account
            </Text>
          </Link>
        )}
      </Card>
    </div>
  );
}
