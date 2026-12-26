import Link from "next/link";
import { getBreakingNews } from "@/lib/api";
import { ROUTES } from "@/lib/constants";
import { Skeleton } from "@/components/ui/skeleton";

/** Uncached: fetched on every request and streamed into the page. */
export async function BreakingNewsBanner() {
  const news = await getBreakingNews().catch(() => null);
  if (!news) return null;

  return (
    <BannerLayout urgent={news.urgent}>
      <span className="shrink-0 rounded bg-alert px-2 py-0.5 text-xs font-bold tracking-wide text-white uppercase">
        {news.urgent ? "Breaking" : "Latest"}
      </span>
      <Link
        href={ROUTES.article(news.articleId)}
        className="min-w-0 truncate font-medium hover:underline"
        title={news.summary}
      >
        {news.headline}
      </Link>
    </BannerLayout>
  );
}

export function BreakingNewsSkeleton() {
  return (
    <BannerLayout>
      <Skeleton className="h-5 w-16 shrink-0 rounded" />
      <Skeleton className="h-4 w-full max-w-md rounded" />
    </BannerLayout>
  );
}

function BannerLayout({
  urgent = false,
  children,
}: {
  urgent?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      role="region"
      aria-label="Breaking news"
      className={`border-b border-border ${urgent ? "bg-alert/10" : "bg-subtle"}`}
    >
      <div className="mx-auto flex h-11 max-w-6xl items-center gap-3 px-4 text-sm sm:px-6">
        {children}
      </div>
    </div>
  );
}
