import Link from "next/link";
import { SectionHeading } from "@/components/section-heading";

const stages = [
  { title: "Plan", body: "We agree what done means before any code.", gate: "Written acceptance checks" },
  { title: "Build", body: "Small changes, each with its tests.", gate: "A failing test before every bug fix" },
  {
    title: "Check",
    body: "Every push runs continuous integration.",
    gate: "Types, lint, the full test suite and a production build",
  },
  {
    title: "Review",
    body: "A separate review of every change.",
    gate: "Verified against the checks; screens get a design and accessibility review",
  },
  {
    title: "Secure",
    body: "Security runs on every release.",
    gate: "Secret scan and dependency audit; a full security audit before each launch",
  },
  { title: "Release", body: "Out in a set window, easy to undo.", gate: "Backup first, a dated tag, live checks right after" },
];

/** Each number is stated on the linked case page, so a visitor can check it. */
const proof = [
  { value: "1,802", label: "Unit Tests in the Pricing System", href: "/work/resale-pricing-engine" },
  { value: "50", label: "Reversible Releases in Two Weeks", href: "/work/ecommerce-finance-os" },
  { value: "0.00", label: "Trial Balance After 7 Months of Books Replayed", href: "/work/ecommerce-finance-os" },
  { value: "7¢", label: "AI Cost per Priced Item", href: "/work/resale-pricing-engine" },
];

export function HowIShip() {
  return (
    <section id="how-i-ship" aria-labelledby="how-i-ship-title" className="border-t border-border px-6 py-20 md:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          id="how-i-ship-title"
          title="How I Ship"
          intro="I ship quickly because every change goes through the same six stages, and each one has a gate. Nothing reaches your users until it passes."
        />
        <ol className="mt-12 grid rounded-sm border border-border bg-card sm:grid-cols-2 lg:grid-cols-6">
          {stages.map((s, i) => (
            <li
              key={s.title}
              className="border-b border-border p-5 last:border-b-0 sm:odd:border-r sm:nth-last-2:border-b-0 lg:border-b-0 lg:border-r lg:last:border-r-0"
            >
              <h3 className="text-lg font-semibold text-foreground">
                <span aria-hidden className="font-narrow mr-2.5 inline-flex size-7 items-center justify-center rounded-sm border border-accent-gold align-[0.1em] text-sm font-normal text-accent-text">
                  {i + 1}
                </span>
                {s.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">{s.body}</p>
              <p className="mt-4 border-t border-dashed border-border pt-3 text-sm leading-snug text-foreground">
                <span className="font-narrow block text-accent-text">Gate</span>
                {s.gate}
              </p>
            </li>
          ))}
        </ol>
        <dl className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {proof.map((p) => (
            <div key={p.value} className="flex flex-col-reverse justify-end border-t border-accent-gold pt-4">
              <dt className="font-narrow mt-1 text-sm text-text-secondary">
                <Link
                  href={p.href}
                  className="inline-flex min-h-11 items-center underline decoration-border underline-offset-4 hover:decoration-accent-gold"
                >
                  {p.label}
                </Link>
              </dt>
              <dd className="font-wide m-0 text-4xl font-light text-accent-text">{p.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
