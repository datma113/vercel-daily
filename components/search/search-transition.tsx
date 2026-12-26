"use client";

import { createContext, use, useTransition, type TransitionStartFunction } from "react";

type SearchTransition = { isPending: boolean; startTransition: TransitionStartFunction };

const SearchTransitionContext = createContext<SearchTransition | null>(null);

/**
 * Shares one transition between the search form (which starts URL updates)
 * and the results (which dim while the new server render is in flight).
 */
export function SearchTransitionProvider({ children }: { children: React.ReactNode }) {
  const [isPending, startTransition] = useTransition();
  return (
    <SearchTransitionContext value={{ isPending, startTransition }}>
      {children}
    </SearchTransitionContext>
  );
}

export function useSearchTransition(): SearchTransition {
  const value = use(SearchTransitionContext);
  if (!value) throw new Error("useSearchTransition must be used within SearchTransitionProvider");
  return value;
}

export function PendingResults({ children }: { children: React.ReactNode }) {
  const { isPending } = useSearchTransition();
  return (
    <div
      aria-busy={isPending}
      className={`transition-opacity ${isPending ? "pointer-events-none opacity-50" : ""}`}
    >
      {children}
    </div>
  );
}
