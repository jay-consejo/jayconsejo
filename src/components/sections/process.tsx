import { SectionHeading } from "@/components/section-heading";
import { siteConfig } from "@/lib/site-config";
import { FIRST_CALL_LINE } from "@/lib/sofia-switch";

const steps = [
  {
    title: "Discover",
    body: `We agree on the problem and on what "done" looks like. ${FIRST_CALL_LINE}`,
  },
  {
    title: "Design",
    body: "I pick the stack and draw the system, using cheaper models wherever they do the job well enough.",
  },
  {
    title: "Build",
    body: `I write it with a team of ${siteConfig.stats.agents} AI agents that test, review and deploy every change.`,
  },
  {
    title: "Hand Over",
    body: "It goes live on Vercel, Cloudflare or Railway, or inside your Google Workspace when Sheets is the right tool, with guides your team can run it from.",
  },
];

export function Process() {
  return (
    <section id="process" aria-labelledby="process-title" className="border-t border-border px-6 py-20 md:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          id="process-title"
          title="How I Work"
          intro="The same four steps that got three client systems shipped."
        />
        <ol className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {steps.map((step, i) => (
            <li key={step.title} className="border-t border-accent-gold pt-5">
              <span className="font-narrow text-sm text-accent-text">Step {i + 1}</span>
              <h3 className="mt-1 text-xl font-semibold text-foreground">{step.title}</h3>
              <p className="mt-2 leading-relaxed text-text-secondary">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
