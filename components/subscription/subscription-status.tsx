import { isSubscribed } from "@/lib/subscription";
import { Skeleton } from "@/components/ui/skeleton";
import { SubscribeButton } from "./subscribe-button";
import { SubscribeMode } from "./subscribe-mode";

/** Header indicator: "Subscribe" for visitors, "Subscribed" + unsubscribe for members. */
export async function SubscriptionStatus() {
  if (!(await isSubscribed())) {
    return <SubscribeButton mode={SubscribeMode.Subscribe} size="sm" />;
  }

  return (
    <div className="flex items-center gap-2">
      <span className="hidden items-center gap-1.5 rounded-full bg-subtle px-3 py-1.5 text-xs font-medium sm:inline-flex">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-green-500" />
        Subscribed
      </span>
      <SubscribeButton mode={SubscribeMode.Unsubscribe} size="sm" />
    </div>
  );
}

export function SubscriptionStatusSkeleton() {
  return <Skeleton className="h-9 w-24 rounded-full" />;
}
