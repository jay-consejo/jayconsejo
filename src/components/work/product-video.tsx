"use client";

import { useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

type Props = { src: string; poster: string; alt: string };

/**
 * A muted showreel that plays only when the visitor presses play, with the same button to
 * pause it (WCAG 2.2.2). The poster, a real frame of the video, shows until then.
 */
export function ProductVideo({ src, poster, alt }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  function toggle() {
    const video = ref.current;
    if (!video) return;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  }

  return (
    <div className="relative">
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload="none"
        poster={poster}
        width={1280}
        height={720}
        aria-label={alt}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="aspect-video h-auto w-full bg-surface object-cover"
      >
        <source src={src} type="video/mp4" />
      </video>
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? `Pause ${alt}` : `Play ${alt}`}
        className="absolute right-3 bottom-3 grid size-11 place-items-center rounded-sm border border-border bg-background text-foreground transition-colors hover:border-accent-gold hover:text-accent-text"
      >
        {playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
      </button>
    </div>
  );
}
