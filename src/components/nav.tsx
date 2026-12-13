"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { ThemeToggle } from "@/components/theme-toggle";
import { websitesMailto } from "@/lib/websites";
import { SOFIA_ONLINE } from "@/lib/sofia-switch";
import { contactHrefFrom, isWebsitesPath } from "@/lib/sofia-lane";

export function Nav() {
  const [open, setOpen] = useState(false);
  // The websites page leads with Sofia (same as its page CTA) and falls back to email while she's offline;
  // elsewhere the default CTA leads to the homepage call form.
  const onWebsites = isWebsitesPath(usePathname());
  const cta = !onWebsites
    ? { href: siteConfig.ctaHref, label: siteConfig.ctaLabel }
    : SOFIA_ONLINE
      ? { href: contactHrefFrom("/websites"), label: "Talk to Sofia" }
      : { href: websitesMailto(), label: "Email Jay" };

  return (
    <header className="fixed top-0 z-50 w-full border-b border-border bg-background">
      <nav className="mx-auto flex h-20 max-w-6xl items-center justify-between px-6">
        <Link
          href="/"
          className="inline-flex min-h-11 min-w-11 items-center font-mark text-2xl font-semibold tracking-tight text-accent-gold"
        >
          {siteConfig.logo}
        </Link>

        {/* Desktop nav */}
        <ul className="hidden items-center gap-8 md:flex">
          {siteConfig.nav.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                className="inline-flex min-h-11 min-w-11 items-center justify-center text-sm font-medium text-text-secondary transition-colors hover:text-foreground"
              >
                {item.label}
              </a>
            </li>
          ))}
          <li>
            <ThemeToggle />
          </li>
          <li>
            <a
              href={cta.href}
              className="inline-flex min-h-11 items-center rounded-sm bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-accent-light"
            >
              {cta.label}
            </a>
          </li>
        </ul>

        {/* Mobile toggle */}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="-mr-3 inline-flex size-11 items-center justify-center text-foreground md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div
          id="mobile-menu"
          className="border-t border-border bg-background px-6 py-6 md:hidden"
        >
          <ul className="flex flex-col gap-2">
            {siteConfig.nav.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="inline-flex min-h-11 min-w-11 items-center text-base font-medium text-text-secondary transition-colors hover:text-foreground"
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li className="pt-2">
              <a
                href={cta.href}
                onClick={() => setOpen(false)}
                className="inline-flex min-h-11 items-center rounded-sm bg-primary px-5 text-sm font-semibold text-primary-foreground"
              >
                {cta.label}
              </a>
            </li>
            <li className="border-t border-border pt-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-text-secondary">
                  Theme
                </span>
                <ThemeToggle />
              </div>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
