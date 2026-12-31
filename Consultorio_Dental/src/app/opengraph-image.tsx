import { ImageResponse } from "next/og";
import { logo } from "@/config/brand";
import { site } from "@/config/site";

export const alt = `${site.name}, consultorio odontológico`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "#07263f", color: "#fff" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24, fontSize: 40 }}>
          <svg width="113" height="100" viewBox={logo.viewBox}>
            <path d={logo.tooth.join("")} fill={logo.blueOnDark} />
            <path d={logo.smile.join("")} fill={logo.cyanOnDark} />
          </svg>
          {site.name}
        </div>
        <div style={{ display: "flex", fontSize: 84, lineHeight: 1.05, maxWidth: 940 }}>Tu sonrisa, en manos que explican cada paso</div>
      </div>
    ),
    size,
  );
}
