import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL || "https://vidyapath.vercel.app";
  const now = new Date();

  const publicRoutes = [
    { path: "/", priority: 1.0, changeFrequency: "weekly" as const },
    { path: "/about", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/academics", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/achievements", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/activities", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/calendar", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/contact", priority: 0.7, changeFrequency: "monthly" as const },
  ];

  return publicRoutes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
