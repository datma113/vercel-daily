"use server";

import { cookies } from "next/headers";
import { refresh } from "next/cache";
import {
  activateSubscription,
  createSubscription,
  deactivateSubscription,
  getSubscriptionToken,
} from "@/lib/subscription";
import { SUBSCRIPTION_COOKIE } from "@/lib/subscription-token";
import { SubscriptionStatus } from "@/lib/types";

export async function subscribe(): Promise<void> {
  let token = await getSubscriptionToken();
  let subscription = token ? await activateSubscription(token) : null;

  // No token yet, or the old one expired: create a fresh subscription.
  if (!subscription) {
    token = await createSubscription();
    subscription = await activateSubscription(token);
  }

  if (!token || subscription?.status !== SubscriptionStatus.Active) {
    throw new Error("Unable to activate subscription");
  }

  // No maxAge/expires: a session cookie that lives for the browser session.
  (await cookies()).set(SUBSCRIPTION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });

  // Re-render the current route's dynamic parts (header badge, paywall).
  refresh();
}

export async function unsubscribe(): Promise<void> {
  const token = await getSubscriptionToken();
  if (token) await deactivateSubscription(token);

  (await cookies()).delete(SUBSCRIPTION_COOKIE);
  refresh();
}
