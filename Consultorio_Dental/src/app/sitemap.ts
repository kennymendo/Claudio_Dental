import type { MetadataRoute } from "next";
import { siteUrl } from "@/config/site";
import { treatments } from "@/content/treatments";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl, priority: 1 },
    ...treatments.map(({ slug }) => ({ url: `${siteUrl}/tratamientos/${slug}`, priority: 0.8 })),
    { url: `${siteUrl}/aviso-de-privacidad`, priority: 0.2 },
  ];
}
