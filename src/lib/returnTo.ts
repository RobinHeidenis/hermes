const BASE = "http://internal.invalid";

export const safeReturnTo = (value: unknown): string | undefined => {
  if (typeof value !== "string" || !URL.canParse(value, BASE)) return undefined;

  const { origin, pathname, search, hash } = new URL(value, BASE);
  if (origin !== BASE || pathname.startsWith("//")) return undefined;

  return pathname + search + hash;
};
