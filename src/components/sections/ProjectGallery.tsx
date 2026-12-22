"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * A case study's screenshots: one large frame with a thumbnail strip, and a
 * full-screen viewer on click. Arrows, swipe and the keyboard all move through
 * it; Escape closes the viewer.
 */
export function ProjectGallery({ images, title }: { images: string[]; title: string }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const touchX = useRef<number | null>(null);
  const count = images.length;

  const go = useCallback((step: number) => setIndex((i) => (i + step + count) % count), [count]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, go]);

  if (!count) return null;

  const swipe = {
    onTouchStart: (e: React.TouchEvent) => {
      touchX.current = e.touches[0].clientX;
    },
    onTouchEnd: (e: React.TouchEvent) => {
      if (touchX.current === null) return;
      const dx = e.changedTouches[0].clientX - touchX.current;
      if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      touchX.current = null;
    },
  };

  return (
    <div className="mt-12">
      <div className="flex items-end justify-between gap-4">
        <h2 className="text-2xl text-navy-900">Gallery</h2>
        <p className="text-sm text-slate-500">
          {index + 1} / {count}
        </p>
      </div>

      <div className="group relative mt-5 overflow-hidden rounded-2xl border border-navy-900/10 bg-navy-950" {...swipe}>
        <button type="button" onClick={() => setOpen(true)} className="relative block aspect-[16/10] w-full" aria-label="Open full screen">
          <Image
            key={images[index]}
            src={images[index]}
            alt={`${title}: screenshot ${index + 1}`}
            title={`${title}: screenshot ${index + 1}`}
            fill
            sizes="(max-width: 1024px) 100vw, 760px"
            className="animate-fade-in object-contain"
          />
          <span className="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-white/90 text-navy-900 opacity-0 shadow transition-opacity group-hover:opacity-100">
            <Expand className="size-4" aria-hidden />
          </span>
        </button>
        {count > 1 ? (
          <>
            <NavButton side="left" onClick={() => go(-1)} />
            <NavButton side="right" onClick={() => go(1)} />
          </>
        ) : null}
      </div>

      {count > 1 ? (
        <div className="mt-3 flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show screenshot ${i + 1}`}
              aria-current={i === index}
              className={cn(
                "relative aspect-[16/10] w-24 shrink-0 overflow-hidden rounded-lg border-2 transition-all sm:w-28",
                i === index ? "border-gold-500" : "border-transparent opacity-60 hover:opacity-100",
              )}
            >
              <Image src={src} alt={`${title}: screenshot ${i + 1}`} title={`${title}: screenshot ${i + 1}`} fill sizes="112px" className="object-cover" />
            </button>
          ))}
        </div>
      ) : null}

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${title} gallery`}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-navy-950/95 p-4 backdrop-blur-sm"
          {...swipe}
        >
          <div onClick={(e) => e.stopPropagation()} className="relative h-[80dvh] w-full max-w-6xl">
            <Image src={images[index]} alt={`${title}: screenshot ${index + 1}`} title={`${title}: screenshot ${index + 1}`} fill sizes="100vw" className="object-contain" />
          </div>
          {count > 1 ? (
            <>
              <NavButton side="left" onClick={() => go(-1)} big />
              <NavButton side="right" onClick={() => go(1)} big />
            </>
          ) : null}
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close"
            className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/25"
          >
            <X className="size-5" aria-hidden />
          </button>
          <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-sm text-navy-200">
            {index + 1} / {count}
          </p>
        </div>
      ) : null}
    </div>
  );
}

function NavButton({ side, onClick, big }: { side: "left" | "right"; onClick: () => void; big?: boolean }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      aria-label={side === "left" ? "Previous screenshot" : "Next screenshot"}
      className={cn(
        "absolute top-1/2 grid -translate-y-1/2 place-items-center rounded-full bg-white/90 text-navy-900 shadow-lg transition-colors hover:bg-gold-400",
        big ? "size-12" : "size-10",
        side === "left" ? (big ? "left-4" : "left-3") : big ? "right-4" : "right-3",
      )}
    >
      <Icon className="size-5" aria-hidden />
    </button>
  );
}
