export type DiagramId = "voice" | "pricing" | "finance" | "embedded";

type Stagger = { i?: number };
type BoxProps = Stagger & {
  x: number;
  y: number;
  w?: number;
  h?: number;
  label: string;
  sub?: string;
  accent?: boolean;
  fs?: number;
  /** Key into the drawing's notes (lib/drawings.ts). Makes the part selectable. */
  note?: string;
};

function Box({ x, y, w = 128, h = 52, label, sub, accent, i = 0, fs = 12, note }: BoxProps) {
  const selectable = note
    ? { role: "button", tabIndex: 0, "aria-pressed": false, "data-note": note }
    : {};
  return (
    <g className="node" style={{ "--i": i } as React.CSSProperties} {...selectable}>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={2}
        fill="var(--card)"
        stroke="var(--accent-gold)"
        strokeWidth={accent ? 1.5 : 1}
      />
      {note && <path className="selected-mark" d={`M${x} ${y} h14 L${x} ${y + 14} z`} fill="var(--accent-gold)" />}
      <text
        x={x + w / 2}
        y={y + (sub ? h / 2 - 4 : h / 2 + 1)}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={fs}
        fontWeight={600}
        fill="var(--foreground)"
      >
        {label}
      </text>
      {sub && (
        <text
          className="font-narrow"
          x={x + w / 2}
          y={y + h / 2 + 12}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={11}
          fill="var(--text-secondary)"
        >
          {sub}
        </text>
      )}
    </g>
  );
}

/** A connector. It draws itself in once when the figure comes into view (see `.case-figure .flow`). */
function Arrow({ d, i = 0, marker }: Stagger & { d: string; marker: string }) {
  return (
    <path
      className="flow"
      style={{ "--i": i } as React.CSSProperties}
      d={d}
      fill="none"
      stroke="var(--accent-gold)"
      strokeWidth={1.25}
      markerEnd={`url(#${marker})`}
    />
  );
}

function Frame({
  marker,
  title,
  w,
  h,
  children,
}: {
  marker: string;
  title: string;
  w: number;
  h: number;
  children: React.ReactNode;
}) {
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      role="group"
      aria-label={title}
      className="block w-full bg-card font-sans"
      style={{ aspectRatio: `${w} / ${h}` }}
    >
      <defs>
        <marker
          id={marker}
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M0 0 L10 5 L0 10 z" fill="var(--accent-gold)" />
        </marker>
        <pattern id={`${marker}-grid`} width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0 H0 V40" fill="none" stroke="var(--border-subtle)" strokeWidth={1} />
        </pattern>
      </defs>
      <rect width={w} height={h} fill={`url(#${marker}-grid)`} aria-hidden />
      <text className="font-narrow" x={30} y={28} fontSize={11} fill="var(--text-secondary)">
        {title}
      </text>
      {children}
    </svg>
  );
}

const VOICE_TITLE = "Call to Booked Meeting";

/** Same geometry as the pricing flow: the call itself up top, what happens after it below. */
function VoiceWide() {
  const m = "arrow-voice-w";
  return (
    <Frame marker={m} title={VOICE_TITLE} w={640} h={360}>
      <Box note="form" x={32} y={90} label="Website Form" sub="name, email, the need" i={0} />
      <Arrow marker={m} d="M160 116 H188" i={0} />
      <Box note="sofia" x={190} y={90} label="Sofia" sub="speech to speech" accent i={1} />
      <Arrow marker={m} d="M318 116 H346" i={1} />
      <Box note="brief" x={348} y={90} label="What She Knows" sub="a written brief only" i={2} />
      <Arrow marker={m} d="M476 116 H504" i={2} />
      <Box note="calendar" x={506} y={90} w={102} label="Calendar" sub="real free slots" accent i={3} />

      <Arrow marker={m} d="M557 142 V216 H542" i={3} />
      <Box note="invite" x={412} y={190} label="Invite" sub="to the form's email" i={4} />
      <Arrow marker={m} d="M412 216 H384" i={4} />
      <Box note="summary" x={254} y={190} label="Call Summary" sub="lead row + transcript" i={5} />
      <Arrow marker={m} d="M254 216 H226" i={5} />
      <Box note="owner" x={96} y={190} label="Owner" sub="ready for the meeting" accent i={6} />

      <Box note="disclosure" x={32} y={282} w={150} h={44} label="Says She's an AI" sub="and that it's recorded" i={7} />
      <Box note="interrupt" x={198} y={282} w={150} h={44} label="Talk Over Her" sub="she stops and listens" i={8} />
      <Box note="cap" x={364} y={282} w={150} h={44} label="Daily Cap" sub="call minutes per day" i={9} />
      <text x={608} y={348} textAnchor="end" fontSize={9.5} fill="var(--muted-foreground)">
        Nova Sonic, Lightsail, Apps Script
      </text>
    </Frame>
  );
}

