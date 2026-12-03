"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Mic } from "lucide-react";
import { useSofiaState, type SofiaStatus } from "@/components/sofia-state";
import { contactHrefFrom } from "@/lib/sofia-lane";

const HIDDEN_WHEN = new Set<SofiaStatus>(["connecting", "talking", "locked", "already_contacted", "busy", "fallback"]);

export function SofiaBubble() {
  const { status } = useSofiaState();
  const pathname = usePathname();
  const router = useRouter();
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const contact = document.getElementById("contact");
    if (!contact) return;
    const observer = new IntersectionObserver(
      (entries) => setHidden(entries[0]?.isIntersecting ?? false),
      { rootMargin: "-20% 0px -20% 0px" },
    );
    observer.observe(contact);
    return () => observer.disconnect();
    // Re-run after client-side navigation: the form only exists on the home page.
  }, [pathname]);

  // Hidden during a call and once it has ended, so it never sits on top of the call card.
  if (HIDDEN_WHEN.has(status)) {
    return null;
  }

  function openContact() {
    // The call form lives on the home page only. Other pages (case studies, /work, /websites,
    // whose #contact is an email card) send the visitor there.
    const contact = pathname === "/" ? document.getElementById("contact") : null;
    if (!contact) {
      router.push(contactHrefFrom(pathname));
      return;
    }
    contact.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => {
      const nameInput = document.getElementById("name") as HTMLInputElement | null;
      nameInput?.focus({ preventScroll: true });
    }, 600);
  }

  return (
    <button
      type="button"
      onClick={openContact}
      aria-label="Talk to Sofia, Jay's AI Executive Assistant"
      data-hidden={hidden || undefined}
      className="fixed right-5 bottom-5 z-50 inline-flex size-14 items-center justify-center rounded-sm bg-primary text-primary-foreground border-2 border-background transition-all hover:bg-accent-light data-[hidden]:pointer-events-none data-[hidden]:translate-y-3 data-[hidden]:opacity-0 md:right-8 md:bottom-8"
    >
      <Mic className="size-6" aria-hidden />
      <span className="sr-only">Talk to Sofia</span>
    </button>
  );
}
