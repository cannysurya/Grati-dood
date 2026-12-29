import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Grati-dood",
    short_name: "Grati-dood",
    description:
      "Send personalized gratitude letters, New Year cards, and festival greetings.",
    start_url: "/",
    display: "standalone",
    background_color: "#020617",
    theme_color: "#1e1b4b",
    orientation: "portrait",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
