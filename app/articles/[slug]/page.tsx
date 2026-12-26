import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArticleBody, ArticleBodySkeleton } from "@/components/article/article-body";
import { ArticleMeta } from "@/components/article/article-meta";
import { TrendingArticles, TrendingArticlesSkeleton } from "@/components/article/trending-articles";
import { getArticle, getArticles } from "@/lib/api";
import { MAX_ARTICLES_PAGE_SIZE, ROUTES } from "@/lib/constants";
import { baseOpenGraph } from "@/lib/metadata";

/** Prerender every known article at build time; new slugs are rendered on demand. */
export async function generateStaticParams() {
  const articles = await getArticles({ limit: MAX_ARTICLES_PAGE_SIZE });
  return articles.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/articles/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: "Article not found" };

  const url = ROUTES.article(article.slug);
  return {
    title: article.title,
    description: article.excerpt,
    authors: [{ name: article.author.name }],
    alternates: { canonical: url },
    openGraph: {
      ...baseOpenGraph,
      type: "article",
      title: article.title,
      description: article.excerpt,
      url,
      publishedTime: article.publishedAt,
      authors: [article.author.name],
      section: article.category,
      tags: article.tags,
      images: [{ url: article.image, alt: article.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.excerpt,
      images: [article.image],
    },
  };
}

export default async function ArticlePage({ params }: PageProps<"/articles/[slug]">) {
  const { slug } = await params;
  // Cached per slug, so the headline, byline and image are in the static shell.
  const article = await getArticle(slug);
  if (!article) notFound();

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-10 sm:px-6 md:py-14">
      <header className="flex flex-col gap-4">
        <ArticleMeta category={article.category} publishedAt={article.publishedAt} />
        <h1 className="font-serif text-4xl leading-tight font-semibold text-balance sm:text-5xl">
          {article.title}
        </h1>
        <p className="text-xl text-pretty text-muted">{article.excerpt}</p>
        <p className="text-sm">
          By <span className="font-medium">{article.author.name}</span>
        </p>
      </header>

      <div className="relative -mx-4 aspect-video overflow-hidden bg-subtle sm:mx-0 sm:rounded-2xl">
        <Image
          src={article.image}
          alt={article.title}
          fill
          priority
          sizes="(min-width: 768px) 720px, 100vw"
          className="object-cover"
        />
      </div>

      {/* Depends on the visitor's subscription → streamed at request time. */}
      <Suspense fallback={<ArticleBodySkeleton />}>
        <ArticleBody article={article} />
      </Suspense>

      {article.tags.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Tags">
          {article.tags.map((tag) => (
            <li key={tag} className="rounded-full bg-subtle px-3 py-1 text-sm text-muted">
              {tag}
            </li>
          ))}
        </ul>
      )}

      <hr className="border-border" />

      <Suspense fallback={<TrendingArticlesSkeleton />}>
        <TrendingArticles excludeId={article.id} />
      </Suspense>
    </article>
  );
}
