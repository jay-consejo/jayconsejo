import { Mail } from "lucide-react";
import { SectionHeading } from "@/components/section-heading";
import { siteConfig } from "@/lib/site-config";

export const JAY_EMAIL = siteConfig.email;
const MAILTO = `mailto:${JAY_EMAIL}?subject=${encodeURIComponent("Project inquiry")}`;

const steps = ["You Email", "Short Call", "Project Brief"];

/** The contact section while Sofia's call is offline: email instead of a call. */
export function ContactEmail() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="border-t border-border px-6 py-20 md:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          id="contact-title"
          title="Book a Call"
          intro="Tell me about your project. I reply within 24 hours."
        />

        <div className="mt-10 max-w-3xl rounded-sm border border-border bg-card p-8 md:p-10">
          <p className="font-wide text-2xl font-light break-all text-foreground md:text-3xl">{JAY_EMAIL}</p>
          <p className="mt-3 max-w-md leading-relaxed text-text-secondary">
            Say what you&apos;re building and when you need it. I&apos;ll reply with a time for a short call.
          </p>
          <a
            href={MAILTO}
            className="mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-sm bg-primary px-6 text-base font-semibold text-primary-foreground transition-colors hover:bg-accent-light"
          >
            <Mail className="size-5" aria-hidden />
            Email Jay
          </a>
        </div>

        <ol className="mt-8 flex max-w-3xl flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2">
          {steps.map((step, i) => (
            <li
              key={step}
              className="flex items-center gap-3 text-sm text-text-secondary"
            >
              <span className="flex items-center gap-2">
                <span className="size-2 bg-accent-gold" aria-hidden />
                {step}
              </span>
              {i < steps.length - 1 && <span className="hidden h-px w-6 bg-border sm:inline-block" aria-hidden />}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
