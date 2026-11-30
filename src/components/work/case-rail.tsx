import Link from "next/link";
import { BOOK_CALL_LINE } from "@/lib/sofia-switch";
import { STATUS_LABEL, formatSpan, toId, type CaseStudy } from "@/lib/work";

function Card({
  title,
  children,
  className = "",
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`border-t border-border pt-4 pb-2 ${className}`}>
      <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      <div className="mt-3">{children}</div>
    </div>
  );
}

export function CaseRail({ item }: { item: CaseStudy }) {
  const toc = [
    ...(item.sections?.map((s) => s.heading) ?? []),
    ...(item.outcomes ? ["Engineering Outcomes"] : []),
    ...(item.notes ? ["Decision Notes"] : []),
  ];
  const glance = item.outcomes?.slice(0, 2) ?? [];

  return (
    <aside className="flex flex-col gap-6 lg:sticky lg:top-28 lg:self-start">
      <Card title="On This Page" className="hidden lg:block">
        <ul className="-mx-2.5 flex flex-col gap-0.5">
          {toc.map((h) => (
            <li key={h}>
              <a
                href={`#${toId(h)}`}
                data-toc-link
                className="toc-link flex min-h-10 items-center gap-2.5 rounded-sm px-2.5 py-2 text-sm text-text-secondary transition-colors hover:text-foreground"
              >
                {h}
              </a>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="At a Glance">
        {glance.length > 0 && (
          <div className="grid grid-cols-2 gap-3">
            {glance.map((o) => (
              <div key={o.label}>
                <div className="font-wide text-2xl leading-none font-light text-figure">{o.value}</div>
                <div className="mt-1.5 text-sm text-text-secondary">{o.label}</div>
              </div>
            ))}
          </div>
        )}
        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-3.5 gap-y-1.5 text-sm">
          {item.role && (
            <>
              <dt className="text-text-secondary">Role</dt>
              <dd className="text-foreground">{item.role}</dd>
            </>
          )}
          <dt className="text-text-secondary">Dates</dt>
          <dd className="text-foreground">{formatSpan(item.span)}</dd>
          <dt className="text-text-secondary">Status</dt>
          <dd className="text-foreground">{STATUS_LABEL[item.status]}</dd>
          {item.runsOn && (
            <>
              <dt className="text-text-secondary">Runs On</dt>
              <dd className="text-foreground">{item.runsOn}</dd>
            </>
          )}
        </dl>
      </Card>

      <div className="rounded-sm border border-border bg-card p-5">
        <h2 className="text-sm font-semibold text-foreground">Need Something Like This?</h2>
        <p className="mt-3 text-sm text-text-secondary">
          {BOOK_CALL_LINE}
        </p>
        <Link
          href="/#contact"
          className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-sm bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-accent-light"
        >
          Book a Call
        </Link>
      </div>
    </aside>
  );
}
