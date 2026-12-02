import type { DiagramId } from "../components/work/case-diagram.tsx";
import { formatSpan, type CaseStudy } from "./work.ts";

export type DrawingNote = { title: string; body: string };

export type Drawing = {
  /** Shown when the drawing first renders, so visitors who never click still read one. */
  defaultNote: string;
  notes: Record<string, DrawingNote>;
};

/**
 * The note behind each part of a case drawing, keyed by the `note` id on its Box.
 * Facts come from the case study itself (lib/work.ts); nothing here names a client.
 */
export const drawings: Record<DiagramId, Drawing> = {
  voice: {
    defaultNote: "sofia",
    notes: {
      form: {
        title: "She Knows Who's Calling",
        body: "A short form comes first: name, email, WhatsApp and what the caller needs. Sofia greets them by name and confirms those details instead of asking for them again.",
      },
      sofia: {
        title: "Why Speech to Speech",
        body: "Amazon Nova Sonic hears and speaks in one model, with no separate transcribe, think and speak chain. Her reply starts about 1.3 seconds after the caller stops talking.",
      },
      brief: {
        title: "Answers From a Written Brief",
        body: "What Sofia says about services, process and price ranges comes from a written knowledge base. She never names a client, and a question outside the brief goes to Jay.",
      },
      calendar: {
        title: "Books Only Real Free Slots",
        body: "During the call she reads the calendar's open times and books the one the caller picks. When a day is full, she offers the next open times instead of guessing.",
      },
      invite: {
        title: "One Invite, One Address",
        body: "The meeting invite goes only to the email on the form, so nobody can book a meeting into someone else's inbox.",
      },
      summary: {
        title: "A Summary in the Lead Sheet",
        body: "After the call, a second model writes a short summary and the lead's details into a sheet, next to the transcript, kept for 12 months. That model keeps no copy of the data.",
      },
      owner: {
        title: "Ready Before the Meeting",
        body: "By the time the meeting starts, the owner has the caller's details, what they need and the full transcript, so the first human call skips the basics.",
      },
      disclosure: {
        title: "She Says She's an AI",
        body: "Every call opens with Sofia saying she's an AI assistant and that the call is recorded. A caller who would rather not talk to her gets an email follow-up instead.",
      },
      interrupt: {
        title: "Talk Over Her Any Time",
        body: "If the caller starts speaking, she stops and listens, the way a person would.",
      },
      cap: {
        title: "A Daily Spending Cap",
        body: "A breaker stops new calls once the day's call minutes reach a set limit, and the site says the line is unavailable until the next day. Running costs can't run away.",
      },
    },
  },
  pricing: {
    defaultNote: "pricing",
    notes: {
      intake: {
        title: "One Form, Private Photos",
        body: "Staff enter the item's details and photos in one form. Photos sit in a private bucket and are only ever shown through short-lived signed links.",
      },
      comps: {
        title: "Live Comparables",
        body: "Every piece is one of a kind, so there is no catalogue price to copy. The system gathers what comparable pieces are listing for right now, one search per item instead of a person searching by hand.",
      },
      condition: {
        title: "The Model Only Reads Photos",
        body: "A vision model describes wear and condition from the photos. Its description is one input to the engine and is shown to the reviewer. It never sets the price.",
      },
      pricing: {
        title: "Why the Pricing Math Is Not an LLM",
        body: "A recommendation the team can't reproduce is a recommendation they can't defend to a customer. The engine is deterministic and unit-tested, and money is whole centavos, so there are no floats in the math.",
      },
      review: {
        title: "Everything on One Screen",
        body: "The reviewer sees the comparables, the condition read and the proposed price side by side, with the reasoning behind the number.",
      },
      approval: {
        title: "Approval Is Its Own Step",
        body: "Approving a price is a separate decision with its own bar, so checking a price and signing it off are never the same click.",
      },
      export: {
        title: "Why Exports Can't Leak",
        body: "Some item fields are internal. Export paths are built so they never receive those fields, rather than filtering them out afterwards. Every export carries a history log, so any price can be traced back.",
      },
      batch: {
        title: "Batch Runs",
        body: "A whole intake can be priced in one run instead of one item at a time.",
      },
      cost: {
        title: "Spend per Run",
        body: "An admin area tracks the balance of each paid research service and the spend per run, so the invoice is never a surprise.",
      },
      match: {
        title: "Match Quality",
        body: "A view of how good the comparable matches really are, so the team can tune categories over time.",
      },
    },
  },
  finance: {
    defaultNote: "gates",
    notes: {
      shopify: {
        title: "Orders Arrive by Themselves",
        body: "A Shopify webhook writes each new order straight into the ops book, on Manila time, with a lock for orders that arrive together. A payload that doesn't match the layout is held for replay instead of written.",
      },
      manual: {
        title: "DMs and Marketplace Orders",
        body: "Orders from social DMs and the marketplace go into the same book in the same format, so every order lives in one place.",
      },
      ops: {
        title: "Why Sheets, Not SaaS",
        body: "The owner can read every formula, edit any tab, and pays nothing per seat. For a team of three, an auditable spreadsheet beats a black box, as long as the automation and the gates are real.",
      },
      remit: {
        title: "Courier Cash You Can See",
        body: "Cash-on-delivery and courier remittances feed an income ledger, and a cash-book sync posts the other side, so cash in transit shows up before it reaches the bank.",
      },
      mgmt: {
        title: "Why Two Books, Not Three",
        body: "A separate finance book made sense on paper and doubled the reconciliation work in practice. Retiring it and letting the management view read the ops book directly removed a whole class of drift.",
      },
      gates: {
        title: "Gates That Fail Loudly",
        body: "Named audit gates run every working session: the trial balance must balance, references between the books must resolve, one platform order ID per order. A gate that can't read the book fails instead of reporting green.",
      },
      rollover: {
        title: "Why the Rollover Is One Button",
        body: "Two buttons in two places for one operation produced a month where nobody was sure the rollover had run. Now one action carries open orders forward and writes an audit row for every cell it touched.",
      },
      report: {
        title: "A Close Report That Must Balance",
        body: "Each month gets a rendered close report, and it has to pass a balance check before it is issued.",
      },
    },
  },
  embedded: {
    defaultNote: "reorder",
    notes: {
      feed: {
        title: "A Read-Only Stock Feed",
        body: "The tool reads the warehouse's stock every 30 minutes, read-only, without keeping customer details. On its first read, the units owed to customers matched the warehouse's own count exactly.",
      },
      reorder: {
        title: "Why the Reorder Number Shows Its Working",
        body: "If the inventory owner can't check a figure, they'll override it by gut. The Reorder Check lays out every step, and new numbers run beside the old ones, switched off, until someone has compared them.",
      },
      po: {
        title: "Orders Rounded to What Ships",
        body: "Purchase orders round to minimum order quantities, boxes and pallets, and run from draft to closed with the supplier's terms attached.",
      },
      "po-approval": {
        title: "Nobody Approves Their Own Order",
        body: "Orders above a set amount need approval, and nobody can approve their own. An approved order can't have its supplier or lines swapped without a new approval.",
      },
      shipment: {
        title: "Shipments Tracked to Arrival",
        body: "Each order carries its ship date and tracking. Six supplier studies put the real deposit-to-arrival time at 48 to 86 days.",
      },
      receiving: {
        title: "Received by the Warehouse's Count",
        body: "Each delivery is received by the warehouse's own count and recorded on its order.",
      },
      paid: {
        title: "Payments and Follow-Ups",
        body: "Payments and follow-ups are tracked on the order until it is closed.",
      },
      inbox: {
        title: "Why Automation Started With Noise",
        body: "Closing machine notifications can't upset a customer, and every closed ticket can be reopened. 870 were closed in one pass, and four rules now close the same noise as it arrives.",
      },
      kb: {
        title: "Why the Ask Box Doesn't Write",
        body: "Agents repeat what it shows to customers. So it returns passages from approved articles word for word, and says when the answer isn't there. It found the right article for 20 of 20 test questions.",
      },
      audit: {
        title: "An Audit With a Fix for Every Finding",
        body: "A WCAG 2.2 AA audit of a flagship product page found 18 issues, three of them critical in the buying path. Every finding came with a fix, code and a test that says when it is done.",
      },
    },
  },
};