/** Same seven steps as the wide layout, stacked so they fit a 375px screen. */
function VoiceTall() {
  const m = "arrow-voice-t";
  return (
    <Frame marker={m} title={VOICE_TITLE} w={320} h={566}>
      <Box note="form" x={30} y={46} w={260} h={44} label="Website Form" sub="name, email, the need" i={0} />
      <Arrow marker={m} d="M160 90 V106" i={0} />
      <Box note="sofia" x={30} y={108} w={260} h={44} label="Sofia" sub="speech to speech" accent i={1} />
      <Arrow marker={m} d="M160 152 V168" i={1} />
      <Box note="brief" x={30} y={170} w={260} h={44} label="What She Knows" sub="a written brief only" i={2} />
      <Arrow marker={m} d="M160 214 V230" i={2} />
      <Box note="calendar" x={30} y={232} w={260} h={44} label="Calendar" sub="real free slots" accent i={3} />
      <Arrow marker={m} d="M160 276 V292" i={3} />
      <Box note="invite" x={30} y={294} w={260} h={44} label="Invite" sub="to the form's email" i={4} />
      <Arrow marker={m} d="M160 338 V354" i={4} />
      <Box note="summary" x={30} y={356} w={260} h={44} label="Call Summary" sub="lead row + transcript" i={5} />
      <Arrow marker={m} d="M160 400 V416" i={5} />
      <Box note="owner" x={30} y={418} w={260} h={44} label="Owner" sub="ready for the meeting" accent i={6} />

      <Box note="disclosure" x={30} y={484} w={84} h={44} fs={10} label="Says It's AI" i={7} />
      <Box note="interrupt" x={118} y={484} w={84} h={44} fs={10} label="Talk Over Her" i={8} />
      <Box note="cap" x={206} y={484} w={84} h={44} fs={10} label="Daily Cap" i={9} />
      <text x={290} y={550} textAnchor="end" fontSize={9.5} fill="var(--muted-foreground)">
        Nova Sonic, Lightsail, Apps Script
      </text>
    </Frame>
  );
}

const PRICING_TITLE = "Intake to Approved Price";
const FINANCE_TITLE = "Order to Closed Month";

