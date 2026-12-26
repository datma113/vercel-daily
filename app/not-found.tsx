import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-24 text-center">
      <p className="text-sm font-medium tracking-wide text-accent uppercase">404</p>
      <h1 className="font-serif text-4xl font-semibold">We couldn&apos;t find that story</h1>
      <p className="text-muted">It may have been moved, or the link might be incorrect.</p>
      <div className="mt-2 flex gap-3">
        <ButtonLink href={ROUTES.home}>Go home</ButtonLink>
        <ButtonLink href={ROUTES.search} variant="secondary">
          Search articles
        </ButtonLink>
      </div>
    </div>
  );
}
