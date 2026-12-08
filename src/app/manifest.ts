import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Tally",
    short_name: "Tally",
    description: "Daily transaction review and monthly budgeting.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#fff6ef",
    theme_color: "#fff6ef",
    icons: [
      { src: "/tally-192.png", sizes: "192x192", type: "image/png" },
      { src: "/tally-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
