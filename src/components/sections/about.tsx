import Image from "next/image";
import { SectionHeading } from "@/components/section-heading";
import { siteConfig } from "@/lib/site-config";

const capabilities = [
  { group: "Systems", items: "Next.js, React, TypeScript, Python, FastAPI, tRPC" },
  { group: "AI & Voice", items: "Anthropic, Vercel AI SDK, Amazon Nova Sonic, multi-model cascades" },
  { group: "Finance & Ops", items: "Google Sheets and Apps Script, Shopify APIs, double-entry books" },
  { group: "Infrastructure", items: "Cloudflare Workers, D1 and R2, Vercel, Railway, Supabase, PostgreSQL, Playwright" },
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
              I came to software through business: a BBA from PUP, then years running marketing, partnerships and
              events. I&apos;m as comfortable in a chart of accounts as in a codebase, and I build what makes business
              sense.
            </p>
            <p>
              I work alone, with {siteConfig.stats.agents} AI agents doing the checking and the grunt work. You talk to
              me, and the person you talk to writes the code.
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
      </div>
    </section>
  );
}
