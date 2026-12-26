"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SEARCH, SEARCH_PARAM } from "@/lib/constants";
import type { Category } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSearchTransition } from "./search-transition";

type SearchState = { query: string; category: string };

const FIELD_CLASS =
  "h-11 rounded-full border border-border bg-background outline-none focus:border-foreground";

export function SearchForm({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { isPending, startTransition } = useSearchTransition();

  // The URL is the source of truth, so refreshes and shared links restore state.
  const urlQuery = searchParams.get(SEARCH_PARAM.query) ?? "";
  const category = searchParams.get(SEARCH_PARAM.category) ?? "";
  const [query, setQuery] = useState(urlQuery);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  // The query this form last wrote to the URL. If the URL's query differs, it
  // was changed from outside (back/forward, a nav link), so mirror it into the
  // input. Adjusting state during render avoids an extra effect pass.
  const [writtenQuery, setWrittenQuery] = useState(urlQuery);
  if (urlQuery !== writtenQuery) {
    setWrittenQuery(urlQuery);
    setQuery(urlQuery);
  }

  useEffect(() => () => clearTimeout(debounceRef.current), []);

  function updateUrl(next: SearchState) {
    const params = new URLSearchParams();
    if (next.query) params.set(SEARCH_PARAM.query, next.query);
    if (next.category) params.set(SEARCH_PARAM.category, next.category);

    const search = params.toString();
    if (search === searchParams.toString()) return;

    // Same transition as the navigation, so `writtenQuery` and the URL commit
    // together and the sync check above never sees them out of step.
    startTransition(() => {
      setWrittenQuery(next.query);
      router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false });
    });
  }

  function handleQueryChange(value: string) {
    setQuery(value);
    // Every keystroke restarts the debounce window.
    clearTimeout(debounceRef.current);

    const trimmed = value.trim();
    if (trimmed.length === 0) {
      // Cleared input: drop the stale query right away.
      updateUrl({ query: "", category });
    } else if (trimmed.length >= SEARCH.minQueryLength) {
      debounceRef.current = setTimeout(
        () => updateUrl({ query: trimmed, category }),
        SEARCH.debounceMs,
      );
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearTimeout(debounceRef.current);
    updateUrl({ query: query.trim(), category });
  }

  function handleCategoryChange(value: string) {
    clearTimeout(debounceRef.current);
    updateUrl({ query: query.trim(), category: value });
  }

  return (
    <form role="search" onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
      <div className="relative flex-1">
        <label htmlFor="search-query" className="sr-only">
          Search articles
        </label>
        <SearchIcon />
        <input
          id="search-query"
          type="search"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          placeholder="Search articles…"
          autoComplete="off"
          className={`${FIELD_CLASS} w-full px-12`}
        />
        {isPending && (
          <span
            role="status"
            aria-label="Searching"
            className="absolute top-1/2 right-4 size-5 -translate-y-1/2 animate-spin rounded-full border-2 border-border border-t-foreground"
          />
        )}
      </div>

      <div className="flex gap-3">
        <label htmlFor="search-category" className="sr-only">
          Category
        </label>
        <select
          id="search-category"
          value={category}
          onChange={(e) => handleCategoryChange(e.target.value)}
          className={`${FIELD_CLASS} flex-1 px-4 sm:flex-none`}
        >
          <option value="">All categories</option>
          {categories.map(({ slug, name }) => (
            <option key={slug} value={slug}>
              {name}
            </option>
          ))}
        </select>
        <Button type="submit">Search</Button>
      </div>
    </form>
  );
}

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 fill-none stroke-muted stroke-2"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export function SearchFormSkeleton() {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <Skeleton className="h-11 flex-1 rounded-full" />
      <Skeleton className="h-11 w-full rounded-full sm:w-72" />
    </div>
  );
}
