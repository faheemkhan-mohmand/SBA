/**
 * SBA Portal — Community Project
 * robots.txt — allow public pages, keep the private app and APIs out
 * of every index (school portal pages, admin console, API routes).
 */
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/school/login", "/school/forgot-password"],
        disallow: [
          "/admin",
          "/setup",
          "/school/dashboard",
          "/school/students",
          "/school/results",
          "/school/promotions",
          "/school/paper-generator",
          "/school/view-results",
          "/api/",
        ],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
