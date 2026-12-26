import { SITE_NAME } from "@/lib/constants";
import { SubscribeButton } from "./subscribe-button";
import { SubscribeMode } from "./subscribe-mode";

/** The paywall's call to action. */
export function SubscribeCallout() {
  return (
    <aside className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-subtle px-6 py-10 text-center">
      <p className="text-sm font-medium tracking-wide text-accent uppercase">Subscribers only</p>
      <h2 className="font-serif text-2xl font-semibold text-balance sm:text-3xl">
        Keep reading with a free {SITE_NAME} subscription
      </h2>
      <p className="max-w-md text-pretty text-muted">
        Subscribe to unlock every article, changelog, and deep-dive. No account needed.
      </p>
      <SubscribeButton mode={SubscribeMode.Subscribe} />
    </aside>
  );
}
