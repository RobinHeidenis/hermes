import { z } from "zod";

const optional = z
  .string()
  .optional()
  .transform((value) => value || undefined);

const envSchema = z
  .object({
    APP_URL: z.url().default("http://localhost:3000"),
    DATABASE_PATH: z.string().min(1).default("./data/hermes.db"),
    DISCORD_CLIENT_ID: optional,
    DISCORD_CLIENT_SECRET: optional,
    SIGNUP_ENABLED: z.stringbool().default(true),
  })
  .transform(
    ({ APP_URL, DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET, ...env }) => ({
      ...env,
      APP_ORIGIN: new URL(APP_URL).origin,
      DISCORD:
        DISCORD_CLIENT_ID && DISCORD_CLIENT_SECRET
          ? { clientId: DISCORD_CLIENT_ID, clientSecret: DISCORD_CLIENT_SECRET }
          : null,
    }),
  );

const result = envSchema.safeParse(process.env);
if (!result.success) {
  throw new Error(
    `Invalid environment variables:\n${z.prettifyError(result.error)}`,
  );
}

export const env = result.data;
