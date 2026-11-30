import { ImageResponse } from "next/og";
import { OgFrame } from "@/lib/og-frame";
import { siteConfig } from "@/lib/site-config";

export const alt = "Jay Consejo, AI, web apps and systems builder";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const { clientSystems, products } = siteConfig.stats;
  return new ImageResponse(
    (
      <OgFrame
        label={siteConfig.name}
        headline="I build the systems small companies run on."
        footer={`jayconsejo.com   ${clientSystems} client systems in production, ${products} products shipped`}
      />
    ),
    { ...size },
  );
}
