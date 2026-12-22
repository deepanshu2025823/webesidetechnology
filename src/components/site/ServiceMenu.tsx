"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";
import { servicePath } from "@/lib/service-url";

export type MenuCategory = {
  id: string;
  name: string;
  icon: string;
  services: { id: string; title: string; slug: string; icon: string }[];
};

/**
 * The Services menu: categories as a scrolling row of tabs, the chosen
 * category's services beneath. Pointing at a tab switches on a desktop;
 * tapping does on a phone.
 */
export function ServiceMenu({ categories, variant }: { categories: MenuCategory[]; variant: "desktop" | "mobile" }) {
  const [active, setActive] = useState(categories[0]?.id);
  const current = categories.find((c) => c.id === active) ?? categories[0];
  if (!current) return null;
  const desktop = variant === "desktop";

  return (
    <div className={desktop ? "w-[min(46rem,calc(100vw-4rem))] rounded-2xl border border-navy-100 bg-white p-3 shadow-brand" : "pb-3"}>
      <div
        role="tablist"
        aria-label="Service categories"
        className="flex gap-1.5 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={c.id === current.id}
            onMouseEnter={desktop ? () => setActive(c.id) : undefined}
            onFocus={() => setActive(c.id)}
            onClick={() => setActive(c.id)}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors",
              c.id === current.id
                ? "bg-navy-900 text-gold-300"
                : desktop
                  ? "bg-navy-50 text-navy-700 hover:bg-gold-50 hover:text-gold-800"
                  : "bg-white/10 text-navy-100",
            )}
          >
            <Icon name={c.icon} className="size-3.5" />
            {c.name}
          </button>
        ))}
      </div>

      <ul key={current.id} className={cn("animate-fade-in grid gap-1", desktop ? "mt-1 grid-cols-2" : "mt-1")}>
        {current.services.map((s) => (
          <li key={s.id}>
            <Link
              href={servicePath(s.slug)}
              title={s.title}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                desktop ? "text-navy-800 hover:bg-gold-50 hover:text-gold-800" : "text-navy-200 hover:text-gold-300",
              )}
            >
              <span
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-lg",
                  desktop ? "bg-navy-900 text-gold-400" : "bg-white/10 text-gold-300",
                )}
              >
                <Icon name={s.icon} className="size-4" />
              </span>
              {s.title}
            </Link>
          </li>
        ))}
      </ul>

      <Link
        href="/services"
        title="All services"
        className={cn(
          "mt-2 flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-semibold",
          desktop ? "bg-cream text-navy-900 hover:bg-gold-50" : "text-gold-300",
        )}
      >
        All services <ArrowRight className="size-4" aria-hidden />
      </Link>
    </div>
  );
}
