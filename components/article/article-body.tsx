import { isSubscribed } from "@/lib/subscription";
import {
  ContentBlockType,
  type Article,
  type ContentBlock,
  type ParagraphBlock,
} from "@/lib/types";
import { SubscribeCallout } from "@/components/subscription/subscribe-callout";
import { Skeleton } from "@/components/ui/skeleton";
import { ArticleContent } from "./article-content";
import { InlineMarkdown } from "./inline-markdown";

/**
 * Paywall enforcement. This runs on the server per request (it reads the
 * subscription cookie), so it must sit behind <Suspense>.
 *
 * Non-subscribers only ever receive the teaser in the HTML / RSC payload —
 * the full body is never sent to the browser and hidden with CSS.
 */
export async function ArticleBody({ article }: { article: Article }) {
  if (await isSubscribed()) {
    return <ArticleContent blocks={article.content} />;
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="relative">
        <p className="text-lg leading-relaxed text-pretty">
          <InlineMarkdown text={getTeaser(article)} />
        </p>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-background"
        />
      </div>
      <SubscribeCallout />
    </div>
  );
}

function isParagraph(block: ContentBlock): block is ParagraphBlock {
  return block.type === ContentBlockType.Paragraph;
}

/** The teaser is the first paragraph, falling back to the excerpt. */
function getTeaser(article: Article): string {
  return article.content.find(isParagraph)?.text ?? article.excerpt;
}

const SKELETON_LINE_WIDTHS = ["w-full", "w-full", "w-11/12", "w-full", "w-4/5", "w-full", "w-2/3"];

export function ArticleBodySkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-busy="true" aria-label="Loading article">
      {SKELETON_LINE_WIDTHS.map((width, i) => (
        <Skeleton key={i} className={`h-5 rounded ${width}`} />
      ))}
    </div>
  );
}
