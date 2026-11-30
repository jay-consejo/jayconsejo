"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Mic } from "lucide-react";
import { useSofiaState, type SofiaStatus } from "@/components/sofia-state";

const HIDDEN_WHEN = new Set<SofiaStatus>(["connecting", "talking", "locked", "already_contacted", "busy", "fallback"]);
/** Pages where the call isn't offered yet: /websites asks visitors to email instead. */
const NO_CALL_PATHS = new Set(["/websites"]);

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
  if (HIDDEN_WHEN.has(status) || NO_CALL_PATHS.has(pathname)) {
    return null;
  }

  function openContact() {
    const contact = document.getElementById("contact");
    // Pages without the form (case studies, /work) send the visitor to the home page's form.
    if (!contact) {
      router.push("/#contact");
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
      className="fixed right-5 bottom-5 z-50 inline-flex size-14 items-center justify-center rounded-sm bg-primary text-primary-foreground shadow-md shadow-black/25 transition-all hover:bg-accent-light data-[hidden]:pointer-events-none data-[hidden]:translate-y-3 data-[hidden]:opacity-0 md:right-8 md:bottom-8"
    >
      <Mic className="size-6" aria-hidden />
      <span className="sr-only">Talk to Sofia</span>
    </button>
  );
}
