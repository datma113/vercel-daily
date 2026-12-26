import Image from "next/image";
import Link from "next/link";
import { getTrendingArticles } from "@/lib/api";
import { ROUTES } from "@/lib/constants";
import type { ArticleSummary } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { ArticleMeta } from "./article-meta";

/** The API always returns this many trending articles. */
const TRENDING_COUNT = 4;

/** Trending rotates on every request, so it is fetched uncached and streamed. */
export async function TrendingArticles({ excludeId }: { excludeId: string }) {
  const articles = await getTrendingArticles(excludeId).catch(() => []);
  if (articles.length === 0) return null;

  return (
    <TrendingLayout>
      {articles.map((article) => (
        <li key={article.id}>
          <TrendingItem article={article} />
        </li>
      ))}
    </TrendingLayout>
  );
}

function TrendingItem({ article }: { article: ArticleSummary }) {
  return (
    <article className="group relative flex gap-4">
      <div className="relative aspect-square w-20 shrink-0 overflow-hidden rounded-lg bg-subtle sm:w-24">
        <Image
          src={article.image}
          alt=""
          fill
          sizes="96px"
          className="object-cover transition group-hover:scale-105"
        />
      </div>
      <div className="flex min-w-0 flex-col gap-1.5">
        <ArticleMeta category={article.category} publishedAt={article.publishedAt} />
        <h3 className="line-clamp-3 font-serif leading-snug font-semibold">
          <Link href={ROUTES.article(article.slug)} className="after:absolute after:inset-0">
            {article.title}
          </Link>
        </h3>
      </div>
    </article>
  );
}

export function TrendingArticlesSkeleton() {
  return (
    <TrendingLayout>
      {Array.from({ length: TRENDING_COUNT }, (_, i) => (
        <li key={i} className="flex gap-4">
          <Skeleton className="aspect-square w-20 shrink-0 rounded-lg sm:w-24" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-3 w-1/2 rounded" />
            <Skeleton className="h-4 w-full rounded" />
            <Skeleton className="h-4 w-3/4 rounded" />
          </div>
        </li>
      ))}
    </TrendingLayout>
  );
}

function TrendingLayout({ children }: { children: React.ReactNode }) {
  return (
    <section aria-labelledby="trending-heading" className="flex flex-col gap-5">
      <h2 id="trending-heading" className="font-serif text-2xl font-semibold">
        Trending
      </h2>
      <ul className="grid gap-6 sm:grid-cols-2">{children}</ul>
    </section>
  );
}
