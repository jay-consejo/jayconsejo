import type { Metadata } from "next";
import Link from "next/link";
import { SectionHeading } from "@/components/section-heading";
import { DrawingIndex } from "@/components/work/drawing-index";
import { ProductList } from "@/components/work/product-list";
import { siteConfig } from "@/lib/site-config";
import { BOOK_CALL_LINE } from "@/lib/sofia-switch";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Client systems in production and products built end to end by Jay Consejo: internal tools, finance and ops systems, and AI products.",
  alternates: { canonical: `${siteConfig.url}/work` },
};

export default function WorkIndexPage() {
  return (
    <div className="px-6 pt-32 pb-24 md:pb-32">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <h1 className="font-wide text-4xl leading-tight font-light tracking-tight text-foreground sm:text-5xl">
            Systems that ship, then keep running.
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-text-secondary">
            Client work is written up without names: the problem, what got built, and how it stays correct. The
            products are my own.
          </p>
        </div>

        <section aria-labelledby="client-title" className="mt-16">
          <SectionHeading id="client-title" title="Client Systems" />
          <DrawingIndex />
        </section>

        <section aria-labelledby="products-title" className="mt-20">
          <SectionHeading id="products-title" title="Products" />
          <ProductList />
        </section>

        <div className="mt-20 max-w-3xl rounded-sm border border-border bg-card p-8 md:p-10">
          <h2 className="font-wide text-2xl font-light text-foreground sm:text-3xl">Need Something Like This?</h2>
          <p className="mt-3 max-w-xl text-text-secondary">{BOOK_CALL_LINE}</p>
          <Link
            href="/#contact"
            className="mt-6 inline-flex min-h-12 items-center justify-center rounded-sm bg-primary px-6 text-base font-semibold text-primary-foreground transition-colors hover:bg-accent-light"
          >
            Book a Call
          </Link>
        </div>
      </div>
    </div>
  );
}
