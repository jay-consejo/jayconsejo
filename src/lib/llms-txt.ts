import { heroJobs } from "./hero-jobs.ts";
import { siteConfig } from "./site-config.ts";
import { clientWork, productWork } from "./work.ts";

/** A plain-text summary of the site for AI assistants (the llms.txt convention), built from the site's own data. */
export function llmsTxt(): string {
  const url = siteConfig.url;
  const cases = clientWork
    .filter((w) => w.published)
    .map((w) => {
      const key = w.outcomes?.find((o) => o.label === w.keyOutcome);
      const number = key ? ` ${key.label}: ${key.value}.` : "";
      return `- [${w.title}](${url}/work/${w.slug}): ${w.brief ?? w.oneLiner}${number}`;
    });
  const products = productWork.map((p) => `- ${p.title}${p.url ? ` (${p.url})` : ""}: ${p.oneLiner}`);
  const jobs = heroJobs.map((j) => `- ${j.title}: ${j.line}`);

  return [
    `# ${siteConfig.name}`,
    "",
    `> ${siteConfig.description}`,
    "",
    `Contact: ${siteConfig.email}. Book a call: ${url}/#contact`,
    "",
    "## What I Build",
    ...jobs,
    "",
    "## Client Systems",
    "Client names are kept private.",
    ...cases,
    "",
    "## Products of My Own",
    ...products,
    "",
    "## Pages",
    `- [Work](${url}/work): all client systems and products`,
    `- [Websites](${url}/websites): phone-first websites for HVAC, plumbing and home-service businesses`,
    `- [Privacy](${url}/privacy)`,
    "",
  ].join("\n");
}
