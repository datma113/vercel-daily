import { ImageResponse } from "next/og";
import { SITE_NAME } from "./constants";

// Route files (`opengraph-image.tsx`) re-export these as their `size` and
// `contentType`, so every generated image shares one definition.
export const OG_IMAGE_SIZE = { width: 1200, height: 630 };
export const OG_IMAGE_CONTENT_TYPE = "image/png";

const COLORS = { background: "#0a0a0a", foreground: "#ededed", muted: "#a1a1a1" };

/** Branded social image for routes that have no image of their own. */
export function renderOgImage({ headline, subline }: { headline: string; subline: string }) {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 80,
        background: COLORS.background,
        color: COLORS.foreground,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 40 }}>
        <svg width="44" height="44" viewBox="0 0 24 24" fill={COLORS.foreground}>
          <path d="M12 2 23 21H1z" />
        </svg>
        {SITE_NAME}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.1, maxWidth: 950 }}>
          {headline}
        </div>
        <div style={{ fontSize: 32, color: COLORS.muted }}>{subline}</div>
      </div>
    </div>,
    OG_IMAGE_SIZE,
  );
}
