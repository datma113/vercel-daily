import { categoryLabel, formatDate } from "@/lib/format";
import type { ArticleSummary } from "@/lib/types";

export function ArticleMeta({
  category,
  publishedAt,
}: Pick<ArticleSummary, "category" | "publishedAt">) {
  return (
    <p className="flex items-center gap-2 text-xs font-medium tracking-wide text-muted uppercase">
      <span className="text-accent">{categoryLabel(category)}</span>
      <span aria-hidden="true">·</span>
      <time dateTime={publishedAt}>{formatDate(publishedAt)}</time>
    </p>
  );
}
