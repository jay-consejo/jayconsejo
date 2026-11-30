import Link from "next/link";
import { clientWork } from "@/lib/work";

/** The three client systems as a drawing schedule: one row each, with the number that best sums it up. */
export function DrawingIndex() {
  const rows = clientWork.filter((w) => w.published);
  return (
    <table className="mt-10 w-full border-collapse text-left">
      <caption className="sr-only">Client systems, with the number that best describes each</caption>
      <thead className="max-md:sr-only">
        <tr className="border-b border-border">
          <th scope="col" className="font-narrow w-20 py-3 pr-4 text-sm font-normal text-text-secondary">Drawing</th>
          <th scope="col" className="font-narrow py-3 pr-6 text-sm font-normal text-text-secondary">System</th>
          <th scope="col" className="font-narrow py-3 pr-6 text-sm font-normal text-text-secondary">Client</th>
          <th scope="col" className="font-narrow py-3 text-sm font-normal text-text-secondary">The Number</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((w, i) => {
          const key = w.outcomes?.find((o) => o.label === w.keyOutcome);
          return (
            <tr key={w.slug} className="border-b border-border max-md:grid max-md:grid-cols-[1fr_auto] max-md:gap-x-6 max-md:py-5">
              <td className="py-6 pr-4 align-top text-text-secondary max-md:hidden">{i + 1}</td>
              <td className="py-6 pr-6 align-top max-md:p-0">
                <Link
                  href={`/work/${w.slug}`}
                  className="text-lg font-semibold text-foreground underline-offset-4 hover:text-accent-text hover:underline"
                >
                  {w.title}
                </Link>
                <p className="mt-1 max-w-md text-sm leading-relaxed text-text-secondary">{w.brief}</p>
                <p className="mt-1 text-sm text-text-secondary md:hidden">{w.client}</p>
              </td>
              <td className="py-6 pr-6 align-top text-foreground max-md:hidden">{w.client}</td>
              <td className="py-6 align-top max-md:p-0 max-md:text-right">
                {key && (
                  <>
                    <span className="font-wide block text-3xl leading-none font-light text-figure">{key.value}</span>
                    <span className="mt-1.5 block text-sm text-text-secondary">{key.label}</span>
                  </>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
