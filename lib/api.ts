import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAG, SEARCH } from "./constants";
import type {
  ApiSuccess,
  Article,
  ArticleSummary,
  BreakingNews,
  Category,
  CategorySlug,
  PublicationConfig,
} from "./types";

const API_URL = process.env.VERCEL_DAILY_API_URL;
const BYPASS_TOKEN = process.env.VERCEL_PROTECTION_BYPASS_TOKEN;

export const API_PATH = {
  articles: "/articles",
  article: (slugOrId: string) => `/articles/${encodeURIComponent(slugOrId)}`,
  trending: "/articles/trending",
  breakingNews: "/breaking-news",
  categories: "/categories",
  publicationConfig: "/publication/config",
  subscription: "/subscription",
  createSubscription: "/subscription/create",
} as const;

export const API_QUERY = {
  limit: "limit",
  category: "category",
  search: "search",
  featured: "featured",
  exclude: "exclude",
} as const;

export const API_HEADER = {
  protectionBypass: "x-vercel-protection-bypass",
  subscriptionToken: "x-subscription-token",
} as const;

export const HttpMethod = {
  Get: "GET",
  Post: "POST",
  Delete: "DELETE",
} as const;
export type HttpMethod = (typeof HttpMethod)[keyof typeof HttpMethod];

const HTTP_NOT_FOUND = 404;

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Thin wrapper around fetch that attaches the deployment-protection bypass
 * header and unwraps the `{ success, data }` envelope.
 */
export async function apiFetch<T>(
  path: string,
  init: RequestInit & { method?: HttpMethod } = {},
): Promise<{ data: T; headers: Headers }> {
  if (!API_URL || !BYPASS_TOKEN) {
    throw new Error(
      "Missing VERCEL_DAILY_API_URL or VERCEL_PROTECTION_BYPASS_TOKEN. See .env.example.",
    );
  }

  const method = init.method ?? HttpMethod.Get;
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    method,
    headers: { [API_HEADER.protectionBypass]: BYPASS_TOKEN, ...init.headers },
  });

  if (!res.ok) {
    throw new ApiError(res.status, `${method} ${path} failed with ${res.status}`);
  }

  const body = (await res.json()) as ApiSuccess<T>;
  return { data: body.data, headers: res.headers };
}

/** Resolves to `null` instead of throwing when the API answers 404. */
export async function nullIfNotFound<T>(promise: Promise<T>): Promise<T | null> {
  try {
    return await promise;
  } catch (error) {
    if (error instanceof ApiError && error.status === HTTP_NOT_FOUND) return null;
    throw error;
  }
}

// Some API titles carry stray whitespace; normalise once here so the UI
// never has to.
function normalizeArticle(article: Article): Article {
  return { ...article, title: article.title.trim() };
}

function toSummary(article: Article): ArticleSummary {
  const { content: _content, ...summary } = normalizeArticle(article);
  return summary;
}

async function fetchArticleList(params: URLSearchParams): Promise<ArticleSummary[]> {
  const { data } = await apiFetch<Article[]>(`${API_PATH.articles}?${params}`);
  return data.map(toSummary);
}

type ArticleQuery = {
  limit?: number;
  category?: CategorySlug;
  featured?: boolean;
};

/**
 * Article lists change rarely, so they are cached for hours and tagged so a
 * future webhook could invalidate them with `revalidateTag`. The body is
 * stripped to keep cache entries and RSC payloads small.
 */
export async function getArticles(query: ArticleQuery = {}): Promise<ArticleSummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAG.articles);

  const params = new URLSearchParams();
  if (query.limit) params.set(API_QUERY.limit, String(query.limit));
  if (query.category) params.set(API_QUERY.category, query.category);
  if (query.featured !== undefined) params.set(API_QUERY.featured, String(query.featured));

  return fetchArticleList(params);
}

/**
 * Featured articles, topped up with the latest non-featured ones when the API
 * has fewer featured stories than requested, so the grid is always full.
 */
export async function getFeaturedArticles(count: number): Promise<ArticleSummary[]> {
  const featured = await getArticles({ featured: true, limit: count });
  if (featured.length >= count) return featured;

  const featuredIds = new Set(featured.map(({ id }) => id));
  const latest = await getArticles({ limit: count + featured.length });
  const fillers = latest.filter(({ id }) => !featuredIds.has(id));
  return [...featured, ...fillers].slice(0, count);
}

/** Search results depend on user input, so they get a shorter lifetime. */
export async function searchArticles(
  search: string,
  category?: CategorySlug,
): Promise<ArticleSummary[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAG.articles);

  const params = new URLSearchParams({ [API_QUERY.limit]: String(SEARCH.resultLimit) });
  if (search) params.set(API_QUERY.search, search);
  if (category) params.set(API_QUERY.category, category);

  return fetchArticleList(params);
}

/** Accepts an article slug or id. Returns `null` when it doesn't exist. */
export async function getArticle(slugOrId: string): Promise<Article | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAG.articles, CACHE_TAG.article(slugOrId));

  const response = await nullIfNotFound(apiFetch<Article>(API_PATH.article(slugOrId)));
  return response && normalizeArticle(response.data);
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("days");
  cacheTag(CACHE_TAG.categories);

  const { data } = await apiFetch<Category[]>(API_PATH.categories);
  return data;
}

export async function getPublicationConfig(): Promise<PublicationConfig> {
  "use cache";
  cacheLife("days");

  const { data } = await apiFetch<PublicationConfig>(API_PATH.publicationConfig);
  return data;
}

/**
 * Breaking news is live content: intentionally uncached so every request gets
 * the latest item. Callers must render it behind a <Suspense> boundary.
 */
export async function getBreakingNews(): Promise<BreakingNews> {
  const { data } = await apiFetch<BreakingNews>(API_PATH.breakingNews, { cache: "no-store" });
  return data;
}

/**
 * Trending articles rotate on every request (per the API), so this is also
 * uncached and streamed in behind <Suspense>.
 */
export async function getTrendingArticles(excludeId?: string): Promise<ArticleSummary[]> {
  const params = new URLSearchParams();
  if (excludeId) params.set(API_QUERY.exclude, excludeId);

  const { data } = await apiFetch<Article[]>(`${API_PATH.trending}?${params}`, {
    cache: "no-store",
  });
  return data.map(toSummary);
}
