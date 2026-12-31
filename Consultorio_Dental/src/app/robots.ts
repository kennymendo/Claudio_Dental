import type { MetadataRoute } from "next";
import { siteUrl } from "@/config/site";

// El rastreo se permite siempre: en modo demostración, la etiqueta noindex evita la indexación.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${siteUrl}/sitemap.xml` };
}
