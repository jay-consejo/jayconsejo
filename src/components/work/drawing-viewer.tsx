"use client";

import { useEffect, useRef, useState } from "react";
import type { Drawing } from "@/lib/drawings";

type TitleBlockItem = { label: string; value: string };

/**
 * Wraps a server-rendered case drawing. Parts carrying `data-note` are buttons:
 * click, Enter or Space opens that part's note below the drawing (the hint sits above it,
 * so a phone visitor reads it before scrolling past). The title block
 * underneath reads like the corner of an engineering drawing.
 */
export function DrawingViewer({
  drawing,
  titleBlock,
  children,
}: {
  drawing: Drawing;
  titleBlock: TitleBlockItem[];
  children: React.ReactNode;
}) {
  const [selected, setSelected] = useState(drawing.defaultNote);
  const figureRef = useRef<HTMLElement>(null);
  const noteRef = useRef<HTMLDivElement>(null);
  const note = drawing.notes[selected] ?? drawing.notes[drawing.defaultNote];

  useEffect(() => {
    const figure = figureRef.current;
    if (!figure) return;
    figure.querySelectorAll<SVGGElement>("[data-note]").forEach((part) => {
      part.setAttribute("aria-pressed", String(part.dataset.note === selected));
    });
  }, [selected]);

  // Draw the lines in once, when the drawing first comes into view. Without script, or
  // with reduced motion, the drawing simply stays drawn.
  useEffect(() => {
    const figure = figureRef.current;
    if (!figure || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    figure.classList.add("armed");
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          requestAnimationFrame(() => requestAnimationFrame(() => figure.classList.add("in")));
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(figure);
    return () => io.disconnect();
  }, []);

  function pick(target: EventTarget | null) {
    const part = target instanceof Element ? target.closest<SVGGElement>("[data-note]") : null;
    const id = part?.dataset.note;
    if (!id || !drawing.notes[id]) return;
    setSelected(id);
    // On a phone the note sits below a tall drawing: bring it into view if it's off screen.
    const panel = noteRef.current;
    if (panel) {
      const r = panel.getBoundingClientRect();
      if (r.top < 0 || r.bottom > window.innerHeight) {
        const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        panel.scrollIntoView({ block: "nearest", behavior: smooth ? "smooth" : "auto" });
      }
    }
  }

  return (
    <figure ref={figureRef} className="case-figure drawing m-0 overflow-hidden rounded-sm border border-border bg-card">
      <p className="font-narrow m-0 border-b border-border px-5 py-2.5 text-xs text-text-secondary" aria-hidden>
        Select a part of the drawing to read why it was built that way.
      </p>
      <div
        onClick={(e) => pick(e.target)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            const target = e.target instanceof Element ? e.target.closest("[data-note]") : null;
            if (target) {
              e.preventDefault();
              pick(target);
            }
          }
        }}
      >
        {children}
      </div>
      <div ref={noteRef} aria-live="polite" className="min-h-36 scroll-mb-6 border-t border-border px-5 py-4">
        <p className="font-semibold text-foreground">{note.title}</p>
        <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-text-secondary">{note.body}</p>
      </div>
      <figcaption className="sr-only">
        Drawing of {titleBlock[0]?.value}. Each part is a button that shows why it was built that way.
      </figcaption>
      <dl className="grid grid-cols-2 border-t border-border text-sm sm:grid-cols-4">
        {titleBlock.map((item, i) => (
          <div
            key={item.label}
            className={`border-border px-4 py-2.5 ${i % 2 === 0 ? "border-r" : "sm:border-r"} ${i < 2 ? "max-sm:border-b" : ""} last:border-r-0`}
          >
            <dt className="font-narrow text-xs text-text-secondary">{item.label}</dt>
            <dd className="m-0 text-foreground">{item.value}</dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}
