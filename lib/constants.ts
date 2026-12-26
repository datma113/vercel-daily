// App-wide constants. Shared by server and client code, so keep this free of
// server-only imports.

/** Short brand used in the logo and copyright. */
export const SITE_NAME = "Vercel Daily";
/** Full publication name, as returned by the API's publication config. */
export const PUBLICATION_NAME = "Vercel Daily News";

export const ROUTES = {
  home: "/",
  search: "/search",
  article: (slugOrId: string) => `/articles/${slugOrId}`,
} as const;

export const NAV_LINKS = [
  { href: ROUTES.home, label: "Home" },
  { href: ROUTES.search, label: "Search" },
] as const;

/** URL search params owned by the /search page. */
export const SEARCH_PARAM = {
  query: "q",
  category: "category",
} as const;

export const SEARCH = {
  minQueryLength: 3,
  debounceMs: 300,
  resultLimit: 5,
} as const;

export const HOME = {
  featuredCount: 6,
  /** Cards above the fold on desktop; their images load eagerly. */
  priorityImageCount: 3,
} as const;

export const RECENT_ARTICLES_COUNT = 6;

/** Upper bound accepted by the API's `limit` param; enough to list every article. */
export const MAX_ARTICLES_PAGE_SIZE = 100;

export const CACHE_TAG = {
  articles: "articles",
  article: (slugOrId: string) => `article:${slugOrId}`,
  categories: "categories",
} as const;
