import { redirect } from "@tanstack/react-router";
import {
  deleteCookie,
  getCookie,
  setCookie,
} from "@tanstack/react-start/server";
import { eq } from "drizzle-orm";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import type { AuthError } from "~/lib/authErrors";
import { safeReturnTo } from "~/lib/returnTo";
import { db } from "~/server/db.server";
import { env } from "~/server/env.server";
import { users } from "~/server/schema.server";
import { cookieOptions, createSession } from "~/server/session.server";

const STATE_COOKIE = "discord_oauth_state";
const RETURN_TO_COOKIE = "return_to";
const REDIRECT_URI = `${env.APP_ORIGIN}/api/auth/discord/callback`;

const tokenSchema = z.object({ access_token: z.string() });

const discordUserSchema = z.object({
  id: z.string(),
  username: z.string(),
  avatar: z.string().nullish(),
});

const redirectTo = (href: string) => redirect({ href, statusCode: 302 });

const loginError = (error: AuthError, returnTo?: string) =>
  redirectTo(
    `/auth/login?${new URLSearchParams({ error, ...(returnTo && { returnTo }) })}`,
  );

const fetchJson = async <T>(
  schema: z.ZodType<T>,
  url: string,
  init: RequestInit,
) => {
  const response = await fetch(url, {
    ...init,
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    throw new Error(`Discord responded with ${response.status} for ${url}`);
  }
  return schema.parse(await response.json());
};

const fetchDiscordUser = async (
  code: string,
  { clientId, clientSecret }: NonNullable<typeof env.DISCORD>,
) => {
  const { access_token } = await fetchJson(
    tokenSchema,
    "https://discord.com/api/oauth2/token",
    {
      method: "POST",
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: REDIRECT_URI,
        client_id: clientId,
        client_secret: clientSecret,
      }),
    },
  );
  return fetchJson(discordUserSchema, "https://discord.com/api/users/@me", {
    headers: { Authorization: `Bearer ${access_token}` },
  });
};

export const startDiscordLogin = (request: Request) => {
  if (!env.DISCORD) return loginError("failed");

  const state = randomBytes(32).toString("base64url");
  const returnTo = safeReturnTo(
    new URL(request.url).searchParams.get("returnTo"),
  );
  const options = { ...cookieOptions, maxAge: 600 };
  setCookie(STATE_COOKIE, state, options);
  if (returnTo) setCookie(RETURN_TO_COOKIE, returnTo, options);
  else deleteCookie(RETURN_TO_COOKIE, cookieOptions);

  return redirectTo(
    `https://discord.com/oauth2/authorize?${new URLSearchParams({
      response_type: "code",
      client_id: env.DISCORD.clientId,
      redirect_uri: REDIRECT_URI,
      scope: "identify",
      state,
    })}`,
  );
};

export const finishDiscordLogin = async (request: Request) => {
  const params = new URL(request.url).searchParams;
  const code = params.get("code");
  const storedState = getCookie(STATE_COOKIE);
  const returnTo = safeReturnTo(getCookie(RETURN_TO_COOKIE));
  deleteCookie(STATE_COOKIE, cookieOptions);
  deleteCookie(RETURN_TO_COOKIE, cookieOptions);

  if (params.get("error") === "access_denied") {
    return loginError("cancelled", returnTo);
  }
  if (
    !env.DISCORD ||
    !code ||
    !storedState ||
    params.get("state") !== storedState
  ) {
    return loginError("failed", returnTo);
  }

  try {
    const discordUser = await fetchDiscordUser(code, env.DISCORD);
    const existingUser = db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.discordId, discordUser.id))
      .get();

    if (!existingUser && !env.SIGNUP_ENABLED) {
      return loginError("signup_disabled", returnTo);
    }

    const user =
      existingUser ??
      db
        .insert(users)
        .values({
          discordId: discordUser.id,
          name: discordUser.username,
          email: "",
          image: discordUser.avatar
            ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png`
            : "https://cdn.discordapp.com/embed/avatars/0.png",
        })
        .returning({ id: users.id })
        .get();
    createSession(user.id);
  } catch (error) {
    console.error("Discord login failed", error);
    return loginError("failed", returnTo);
  }

  return redirectTo(returnTo ?? "/workspace");
};
