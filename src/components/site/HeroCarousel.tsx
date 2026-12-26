"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const EVERY_MS = 4500;

/**
 * The small slideshow in the empty right-hand side of an inner page's hero —
 * "Service ke sabhi pages pr yaha side pr ek carousel bna do chhota sa".
 * Fades between pictures, pauses while hovered or focused, and stays still for
 * people who ask their system for reduced motion.
 */
export function HeroCarousel({ images, label }: { images: string[]; label: string }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = images.length;

  useEffect(() => {
    if (count < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % count), EVERY_MS);
    return () => window.clearInterval(t);
  }, [count, paused]);

  if (!count) return null;
  const go = (n: number) => setI((n + count) % count);

  return (
    <div
      className="relative"
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <span aria-hidden className="absolute -right-3 -top-3 h-full w-full rounded-2xl border-2 border-gold-400/40" />
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-white/10 bg-navy-900 shadow-2xl shadow-navy-950/50">
        {images.map((src, n) => (
          <Image
            key={`${src}-${n}`}
            src={src}
            alt={`${label} ${n + 1} of ${count}`}
            fill
            sizes="(min-width: 1280px) 440px, (min-width: 768px) 38vw, 0px"
            priority={n === 0}
            aria-hidden={n !== i}
            className={cn("object-cover transition-opacity duration-700", n === i ? "opacity-100" : "opacity-0")}
          />
        ))}
        {count > 1 ? (
          <>
            <button
              type="button"
              onClick={() => go(i - 1)}
              aria-label="Previous picture"
              className="absolute left-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-navy-950/60 text-white backdrop-blur transition-colors hover:bg-gold-500 hover:text-navy-950"
            >
              <ChevronLeft className="size-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => go(i + 1)}
              aria-label="Next picture"
              className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-navy-950/60 text-white backdrop-blur transition-colors hover:bg-gold-500 hover:text-navy-950"
            >
              <ChevronRight className="size-4" aria-hidden />
            </button>
          </>
        ) : null}
      </div>
      {count > 1 ? (
        <div className="mt-3 flex justify-center gap-1.5">
          {images.map((_, n) => (
            <button
              key={n}
              type="button"
              onClick={() => go(n)}
              aria-label={`Show picture ${n + 1}`}
              aria-current={n === i}
              className={cn("h-1.5 rounded-full transition-all", n === i ? "w-6 bg-gold-400" : "w-1.5 bg-white/30 hover:bg-white/60")}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
