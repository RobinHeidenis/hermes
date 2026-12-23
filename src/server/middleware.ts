import { createMiddleware } from "@tanstack/react-start";
import { fail } from "~/server/access.server";
import { getSessionUser } from "~/server/session.server";
import { UNAUTHENTICATED } from "~/lib/errors";

export const authMiddleware = createMiddleware({ type: "function" }).server(
  ({ next }) => {
    const user = getSessionUser() ?? fail(401, UNAUTHENTICATED);
    return next({ context: { userId: user.id } });
  },
);
