"use client";

import { useActionState } from "react";
import { subscribe, unsubscribe } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { SubscribeMode } from "./subscribe-mode";

const CONFIG = {
  [SubscribeMode.Subscribe]: {
    action: subscribe,
    variant: "primary",
    label: "Subscribe",
    pendingLabel: "Subscribing…",
  },
  [SubscribeMode.Unsubscribe]: {
    action: unsubscribe,
    variant: "secondary",
    label: "Unsubscribe",
    pendingLabel: "Unsubscribing…",
  },
} as const;

const ERROR_MESSAGE = "Something went wrong. Please try again.";

export function SubscribeButton({ mode, size }: { mode: SubscribeMode; size?: "sm" | "md" }) {
  const { action, variant, label, pendingLabel } = CONFIG[mode];

  const [error, formAction, pending] = useActionState(async () => {
    try {
      await action();
      return null;
    } catch {
      return ERROR_MESSAGE;
    }
  }, null);

  return (
    <form action={formAction} className="flex flex-col items-start gap-1">
      <Button type="submit" variant={variant} size={size} disabled={pending}>
        {pending ? pendingLabel : label}
      </Button>
      {error && (
        <p role="alert" className="text-xs text-alert">
          {error}
        </p>
      )}
    </form>
  );
}
