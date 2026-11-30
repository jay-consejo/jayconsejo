import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, Check, Mail } from "lucide-react";
import { JAY_EMAIL } from "@/components/sections/contact-email";
import { siteConfig } from "@/lib/site-config";
import { faq, included, sampleSites, steps, websitesMailto } from "@/lib/websites";

const title = "Websites for HVAC, Plumbing & Home Services";
const description =
  "Phone-first websites for HVAC, plumbing and home-service businesses: built to get calls, set up for Google, kept up to date after launch. See three sample sites.";
const url = `${siteConfig.url}/websites`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title: `${title} — ${siteConfig.name}`, description, url, type: "website" },
  twitter: { card: "summary_large_image", title: `${title} — ${siteConfig.name}`, description },
};

const schema = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: title,
  serviceType: "Website design and maintenance",
  description,
  url,
  provider: { "@type": "Organization", name: siteConfig.legalEntity, founder: { "@type": "Person", name: siteConfig.name, url: siteConfig.url } },
  areaServed: { "@type": "Country", name: "United States" },
  audience: { "@type": "BusinessAudience", audienceType: "Local service businesses" },
};

const mailto = websitesMailto(JAY_EMAIL);
const eyebrow = "text-xs font-medium tracking-[0.22em] text-accent-text uppercase";
const h2 = "mt-4 font-display text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl";
const primaryCta =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-accent-gold px-7 text-base font-semibold text-primary-foreground transition-colors hover:bg-accent-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text";

export default function WebsitesPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
      />

      <section className="relative overflow-hidden px-6 pt-32 pb-16 md:pt-40 md:pb-24">
        <div aria-hidden className="glow-hero pointer-events-none absolute inset-0 -z-10" />
        <div className="mx-auto max-w-3xl text-center">
          <p className={eyebrow}>Websites for HVAC, plumbing &amp; home services</p>
          <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.1] tracking-tight text-balance text-foreground sm:text-5xl md:text-6xl">
            A website that gets customers to{" "}
            <span className="italic text-accent-gold">call you.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-text-secondary">
            Built for phones, set up for Google, and kept up to date after launch. Made by{" "}
            {siteConfig.name}, who builds software systems for growing businesses, so the basics are done right.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
            <a href={mailto} className={primaryCta}>
              <Mail className="size-5" aria-hidden />
              Email Jay
            </a>
            <a
              href="#samples"
              className="inline-flex h-12 items-center justify-center rounded-full border border-accent-gold/40 px-7 text-base font-semibold text-accent-text transition-colors hover:border-accent-gold hover:bg-accent-dim focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
            >
              See sample sites
            </a>
          </div>
          <p className="mt-5 text-sm text-text-secondary">
            Email your business name and what you need. I reply within 24 hours.
          </p>
        </div>
      </section>

      <section id="samples" className="px-6 py-16 md:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className={eyebrow}>Samples</p>
            <h2 className={h2}>Three sample sites</h2>
            <p className="mt-4 text-lg text-text-secondary">
              Made-up San Antonio heating and air companies, built to show what your site could look like. Open them on your phone.
            </p>
          </div>
          <ul className="mt-12 grid gap-6 md:grid-cols-3">
            {sampleSites.map((s) => (
              <li
                key={s.slug}
                className="flex flex-col overflow-hidden rounded-2xl border border-border-subtle/80 bg-card/50"
              >
                <Image
                  src={s.image}
                  alt={`Homepage of the ${s.name} sample site`}
                  width={960}
                  height={600}
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="aspect-[8/5] h-auto w-full border-b border-border-subtle/80 object-cover object-top"
                />
                <div className="flex flex-1 flex-col p-6">
                  <span className="w-fit rounded-full border border-border bg-surface/60 px-3 py-1 text-[11px] font-medium tracking-[0.08em] text-text-secondary uppercase">
                    Sample site · made-up business
                  </span>
                  <h3 className="mt-4 font-display text-xl font-semibold text-foreground">{s.name}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-text-secondary">{s.oneLiner}</p>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex min-h-11 w-fit items-center gap-1.5 text-sm font-semibold text-accent-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
                  >
                    Open the sample
                    <ArrowUpRight className="size-4" aria-hidden />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="px-6 py-16 md:py-24">
        <div className="mx-auto max-w-5xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className={eyebrow}>What you get</p>
            <h2 className={h2}>A site, then someone to keep it working</h2>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {included.map((group) => (
              <div key={group.title} className="rounded-2xl border border-border-subtle/80 bg-card/50 p-7">
                <h3 className="font-display text-2xl font-semibold text-foreground">{group.title}</h3>
                <ul className="mt-5 space-y-3">
                  {group.items.map((item) => (
                    <li key={item} className="flex gap-3 text-text-secondary">
                      <Check className="mt-0.5 size-5 shrink-0 text-accent-gold" aria-hidden />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mx-auto mt-8 max-w-2xl text-center text-text-secondary">
            Every business is quoted on its own: how many services, how many towns, whether you have photos and reviews to show.
          </p>
        </div>
      </section>

      <section className="px-6 py-16 md:py-24">
        <div className="mx-auto max-w-5xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className={eyebrow}>How it works</p>
            <h2 className={h2}>Three steps</h2>
          </div>
          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.title} className="rounded-2xl border border-border-subtle/80 bg-card/50 p-7">
                <span className="font-mono text-sm text-accent-text">0{i + 1}</span>
                <h3 className="mt-3 font-display text-xl font-semibold text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="px-6 py-16 md:py-24">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <p className={eyebrow}>Questions</p>
            <h2 className={h2}>Plain answers</h2>
          </div>
          <div className="mt-10 divide-y divide-border-subtle rounded-2xl border border-border-subtle/80 bg-card/50">
            {faq.map((f) => (
              <details key={f.q} className="group">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-6 py-4 font-medium text-foreground [&::-webkit-details-marker]:hidden focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-text">
                  {f.q}
                  <span aria-hidden className="text-xl text-accent-gold transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="px-6 pb-5 leading-relaxed text-text-secondary">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className="relative overflow-hidden px-6 py-20 md:py-28">
        <div aria-hidden className="glow-top pointer-events-none absolute inset-0 -z-10" />
        <div className="mx-auto max-w-2xl rounded-2xl border border-border-subtle/80 bg-card/60 p-8 text-center md:p-12">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Tell me about your business
          </h2>
          <p className="mx-auto mt-4 max-w-md text-text-secondary">
            Your business name, what you do and where. I&apos;ll reply within 24 hours about a free preview and a quote that fits.
          </p>
          <a href={mailto} className={`${primaryCta} mt-8 w-full max-w-xs`}>
            <Mail className="size-5" aria-hidden />
            Email Jay
          </a>
          <p className="mt-4 text-sm break-all text-text-secondary">{JAY_EMAIL}</p>
        </div>
      </section>
    </>
  );
}
