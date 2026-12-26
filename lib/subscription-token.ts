// Shared by proxy.ts and the server-only subscription layer, so it must not
// import anything request- or server-specific.

export const SUBSCRIPTION_COOKIE = "vd_subscription";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidToken(value: string | undefined): value is string {
  return !!value && UUID_PATTERN.test(value);
}
