import type { MetadataRoute } from "next";
import { HOME_TITLE, PRODUCT_NAME, SITE_DESCRIPTION } from "@/config/product";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: HOME_TITLE,
    short_name: PRODUCT_NAME,
    description: SITE_DESCRIPTION,
    lang: "es",
    start_url: "/",
    display: "browser",
    background_color: "#efefed",
    theme_color: "#efefed",
    icons: [
      { src: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { src: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { src: "/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
  };
}
