import Image from "next/image";
import {
  ContentBlockType,
  HeadingLevel,
  type ContentBlock,
  type HeadingBlock,
  type ListBlock,
} from "@/lib/types";
import { InlineMarkdown } from "./inline-markdown";

export function ArticleContent({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <div className="flex flex-col gap-6 text-lg leading-relaxed">
      {blocks.map((block, i) => (
        <Block key={i} block={block} />
      ))}
    </div>
  );
}

function Block({ block }: { block: ContentBlock }) {
  switch (block.type) {
    case ContentBlockType.Paragraph:
      return (
        <p className="text-pretty">
          <InlineMarkdown text={block.text} />
        </p>
      );
    case ContentBlockType.Heading:
      return <Heading block={block} />;
    case ContentBlockType.Blockquote:
      return (
        <blockquote className="border-l-4 border-accent pl-5 font-serif text-xl text-muted italic">
          <InlineMarkdown text={block.text} />
        </blockquote>
      );
    case ContentBlockType.UnorderedList:
    case ContentBlockType.OrderedList:
      return <List block={block} />;
    case ContentBlockType.Image:
      return (
        <figure className="flex flex-col gap-2">
          <div className="relative aspect-video overflow-hidden rounded-lg bg-subtle">
            <Image
              src={block.src}
              alt={block.alt}
              fill
              sizes="(min-width: 768px) 720px, 100vw"
              className="object-cover"
            />
          </div>
          {block.caption && (
            <figcaption className="text-center text-sm text-muted">{block.caption}</figcaption>
          )}
        </figure>
      );
    default:
      // Unknown block types from the API are skipped rather than crashing the page.
      return null;
  }
}

const HEADING = {
  [HeadingLevel.H2]: { Tag: "h2", className: "text-3xl" },
  [HeadingLevel.H3]: { Tag: "h3", className: "text-2xl" },
} as const;

function Heading({ block }: { block: HeadingBlock }) {
  const { Tag, className } = HEADING[block.level];
  return (
    <Tag className={`mt-4 font-serif font-semibold text-balance ${className}`}>
      <InlineMarkdown text={block.text} />
    </Tag>
  );
}

const LIST = {
  [ContentBlockType.UnorderedList]: { Tag: "ul", className: "list-disc" },
  [ContentBlockType.OrderedList]: { Tag: "ol", className: "list-decimal" },
} as const;

function List({ block }: { block: ListBlock }) {
  const { Tag, className } = LIST[block.type];
  return (
    <Tag className={`flex flex-col gap-2 pl-6 ${className}`}>
      {block.items.map((item, i) => (
        <li key={i}>
          <InlineMarkdown text={item} />
        </li>
      ))}
    </Tag>
  );
}
