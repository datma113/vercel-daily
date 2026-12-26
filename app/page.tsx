import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArticleGrid } from "@/components/article/article-grid";
import { BreakingNewsBanner, BreakingNewsSkeleton } from "@/components/home/breaking-news-banner";
import { Hero } from "@/components/home/hero";
import { getArticles } from "@/lib/api";
import { HOME, ROUTES, SITE_NAME } from "@/lib/constants";
import { baseOpenGraph } from "@/lib/metadata";

const TITLE = `${SITE_NAME} — News for modern web developers`;
const DESCRIPTION =
  "Breaking news, changelogs, engineering deep-dives, and customer stories from the Vercel ecosystem.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  openGraph: { ...baseOpenGraph, title: TITLE, description: DESCRIPTION, url: ROUTES.home },
};

export default async function HomePage() {
  // Cached ("use cache" inside getArticles), so this is part of the static shell.
  const featured = await getArticles({ featured: true, limit: HOME.featuredCount });
  const [topStory] = featured;

  return (
    <>
      <Suspense fallback={<BreakingNewsSkeleton />}>
        <BreakingNewsBanner />
      </Suspense>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {topStory && <Hero topStory={topStory} />}

        <section aria-labelledby="featured-heading" className="py-6">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 id="featured-heading" className="font-serif text-3xl font-semibold">
              Featured
            </h2>
            <Link href={ROUTES.search} className="text-sm font-medium text-accent hover:underline">
              View all →
            </Link>
          </div>
          <ArticleGrid articles={featured} priorityCount={HOME.priorityImageCount} />
        </section>
      </div>
    </>
  );
}
