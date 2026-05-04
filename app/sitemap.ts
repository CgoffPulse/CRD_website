import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-config";

const siteUrl = getSiteUrl();

const routes = [
  "/",
  "/about",
  "/team",
  "/services",
  "/commercial",
  "/residential",
  "/development",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return routes.map((route) => {
    return {
      url: new URL(route, siteUrl).toString(),
      lastModified,
      changeFrequency: route === "/" ? "weekly" : "monthly",
      priority: route === "/" ? 1 : 0.8,
    };
  });
}
