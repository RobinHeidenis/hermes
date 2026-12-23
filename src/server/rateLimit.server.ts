import {
  getRequestHeader,
  getRequestIP,
  setResponseHeader,
} from "@tanstack/react-start/server";
import { isIPv6 } from "node:net";
import { fail } from "~/server/access.server";

const MINUTE = 60 * 1000;

const createLimiter = (limit: number, minutes: number) => {
  const attempts = new Map<string, { count: number; resetAt: number }>();

  return {
    /** Counts before the work starts, so parallel requests can't slip through. */
    hit: (key: string) => {
      const now = Date.now();
      for (const [other, { resetAt }] of attempts) {
        if (resetAt <= now) attempts.delete(other);
      }

      const entry = attempts.get(key) ?? {
        count: 0,
        resetAt: now + minutes * MINUTE,
      };
      if (entry.count >= limit) {
        const seconds = Math.ceil((entry.resetAt - now) / 1000);
        const minutesLeft = Math.ceil(seconds / 60);
        setResponseHeader("Retry-After", String(seconds));
        return fail(
          429,
          `Too many attempts. Try again in ${minutesLeft} minute${minutesLeft === 1 ? "" : "s"}`,
        );
      }
      attempts.set(key, { ...entry, count: entry.count + 1 });
    },
    undo: (key: string) => {
      const entry = attempts.get(key);
      if (entry) attempts.set(key, { ...entry, count: entry.count - 1 });
    },
    reset: (key: string) => attempts.delete(key),
  };
};

const loginsPerUsername = createLimiter(10, 15);
const loginsPerAddress = createLimiter(30, 15);
const signupsPerAddress = createLimiter(10, 60);

/** One IPv6 user usually has a whole /64 network, so that counts as one address. */
const toNetwork = (address: string) => {
  if (!isIPv6(address) || address.includes(".")) return address;
  const [start = "", end] = address.split("::");
  const head = start.split(":").filter(Boolean);
  const tail = end?.split(":").filter(Boolean) ?? [];
  const zeros = Array<string>(8 - head.length - tail.length).fill("0");
  return [...head, ...zeros, ...tail].slice(0, 4).join(":");
};

/** The last address is the one our own reverse proxy added. */
const getClientAddress = () =>
  toNetwork(
    getRequestHeader("x-forwarded-for")?.split(",").at(-1)?.trim() ||
      getRequestIP() ||
      "unknown",
  );

export const limitLogin = (username: string) => {
  const address = getClientAddress();
  const usernameKey = `${address} ${username}`;
  loginsPerUsername.hit(usernameKey);
  loginsPerAddress.hit(address);

  return {
    succeeded: () => {
      loginsPerUsername.reset(usernameKey);
      loginsPerAddress.undo(address);
    },
  };
};

export const limitSignup = () => signupsPerAddress.hit(getClientAddress());
