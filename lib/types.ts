// Domain values are declared as `as const` objects (not TS enums) so they are
// plain JS at runtime and the union types are derived from a single source.

type ValueOf<T> = T[keyof T];

export const CategorySlug = {
  Changelog: "changelog",
  Engineering: "engineering",
  Customers: "customers",
  CompanyNews: "company-news",
  Community: "community",
} as const;
export type CategorySlug = ValueOf<typeof CategorySlug>;

export const ContentBlockType = {
  Paragraph: "paragraph",
  Heading: "heading",
  Blockquote: "blockquote",
  UnorderedList: "unordered-list",
  OrderedList: "ordered-list",
  Image: "image",
} as const;
export type ContentBlockType = ValueOf<typeof ContentBlockType>;

export const HeadingLevel = { H2: 2, H3: 3 } as const;
export type HeadingLevel = ValueOf<typeof HeadingLevel>;

export const SubscriptionStatus = {
  Active: "active",
  Inactive: "inactive",
} as const;
export type SubscriptionStatus = ValueOf<typeof SubscriptionStatus>;

export type ParagraphBlock = { type: typeof ContentBlockType.Paragraph; text: string };
export type HeadingBlock = {
  type: typeof ContentBlockType.Heading;
  level: HeadingLevel;
  text: string;
};
export type BlockquoteBlock = { type: typeof ContentBlockType.Blockquote; text: string };
export type ListBlock = {
  type: typeof ContentBlockType.UnorderedList | typeof ContentBlockType.OrderedList;
  items: string[];
};
export type ImageBlock = {
  type: typeof ContentBlockType.Image;
  src: string;
  alt: string;
  caption?: string;
};

export type ContentBlock = ParagraphBlock | HeadingBlock | BlockquoteBlock | ListBlock | ImageBlock;

export type Author = {
  name: string;
  avatar: string;
};

export type Article = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: ContentBlock[];
  category: CategorySlug;
  author: Author;
  image: string;
  publishedAt: string;
  featured: boolean;
  tags: string[];
};

/** Article without its body — what list views need. */
export type ArticleSummary = Omit<Article, "content">;

export type Category = {
  slug: CategorySlug;
  name: string;
  articleCount: number;
};

export type BreakingNews = {
  id: string;
  headline: string;
  summary: string;
  articleId: string;
  category: CategorySlug;
  publishedAt: string;
  urgent: boolean;
};

export type PublicationConfig = {
  publicationName: string;
  language: string;
  seo: {
    defaultTitle: string;
    titleTemplate: string;
    defaultDescription: string;
  };
};

export type Subscription = {
  token: string;
  status: SubscriptionStatus;
  subscribedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ApiSuccess<T> = { success: true; data: T };
