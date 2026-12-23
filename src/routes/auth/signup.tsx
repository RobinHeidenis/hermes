import {
  Button,
  Card,
  Divider,
  Image,
  PasswordInput,
  Text,
  TextInput,
  Title,
  Tooltip,
} from "@mantine/core";
import { schemaResolver, useForm } from "@mantine/form";
import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import {
  AtSignIcon,
  CircleQuestionMarkIcon,
  LockIcon,
  LogInIcon,
  UserIcon,
} from "lucide-react";
import type { z } from "zod";
import { DiscordButton } from "~/components/DiscordButton";
import { authConfigQuery } from "~/lib/queries";
import { safeReturnTo } from "~/lib/returnTo";
import { useCompleteLogin } from "~/lib/useCompleteLogin";
import { signupSchema } from "~/schemas/auth";
import { signup } from "~/server/functions/auth";

export const Route = createFileRoute("/auth/signup")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { returnTo?: string | undefined } => ({
    returnTo: safeReturnTo(search.returnTo),
  }),
  loader: async ({ context }) => {
    const config = await context.queryClient.query(authConfigQuery);
    if (!config.signupEnabled) {
      throw redirect({
        to: "/auth/login",
        search: { error: "signup_disabled" },
      });
    }
  },
  component: SignupPage,
});

function SignupPage() {
  const { returnTo } = Route.useSearch();
  const { data: config } = useSuspenseQuery(authConfigQuery);
  const completeLogin = useCompleteLogin(returnTo);
  const { mutate, isPending, error } = useMutation({
    mutationFn: (data: z.infer<typeof signupSchema>) => signup({ data }),
    onSuccess: completeLogin,
    meta: { showsOwnError: true },
  });
  const form = useForm({
    initialValues: { username: "", email: "", password: "" },
    validate: schemaResolver(signupSchema, { sync: true }),
  });

  return (
    <div className={"flex h-dvh items-center justify-center"}>
      <Card className={"flex w-96 flex-col items-center pb-10"} withBorder>
        <Image
          src={"/logo.png"}
          alt={"hermes logo"}
          className={"w-32"}
          width={30}
          height={30}
        />
        <Title order={2}>Welcome</Title>
        <Text>Create an account to continue</Text>
        {error && (
          <Text c={"red"} className={"mt-5"} role={"alert"}>
            {error.message}
          </Text>
        )}
        <form
          onSubmit={form.onSubmit((values) => mutate(values))}
          className={"mt-5 flex flex-col gap-y-3"}
        >
          <TextInput
            label={"Email"}
            autoComplete={"email"}
            leftSection={<AtSignIcon className={"h-4 w-4"} />}
            placeholder={"info@fractum.nl"}
            description={
              <Tooltip
                color={"gray"}
                label={
                  "Just fill in info@example.com if you don't want to use your real email, it's okay with me"
                }
              >
                <span className={"flex items-center gap-x-1"}>
                  We don&apos;t use your email for anything
                  <CircleQuestionMarkIcon className={"h-3 w-3"} />
                </span>
              </Tooltip>
            }
            required
            {...form.getInputProps("email")}
          />
          <TextInput
            label={"Username"}
            autoComplete={"username"}
            description={"This is what you'll be logging in with"}
            leftSection={<UserIcon className={"h-4 w-4"} />}
            placeholder={"DrFractum"}
            required
            {...form.getInputProps("username")}
          />
          <PasswordInput
            label={"Password"}
            autoComplete={"new-password"}
            description={"Must be at least 10 characters long"}
            leftSection={<LockIcon className={"h-4 w-4"} />}
            required
            {...form.getInputProps("password")}
          />
          <Button
            className={"mt-2 flex w-full flex-row justify-center"}
            leftSection={<LogInIcon className={"h-4 w-4"} />}
            loading={isPending}
            type={"submit"}
          >
            Create account
          </Button>
        </form>
        <Link
          to={"/auth/login"}
          search={returnTo ? { returnTo } : {}}
          className={"mt-3 ml-14 self-start"}
        >
          <Text size={"xs"}>Already have an account?</Text>
          <Text size={"xs"} c={"blue"}>
            Sign in to Hermes
          </Text>
        </Link>
        {config.discordEnabled && (
          <>
            <Divider
              className={"mt-5 mb-3 w-full"}
              label={"OR"}
              color={"gray.6"}
            />
            <DiscordButton returnTo={returnTo}>
              Continue with Discord
            </DiscordButton>
          </>
        )}
      </Card>
    </div>
  );
}
