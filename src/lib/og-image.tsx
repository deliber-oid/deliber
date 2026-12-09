import { ImageResponse } from "next/og";
import { PRODUCT_NAME } from "@/config/product";
import type { Lang } from "@/i18n/locales";
import { SITE } from "@/i18n/site";

/** Imagen para compartir por defecto (1200 × 630): logo, nombre y subtítulo sobre el papel de la web. */
export function ogImageResponse(lang: Lang) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#efefed",
          color: "#171717",
        }}
      >
        <svg width="140" height="140" viewBox="0 0 64 64" fill="none" stroke="#171717" strokeWidth="1.7">
          <circle cx="32" cy="21" r="17" />
          <circle cx="22.5" cy="37.5" r="17" />
          <circle cx="41.5" cy="37.5" r="17" />
          <circle cx="32" cy="32" r="2.6" fill="#171717" stroke="none" />
        </svg>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 132, lineHeight: 1, letterSpacing: "-0.04em" }}>{PRODUCT_NAME}</div>
          <div style={{ marginTop: 24, fontSize: 48, lineHeight: 1.1, textTransform: "uppercase", letterSpacing: "-0.01em" }}>
            {SITE[lang].title}
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
