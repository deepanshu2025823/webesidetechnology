"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { X } from "lucide-react";

const KEY = "sahab-festive-popup-2026";

/**
 * The Christmas & New Year offer artwork as a centred popup. It opens a few
 * seconds into the first page of a visit and, once closed, stays closed for
 * the rest of that visit. Only rendered during the festive season.
 */
export function FestivePopup({ href = "/contact" }: { href?: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(KEY)) return;
    } catch {
      /* storage blocked: still show it */
    }
    const t = window.setTimeout(() => setOpen(true), 3500);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function close() {
    setOpen(false);
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {
      /* ignore */
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] grid place-items-center p-4" role="dialog" aria-modal="true" aria-label="Christmas & New Year special offer">
      <button type="button" aria-label="Close offer" title="Close" onClick={close} className="fp-fade absolute inset-0 cursor-default bg-navy-950/70 backdrop-blur-sm" />
      <div className="fp-pop relative w-full max-w-[min(440px,92vw)]">
        <Link href={href} title="Get your website now – Christmas & New Year special offer" onClick={close} className="block overflow-hidden rounded-[22px] shadow-[0_25px_60px_rgba(0,0,0,0.5)] ring-[3px] ring-gold-400">
          <Image
            src="/festive/offer-popup-2026.jpg"
            alt="Christmas & New Year special offer: flat 50% off on all ecommerce & portfolio websites – Sahab India"
            title="Christmas & New Year special offer – flat 50% off on all ecommerce & portfolio websites"
            width={1022}
            height={998}
            sizes="(max-width: 480px) 92vw, 440px"
            priority
            className="h-auto w-full"
          />
        </Link>
        <button
          type="button"
          onClick={close}
          aria-label="Close offer"
          title="Close"
          className="absolute -right-2 -top-3 grid size-10 place-items-center rounded-full bg-white text-navy-950 shadow-lg ring-2 ring-gold-400 transition hover:scale-105"
        >
          <X className="size-5" aria-hidden />
        </button>
      </div>
      <style>{`
        .fp-fade{animation:fp-fade .3s ease-out both}
        .fp-pop{animation:fp-pop .45s cubic-bezier(.2,1.3,.4,1) both}
        @keyframes fp-fade{from{opacity:0}to{opacity:1}}
        @keyframes fp-pop{from{opacity:0;transform:scale(.85) translateY(16px)}to{opacity:1;transform:none}}
        @media (prefers-reduced-motion:reduce){.fp-fade,.fp-pop{animation:none}}
      `}</style>
    </div>
  );
}
