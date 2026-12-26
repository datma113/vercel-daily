// Lives outside subscribe-button.tsx: values exported from a "use client"
// module reach Server Components only as client references, not as data.
export const SubscribeMode = {
  Subscribe: "subscribe",
  Unsubscribe: "unsubscribe",
} as const;
export type SubscribeMode = (typeof SubscribeMode)[keyof typeof SubscribeMode];
