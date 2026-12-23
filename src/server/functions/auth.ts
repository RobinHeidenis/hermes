import { hash, verify } from "@node-rs/argon2";
import { createServerFn } from "@tanstack/react-start";
import { eq } from "drizzle-orm";
import { loginSchema, signupSchema, updateUserSchema } from "~/schemas/auth";
import { fail } from "~/server/access.server";
import { db } from "~/server/db.server";
import { env } from "~/server/env.server";
import { authMiddleware } from "~/server/middleware";
import { limitLogin, limitSignup } from "~/server/rateLimit.server";
import { users } from "~/server/schema.server";
import {
  createSession,
  destroySession,
  getSessionUser,
} from "~/server/session.server";

const ARGON2_OPTIONS = {
  memoryCost: 19456,
  timeCost: 2,
  outputLen: 32,
  parallelism: 1,
};

export const getCurrentUser = createServerFn().handler(() => getSessionUser());

export const getAuthConfig = createServerFn().handler(() => ({
  signupEnabled: env.SIGNUP_ENABLED,
  discordEnabled: env.DISCORD !== null,
}));

export const login = createServerFn({ method: "POST" })
  .validator(loginSchema)
  .handler(async ({ data }) => {
    const attempt = limitLogin(data.username);
    const user = db
      .select({ id: users.id, hashedPassword: users.hashedPassword })
      .from(users)
      .where(eq(users.username, data.username))
      .get();

    if (
      !user?.hashedPassword ||
      !(await verify(user.hashedPassword, data.password.normalize("NFKC")))
    ) {
      return fail(400, "Incorrect username or password");
    }

    attempt.succeeded();
    createSession(user.id);
  });

export const signup = createServerFn({ method: "POST" })
  .validator(signupSchema)
  .handler(async ({ data }) => {
    if (!env.SIGNUP_ENABLED) return fail(403, "Signing up is disabled");
    limitSignup();

    const hashedPassword = await hash(
      data.password.normalize("NFKC"),
      ARGON2_OPTIONS,
    );
    const user = db
      .insert(users)
      .values({
        username: data.username,
        hashedPassword,
        name: data.username,
        email: data.email,
        image: `https://ui-avatars.com/api?background=random&name=${encodeURIComponent(data.username)}`,
      })
      .onConflictDoNothing()
      .returning({ id: users.id })
      .get();
    if (!user) return fail(409, "Username is already registered");

    createSession(user.id);
  });

export const logout = createServerFn({ method: "POST" }).handler(() => {
  destroySession();
});

export const updateUser = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(updateUserSchema)
  .handler(({ data, context }) => {
    db.update(users)
      .set({ name: data.name, email: data.email })
      .where(eq(users.id, context.userId))
      .run();
  });
