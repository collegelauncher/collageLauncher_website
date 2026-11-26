import { MetadataRoute } from "next";

const BASE_URL = "https://www.collegelauncher.in";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/colleges",
    "/courses",
    "/entrance-exams",
    "/blog",
    "/news",
    "/about",
    "/contact",
    "/go-abroad",
    "/boards",
    "/top-courses",
    "/admission-2026",
    "/ielts-material",
  ].map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  return staticRoutes;
}
