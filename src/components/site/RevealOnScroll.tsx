"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Brings [data-reveal] elements in as they scroll into view (see globals.css).
 *
 * The hidden starting state only applies once this has run and marked the
 * page ready, so a visitor without JavaScript, or a search engine, sees every
 * section at once. It re-scans on each navigation, since a new page brings new
 * elements.
 */
export function RevealOnScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    const pending = [...document.querySelectorAll("[data-reveal]:not(.is-visible)")];
    // Anything already on screen shows straight away, without a flash.
    for (const el of pending) {
      const box = el.getBoundingClientRect();
      if (box.top < window.innerHeight && box.bottom > 0) el.classList.add("is-visible");
      else observer.observe(el);
    }
    root.classList.add("reveal-ready");

    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
