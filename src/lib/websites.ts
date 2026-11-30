/**
 * Copy and data for /websites, the page for local service businesses (HVAC, plumbing,
 * home services). No prices here: every business gets its own quote after it replies.
 */

import { siteConfig } from "./site-config.ts";

export type SampleSite = {
  slug: string;
  name: string;
  oneLiner: string;
  url: string;
  image: string;
};

/** Made-up businesses, built to show the work. Always labelled as samples on the page. */
export const sampleSites: SampleSite[] = [
  {
    slug: "night-owl",
    name: "Night Owl Air Rescue",
    oneLiner:
      "24-hour AC repair. The headline shows the visitor's own time, and the call button is always one tap away.",
    url: "https://sample-night-owl.jay-consejo.workers.dev",
    image: "/websites/night-owl.webp",
  },
  {
    slug: "cibolo-creek",
    name: "Cibolo Creek Heating & Air",
    oneLiner:
      "Drag a room from hot to cool, then see a price range for the job before anyone visits.",
    url: "https://sample-cibolo-creek.jay-consejo.workers.dev",
    image: "/websites/cibolo-creek.webp",
  },
  {
    slug: "hartwell",
    name: "Hartwell & Daughters",
    oneLiner:
      "A family-run shop. Tap a room in the drawn house, pick a tune-up plan, choose a time for the visit.",
    url: "https://sample-hartwell.jay-consejo.workers.dev",
    image: "/websites/hartwell.webp",
  },
];

export const included: { title: string; items: string[] }[] = [
  {
    title: "The Site",
    items: [
      "Pages for the services you offer and the areas you cover",
      "A call button that's always one tap away on a phone",
      "A quote or contact form that lands in your inbox",
      "Fast on a phone, even on a weak signal",
      "Set up so Google can find and list you",
    ],
  },
  {
    title: "Ongoing Maintenance",
    items: [
      "Hosting, kept running",
      "Edits when you need them: hours, photos, services, offers",
      "Changes sent by email, no logins to learn",
      "Your domain stays in your name",
    ],
  },
];

export const steps: { title: string; body: string }[] = [
  { title: "Free Preview", body: "Send your business name. I build a first look at your homepage." },
  { title: "You Approve", body: "Tell me what to change. Nothing goes live until you're happy with it." },
  { title: "Live in Days", body: "Your site goes up, and I keep it running and up to date." },
];

export const faq: { q: string; a: string }[] = [
  {
    q: "Who owns the domain?",
    a: "You do. It's registered in your name and it stays yours.",
  },
  {
    q: "What happens if I cancel?",
    a: "Your domain stays yours. The rest depends on the terms we agree before any work starts. They're written down, so you know what stopping the monthly maintenance means before you sign up.",
  },
  {
    q: "Why is there no price list?",
    a: "A one-truck repair shop and a twelve-van HVAC company need different sites. Tell me about yours and I'll send a quote that fits it, with the monthly maintenance spelled out.",
  },
  {
    q: "Is hosting included?",
    a: "Yes. Hosting is part of the monthly maintenance, along with your edits.",
  },
  {
    q: "How do edits work?",
    a: "Email what you want changed: new photos, hours, services or a seasonal offer. Edits are part of the monthly maintenance.",
  },
  {
    q: "How fast can it go live?",
    a: "Days, not months, once you've approved the preview.",
  },
  {
    q: "Are the sample sites real companies?",
    a: "No. They're made-up businesses, built to show the work, and each one is labelled as a sample.",
  },
];

/** The business inbox shown on /websites. */
export const WEBSITES_EMAIL = siteConfig.email;

/** Prefilled so a reply from a phone takes one tap and three lines. */
export function websitesMailto(email: string = WEBSITES_EMAIL): string {
  const subject = "Website for my business";
  const body = "Business name:\nWhat you do and where:\nCurrent website (if any):\n";
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
