import type { MetadataRoute } from "next";
import { getAllSlugs } from "@/lib/articles";
import { cityPaths, categoryPaths } from "@/lib/schema";

export const dynamic = "force-static";

const baseUrl = "https://tokyotaximap-docs.pages.dev";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/` },
    { url: `${baseUrl}/articles/` },
    { url: `${baseUrl}/howtouse/` },
    { url: `${baseUrl}//what-is-tokyotaximap//` },
    { url: `${baseUrl}/privacy-policy-2/` },
  ];

  const areaPages: MetadataRoute.Sitemap = Object.values(cityPaths).map(
    (city) => ({
      url: `${baseUrl}/area/${city}/`,
    }),
  );

  const genrePages: MetadataRoute.Sitemap = Object.values(categoryPaths).map(
    (category) => ({
      url: `${baseUrl}/genre/${category}/`,
    }),
  );

  const articlePages: MetadataRoute.Sitemap = getAllSlugs().map((slug) => ({
    url: `${baseUrl}/${slug}/`,
  }));

  return [...staticPages, ...areaPages, ...genrePages, ...articlePages];
}
