import { ImageResponse } from "next/og";
import { OgFrame } from "@/lib/og-frame";
import { getCase, publishedWork } from "@/lib/work";
import { siteConfig } from "@/lib/site-config";

export const alt = "Case study by Jay Consejo";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return publishedWork.map((w) => ({ slug: w.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = getCase(slug);
  const title = item?.title ?? "Work";
  const tag = item?.tag ?? "Case Study";

  return new ImageResponse(
    <OgFrame label={tag} headline={title} footer={`jayconsejo.com/work   Case study by ${siteConfig.name}`} />,
    { ...size },
  );
}
