"use client";

import { useRef, useState } from "react";

type Job = { title: string; line: string };
type Panel = { drawing: React.ReactNode; stats: React.ReactNode; cta: React.ReactNode };

/**
 * The hero's three jobs as tabs. The job names are the controls; each panel (a drawing,
 * its numbers and a button) is server-rendered and passed in, so all three are in the
 * page's HTML. Nothing advances by itself.
 */
export function HeroJobs({
  jobs,
  panels,
  intro,
}: {
  jobs: Job[];
  panels: Panel[];
  /** The headline and its line, above the tabs. */
  intro: React.ReactNode;
}) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const n = jobs.length;

  function go(i: number, focus = false) {
    const next = (i + n) % n;
    setActive(next);
    if (focus) tabs.current[next]?.focus();
  }

  return (
    <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
      <div className="lg:col-span-5 lg:pt-6">
        {intro}
        <div
          role="tablist"
          aria-label="Systems I build"
          aria-orientation="vertical"
          className="mt-8 border-t border-border"
          onKeyDown={(e) => {
            const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
            if (step) {
              e.preventDefault();
              go(active + step, true);
            } else if (e.key === "Home" || e.key === "End") {
              e.preventDefault();
              go(e.key === "Home" ? 0 : n - 1, true);
            }
          }}
        >
          {jobs.map((job, i) => {
            const selected = i === active;
            return (
              <button
                key={job.title}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`job-tab-${i}`}
                aria-selected={selected}
                aria-controls={`job-panel-${i}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => go(i)}
                className="group relative grid min-h-11 w-full grid-cols-[2rem_1fr] gap-x-3 border-b border-border py-4 pr-2 text-left"
              >
                {selected && <span aria-hidden className="absolute top-3 bottom-3 -left-4 w-0.5 bg-accent-gold" />}
                <span
                  className={`font-narrow pt-0.5 text-sm ${selected ? "text-figure" : "text-text-secondary"}`}
                  aria-hidden
                >
                  {i + 1}
                </span>
                <span
                  className={`text-lg font-semibold sm:text-xl ${selected ? "text-figure" : "text-foreground group-hover:text-figure"}`}
                >
                  {job.title}
                </span>
                <span
                  className={`col-start-2 mt-1 leading-snug text-text-secondary ${selected ? "" : "max-sm:hidden"}`}
                >
                  {job.line}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-7">
        {panels.map((panel, i) => (
          <div
            key={jobs[i].title}
            role="tabpanel"
            id={`job-panel-${i}`}
            aria-labelledby={`job-tab-${i}`}
            hidden={i !== active}
          >
            {panel.drawing}
            <div className="mt-6 flex flex-wrap items-end gap-x-10 gap-y-5">
              <div className="max-sm:w-full">{panel.stats}</div>
              <div className="flex gap-2 max-sm:w-full sm:ml-auto">
                <button
                  type="button"
                  onClick={() => go(active - 1)}
                  className="inline-flex size-11 shrink-0 items-center justify-center rounded-sm border border-border text-foreground transition-colors hover:border-accent-gold"
                >
                  <span aria-hidden>‹</span>
                  <span className="sr-only">Previous: {jobs[(i - 1 + n) % n].title}</span>
                </button>
                <button
                  type="button"
                  onClick={() => go(active + 1)}
                  className="inline-flex size-11 shrink-0 items-center justify-center rounded-sm border border-border text-foreground transition-colors hover:border-accent-gold"
                >
                  <span aria-hidden>›</span>
                  <span className="sr-only">Next: {jobs[(i + 1) % n].title}</span>
                </button>
                {panel.cta}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
