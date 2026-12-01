import Image from "next/image";
import Link from "next/link";
import { CaseFigure } from "@/components/work/case-diagram";
import { DrawingViewer } from "@/components/work/drawing-viewer";
import { HeroJobs } from "@/components/sections/hero-jobs";
import { drawings, titleBlockFor } from "@/lib/drawings";
import { heroJobs, VOICE_TITLE_BLOCK } from "@/lib/hero-jobs";
import { getCase } from "@/lib/work";

export function Hero() {
  const panels = heroJobs.map((job, i) => {
    const item = job.caseSlug ? getCase(job.caseSlug) : undefined;
    const titleBlock = item ? titleBlockFor(item, i + 1) : VOICE_TITLE_BLOCK;
    return {
      drawing: (
        <DrawingViewer drawing={drawings[job.id]} titleBlock={titleBlock}>
          <CaseFigure id={job.id} />
        </DrawingViewer>
      ),
      stats: (
        <dl className="m-0 grid grid-cols-2 items-start gap-x-6 gap-y-5 sm:flex sm:gap-x-10">
          {job.proof.map((p) => (
            <div key={p.label} className="flex flex-col-reverse">
              <dt className="mt-1.5 max-w-44 text-sm leading-snug text-text-secondary">{p.label}</dt>
              <dd className="font-wide m-0 text-3xl leading-none font-light text-figure sm:text-4xl">{p.value}</dd>
            </div>
          ))}
        </dl>
      ),
      cta: (
        <Link
          href={job.cta.href}
          className="inline-flex min-h-11 items-center justify-center rounded-sm bg-primary px-5 text-base font-semibold text-primary-foreground transition-colors hover:bg-accent-light max-sm:flex-1"
        >
          {job.cta.label}
        </Link>
      ),
    };
  });

  return (
    <section id="hero" className="px-6 pt-32 pb-20 md:pt-36 md:pb-28">
      <div className="mx-auto max-w-6xl">
        <HeroJobs
          jobs={heroJobs.map(({ title, line }) => ({ title, line }))}
          panels={panels}
          intro={
            <>
              <h1 className="font-wide text-4xl leading-tight font-light tracking-tight text-balance text-foreground sm:text-5xl lg:text-6xl lg:leading-none">
                I build the systems small companies run on.
              </h1>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-text-secondary">
                Three jobs most businesses need done. Each one was built for a real business.
              </p>
              <div className="mt-8 flex items-center gap-4">
                <Image
                  src="/assets/portraits/jay-formal.jpg"
                  alt="Jay Consejo"
                  width={56}
                  height={56}
                  className="size-14 rounded-sm object-cover"
                />
                <p className="max-w-sm text-sm leading-snug text-text-secondary">
                  Jay Consejo. Based in Manila, working with teams in the US and the Philippines.
                </p>
              </div>
            </>
          }
        />
      </div>
    </section>
  );
}
