import { ArticleBodySkeleton } from "@/components/article/article-body";
import { Skeleton } from "@/components/ui/skeleton";

/** Shown while an article that wasn't prerendered is fetched for the first time. */
export default function ArticleLoading() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-10 sm:px-6 md:py-14">
      <div className="flex flex-col gap-4">
        <Skeleton className="h-3 w-40 rounded" />
        <Skeleton className="h-10 w-full rounded" />
        <Skeleton className="h-10 w-3/4 rounded" />
      </div>
      <Skeleton className="aspect-video rounded-2xl" />
      <ArticleBodySkeleton />
    </div>
  );
}
