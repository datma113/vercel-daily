import Image from "next/image";
import Link from "next/link";
import { ROUTES, SITE_NAME } from "@/lib/constants";
import type { ArticleSummary } from "@/lib/types";
import { ButtonLink } from "@/components/ui/button";

export function Hero({ topStory }: { topStory: ArticleSummary }) {
  const topStoryHref = ROUTES.article(topStory.slug);

  return (
    <section className="grid items-center gap-8 py-10 md:grid-cols-2 md:gap-12 md:py-16">
      <div className="flex flex-col gap-5">
        <p className="text-sm font-medium tracking-wide text-accent uppercase">The {SITE_NAME}</p>
        <h1 className="font-serif text-4xl leading-tight font-semibold text-balance sm:text-5xl">
          News and insights for modern web developers
        </h1>
        <p className="text-lg text-pretty text-muted">
          Changelogs, engineering deep-dives, and customer stories — everything shipping across the
          Vercel ecosystem, in one place.
        </p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href={topStoryHref}>Read the top story</ButtonLink>
          <ButtonLink href={ROUTES.search} variant="secondary">
            Browse articles
          </ButtonLink>
        </div>
      </div>

      <Link
        href={topStoryHref}
        className="group relative block overflow-hidden rounded-2xl border border-border"
      >
        <div className="relative aspect-16/10 bg-subtle">
          <Image
            src={topStory.image}
            alt=""
            fill
            priority
            sizes="(min-width: 768px) 560px, 100vw"
            className="object-cover transition duration-300 group-hover:scale-[1.02]"
          />
        </div>
        <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 to-transparent p-5 pt-16 text-white">
          <p className="mb-1 text-xs font-semibold tracking-wide uppercase opacity-80">Top story</p>
          <p className="font-serif text-xl leading-snug font-semibold text-balance">
            {topStory.title}
          </p>
        </div>
      </Link>
    </section>
  );
}
