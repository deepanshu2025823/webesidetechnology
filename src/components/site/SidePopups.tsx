"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, GripHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type SidePopup = {
  id: string;
  title: string;
  body: string;
  ctaLabel: string;
  ctaUrl: string;
  image: string | null;
  tabLabel: string;
  side: string;
  delaySeconds: number;
};

type State = "waiting" | "open" | "tucked";

const STORE = "sahab-popups-tucked";
const PHONE = "(max-width: 639px)";

function tuckedIds(): string[] {
  try {
    return JSON.parse(sessionStorage.getItem(STORE) ?? "[]");
  } catch {
    return [];
  }
}

function remember(ids: string[]) {
  try {
    sessionStorage.setItem(STORE, JSON.stringify(ids));
  } catch {
    // Private mode or blocked storage: it just opens again on the next page.
  }
}

/**
 * Cards that slide in from the side after a short delay, like an ad panel.
 *
 * Closing one slides it back out and leaves a tab on the edge, so the offer is
 * one click away without covering the page again; the choice holds for the rest
 * of the visit. On a phone there is room for one card, so a popup whose turn
 * comes while another is open waits tucked on its tab instead.
 */
export function SidePopups({ popups }: { popups: SidePopup[] }) {
  const [state, setState] = useState<Record<string, State>>({});

  useEffect(() => {
    const tucked = new Set(tuckedIds());

    // One closed earlier in this visit goes straight to its tab; the rest slide
    // in once their delay is up.
    const timers = popups.map((p) =>
      window.setTimeout(
        () => {
          setState((prev) => {
            if ((prev[p.id] ?? "waiting") !== "waiting") return prev;
            if (tucked.has(p.id)) return { ...prev, [p.id]: "tucked" };
            const phone = window.matchMedia(PHONE).matches;
            const busy = phone && Object.values(prev).includes("open");
            return { ...prev, [p.id]: busy ? "tucked" : "open" };
          });
        },
        tucked.has(p.id) ? 0 : Math.max(0, p.delaySeconds) * 1000,
      ),
    );
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [popups]);

  const close = (id: string) => {
    setState((prev) => ({ ...prev, [id]: "tucked" }));
    remember([...new Set([...tuckedIds(), id])]);
  };

  const reopen = (id: string) =>
    setState((prev) => {
      const phone = window.matchMedia(PHONE).matches;
      // On a phone, opening one tucks whichever was open.
      const next = phone
        ? Object.fromEntries(Object.entries(prev).map(([k, v]) => [k, v === "open" ? "tucked" : v]))
        : { ...prev };
      return { ...next, [id]: "open" };
    });

  // Side cards and their tabs can be dragged up and down the edge; how far is
  // remembered for the visit. A drag that moved more than a few pixels is not
  // also a click.
  const [offset, setOffset] = useState<Record<string, number>>({});
  const dragged = useRef(false);
  const drag = useRef<{ id: string; startY: number; base: number } | null>(null);

  const dragHandlers = (id: string) => ({
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      drag.current = { id, startY: e.clientY, base: offset[id] ?? 0 };
      dragged.current = false;
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      const d = drag.current;
      if (!d || d.id !== id) return;
      const dy = e.clientY - d.startY;
      if (Math.abs(dy) > 5) dragged.current = true;
      if (dragged.current) setOffset((prev) => ({ ...prev, [id]: d.base + dy }));
    },
    onPointerUp: () => {
      drag.current = null;
      // Let the click that follows a drag see the flag, then clear it.
      window.setTimeout(() => {
        dragged.current = false;
      }, 0);
    },
  });

  // Escape closes an open centred popup.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const open = popups.find((p) => p.side === "CENTER" && state[p.id] === "open");
      if (open) close(open.id);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  if (!popups.length) return null;

  const sides = popups.filter((p) => p.side !== "CENTER");
  const center = popups.filter((p) => p.side === "CENTER");

  return (
    <>
      {sides.map((p) => {
        const left = p.side === "LEFT";
        const s = state[p.id] ?? "waiting";
        // Two on the same side start one above the other.
        const sameSideBefore = sides.slice(0, sides.indexOf(p)).filter((o) => (o.side === "LEFT") === left).length;
        const top = `clamp(5rem, calc(${28 + sameSideBefore * 22}vh + ${offset[p.id] ?? 0}px), calc(100dvh - 9rem))`;

        return (
          <div key={p.id} aria-live="polite">
            <aside
              aria-label={p.title}
              aria-hidden={s !== "open"}
              inert={s !== "open"}
              style={{ top }}
              className={cn(
                "fixed z-40 w-[min(20rem,calc(100vw-3.5rem))] transition-transform duration-500 ease-out",
                left ? "left-0" : "right-0",
                s === "open" ? "translate-x-0" : left ? "-translate-x-[110%]" : "translate-x-[110%]",
              )}
            >
              <div
                className={cn(
                  "relative overflow-hidden border border-gold-400/40 bg-navy-950 text-white shadow-2xl",
                  left ? "rounded-r-2xl border-l-0" : "rounded-l-2xl border-r-0",
                )}
              >
                <div aria-hidden className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-gold-700 via-gold-400 to-gold-700" />
                {/* Drag handle: the card can be moved up and down its edge. */}
                <button
                  type="button"
                  aria-label="Drag to move"
                  {...dragHandlers(p.id)}
                  className="absolute left-1/2 top-1.5 z-10 flex h-4 w-12 -translate-x-1/2 cursor-grab touch-none items-center justify-center rounded-full text-white/40 hover:text-white/80 active:cursor-grabbing"
                >
                  <GripHorizontal className="size-4" aria-hidden />
                </button>
                {p.image ? (
                  <div className="relative aspect-[2/1]">
                    <Image src={p.image} alt="" fill sizes="320px" className="object-cover" />
                  </div>
                ) : null}
                <CloseButton onClick={() => close(p.id)} title={p.title} />
                <div className="p-5 pr-12 pt-6">
                  <Body p={p} onGo={() => close(p.id)} />
                </div>
              </div>
            </aside>

            {/* The tab it tucks back to, which can also be dragged. */}
            <button
              type="button"
              onClick={() => {
                if (!dragged.current) reopen(p.id);
              }}
              {...dragHandlers(p.id)}
              aria-label={`Open: ${p.title}`}
              style={{ top }}
              className={cn(
                "fixed z-40 flex touch-none items-center gap-1.5 bg-gold-500 px-1.5 py-3 text-xs font-semibold uppercase tracking-wider text-navy-950 shadow-lg transition-transform duration-500 [writing-mode:vertical-rl] hover:bg-gold-400",
                left ? "left-0 rotate-180 rounded-l-lg" : "right-0 rounded-l-lg",
                s === "tucked" ? "animate-nudge translate-x-0" : left ? "-translate-x-full" : "translate-x-full",
              )}
              tabIndex={s === "tucked" ? 0 : -1}
            >
              {p.tabLabel || p.title}
            </button>
          </div>
        );
      })}

      {center.map((p) => {
        const s = state[p.id] ?? "waiting";
        return (
          <div key={p.id}>
            {/* A proper popup: centred, over a dimmed page, closed with the
                cross, the backdrop or Escape. */}
            {s === "open" ? (
              <div
                role="dialog"
                aria-modal="true"
                aria-label={p.title}
                onClick={() => close(p.id)}
                className="animate-fade-in fixed inset-0 z-[75] flex items-center justify-center bg-navy-950/70 p-4 backdrop-blur-sm"
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="animate-pop relative w-full max-w-md overflow-hidden rounded-3xl border border-gold-400/40 bg-navy-950 text-white shadow-2xl"
                >
                  {p.image ? (
                    <div className="relative aspect-[16/10]">
                      <Image src={p.image} alt="" fill sizes="448px" className="object-cover" priority />
                      <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/20 to-transparent" />
                    </div>
                  ) : null}
                  <CloseButton onClick={() => close(p.id)} title={p.title} />
                  <div className={cn("relative px-7 pb-7", p.image ? "-mt-10" : "pt-8")}>
                    <Body p={p} onGo={() => close(p.id)} big />
                  </div>
                </div>
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => reopen(p.id)}
              aria-label={`Open: ${p.title}`}
              tabIndex={s === "tucked" ? 0 : -1}
              className={cn(
                "fixed right-0 top-[45vh] z-40 flex items-center rounded-l-lg bg-gold-500 px-1.5 py-3 text-xs font-semibold uppercase tracking-wider text-navy-950 shadow-lg transition-transform duration-500 [writing-mode:vertical-rl] hover:bg-gold-400",
                s === "tucked" ? "animate-nudge translate-x-0" : "translate-x-full",
              )}
            >
              {p.tabLabel || p.title}
            </button>
          </div>
        );
      })}
    </>
  );
}

function CloseButton({ onClick, title }: { onClick: () => void; title: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Close: ${title}`}
      className="absolute right-2.5 top-2.5 z-10 grid size-8 place-items-center rounded-full bg-navy-950/60 text-white backdrop-blur transition-colors hover:bg-white/25"
    >
      <X className="size-4" aria-hidden />
    </button>
  );
}

function Body({ p, onGo, big }: { p: SidePopup; onGo: () => void; big?: boolean }) {
  const external = /^https?:\/\//i.test(p.ctaUrl);
  return (
    <>
      <p className={cn("font-display leading-snug text-white", big ? "text-3xl" : "text-xl")}>{p.title}</p>
      {p.body ? <p className={cn("mt-2 leading-relaxed text-navy-200", big ? "text-base" : "text-sm")}>{p.body}</p> : null}
      {p.ctaLabel && p.ctaUrl ? (
        <Link
          href={p.ctaUrl}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          onClick={onGo}
          className={cn(
            "mt-5 inline-flex items-center gap-2 rounded-full bg-gold-500 font-semibold text-navy-950 transition-colors hover:bg-gold-400",
            big ? "px-6 py-3 text-base" : "px-4 py-2 text-sm",
          )}
        >
          {p.ctaLabel}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      ) : null}
    </>
  );
}
