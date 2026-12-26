import Link from "next/link";
import { Suspense } from "react";
import { ROUTES, SITE_NAME } from "@/lib/constants";
import {
  SubscriptionStatus,
  SubscriptionStatusSkeleton,
} from "@/components/subscription/subscription-status";
import { Logo } from "./logo";
import { NavLinks } from "./nav-links";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6 sm:gap-10">
          <Link href={ROUTES.home} className="flex items-center gap-2 font-semibold tracking-tight">
            <Logo className="size-5" />
            <span className="font-serif text-xl">{SITE_NAME}</span>
          </Link>
          <NavLinks />
        </div>

        {/* Reads the subscription cookie, so it streams in at request time
            while the rest of the header stays in the static shell. */}
        <Suspense fallback={<SubscriptionStatusSkeleton />}>
          <SubscriptionStatus />
        </Suspense>
      </div>
    </header>
  );
}
