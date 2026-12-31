import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL || "https://vidyapath.vercel.app";

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/about",
          "/academics",
          "/achievements",
          "/activities",
          "/calendar",
          "/contact",
        ],
        disallow: [
          "/admin",
          "/teacher",
          "/student",
          "/parent",
          "/setup",
          "/api/",
          "/verify/",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
