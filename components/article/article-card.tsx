import Image from "next/image";
import Link from "next/link";
import { ROUTES } from "@/lib/constants";
import type { ArticleSummary } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { ArticleMeta } from "./article-meta";

export function ArticleCard({
  article,
  priority = false,
}: {
  article: ArticleSummary;
  priority?: boolean;
}) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-background transition hover:shadow-lg">
      <div className="relative aspect-video overflow-hidden bg-subtle">
        <Image
          src={article.image}
          alt=""
          fill
          priority={priority}
          sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition duration-300 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <ArticleMeta category={article.category} publishedAt={article.publishedAt} />
        <h3 className="font-serif text-xl leading-snug font-semibold text-balance">
          {/* Stretched link: the whole card is clickable, but only the title is announced. */}
          <Link href={ROUTES.article(article.slug)} className="after:absolute after:inset-0">
            {article.title}
          </Link>
        </h3>
        <p className="line-clamp-2 text-sm text-muted">{article.excerpt}</p>
      </div>
    </article>
  );
}

export function ArticleCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <Skeleton className="aspect-video" />
      <div className="flex flex-col gap-3 p-5">
        <Skeleton className="h-3 w-1/3 rounded" />
        <Skeleton className="h-5 w-full rounded" />
        <Skeleton className="h-5 w-2/3 rounded" />
      </div>
    </div>
  );
}
