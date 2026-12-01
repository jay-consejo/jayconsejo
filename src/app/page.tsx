import { Hero } from "@/components/sections/hero";
import { HowIShip } from "@/components/sections/how-i-ship";
import { About } from "@/components/sections/about";
import { Contact } from "@/components/sections/contact";
import { ContactEmail } from "@/components/sections/contact-email";
import { SectionHeading } from "@/components/section-heading";
import { DrawingIndex } from "@/components/work/drawing-index";
import { ProductList } from "@/components/work/product-list";
import type { Metadata } from "next";
import { SOFIA_ONLINE } from "@/lib/sofia-switch";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <Hero />
      <section id="projects" aria-labelledby="projects-title" className="border-t border-border px-6 py-20 md:py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            id="projects-title"
            title="Three Client Systems"
            intro="Each one runs a real business. Open a system to see its drawing and the reasons behind it."
          />
          <DrawingIndex />
        </div>
      </section>
      <section id="products" aria-labelledby="products-title" className="border-t border-border px-6 py-20 md:py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeading id="products-title" title="Products of My Own" intro="Things I build and run for myself." />
          <ProductList />
        </div>
      </section>
      <HowIShip />
      <About />
      {SOFIA_ONLINE ? <Contact /> : <ContactEmail />}
    </>
  );
}
