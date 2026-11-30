// Image routes can't read CSS variables, so the graphite palette (globals.css :root) is spelled out here.
const GROUND = "#171A1E";
const SHEET = "#1D2126";
const RULE = "#2F353C";
const INK = "#ECE6DC";
const SECONDARY = "#9FA09B";
const GOLD = "#C8A87E";

const PARTS = ["Intake", "Engine", "Review", "Approval"];

/** Shared layout for the social preview images: the mark, a short label, the headline, a strip of drawing. */
export function OgFrame({ label, headline, footer }: { label: string; headline: string; footer: string }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "64px 72px",
        background: GROUND,
        color: INK,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", fontSize: 40, color: GOLD, fontWeight: 700, letterSpacing: "-0.02em" }}>JDC</div>
        <div style={{ display: "flex", fontSize: 24, color: SECONDARY }}>{label}</div>
      </div>

      <div style={{ display: "flex", fontSize: 76, lineHeight: 1.05, letterSpacing: "-0.03em", maxWidth: 1000 }}>
        {headline}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          {PARTS.map((part, i) => (
            <div key={part} style={{ display: "flex", alignItems: "center" }}>
              <div
                style={{
                  display: "flex",
                  padding: "12px 22px",
                  fontSize: 22,
                  border: `2px solid ${GOLD}`,
                  borderRadius: 3,
                  background: SHEET,
                  color: INK,
                }}
              >
                {part}
              </div>
              {i < PARTS.length - 1 && <div style={{ display: "flex", width: 48, height: 2, background: GOLD }} />}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", borderTop: `1px solid ${RULE}`, paddingTop: 20, fontSize: 24, color: SECONDARY }}>
          {footer}
        </div>
      </div>
    </div>
  );
}
