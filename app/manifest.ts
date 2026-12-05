import type { MetadataRoute } from "next";
import { AUTHOR } from "@/lib/dates";

// Lets students install the website on phones & tablets ("Add to Home screen").
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "WordBoard · Word of the Day — AI for Better Life",
    short_name: "WordBoard",
    description: `Learn one new English word every day with Telugu meaning and pronunciation. By ${AUTHOR}.`,
    start_url: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#faf7f0",
    theme_color: "#13235b",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
