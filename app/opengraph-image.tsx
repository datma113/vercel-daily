import { OG_IMAGE_CONTENT_TYPE, OG_IMAGE_SIZE, renderOgImage } from "@/lib/og-image";
import { SITE_NAME } from "@/lib/constants";

// Default social image (article pages use their featured image instead).
const HEADLINE = "News and insights for modern web developers";

export const alt = `${SITE_NAME} — ${HEADLINE}`;
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

export default function OpengraphImage() {
  return renderOgImage({
    headline: HEADLINE,
    subline: "Changelogs · Engineering · Customers · Community",
  });
}
