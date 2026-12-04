import type { Metadata } from "next";
import type { ReactNode } from "react";
import { JAY_EMAIL } from "@/components/sections/contact-email";
import { privacyCopy } from "@/lib/privacy-copy";
import { SOFIA_ONLINE } from "@/lib/sofia-switch";
import { splitTokens } from "@/lib/split-tokens";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy policy for jayconsejo.com",
};

const copy = privacyCopy({ online: SOFIA_ONLINE });

function EmailLink() {
  return (
    <a
      href={`mailto:${JAY_EMAIL}`}
      className="font-medium text-foreground underline underline-offset-4"
    >
      {JAY_EMAIL}
    </a>
  );
}

const COOKIE = "cf_clearance";

/** A paragraph of policy copy: the contact address becomes a mail link, the cookie name code. */
function Paragraph({ text }: { text: string }) {
  const parts = splitTokens(text, [JAY_EMAIL, COOKIE]);
  return (
    <p className="mt-2">
      {parts.map((part, i) =>
        part === JAY_EMAIL ? <EmailLink key={i} /> : part === COOKIE ? <code key={i}>{part}</code> : part,
      )}
    </p>
  );
}

function Section({ title, paragraphs, children }: { title: string; paragraphs?: string[]; children?: ReactNode }) {
  return (
    <section>
      <h2 className="text-xl font-semibold text-foreground">{title}</h2>
      {paragraphs?.map((p) => <Paragraph key={p} text={p} />)}
      {children}
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <div className="px-6 pb-20 pt-32">
      <div className="mx-auto max-w-3xl">
        <h1 className="font-wide text-3xl font-light tracking-tight sm:text-4xl">Privacy Policy</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Last updated: {copy.updated}
        </p>

        <div className="mt-8 space-y-8 text-muted-foreground">
          <Section title="Who We Are" paragraphs={copy.controller} />
          <Section title="Information We Collect" paragraphs={copy.collected} />
          {copy.call.length > 0 && <Section title="Calls with Sofia" paragraphs={copy.call} />}
          <Section title="Analytics and Security" paragraphs={copy.analytics} />
          <Section title="How We Use Your Information" paragraphs={copy.use}>
            <ul className="mt-2 list-disc space-y-1 pl-6">
              {copy.providers.map((s) => (
                <li key={s.name}>
                  <span className="font-medium text-foreground">{s.name}</span>{" "}
                  {s.use}
                </li>
              ))}
            </ul>
          </Section>
          <Section title="Where Your Data Is Processed" paragraphs={copy.transfers} />
          <Section title="Data Retention" paragraphs={copy.retention} />
          <Section title="Your Rights" paragraphs={copy.rights} />
          <Section title="Data Breaches" paragraphs={copy.breach} />
          <Section title="Children" paragraphs={copy.children} />
          <Section title="Complaints" paragraphs={copy.complaints} />
          <Section title="Contact">
            <p className="mt-2">
              For questions about this privacy policy or your data, email{" "}
              <EmailLink />.
            </p>
          </Section>
        </div>
      </div>
    </div>
  );
}
