import { CategorySlug } from "./types";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(iso: string): string {
  return dateFormatter.format(new Date(iso));
}

const CATEGORY_LABEL: Record<CategorySlug, string> = {
  [CategorySlug.Changelog]: "Changelog",
  [CategorySlug.Engineering]: "Engineering",
  [CategorySlug.Customers]: "Customers",
  [CategorySlug.CompanyNews]: "Company News",
  [CategorySlug.Community]: "Community",
};

export function categoryLabel(slug: CategorySlug): string {
  return CATEGORY_LABEL[slug] ?? slug;
}

const CATEGORY_SLUGS: readonly string[] = Object.values(CategorySlug);

export function isCategorySlug(value: unknown): value is CategorySlug {
  return typeof value === "string" && CATEGORY_SLUGS.includes(value);
}