function PricingWide() {
  const m = "arrow-pricing-w";
  return (
    <Frame marker={m} title={PRICING_TITLE} w={640} h={360}>
      <Box note="intake" x={32} y={90} label="Item + Photos" sub="staff intake form" i={0} />
      <Arrow marker={m} d="M160 116 H188" i={0} />
      <Box note="comps" x={190} y={90} label="Comparables" sub="live listings" i={1} />
      <Arrow marker={m} d="M318 116 H346" i={1} />
      <Box note="condition" x={348} y={90} label="Condition Read" sub="from photos only" i={2} />
      <Arrow marker={m} d="M476 116 H504" i={2} />
      <Box note="pricing" x={506} y={90} w={102} label="Pricing" sub="deterministic" accent i={3} />

      <Arrow marker={m} d="M557 142 V216 H542" i={3} />
      <Box note="review" x={412} y={190} label="Review" sub="comps + photos + price" i={4} />
      <Arrow marker={m} d="M412 216 H384" i={4} />
      <Box note="approval" x={254} y={190} label="Approval" sub="separate decision" i={5} />
      <Arrow marker={m} d="M254 216 H226" i={5} />
      <Box note="export" x={96} y={190} label="Export" sub="private fields excluded" accent i={6} />

      <Box note="batch" x={32} y={282} w={150} h={44} label="Batch Runs" sub="whole intake at once" i={7} />
      <Box note="cost" x={198} y={282} w={150} h={44} label="Cost Dashboard" sub="spend per run" i={8} />
      <Box note="match" x={364} y={282} w={150} h={44} label="Match Quality" sub="tune categories" i={9} />
      <text x={608} y={318} textAnchor="end" fontSize={9.5} fill="var(--muted-foreground)">
        Workers, D1, R2
      </text>
    </Frame>
  );
}

/** Same seven steps as the wide layout, stacked so they fit a 375px screen. */
function PricingTall() {
  const m = "arrow-pricing-t";
  return (
    <Frame marker={m} title={PRICING_TITLE} w={320} h={566}>
      <Box note="intake" x={30} y={46} w={260} h={44} label="Item + Photos" sub="staff intake form" i={0} />
      <Arrow marker={m} d="M160 90 V106" i={0} />
      <Box note="comps" x={30} y={108} w={260} h={44} label="Comparables" sub="live listings" i={1} />
      <Arrow marker={m} d="M160 152 V168" i={1} />
      <Box note="condition" x={30} y={170} w={260} h={44} label="Condition Read" sub="from photos only" i={2} />
      <Arrow marker={m} d="M160 214 V230" i={2} />
      <Box note="pricing" x={30} y={232} w={260} h={44} label="Pricing" sub="deterministic" accent i={3} />
      <Arrow marker={m} d="M160 276 V292" i={3} />
      <Box note="review" x={30} y={294} w={260} h={44} label="Review" sub="comps + photos + price" i={4} />
      <Arrow marker={m} d="M160 338 V354" i={4} />
      <Box note="approval" x={30} y={356} w={260} h={44} label="Approval" sub="separate decision" i={5} />
      <Arrow marker={m} d="M160 400 V416" i={5} />
      <Box note="export" x={30} y={418} w={260} h={44} label="Export" sub="private fields excluded" accent i={6} />

      <Box note="batch" x={30} y={484} w={84} h={44} fs={10} label="Batch Runs" i={7} />
      <Box note="cost" x={118} y={484} w={84} h={44} fs={10} label="Cost Dashboard" i={8} />
      <Box note="match" x={206} y={484} w={84} h={44} fs={10} label="Match Quality" i={9} />
      <text x={290} y={550} textAnchor="end" fontSize={9.5} fill="var(--muted-foreground)">
        Workers, D1, R2
      </text>
    </Frame>
  );
}

