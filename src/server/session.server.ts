import {
  deleteCookie,
  getCookie,
  setCookie,
} from "@tanstack/react-start/server";
import { eq, lt } from "drizzle-orm";
import { createHash, randomBytes } from "node:crypto";
import { db } from "~/server/db.server";
import { env } from "~/server/env.server";
import { sessions, users } from "~/server/schema.server";

const COOKIE = "auth_session";
const DAY = 24 * 60 * 60 * 1000;
const SESSION_LIFETIME = 30 * DAY;

export const cookieOptions = {
  path: "/",
  httpOnly: true,
  sameSite: "lax",
  secure: env.APP_ORIGIN.startsWith("https:"),
} as const;

const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

const setSessionCookie = (token: string) =>
  setCookie(COOKIE, token, {
    ...cookieOptions,
    maxAge: SESSION_LIFETIME / 1000,
  });

export const createSession = (userId: string) => {
  const token = randomBytes(32).toString("base64url");
  db.delete(sessions).where(lt(sessions.expiresAt, new Date())).run();
  db.insert(sessions)
    .values({
      id: hashToken(token),
      userId,
      expiresAt: new Date(Date.now() + SESSION_LIFETIME),
    })
    .run();
  setSessionCookie(token);
};

export const destroySession = () => {
  const token = getCookie(COOKIE);
  if (token) {
    db.delete(sessions)
      .where(eq(sessions.id, hashToken(token)))
      .run();
  }
  deleteCookie(COOKIE, cookieOptions);
};

export const getSessionUser = () => {
  const token = getCookie(COOKIE);
  if (!token) return null;

  const row = db
    .select({
      sessionId: sessions.id,
      expiresAt: sessions.expiresAt,
      user: {
        id: users.id,
        name: users.name,
        email: users.email,
        image: users.image,
      },
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(eq(sessions.id, hashToken(token)))
    .get();

  const remaining = (row?.expiresAt.getTime() ?? 0) - Date.now();
  if (!row || remaining <= 0) {
    deleteCookie(COOKIE, cookieOptions);
    return null;
  }

  if (remaining < SESSION_LIFETIME / 2) {
    db.update(sessions)
      .set({ expiresAt: new Date(Date.now() + SESSION_LIFETIME) })
      .where(eq(sessions.id, row.sessionId))
      .run();
    setSessionCookie(token);
  }

  return row.user;
};
