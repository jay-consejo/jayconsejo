import { ImageResponse } from "next/og";
import { OgFrame } from "@/lib/og-frame";

export const alt = "Websites for HVAC, plumbing and home-service businesses, by Jay Consejo";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <OgFrame
        label="HVAC, Plumbing & Home Services"
        headline="A website that gets customers to call you."
        footer="jayconsejo.com/websites   Built for phones, kept up to date"
      />
    ),
    { ...size },
  );
}
