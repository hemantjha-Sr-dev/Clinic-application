import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Clinic Queue",
    short_name: "Queue",
    description: "Clinic queue and token tracking",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0B5CAB",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
