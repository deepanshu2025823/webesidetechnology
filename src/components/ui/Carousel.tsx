"use client";

import { Children, useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * A swipeable row of slides, used for the blog, offer banners, case-study
 * screenshots and the service menu.
 *
 * Native scroll snapping does the moving, so touch swipes, trackpads and
 * keyboard scrolling all work without a library; the arrows and dots only
 * scroll the same track. `itemClass` sets how wide each slide is, so one
 * component covers a full-width banner and a three-up card row.
 */
export function Carousel({
  children,
  itemClass = "basis-[85%] sm:basis-1/2 lg:basis-1/3",
  gap = "gap-5",
  autoPlayMs,
  arrows = true,
  dots = false,
  label,
  className,
  trackClass,
}: {
  children: React.ReactNode;
  itemClass?: string;
  gap?: string;
  /** Advance on its own; pauses while hovered, focused or off screen. */
  autoPlayMs?: number;
  arrows?: boolean;
  dots?: boolean;
  label: string;
  className?: string;
  trackClass?: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = Children.count(children);

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 4);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
    const first = el.firstElementChild as HTMLElement | null;
    const step = first ? first.offsetWidth : el.clientWidth;
    setActive(Math.round(el.scrollLeft / Math.max(1, step)));
  }, []);

  useEffect(() => {
    measure();
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure, count]);

  const scrollBy = useCallback((direction: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const first = el.firstElementChild as HTMLElement | null;
    const step = first ? first.offsetWidth : el.clientWidth;
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  }, []);

  const goTo = (index: number) => {
    const el = track.current;
    const item = el?.children[index] as HTMLElement | undefined;
    if (el && item) el.scrollTo({ left: item.offsetLeft - el.offsetLeft, behavior: "smooth" });
  };

  // Auto-advance, wrapping to the start. Off screen or with reduced motion it
  // stays still.
  useEffect(() => {
    if (!autoPlayMs || paused || count < 2) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      const el = track.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) el.scrollTo({ left: 0, behavior: "smooth" });
      else scrollBy(1);
    }, autoPlayMs);
    return () => window.clearInterval(id);
  }, [autoPlayMs, paused, count, scrollBy]);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      className={cn("relative", className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div
        ref={track}
        onScroll={measure}
        className={cn(
          "scroll-slim flex snap-x snap-mandatory overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          gap,
          trackClass,
        )}
      >
        {Children.map(children, (child, i) => (
          <div
            className={cn("min-w-0 shrink-0 grow-0 snap-start", itemClass)}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
          >
            {child}
          </div>
        ))}
      </div>

      {arrows && count > 1 ? (
        <>
          <CarouselArrow side="left" hidden={atStart} onClick={() => scrollBy(-1)} />
          <CarouselArrow side="right" hidden={atEnd} onClick={() => scrollBy(1)} />
        </>
      ) : null}

      {dots && count > 1 ? (
        <div className="mt-4 flex justify-center gap-2">
          {Array.from({ length: count }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to slide ${i + 1}`}
              aria-current={i === active}
              onClick={() => goTo(i)}
              className={cn(
                "h-1.5 rounded-full transition-all",
                i === active ? "w-6 bg-gold-500" : "w-1.5 bg-navy-900/20 hover:bg-navy-900/40",
              )}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function CarouselArrow({ side, hidden, onClick }: { side: "left" | "right"; hidden: boolean; onClick: () => void }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === "left" ? "Previous" : "Next"}
      tabIndex={hidden ? -1 : 0}
      className={cn(
        "absolute top-1/2 z-10 hidden size-11 -translate-y-1/2 place-items-center rounded-full border border-navy-900/10 bg-white/95 text-navy-900 shadow-lg backdrop-blur transition-all hover:border-gold-500 hover:bg-gold-50 sm:grid",
        side === "left" ? "-left-3" : "-right-3",
        hidden && "pointer-events-none opacity-0",
      )}
    >
      <Icon className="size-5" aria-hidden />
    </button>
  );
}
