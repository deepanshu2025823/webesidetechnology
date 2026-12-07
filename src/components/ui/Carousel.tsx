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
  // One dot per place the row can rest, not per slide: with three slides in
  // view, the last two have no position of their own.
  const [dotCount, setDotCount] = useState(count);

  /**
   * Where each slide starts, measured from the slides themselves - so the gap
   * between them is included. Stepping by a slide's width alone fell short by
   * the gap, the snap pulled it back, and the row stalled or came to rest
   * between two slides with blank space showing.
   */
  const stops = useCallback(() => {
    const el = track.current;
    if (!el) return [0];
    const kids = [...el.children] as HTMLElement[];
    const max = el.scrollWidth - el.clientWidth;
    const base = kids[0]?.offsetLeft ?? 0;
    // Slides past the last full scroll position share that position.
    return [...new Set(kids.map((k) => Math.min(k.offsetLeft - base, max)))];
  }, []);

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 4);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
    const positions = stops();
    let nearest = 0;
    positions.forEach((p, i) => {
      if (Math.abs(p - el.scrollLeft) < Math.abs(positions[nearest] - el.scrollLeft)) nearest = i;
    });
    setActive(nearest);
  }, [stops]);

  useEffect(() => {
    measure();
    const el = track.current;
    if (!el) return;
    const recount = () => setDotCount(stops().length);
    recount();
    const ro = new ResizeObserver(() => {
      measure();
      recount();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure, stops, count]);

  const goTo = useCallback(
    (index: number) => {
      const el = track.current;
      if (!el) return;
      const positions = stops();
      el.scrollTo({ left: positions[Math.max(0, Math.min(index, positions.length - 1))], behavior: "smooth" });
    },
    [stops],
  );

  /** One slide on, or back; past either end it wraps round, so the row repeats. */
  const scrollBy = useCallback(
    (direction: 1 | -1) => {
      const el = track.current;
      if (!el) return;
      const positions = stops();
      let current = 0;
      positions.forEach((p, i) => {
        if (Math.abs(p - el.scrollLeft) < Math.abs(positions[current] - el.scrollLeft)) current = i;
      });
      const next = (current + direction + positions.length) % positions.length;
      el.scrollTo({ left: positions[next], behavior: "smooth" });
    },
    [stops],
  );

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
      scrollBy(1);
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
          {/* Arrows wrap round, so neither is ever hidden at an end. */}
          <CarouselArrow side="left" hidden={atStart && atEnd} onClick={() => scrollBy(-1)} />
          <CarouselArrow side="right" hidden={atStart && atEnd} onClick={() => scrollBy(1)} />
        </>
      ) : null}

      {dots && dotCount > 1 ? (
        <div className="mt-4 flex justify-center gap-2">
          {Array.from({ length: dotCount }, (_, i) => (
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
