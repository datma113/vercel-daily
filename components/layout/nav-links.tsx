"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_LINKS, ROUTES } from "@/lib/constants";

export function NavLinks() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main">
      <ul className="flex items-center gap-4 text-sm sm:gap-6">
        {NAV_LINKS.map(({ href, label }) => {
          const active = href === ROUTES.home ? pathname === href : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "font-medium text-foreground"
                    : "text-muted transition-colors hover:text-foreground"
                }
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
