import Image from "next/image";
import { ProductVideo } from "@/components/work/product-video";
import { OmegaDrawing } from "@/components/work/case-diagram";
import { STATUS_LABEL, productWork } from "@/lib/work";

/** Jay's own products, each with where it stands today, beside a plain description. */
export function ProductList() {
  return (
    <ul className="mt-10 divide-y divide-border border-y border-border">
      {productWork.map((p) => (
        <li key={p.slug} className="grid gap-6 py-8 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-5 lg:col-span-4">
            {p.media.kind === "video" ? (
              <div className="overflow-hidden rounded-sm border border-border">
                <ProductVideo src={p.media.src} poster={p.media.poster} alt={p.media.alt} />
              </div>
            ) : p.media.kind === "image" ? (
              <div className="overflow-hidden rounded-sm border border-border">
                <Image src={p.media.src} alt={p.media.alt} width={960} height={540} sizes="(min-width: 768px) 400px, 100vw" className="aspect-video w-full object-cover" />
              </div>
            ) : p.media.kind === "drawing" ? (
              <div className="overflow-hidden rounded-sm border border-border" role="img" aria-label={p.media.alt}>
                <div aria-hidden>
                  <OmegaDrawing />
                </div>
              </div>
            ) : (
              <div aria-hidden className="font-wide grid aspect-video place-items-center rounded-sm border border-border bg-card text-2xl font-light text-text-secondary">
                {p.media.kind === "none" ? p.media.label : p.title}
              </div>
            )}
          </div>
          <div className="md:col-span-7 lg:col-span-8">
            <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-xl font-semibold text-foreground">
              {p.url ? (
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center underline decoration-border underline-offset-4 transition-colors hover:decoration-accent-gold"
                >
                  {p.title}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                p.title
              )}
            </h3>
            <span
              className={`font-narrow rounded-sm border px-2 py-0.5 text-sm ${
                p.status === "live-alpha" ? "border-accent-gold text-accent-text" : "border-border text-text-secondary"
              }`}
            >
              {STATUS_LABEL[p.status]}
            </span>
            </div>
            <p className="font-narrow mt-1 text-sm text-text-secondary">{p.tag}</p>
            <p className="mt-3 max-w-prose leading-relaxed text-text-secondary">{p.oneLiner}</p>
            <p className="font-narrow mt-3 text-sm text-text-secondary">Built with {p.stack.join(", ")}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
