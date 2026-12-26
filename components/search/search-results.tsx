import { getArticles, searchArticles } from "@/lib/api";
import { RECENT_ARTICLES_COUNT, SEARCH, SEARCH_PARAM } from "@/lib/constants";
import { categoryLabel, isCategorySlug } from "@/lib/format";
import type { CategorySlug } from "@/lib/types";
import { ArticleGrid, ArticleGridSkeleton } from "@/components/article/article-grid";

type SearchParams = Record<string, string | string[] | undefined>;

/** Reads `searchParams` (request data), so it must render behind <Suspense>. */
export async function SearchResults({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { query, category } = parseSearchParams(await searchParams);

  if (!query && !category) {
    const recent = await getArticles({ limit: RECENT_ARTICLES_COUNT });
    return (
      <ResultsSection heading="Recent articles">
        <ArticleGrid articles={recent} />
      </ResultsSection>
    );
  }

  const results = await searchArticles(query, category);
  const scope = describeScope(query, category);

  if (results.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border px-6 py-16 text-center">
        <p className="font-serif text-2xl font-semibold">No articles found</p>
        <p className="text-muted">Nothing matched {scope}. Try a different keyword or category.</p>
      </div>
    );
  }

  return (
    <ResultsSection heading={`Results for ${scope}`}>
      <ArticleGrid articles={results} />
    </ResultsSection>
  );
}

export function SearchResultsSkeleton() {
  return <ArticleGridSkeleton count={SEARCH.resultLimit} />;
}

function parseSearchParams(params: SearchParams): { query: string; category?: CategorySlug } {
  const query = params[SEARCH_PARAM.query];
  const category = params[SEARCH_PARAM.category];
  return {
    query: typeof query === "string" ? query.trim() : "",
    category: isCategorySlug(category) ? category : undefined,
  };
}

function describeScope(query: string, category?: CategorySlug): string {
  return [query && `“${query}”`, category && `in ${categoryLabel(category)}`]
    .filter(Boolean)
    .join(" ");
}

function ResultsSection({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <section aria-live="polite" className="flex flex-col gap-5">
      <h2 className="text-sm font-medium tracking-wide text-muted uppercase">{heading}</h2>
      {children}
    </section>
  );
}
