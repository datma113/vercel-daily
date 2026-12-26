import type { ReactNode } from "react";

// Article text from the API contains a small subset of inline markdown:
// links `[label](url)` and bold `**text**`.
const TOKEN_PATTERN = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;
const SAFE_HREF_PREFIXES = ["https://", "http://", "/"] as const;

export function InlineMarkdown({ text }: { text: string }) {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(TOKEN_PATTERN)) {
    const [raw, linkLabel, href, bold] = match;
    if (match.index > lastIndex) nodes.push(text.slice(lastIndex, match.index));

    if (bold !== undefined) {
      nodes.push(<strong key={match.index}>{bold}</strong>);
    } else if (isSafeHref(href)) {
      nodes.push(
        <a
          key={match.index}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-accent underline underline-offset-2 hover:no-underline"
        >
          {linkLabel}
        </a>,
      );
    } else {
      nodes.push(linkLabel);
    }

    lastIndex = match.index + raw.length;
  }

  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return <>{nodes}</>;
}

function isSafeHref(href: string): boolean {
  return SAFE_HREF_PREFIXES.some((prefix) => href.startsWith(prefix));
}
