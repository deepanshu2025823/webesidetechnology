"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, Home, Phone, Sparkles } from "lucide-react";
import { WhatsappIcon } from "@/components/ui/SocialIcons";
import { cn } from "@/lib/utils";

/**
 * Thumb-reach navigation for phones. The two right-hand slots are the actions
 * that actually convert — calling and WhatsApp — so they sit where the thumb
 * naturally lands.
 */
export function MobileBottomNav({
  phone,
  whatsapp,
  siteName,
}: {
  phone: string;
  whatsapp: string;
  siteName: string;
}) {
  const pathname = usePathname();

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const waDigits = whatsapp.replace(/[^\d]/g, "");
  const waText = encodeURIComponent(`Hi ${siteName}, I'd like to discuss a project.`);

  // Home, Services | WhatsApp, raised in the middle | Portfolio, Call - the
  // conversation the site exists to start is the one under the thumb.
  const item = (href: string, label: string, Icon: typeof Home) => (
    <li key={href}>
      <Link
        href={href}
        title={`${label} – ${siteName}`}
        aria-current={isActive(href) ? "page" : undefined}
        className={cn(
          "relative flex h-full flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors",
          // White throughout, as the client asked; the gold bar marks the current page.
          "text-white",
          !isActive(href) && "opacity-90 hover:opacity-100",
        )}
      >
        {isActive(href) ? <span aria-hidden className="absolute top-0 h-0.5 w-8 rounded-full bg-gold-400" /> : null}
        <Icon className="size-5" aria-hidden />
        {label}
      </Link>
    </li>
  );

  return (
    <nav
      aria-label="Quick navigation"
      // The row is pinned to --mobile-bar rather than sized by its contents, so
      // the clearance the footer and the chat widget reserve is always exactly
      // the height this occupies.
      className="fixed inset-x-0 bottom-0 z-40 rounded-t-3xl border-t border-white/10 bg-navy-950/95 pb-[var(--bottom-inset)] shadow-[0_-8px_30px_rgba(1,12,55,0.35)] backdrop-blur lg:hidden"
    >
      <ul className="mx-auto grid h-[var(--mobile-bar)] max-w-lg grid-cols-5">
        {item("/", "Home", Home)}
        {item("/services", "Services", Sparkles)}

        <li className="relative flex justify-center">
          <a
            href={waDigits ? `https://wa.me/${waDigits}?text=${waText}` : "/contact"}
            {...(waDigits ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            aria-label={waDigits ? "Chat on WhatsApp" : "Enquire"}
            title={waDigits ? `Chat with ${siteName} on WhatsApp` : `Enquire with ${siteName}`}
            className="absolute -top-6 flex flex-col items-center gap-1"
          >
            <span className="grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg ring-4 ring-navy-950 transition-transform active:scale-95">
              {waDigits ? <WhatsappIcon className="size-7" aria-hidden /> : <Sparkles className="size-6" aria-hidden />}
            </span>
            <span className="text-[10px] font-semibold text-white">{waDigits ? "WhatsApp" : "Enquire"}</span>
          </a>
        </li>

        {/* "Portfolio", matching the header menu - the same destination called
            two different things reads as two different places. */}
        {item("/portfolio", "Portfolio", Briefcase)}

        <li>
          <a
            href={phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : "/contact"}
            title={phone ? `Call ${siteName} on ${phone}` : `Contact ${siteName}`}
            className="flex h-full flex-col items-center justify-center gap-1 text-[10px] font-medium text-white opacity-90 transition-opacity hover:opacity-100"
          >
            <Phone className="size-5" aria-hidden />
            {phone ? "Call" : "Contact"}
          </a>
        </li>
      </ul>
    </nav>
  );
}