function FinanceWide() {
  const m = "arrow-finance-w";
  return (
    <Frame marker={m} title={FINANCE_TITLE} w={640} h={360}>
      <Box note="shopify" x={32} y={70} w={118} h={44} label="Shopify" sub="webhook intake" i={0} />
      <Box note="manual" x={32} y={126} w={118} h={44} label="Manual Entry" sub="DMs, marketplace" i={1} />
      <Arrow marker={m} d="M150 92 H180 V116" i={0} />
      <Arrow marker={m} d="M150 148 H180 V124" i={1} />
      <Arrow marker={m} d="M180 120 H196" i={2} />
      <Box
        x={198}
        y={92}
        w={140}
        h={56}
        note="ops" label="Ops & Admin Book"
        sub="orders, cash, counts"
        accent
        i={2}
      />
      <Arrow marker={m} d="M338 120 H366" i={3} />
      <Box
        x={368}
        y={92}
        w={140}
        h={56}
        note="remit" label="Remittance & Cash"
        sub="COD, rider, gateway"
        i={3}
      />
      <Arrow marker={m} d="M438 148 V178" i={4} />
      <Box
        x={368}
        y={180}
        w={140}
        h={56}
        note="mgmt" label="Management View"
        sub="journal, TB, P&L, cash"
        accent
        i={4}
      />
      <Arrow marker={m} d="M508 208 H536" i={5} />
      <Box note="gates" x={538} y={180} w={70} h={56} label="Gates" sub="must pass" i={5} />
      <Arrow marker={m} d="M573 236 V274 H510" i={6} />
      <Box note="rollover" x={368} y={252} w={140} h={44} label="Monthly Rollover" sub="one menu action" i={6} />
      <Arrow marker={m} d="M368 274 H290 V148" i={7} />
      <text x={200} y={286} fontSize={9.5} fill="var(--muted-foreground)">
        carry open orders into next month
      </text>
      <Box note="report" x={32} y={252} w={150} h={44} label="Close Report" sub="balance-checked PDF" i={7} />
      <text x={608} y={318} textAnchor="end" fontSize={9.5} fill="var(--muted-foreground)">
        Sheets, Apps Script, Python gates
      </text>
    </Frame>
  );
}

/** Stacked variant: the two intakes merge, then the month runs top to bottom. */
function FinanceTall() {
  const m = "arrow-finance-t";
  return (
    <Frame marker={m} title={FINANCE_TITLE} w={320} h={522}>
      <Box note="shopify" x={30} y={46} w={126} h={44} label="Shopify" sub="webhook intake" i={0} />
      <Box note="manual" x={164} y={46} w={126} h={44} label="Manual Entry" sub="DMs, marketplace" i={1} />
      <Arrow marker={m} d="M93 90 V98 H136 V106" i={0} />
      <Arrow marker={m} d="M227 90 V98 H184 V106" i={1} />
      <Box
        x={30}
        y={108}
        w={260}
        h={48}
        note="ops" label="Ops & Admin Book"
        sub="orders, cash, counts"
        accent
        i={2}
      />
      <Arrow marker={m} d="M160 156 V174" i={2} />
      <Box
        x={30}
        y={176}
        w={260}
        h={48}
        note="remit" label="Remittance & Cash"
        sub="COD, rider, gateway"
        i={3}
      />
      <Arrow marker={m} d="M160 224 V242" i={3} />
      <Box
        x={30}
        y={244}
        w={260}
        h={48}
        note="mgmt" label="Management View"
        sub="journal, TB, P&L, cash"
        accent
        i={4}
      />
      <Arrow marker={m} d="M160 292 V310" i={4} />
      <Box note="gates" x={30} y={312} w={260} h={44} label="Gates" sub="must pass" i={5} />
      <Arrow marker={m} d="M160 356 V374" i={5} />
      <Box note="report" x={30} y={376} w={260} h={44} label="Close Report" sub="balance-checked PDF" i={6} />
      <Arrow marker={m} d="M160 420 V438" i={6} />
      <Box
        x={30}
        y={440}
        w={260}
        h={44}
        note="rollover" label="Monthly Rollover"
        sub="carry open orders forward"
        i={7}
      />
      {/* Loop back up the left gutter into the ops book — the month restarts. */}
      <Arrow marker={m} d="M30 462 H14 V132 H28" i={7} />
      <text x={290} y={506} textAnchor="end" fontSize={9.5} fill="var(--muted-foreground)">
        Sheets, Apps Script, Python gates
      </text>
    </Frame>
  );
}

const EMBEDDED_TITLE = "Stock Signal to Closed Order";

