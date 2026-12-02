import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CaseFigure } from "@/components/work/case-diagram";
import { DrawingViewer } from "@/components/work/drawing-viewer";
import { drawings, titleBlockFor } from "@/lib/drawings";
import { CaseRail } from "@/components/work/case-rail";
import { ScrollEffects } from "@/components/work/scroll-effects";
import { clientWork, getCase, publishedWork, toId } from "@/lib/work";
import { siteConfig } from "@/lib/site-config";
import { jsonLd } from "@/lib/json-ld";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return publishedWork.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = getCase(slug);
  if (!item) return {};
  return {
    title: item.title,
    description: item.oneLiner,
    alternates: { canonical: `${siteConfig.url}/work/${item.slug}` },
    openGraph: {
      title: `${item.title} | ${siteConfig.name}`,
      description: item.oneLiner,
      url: `${siteConfig.url}/work/${item.slug}`,
      type: "article",
    },
  };
}

const h2 = "font-wide text-2xl font-light tracking-tight text-foreground sm:text-3xl";

export default async function CasePage({ params }: Props) {
  const { slug } = await params;
  const item = getCase(slug);
  if (!item) notFound();
  const sheet = clientWork.filter((w) => w.published).findIndex((w) => w.slug === item.slug) + 1;

  const schema = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: item.title,
    description: item.oneLiner,
    url: `${siteConfig.url}/work/${item.slug}`,
    author: { "@type": "Person", name: siteConfig.name, url: siteConfig.url },
    dateCreated: `${item.span.from}-01`,
    keywords: item.stack.join(", "),
  };

  return (
    <article className="px-6 pt-32 pb-24 md:pb-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(schema) }}
      />
      <ScrollEffects />

      <div className="mx-auto max-w-6xl">
        <Link
          href="/work"
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-text-secondary transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden />
          All Work
        </Link>

        <header className="mt-6 max-w-3xl">
          <p className="font-narrow text-sm text-accent-text">{item.tag}</p>
          <h1 className="font-wide mt-3 text-4xl leading-tight font-light tracking-tight text-foreground sm:text-5xl md:text-6xl md:leading-none">
            {item.title}
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-text-secondary sm:text-xl">{item.oneLiner}</p>
          <p className="font-narrow mt-5 text-sm text-text-secondary">Built with {item.stack.join(", ")}</p>
        </header>

        {item.media.kind === "svg" && sheet > 0 && (
          <div className="mt-12 max-w-4xl">
            <DrawingViewer drawing={drawings[item.media.diagram]} titleBlock={titleBlockFor(item, sheet)}>
              <CaseFigure id={item.media.diagram} />
            </DrawingViewer>
          </div>
        )}

        <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-16 xl:grid-cols-[minmax(0,1fr)_360px] xl:gap-24">
          <div>
            {item.summary && (
              <p className="max-w-3xl text-xl leading-relaxed text-foreground sm:text-2xl">
                {item.summary}
              </p>
            )}

            <div className="mt-12 max-w-3xl space-y-12">
              {item.sections?.map((s) => (
                <section key={s.heading} id={toId(s.heading)} className="scroll-mt-32">
                  <h2 className={h2}>{s.heading}</h2>
                  <div className="mt-4 space-y-4">
                    {s.body.map((p, i) => (
                      <p key={i} className="text-base leading-relaxed text-text-secondary">
                        {p}
                      </p>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            {item.outcomes && (
              <section id={toId("Engineering Outcomes")} className="mt-16 scroll-mt-32">
                <h2 className={h2}>Engineering Outcomes</h2>
                <dl className="mt-6 grid grid-cols-2 gap-x-6 md:grid-cols-4 lg:grid-cols-2 [&>*:last-child:nth-child(odd)]:col-span-2 md:[&>*:last-child:nth-child(odd)]:col-span-1 lg:[&>*:last-child:nth-child(odd)]:col-span-2">
                  {item.outcomes.map((o) => (
                    <div key={o.label} className="flex flex-col-reverse border-t border-border py-5">
                      <dt className="mt-2 text-sm text-text-secondary">{o.label}</dt>
                      <dd className="font-wide m-0 text-3xl leading-none font-light text-figure md:text-4xl">{o.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            {item.notes && (
              <section id={toId("Decision Notes")} className="mt-16 scroll-mt-32">
                <h2 className={h2}>Decision Notes</h2>
                <div className="mt-6 grid gap-x-8 md:grid-cols-3">
                  {item.notes.map((n) => (
                    <div key={n.title} className="border-t border-accent-gold py-5">
                      <h3 className="text-lg font-semibold text-foreground">{n.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-text-secondary">{n.body}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <div className="mt-16 flex flex-col items-start gap-3 sm:flex-row">
              <Link
                href="/#contact"
                className="inline-flex min-h-12 items-center justify-center rounded-sm bg-primary px-6 text-base font-semibold text-primary-foreground transition-colors hover:bg-accent-light"
              >
                Book a Call
              </Link>
              <Link
                href="/work"
                className="inline-flex min-h-12 items-center justify-center rounded-sm border border-border px-6 text-base font-semibold text-foreground transition-colors hover:border-accent-gold"
              >
                Back to Work
              </Link>
            </div>
          </div>

          <CaseRail item={item} hasDrawing={item.media.kind === "svg" && sheet > 0} />
        </div>
      </div>
    </article>
  );
}
