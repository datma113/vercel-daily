import { OG_IMAGE_CONTENT_TYPE, OG_IMAGE_SIZE, renderOgImage } from "@/lib/og-image";
import { SITE_NAME } from "@/lib/constants";

// /search sets its own `openGraph`, which drops the image inherited from the
// root segment, so it needs a colocated image file.
const HEADLINE = "Search every story";

export const alt = `${SITE_NAME} — ${HEADLINE}`;
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

export default function OpengraphImage() {
  return renderOgImage({
    headline: HEADLINE,
    subline: "Filter articles by keyword and category",
  });
}