/** Same geometry as the pricing flow: the purchasing loop up top, the other workstreams below. */
function EmbeddedWide() {
  const m = "arrow-embedded-w";
  return (
    <Frame marker={m} title={EMBEDDED_TITLE} w={640} h={360}>
      <Box note="feed" x={32} y={90} label="3PL Stock Feed" sub="every 30 minutes" i={0} />
      <Arrow marker={m} d="M160 116 H188" i={0} />
      <Box note="reorder" x={190} y={90} label="Reorder Check" sub="every step shown" i={1} />
      <Arrow marker={m} d="M318 116 H346" i={1} />
      <Box note="po" x={348} y={90} label="Purchase Order" sub="MOQ, boxes, pallets" i={2} />
      <Arrow marker={m} d="M476 116 H504" i={2} />
      <Box note="po-approval" x={506} y={90} w={102} label="Approval" sub="never your own" accent i={3} />

      <Arrow marker={m} d="M557 142 V216 H542" i={3} />
      <Box note="shipment" x={412} y={190} label="Shipment" sub="ship date + tracking" i={4} />
      <Arrow marker={m} d="M412 216 H384" i={4} />
      <Box note="receiving" x={254} y={190} label="Receiving" sub="by the 3PL's count" i={5} />
      <Arrow marker={m} d="M254 216 H226" i={5} />
      <Box note="paid" x={96} y={190} label="Paid & Closed" sub="follow-ups tracked" accent i={6} />

      <Box note="inbox" x={32} y={282} w={150} h={44} label="Support Inbox" sub="870 noise tickets closed" i={7} />
      <Box note="kb" x={198} y={282} w={150} h={44} label="Knowledge Base" sub="answers from articles only" i={8} />
      <Box note="audit" x={364} y={282} w={150} h={44} label="Accessibility Audit" sub="WCAG 2.2 AA" i={9} />
      {/* Longer than the pricing stack line, so it sits under the bottom row instead of beside it. */}
      <text x={608} y={348} textAnchor="end" fontSize={9.5} fill="var(--muted-foreground)">
        FastAPI, React, Railway
      </text>
    </Frame>
  );
}

/** Same seven steps as the wide layout, stacked so they fit a 375px screen. */
function EmbeddedTall() {
  const m = "arrow-embedded-t";
  return (
    <Frame marker={m} title={EMBEDDED_TITLE} w={320} h={566}>
      <Box note="feed" x={30} y={46} w={260} h={44} label="3PL Stock Feed" sub="every 30 minutes" i={0} />
      <Arrow marker={m} d="M160 90 V106" i={0} />
      <Box note="reorder" x={30} y={108} w={260} h={44} label="Reorder Check" sub="every step shown" i={1} />
      <Arrow marker={m} d="M160 152 V168" i={1} />
      <Box note="po" x={30} y={170} w={260} h={44} label="Purchase Order" sub="MOQ, boxes, pallets" i={2} />
      <Arrow marker={m} d="M160 214 V230" i={2} />
      <Box note="po-approval" x={30} y={232} w={260} h={44} label="Approval" sub="never your own" accent i={3} />
      <Arrow marker={m} d="M160 276 V292" i={3} />
      <Box note="shipment" x={30} y={294} w={260} h={44} label="Shipment" sub="ship date + tracking" i={4} />
      <Arrow marker={m} d="M160 338 V354" i={4} />
      <Box note="receiving" x={30} y={356} w={260} h={44} label="Receiving" sub="by the 3PL's count" i={5} />
      <Arrow marker={m} d="M160 400 V416" i={5} />
      <Box note="paid" x={30} y={418} w={260} h={44} label="Paid & Closed" sub="follow-ups tracked" accent i={6} />

      <Box note="inbox" x={30} y={484} w={84} h={44} fs={10} label="Support Inbox" i={7} />
      <Box note="kb" x={118} y={484} w={84} h={44} fs={10} label="Knowledge Base" i={8} />
      <Box note="audit" x={206} y={484} w={84} h={44} fs={10} label="Accessibility" i={9} />
      <text x={290} y={550} textAnchor="end" fontSize={9.5} fill="var(--muted-foreground)">
        FastAPI, React, Railway
      </text>
    </Frame>
  );
}

