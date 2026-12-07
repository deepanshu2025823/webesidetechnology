"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

/**
 * The footer's link groups as tabs on a phone - Services, Company, Contact -
 * so the footer is one short panel instead of a long stack. From the large
 * breakpoint up the tab bar disappears and every panel shows as a column.
 * All panels stay in the HTML either way, so search engines see every link.
 */
export function FooterTabs({
  tabs,
  className,
}: {
  tabs: { key: string; label: string; span: string; content: React.ReactNode }[];
  className?: string;
}) {
  const [active, setActive] = useState(tabs[0]?.key);

  return (
    <div className={cn("lg:grid lg:grid-cols-8 lg:gap-8", className)}>
      <div role="tablist" aria-label="Footer sections" className="mb-6 flex gap-1 rounded-full bg-white/5 p-1 lg:hidden">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            id={`footer-tab-${t.key}`}
            aria-selected={active === t.key}
            aria-controls={`footer-panel-${t.key}`}
            onClick={() => setActive(t.key)}
            className={cn(
              "flex-1 rounded-full px-3 py-2 text-xs font-semibold uppercase tracking-wider transition-colors",
              active === t.key ? "bg-gold-500 text-navy-950" : "text-navy-200 hover:text-white",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tabs.map((t) => (
        <div
          key={t.key}
          role="tabpanel"
          id={`footer-panel-${t.key}`}
          aria-labelledby={`footer-tab-${t.key}`}
          className={cn(t.span, active === t.key ? "animate-fade-in block" : "hidden", "lg:block lg:animate-none")}
        >
          {t.content}
        </div>
      ))}
    </div>
  );
}
