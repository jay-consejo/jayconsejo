import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check, Mail, Mic } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { jsonLd } from "@/lib/json-ld";
import { SOFIA_ONLINE } from "@/lib/sofia-switch";
import { faq, included, sampleSites, steps, WEBSITES_EMAIL, websitesMailto } from "@/lib/websites";
import { contactHrefFrom } from "@/lib/sofia-lane";

const title = "Websites for HVAC, Plumbing & Home Services";
const description =
  "Phone-first websites for HVAC, plumbing and home-service businesses: built to get calls, set up for Google, kept up to date after launch. See three sample sites.";
const url = `${siteConfig.url}/websites`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title: `${title} | ${siteConfig.name}`, description, url, type: "website" },
  twitter: { card: "summary_large_image", title: `${title} | ${siteConfig.name}`, description },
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

const mailto = websitesMailto();
const h2 = "font-wide text-3xl leading-tight font-light tracking-tight text-foreground sm:text-4xl";
const primaryCta =
  "inline-flex h-12 items-center justify-center gap-2 rounded-sm bg-primary px-6 text-base font-semibold text-primary-foreground transition-colors hover:bg-accent-light";
const secondaryCta =
  "inline-flex h-12 items-center justify-center gap-2 rounded-sm border border-border px-6 text-base font-semibold text-foreground transition-colors hover:border-accent-gold";

/** Sofia takes the first conversation (she knows this offer and quotes no prices); email stays one click away. */
function MainCta({ className = "" }: { className?: string }) {
  return SOFIA_ONLINE ? (
    <Link href={contactHrefFrom("/websites")} className={`${primaryCta} ${className}`}>
      <Mic className="size-5" aria-hidden />
      Talk to Sofia
    </Link>
  ) : (
    <a href={mailto} className={`${primaryCta} ${className}`}>
      <Mail className="size-5" aria-hidden />
      Email Jay
    </a>
  );
}

export default function WebsitesPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(schema) }}
      />

      <section className="px-6 pt-32 pb-16 md:pt-40 md:pb-24">
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-narrow text-sm text-accent-text">Websites for HVAC, Plumbing &amp; Home Services</p>
          <h1 className="font-wide mt-4 text-4xl leading-tight font-light tracking-tight text-balance text-foreground sm:text-5xl md:text-6xl">
            A website that gets customers to call you.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-text-secondary">
            Built for phones, set up for Google, and kept up to date after launch. Made by{" "}
            {siteConfig.name}, who builds software systems for growing businesses, so the basics are done right.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
            <MainCta />
            <a href="#samples" className={secondaryCta}>
              See Sample Sites
            </a>
          </div>
          <p className="mt-5 text-sm text-text-secondary">
            {SOFIA_ONLINE ? (
              <>
                Sofia, my AI receptionist, takes your details by voice and books a call with me. Rather write?{" "}
                <a href={mailto} className="font-medium text-accent-text underline-offset-3 hover:underline">
                  Email me
                </a>
                .
              </>
            ) : (
              "Email your business name and what you need. I reply within 24 hours."
            )}
          </p>
        </div>
      </section>

      <section id="samples" className="px-6 py-16 md:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className={h2}>Three Sample Sites</h2>
            <p className="mt-4 text-lg text-text-secondary">
              Made-up San Antonio heating and air companies, built to show what your site could look like. Open them on your phone.
            </p>
          </div>
          <ul className="mt-12 grid gap-6 md:grid-cols-3">
            {sampleSites.map((s) => (
              <li
                key={s.slug}
                className="flex flex-col overflow-hidden rounded-sm border border-border bg-card"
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
                  <span className="font-narrow text-sm text-text-secondary">
                    Sample site for a made-up business
                  </span>
                  <h3 className="mt-4 text-xl font-semibold text-foreground">{s.name}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-text-secondary">{s.oneLiner}</p>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex min-h-11 w-fit items-center gap-1.5 text-sm font-semibold text-accent-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
                  >
                    Open the Sample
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
            <h2 className={h2}>A Site, Then Someone to Keep It Working</h2>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {included.map((group) => (
              <div key={group.title} className="rounded-sm border border-border bg-card p-7">
                <h3 className="text-2xl font-semibold text-foreground">{group.title}</h3>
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
            <h2 className={h2}>Three Steps</h2>
          </div>
          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.title} className="rounded-sm border border-border bg-card p-7">
                <h3 className="text-xl font-semibold text-foreground">
                  <span className="font-narrow mr-2.5 inline-flex size-7 items-center justify-center rounded-sm border border-accent-gold align-[0.1em] text-sm font-normal text-accent-text">
                    {i + 1}
                    <span className="sr-only">.</span>
                  </span>
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="px-6 py-16 md:py-24">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <h2 className={h2}>Plain Answers</h2>
          </div>
          <div className="mt-10 divide-y divide-border rounded-sm border border-border bg-card">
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

      <section id="contact" className="border-t border-border px-6 py-20 md:py-28">
        <div className="mx-auto max-w-2xl rounded-sm border border-border bg-card p-8 text-center md:p-12">
          <h2 className="font-wide text-3xl font-light tracking-tight text-foreground sm:text-4xl">
            Tell Me About Your Business
          </h2>
          <p className="mx-auto mt-4 max-w-md text-text-secondary">
            {SOFIA_ONLINE
              ? "Tell Sofia your business name, what you do and where, and she books a call with me about a free preview and a quote that fits. Rather write? I reply within 24 hours."
              : "Your business name, what you do and where. I'll reply within 24 hours about a free preview and a quote that fits."}
          </p>
          <div className="mt-8 flex flex-col items-center gap-3">
            <MainCta className="w-full max-w-xs" />
            {SOFIA_ONLINE && (
              <a href={mailto} className={`${secondaryCta} w-full max-w-xs`}>
                <Mail className="size-5" aria-hidden />
                Email Jay
              </a>
            )}
          </div>
          <p className="mt-4 text-sm break-all text-text-secondary">{WEBSITES_EMAIL}</p>
        </div>
      </section>
    </>
  );
}
