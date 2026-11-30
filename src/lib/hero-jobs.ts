import type { DiagramId } from "../components/work/case-diagram.tsx";
import { SOFIA_ONLINE } from "./sofia-switch.ts";

export type HeroJob = {
  id: DiagramId;
  /** The job, in an owner's words. It is also the tab label. */
  title: string;
  line: string;
  /** Client cases: the case the drawing comes from. The voice drawing is Jay's own assistant. */
  caseSlug?: string;
  proof: { value: string; label: string }[];
  cta: { label: string; href: string };
};

/** The hero's three jobs, each shown as a drawing. Numbers come from the case records. */
export const heroJobs: HeroJob[] = [
  {
    id: "voice",
    title: "Answer Every Call",
    line: "An AI receptionist that picks up, answers questions and books the meeting.",
    proof: [
      { value: "1.3 s", label: "Time to Reply" },
      { value: "Under 10¢", label: "Cost of a Five-Minute Call" },
    ],
    cta: SOFIA_ONLINE ? { label: "Talk to Sofia Now", href: "/#contact" } : { label: "Book a Call", href: "/#contact" },
  },
  {
    id: "finance",
    title: "Close the Books",
    line: "Orders, courier cash and a double-entry ledger that closes every month.",
    caseSlug: "ecommerce-finance-os",
    proof: [
      { value: "138", label: "Unbooked Orders Found at One Close" },
      { value: "7", label: "Months of Books Moved Off Sheets" },
    ],
    cta: { label: "See How It Was Built", href: "/work/ecommerce-finance-os" },
  },
  {
    id: "embedded",
    title: "Run the Store",
    line: "Stock, reorders and the support inbox, with the working shown.",
    caseSlug: "embedded-operations-automation",
    proof: [
      { value: "889", label: "No-Work Tickets Closed" },
      { value: "1 in 3", label: "Open Tickets That Weren't Support" },
    ],
    cta: { label: "See How It Was Built", href: "/work/embedded-operations-automation" },
  },
];

/** Title block for the voice drawing, which isn't a client case. */
export const VOICE_TITLE_BLOCK = [
  { label: "Drawing 1 of 3", value: "AI Receptionist" },
  { label: "Built For", value: "This Site" },
  { label: "Live Since", value: "Nov 12, 2026" },
  { label: "Runs On", value: "Amazon Nova Sonic" },
];