/** Project Omega's governance loop, sized for a 16:9 product tile. Static: no selectable parts. */
const OMEGA_TITLE = "Every Action, Checked";

/** Sized near 1:1 for the product column (~280–360 px wide), so labels stay ~12 px. */
function OmegaWide() {
  const m = "arrow-omega";
  return (
    <Frame marker={m} title={OMEGA_TITLE} w={360} h={236}>
      <Box x={124} y={44} w={132} h={40} label="Owner Signs Rules" />
      <Box x={16} y={110} w={104} h={44} label="Agent Asks" />
      <Box x={140} y={110} w={100} h={44} label="Policy Check" accent />
      <Box x={260} y={110} w={88} h={44} label="Budget Fuse" sub="stops at 1.75×" />
      <Box x={260} y={180} w={88} h={40} label="Act" />
      <Box x={112} y={180} w={128} h={40} label="Action Ledger" />
      <Arrow marker={m} d="M190 84 V108" />
      <Arrow marker={m} d="M120 132 H138" />
      <Arrow marker={m} d="M240 132 H258" />
      <Arrow marker={m} d="M304 154 V178" />
      <Arrow marker={m} d="M260 200 H242" />
    </Frame>
  );
}

/** The same flow stacked, so its labels stay readable in a phone-width column. */
function OmegaTall() {
  const m = "arrow-omega-t";
  return (
    <Frame marker={m} title={OMEGA_TITLE} w={320} h={356}>
      <Box x={30} y={46} w={176} h={44} label="Agent Asks" />
      <Arrow marker={m} d="M118 90 V106" />
      <Box x={30} y={108} w={176} h={44} label="Policy Check" accent />
      <Box x={222} y={108} w={68} h={44} label="Owner" sub="signs rules" />
      <Arrow marker={m} d="M222 130 H208" />
      <Arrow marker={m} d="M118 152 V168" />
      <Box x={30} y={170} w={176} h={44} label="Budget Fuse" sub="stops at 1.75×" />
      <Arrow marker={m} d="M118 214 V230" />
      <Box x={30} y={232} w={176} h={44} label="Act" />
      <Arrow marker={m} d="M118 276 V292" />
      <Box x={30} y={294} w={176} h={44} label="Action Ledger" />
    </Frame>
  );
}

/** Project Omega's drawing: stacked below `sm`, landscape from `sm` up (like CaseFigure). */
export function OmegaDrawing() {
  return (
    <>
      <div className="sm:hidden">
        <OmegaTall />
      </div>
      <div className="max-sm:hidden">
        <OmegaWide />
      </div>
    </>
  );
}

const WIDE: Record<DiagramId, () => React.JSX.Element> = {
  voice: VoiceWide,
  pricing: PricingWide,
  finance: FinanceWide,
  embedded: EmbeddedWide,
};
const TALL: Record<DiagramId, () => React.JSX.Element> = {
  voice: VoiceTall,
  pricing: PricingTall,
  finance: FinanceTall,
  embedded: EmbeddedTall,
};

/**
 * A case drawing. Stacked layout below 720px so the whole flow is readable at
 * 375px without sideways scrolling and every part stays at least 44px tall;
 * landscape from 720px up (narrower, the landscape parts shrink under 44px).
 *
 * The connectors' draw-in is a CSS transition, not a keyframe animation (see
 * the `.case-figure .flow` rules in globals.css for why). Keep it that way.
 */
export function CaseFigure({ id }: { id: DiagramId }) {
  const Tall = TALL[id];
  const Wide = WIDE[id];
  return (
    <>
      <div className="mx-auto max-w-105 min-[720px]:hidden">
        <Tall />
      </div>
      <div className="max-[720px]:hidden">
        <Wide />
      </div>
    </>
  );
}
