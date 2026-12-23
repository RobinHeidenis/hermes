export const authErrors = {
  cancelled: "You cancelled the login attempt",
  signup_disabled: "Signing up is disabled",
  failed: "Something went wrong logging you in with Discord",
} as const;

export type AuthError = keyof typeof authErrors;

export const isAuthError = (value: unknown): value is AuthError =>
  typeof value === "string" && Object.hasOwn(authErrors, value);
