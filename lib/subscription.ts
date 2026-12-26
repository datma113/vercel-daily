import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { API_HEADER, API_PATH, HttpMethod, apiFetch, nullIfNotFound } from "./api";
import { SUBSCRIPTION_COOKIE, isValidToken } from "./subscription-token";
import { SubscriptionStatus, type Subscription } from "./types";

export async function getSubscriptionToken(): Promise<string | undefined> {
  const value = (await cookies()).get(SUBSCRIPTION_COOKIE)?.value;
  return isValidToken(value) ? value : undefined;
}

/**
 * The single source of truth for "can this visitor read full articles?".
 * The cookie only holds an opaque token; the status is always verified
 * against the API, so a forged or expired cookie never unlocks content.
 *
 * Wrapped in React `cache` so the header and the article body share one
 * lookup per request.
 */
export const isSubscribed = cache(async (): Promise<boolean> => {
  const token = await getSubscriptionToken();
  if (!token) return false;

  const subscription = await nullIfNotFound(subscriptionRequest(token, HttpMethod.Get));
  return subscription?.status === SubscriptionStatus.Active;
});

// --- API calls (used by Server Actions) -------------------------------------
// Tokens expire after 24h of inactivity; the API then answers 404, which the
// helpers below surface as `null` rather than an error.

async function subscriptionRequest(token: string, method: HttpMethod): Promise<Subscription> {
  const { data } = await apiFetch<Subscription>(API_PATH.subscription, {
    method,
    cache: "no-store",
    headers: { [API_HEADER.subscriptionToken]: token },
  });
  return data;
}

export async function createSubscription(): Promise<string> {
  const { data, headers } = await apiFetch<Subscription>(API_PATH.createSubscription, {
    method: HttpMethod.Post,
    cache: "no-store",
  });
  return headers.get(API_HEADER.subscriptionToken) ?? data.token;
}

export function activateSubscription(token: string): Promise<Subscription | null> {
  return nullIfNotFound(subscriptionRequest(token, HttpMethod.Post));
}

export async function deactivateSubscription(token: string): Promise<void> {
  // An expired token is already effectively unsubscribed.
  await nullIfNotFound(subscriptionRequest(token, HttpMethod.Delete));
}
