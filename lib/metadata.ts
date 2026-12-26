import type { Metadata } from "next";
import { PUBLICATION_NAME } from "./constants";

/**
 * Metadata is merged shallowly across segments: a page that sets `openGraph`
 * replaces the root layout's `openGraph` entirely. Pages spread this object
 * so site-wide Open Graph fields survive their overrides.
 */
export const baseOpenGraph = {
  type: "website",
  siteName: PUBLICATION_NAME,
  locale: "en_US",
} satisfies Metadata["openGraph"];

/** Open Graph titles don't get the root `title.template`, so build it here. */
export function ogTitle(pageTitle: string): string {
  return `${pageTitle} | ${PUBLICATION_NAME}`;
}
