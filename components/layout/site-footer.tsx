import Link from "next/link";
import { cacheLife } from "next/cache";
import { NAV_LINKS, SITE_NAME } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          &copy; <CopyrightYear /> {SITE_NAME}. All rights reserved.
        </p>
        <nav aria-label="Footer">
          <ul className="flex gap-6">
            {NAV_LINKS.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className="hover:text-foreground">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}

/**
 * Reading the current time isn't allowed during prerender unless it's cached.
 * Caching for a day keeps the year in the static shell and still rolls over.
 */
async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
