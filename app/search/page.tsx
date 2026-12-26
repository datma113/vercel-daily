import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchForm, SearchFormSkeleton } from "@/components/search/search-form";
import { SearchResults, SearchResultsSkeleton } from "@/components/search/search-results";
import { PendingResults, SearchTransitionProvider } from "@/components/search/search-transition";
import { getCategories } from "@/lib/api";
import { ROUTES, SITE_NAME } from "@/lib/constants";
import { baseOpenGraph, ogTitle } from "@/lib/metadata";

const TITLE = "Search";
const DESCRIPTION = `Search ${SITE_NAME} articles by keyword and category.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    ...baseOpenGraph,
    title: ogTitle(TITLE),
    description: DESCRIPTION,
    url: ROUTES.search,
  },
};

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 md:py-14">
      <header className="flex flex-col gap-2">
        <h1 className="font-serif text-4xl font-semibold sm:text-5xl">{TITLE}</h1>
        <p className="text-muted">Find stories across every category.</p>
      </header>

      <SearchTransitionProvider>
        {/* useSearchParams() in the form needs a boundary to keep the shell static. */}
        <Suspense fallback={<SearchFormSkeleton />}>
          <SearchFormWithCategories />
        </Suspense>

        <PendingResults>
          <Suspense fallback={<SearchResultsSkeleton />}>
            <SearchResults searchParams={searchParams} />
          </Suspense>
        </PendingResults>
      </SearchTransitionProvider>
    </div>
  );
}

async function SearchFormWithCategories() {
  const categories = await getCategories();
  return <SearchForm categories={categories} />;
}
