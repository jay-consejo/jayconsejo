"use client";

import { useEffect } from "react";

/**
 * Case-study page helpers: active-section highlight for [data-toc-link] and a
 * reading-progress bar. Everything degrades to static content without JS.
 */
export function ScrollEffects() {
  useEffect(() => {
    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>("[data-toc-link]"));
    const sections = links
      .map((a) => document.getElementById(a.getAttribute("href")?.slice(1) ?? ""))
      .filter((s): s is HTMLElement => s !== null);
    const spy = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          for (const l of links) {
            const active = l.getAttribute("href") === `#${e.target.id}`;
            if (active) l.setAttribute("aria-current", "true");
            else l.removeAttribute("aria-current");
          }
        }
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    sections.forEach((s) => spy.observe(s));

    const bar = document.getElementById("reading-progress");
    const onScroll = () => {
      if (!bar) return;
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      bar.style.width = max > 0 ? `${(h.scrollTop / max) * 100}%` : "0%";
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      spy.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div
      id="reading-progress"
      aria-hidden
      className="fixed top-20 left-0 z-50 h-0.5 w-0 bg-accent-gold transition-[width] duration-100 ease-linear"
    />
  );
}
