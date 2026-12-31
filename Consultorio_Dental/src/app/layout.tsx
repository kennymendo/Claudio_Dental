import type { Metadata, Viewport } from "next";
import { Figtree, Ysabeau } from "next/font/google";
import { MotionProvider } from "@/components/motion-provider";
import { isLive, site, siteUrl } from "@/config/site";
import "./globals.css";

const display = Ysabeau({ variable: "--font-ysabeau", subsets: ["latin"], display: "swap" });
const text = Figtree({ variable: "--font-figtree", subsets: ["latin"], display: "swap" });

const place = site.address ? ` en ${site.address.city}` : "";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${site.name} | Consultorio odontológico${place}`, template: `%s | ${site.name}${place}` },
  description: site.description,
  openGraph: { type: "website", locale: "es_PE", siteName: site.name },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
  robots: isLive ? undefined : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#eceeef", viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" data-scroll-behavior="smooth" className={`${display.variable} ${text.variable} antialiased`}>
      <body>
        <a href="#contenido" className="fixed left-4 top-4 z-50 -translate-y-24 rounded-full bg-petrol px-5 py-3 font-semibold text-white focus:translate-y-0">
          Saltar al contenido
        </a>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
