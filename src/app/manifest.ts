/**
 * SBA Portal — Community Project
 * Web app manifest — modern installable-app metadata (PWA-ready).
 */
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SBA Portal — School Based Assessment",
    short_name: "SBA Portal",
    description:
      "School Based Assessment portal: EMIS login, paper generation with answer keys, students, results and promotions.",
    start_url: "/school/login",
    display: "standalone",
    background_color: "#1e7e4e",
    theme_color: "#1e7e4e",
    icons: [
      {
        src: "/assets/img/spa-logo.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
