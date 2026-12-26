import type { ArticleSummary } from "@/lib/types";
import { ArticleCard, ArticleCardSkeleton } from "./article-card";

/** Responsive grid of article cards; the first `priorityCount` images load eagerly. */
export function ArticleGrid({
  articles,
  priorityCount = 0,
}: {
  articles: ArticleSummary[];
  priorityCount?: number;
}) {
  return (
    <GridLayout>
      {articles.map((article, i) => (
        <ArticleCard key={article.id} article={article} priority={i < priorityCount} />
      ))}
    </GridLayout>
  );
}

export function ArticleGridSkeleton({ count }: { count: number }) {
  return (
    <GridLayout>
      {Array.from({ length: count }, (_, i) => (
        <ArticleCardSkeleton key={i} />
      ))}
    </GridLayout>
  );
}

function GridLayout({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{children}</div>;
}
