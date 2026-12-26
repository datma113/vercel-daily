# Vercel Daily

A fictional news publication built with **Next.js 16** (App Router, Cache Components, Partial Prefetching) for the Vercel Partner Certification — Next.js Foundations project.

**Live demo:** https://vercel-daily-lovat.vercel.app

## Getting started

```bash
cp .env.example .env.local   # then fill in NEWS_API_BYPASS_TOKEN
npm install
npm run dev
```

| Variable                | Description                                                             |
| ----------------------- | ----------------------------------------------------------------------- |
| `NEWS_API_URL`          | Base URL of the Vercel Daily News API                                   |
| `NEWS_API_BYPASS_TOKEN` | Deployment Protection bypass token sent as `x-vercel-protection-bypass` |

## Routes

| Route              | Rendering                                                                                                                                                  |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                | Partial prerender. Hero + featured grid are cached (`use cache`); breaking news banner streams per request.                                                |
| `/articles/[slug]` | Partial prerender. All known slugs prerendered via `generateStaticParams`; headline/image cached; paywalled body and trending articles stream per request. |
| `/search`          | Partial prerender. Shell + category list cached; results stream based on `searchParams`.                                                                   |

## Architecture

```
app/
  layout.tsx              Root layout, root metadata (from /publication/config), header/footer
  page.tsx                Homepage
  articles/[slug]/        Article detail (+ loading.tsx for not-yet-prerendered slugs)
  search/                 Search page (+ its own opengraph-image)
  actions.ts              Server Actions: subscribe / unsubscribe
components/               Server Components unless marked "use client"
  ui/                     Primitives: Button / ButtonLink, Skeleton
  layout/                 Header, footer, nav, logo
  home/                   Hero, breaking news banner
  article/                Card, grid, meta, body (paywall), content blocks, trending
  subscription/           Subscribe button, header status, paywall callout
  search/                 Search form (client), results (server), shared transition
lib/
  api.ts                  Data layer: typed fetchers with cache directives
  subscription.ts         Subscription Data Access Layer (cookie + API verification)
  subscription-token.ts   Cookie name + token validation, shared with proxy.ts
  types.ts                API types and domain constants (`as const` objects)
  constants.ts            Routes, search params, limits, cache tags
  metadata.ts, og-image.tsx  Shared Open Graph config and image renderer
proxy.ts                  Optimistic access check for /articles/*
```

Conventions:

- **No magic strings.** Domain values (`ContentBlockType`, `CategorySlug`, `SubscriptionStatus`…), routes, search params, API paths/headers and cache tags are `as const` objects with derived union types. These are used instead of TS `enum`s so they stay plain JavaScript at runtime.
- **Skeletons live next to their component** (`X` + `XSkeleton`) so a `<Suspense>` fallback always matches what it stands in for.
- **Constants consumed by Server Components never live in `"use client"` files**, because a client module's exports reach the server only as client references.
- Formatting is enforced with Prettier (`npm run format`) and the Tailwind class-sorting plugin.

### Caching strategy (Cache Components)

`cacheComponents` is enabled, so nothing is cached unless opted in, and anything that reads request data must sit behind `<Suspense>`.

| Data                           | Strategy                                                      | Why                                                                           |
| ------------------------------ | ------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Article lists, article by slug | `use cache` + `cacheLife("hours")` + `cacheTag("articles")`   | Editorial content, changes rarely. Tagged so it can be invalidated on demand. |
| Search results                 | `use cache` + `cacheLife("minutes")`                          | Keyed by query + category; short-lived.                                       |
| Categories, publication config | `use cache` + `cacheLife("days")`                             | Near-static.                                                                  |
| Breaking news, trending        | Uncached, streamed in `<Suspense>`                            | The API returns a different item on every request; they're meant to be live.  |
| Subscription status            | Uncached, `React.cache` per request, streamed in `<Suspense>` | Per-visitor; must reflect subscribe/unsubscribe immediately.                  |
| Copyright year                 | `use cache` + `cacheLife("days")`                             | `new Date()` isn't allowed in a prerender unless cached.                      |

Result: every route produces a static shell (header, hero, article headline/image, search form…) served instantly, with only the per-request parts streaming in.

### Subscription & paywall

- **No auth.** Subscribing calls `POST /subscription/create` (token returned in the `x-subscription-token` header) and then `POST /subscription` to activate it. Unsubscribing calls `DELETE /subscription`.
- The token is stored in an **`httpOnly` session cookie** (no `maxAge`), so it survives refreshes and navigation within the browser session but not past it.
- `isSubscribed()` in `lib/subscription.ts` is the **single source of truth**. It always verifies the token's status with the API, so a forged or expired cookie (tokens expire after 24h of inactivity) never unlocks content.
- **Paywall enforcement is server-side.** `ArticleBody` renders either the full content or the teaser (first paragraph) + CTA. Non-subscribers never receive the full article in the HTML or RSC payload; it isn't hidden with CSS.
- Server Actions call `refresh()` so the header badge and article body update without a full reload.

### Proxy

`proxy.ts` (Next 16's replacement for middleware) runs on `/articles/*` as an **optimistic check**: it rejects malformed or tampered subscription cookies before rendering, stripping them from the request and clearing them in the browser. It intentionally does not call the subscription API, since Proxy isn't meant for slow data fetching. Authoritative verification happens in the Data Access Layer next to the protected content.

### Search

- `SearchForm` is a Client Component. It initialises from the URL (`useSearchParams`) and writes back with `router.replace`, so refreshes and shared links restore the same results, category included.
- Typing debounces by 300ms and only searches at ≥3 characters. Each keystroke resets the debounce. Clearing the input removes the query immediately. Enter and the Search button submit right away.
- Results are rendered on the server from `searchParams` (max 5). The form and results share a `useTransition`, so results dim and a spinner shows while the next server render streams in.
- Default state shows recent articles; an empty result set shows a friendly message.

### Metadata

Root metadata (title template, description, Open Graph, Twitter) comes from the API's `/publication/config`. Each page exports its own `metadata`, and article pages use `generateMetadata` for per-article Open Graph (`type: article`, image, author, published time).

Metadata merges shallowly, so a page's `openGraph` replaces the root's. Pages spread a shared `baseOpenGraph` (`lib/metadata.ts`) to keep `siteName`, `locale` and `type`. A generated `opengraph-image` provides the default social image for `/` and `/search`; article pages use their featured image.

### Known trade-off: status code for unknown articles

With Cache Components, the prerendered shell (and its `200` status) is sent before the page can call `notFound()` for an unknown slug. The visitor still sees the not-found UI and Next.js adds `noindex`, but the HTTP status stays `200`. The Next.js docs recommend Proxy to return a real `404`. That would mean an API call in Proxy on every article request, uncached, which Proxy isn't designed for. So the streamed not-found plus `noindex` is kept deliberately.
