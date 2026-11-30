import Image from "next/image";
import Link from "next/link";
import { CaseFigure } from "@/components/work/case-diagram";
import { DrawingViewer } from "@/components/work/drawing-viewer";
import { drawings, titleBlockFor } from "@/lib/drawings";
import { siteConfig } from "@/lib/site-config";
import { getCase } from "@/lib/work";

const HERO_CASE = "resale-pricing-engine";

export function Hero() {
  const item = getCase(HERO_CASE);

  return (
    <section id="hero" className="px-6 pt-32 pb-20 md:pt-36 md:pb-28">
      <div className="mx-auto grid max-w-6xl items-start gap-12 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-5 lg:pt-6">
          <h1 className="font-wide text-4xl leading-tight font-light tracking-tight text-balance text-foreground sm:text-5xl lg:text-6xl lg:leading-none">
            I build the systems small companies run on.
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-text-secondary">
            Pricing engines, monthly books and inventory tools, built end to end in weeks and handed over with the
            reasoning written down.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={siteConfig.ctaHref}
              className="inline-flex min-h-11 items-center rounded-sm bg-primary px-5 text-base font-semibold text-primary-foreground transition-colors hover:bg-accent-light"
            >
              Book a Call
            </Link>
            <Link
              href="#projects"
              className="inline-flex min-h-11 items-center rounded-sm border border-border px-5 text-base font-semibold text-foreground transition-colors hover:border-accent-gold"
            >
              See the Three Systems
            </Link>
          </div>
          <div className="mt-10 flex items-center gap-4">
            <Image
              src="/assets/portraits/jay-formal.jpg"
              alt="Jay Consejo"
              width={56}
              height={56}
              className="size-14 rounded-sm object-cover"
            />
            <p className="max-w-xs text-sm leading-snug text-text-secondary">
              Jay Consejo. Based in Manila, working with teams in the US and the Philippines.
            </p>
          </div>
        </div>

        {item && (
          <div className="lg:col-span-7">
            <DrawingViewer drawing={drawings.pricing} titleBlock={titleBlockFor(item, 1)}>
              <CaseFigure id="pricing" />
            </DrawingViewer>
          </div>
        )}
      </div>
    </section>
  );
}
