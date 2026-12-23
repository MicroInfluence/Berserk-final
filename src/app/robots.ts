import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/", "/merch/order/"],
    },
    sitemap: "https://www.berserkgeneration.com/sitemap.xml",
    host: "https://www.berserkgeneration.com",
  };
}
