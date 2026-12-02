import Image from "next/image";
import { SectionHeading } from "@/components/section-heading";

const R2 = "https://pub-f0ac1ec148884b718fc28632174966a4.r2.dev";

const capabilities = [
  { group: "Systems", items: "Next.js, React, TypeScript, Python, FastAPI, tRPC" },
  {
    group: "AI & Voice",
    items: "Anthropic, Vercel AI SDK, Amazon Nova Sonic, automatic fallback between AI models, governed agents with spend caps",
  },
  {
    group: "AI Video",
    items:
      "Script-to-publish video pipelines, AI voiceover, image-to-video, custom character models, Remotion, YouTube analytics",
  },
  {
    group: "Data Pipelines",
    items: "News collection from 20+ sources, summaries across several models, scheduled jobs on Google Cloud Run",
  },
  { group: "Finance & Ops", items: "Google Sheets and Apps Script, Shopify APIs, double-entry books" },
  {
    group: "Infrastructure",
    items: "Cloudflare Workers, D1 and R2, Vercel, Railway, Supabase, PostgreSQL, Playwright, Docker",
  },
];

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="border-t border-border px-6 py-20 md:py-28">
      <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-12 md:gap-14">
        <div className="md:col-span-4">
          <div className="relative mx-auto aspect-[4/5] w-full max-w-xs overflow-hidden rounded-sm border border-border md:mx-0">
            <Image
              src="/assets/portraits/jay-blokc.webp"
              alt="Jay Consejo at a co-working space"
              fill
              sizes="(min-width: 768px) 320px, 100vw"
              className="object-cover"
            />
          </div>
        </div>

        <div className="md:col-span-8">
          <SectionHeading id="about-title" title="The Short Version" />
          <div className="mt-6 max-w-prose space-y-4 text-lg leading-relaxed text-text-secondary">
            <p>
              I came to software through business: a BBA from PUP, then years running marketing and partnerships in
              Web3. I&apos;m as comfortable in a chart of accounts as in a codebase, and I build what makes business
              sense.
            </p>
            <p>
              I work alone, with AI agents doing the checking and the grunt work. You talk to me, and the person you talk to writes the code.
            </p>
          </div>

          <dl className="mt-10 divide-y divide-border border-y border-border">
            {capabilities.map((c) => (
              <div key={c.group} className="grid gap-1 py-4 sm:grid-cols-4 sm:gap-6">
                <dt className="font-semibold text-foreground">{c.group}</dt>
                <dd className="m-0 text-text-secondary sm:col-span-3">{c.items}</dd>
              </div>
            ))}
          </dl>

        </div>

        <div className="md:col-span-4">
          <Image
            src="/assets/portraits/jay-solana.webp"
            alt="Jay Consejo speaking at a Solana event in the Philippines"
            width={640}
            height={480}
            sizes="(min-width: 768px) 320px, 160px"
            className="aspect-[4/3] w-40 rounded-sm border border-border object-cover md:w-full md:max-w-xs"
          />
          <p className="mt-5 max-w-prose leading-relaxed text-text-secondary md:max-w-xs">
            Before AI software I spent years in Web3 with The BLOKC, Hiraya Network and Superteam PH, organizing
            Solana events and leading the Blockchain Campus Conference, which took Web3 education to students across
            Luzon, Visayas and Mindanao.
          </p>
        </div>

        <div className="md:col-span-8">
          <figure className="overflow-hidden rounded-sm border border-border bg-card">
            <video controls playsInline preload="metadata" poster={`${R2}/bcc-2025-poster.jpg`} className="aspect-video w-full bg-background">
              <source src={`${R2}/bcc-2025-event.mp4`} type="video/mp4" />
            </video>
            <figcaption className="p-5">
              <p className="font-semibold text-foreground">Blockchain Campus Conference</p>
              <p className="mt-1 text-sm text-text-secondary">
                Event recap, 1:16. I led the conference as its Head.
              </p>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