/** The corner block of a drawing: which sheet it is, who built it, how long it took, where it runs. */
const BUILT_LABELS = ["Build Time", "Embedded"];

export function titleBlockFor(item: CaseStudy, sheet: number): { label: string; value: string }[] {
  const built = item.outcomes?.find((o) => BUILT_LABELS.includes(o.label))?.value;
  return [
    { label: `Drawing ${sheet} of 3`, value: item.title },
    { label: "Role", value: item.role ?? "" },
    { label: built ? "Built In" : "Dates", value: built ?? formatSpan(item.span) },
    { label: "Runs On", value: item.runsOn ?? "" },
  ];
}

type Fact = { label: string; value: string };

/**
 * The case page side panel. With a drawing on the page, its title block already shows
 * role, build time or dates and where it runs, so the panel keeps only what is left.
 */
export function glanceFor(item: CaseStudy, hasDrawing: boolean): { outcomes: Fact[]; facts: Fact[] } {
  const all = item.outcomes ?? [];
  const builtShown = hasDrawing && all.some((o) => BUILT_LABELS.includes(o.label));
  const outcomes = (hasDrawing ? all.filter((o) => !BUILT_LABELS.includes(o.label)) : all).slice(0, 2);
  const facts: Fact[] = [];
  if (!hasDrawing && item.role) facts.push({ label: "Role", value: item.role });
  if (!hasDrawing || builtShown) facts.push({ label: "Dates", value: formatSpan(item.span) });
  if (!hasDrawing && item.runsOn) facts.push({ label: "Runs On", value: item.runsOn });
  return { outcomes, facts };
}
