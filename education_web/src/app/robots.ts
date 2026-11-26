import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/portal/", "/application/", "/api/"],
    },
    sitemap: "https://www.collegelauncher.in/sitemap.xml",
  };
}
