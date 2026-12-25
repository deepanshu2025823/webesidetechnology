import { Header, type NavNode } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { JsonLd } from "@/components/JsonLd";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { MobileBottomNav } from "@/components/site/MobileBottomNav";
import { ChatWidget } from "@/components/site/ChatWidget";
import { SidePopups } from "@/components/site/SidePopups";
import { RevealOnScroll } from "@/components/site/RevealOnScroll";
import { SeasonalEffects } from "@/components/site/SeasonalEffects";
import { FestiveBar } from "@/components/site/FestiveBar";
import { FestivePopup } from "@/components/site/FestivePopup";
import { currentSeason } from "@/lib/season";
import { getBranches, getMenu, getPopups, getServiceCategories, getSettings } from "@/lib/queries";
import { organizationJsonLd } from "@/lib/seo";

// Rendered for each visit. The database sits on the same machine, so a page
// costs milliseconds of queries, every visitor sees the latest edits, and the
// build never needs a database - it used to prerender from the remote one.
export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, header, footerServices, footerCompany, legal, jsonLd, popups, branches, categories] = await Promise.all([
    getSettings(),
    getMenu("HEADER"),
    getMenu("FOOTER_SERVICES"),
    getMenu("FOOTER_COMPANY"),
    getMenu("LEGAL"),
    organizationJsonLd(),
    getPopups(),
    getBranches(),
    getServiceCategories(),
  ]);

  const nav: NavNode[] = header.map((item) => ({
    id: item.id,
    label: item.label,
    url: item.url,
    isExternal: item.isExternal,
    children: item.children.map((c) => ({
      id: c.id,
      label: c.label,
      url: c.url,
      isExternal: c.isExternal,
    })),
  }));

  const flatten = (items: { id: string; label: string; url: string; isExternal: boolean }[]) =>
    items.map(({ id, label, url, isExternal }) => ({ id, label, url, isExternal }));

  const season = currentSeason();

  return (
    <>
      <JsonLd data={jsonLd} />
      <a
        href="#main"
        title="Skip to content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-gold-500 focus:px-5 focus:py-2 focus:text-sm focus:font-semibold focus:text-navy-950"
      >
        Skip to content
      </a>
      <FestiveBar season={season} brand={settings.siteName || "Sahab India"} ctaHref="/contact" ctaLabel="Talk to us" />
      <Header
        nav={nav}
        logo={settings.logoDark}
        siteName={settings.siteName}
        phone={settings.phone}
        ctaLabel={settings.ctaButton}
        ctaUrl={settings.ctaUrl}
        serviceMenu={categories
          .filter((c) => c.services.length)
          .map((c) => ({
            id: c.id,
            name: c.name,
            icon: c.icon,
            services: c.services.map((s) => ({ id: s.id, title: s.title, slug: s.slug, icon: s.icon })),
          }))}
      />
      {/*
        The clearance for the fixed mobile bar belongs on the footer, not here —
        the bar overlaps whatever is last on the page, and that is the footer's
        legal row rather than the content above it.
      */}
      <main id="main">{children}</main>
      <Footer
        settings={settings}
        serviceLinks={flatten(footerServices)}
        companyLinks={flatten(footerCompany)}
        legalLinks={flatten(legal)}
        branches={branches}
      />
      {/* The floating button is desktop-only; on phones WhatsApp lives in the bottom bar. */}
      {settings.whatsapp ? <WhatsAppButton number={settings.whatsapp} siteName={settings.siteName} /> : null}

      <ChatWidget siteName={settings.siteName} />
      <RevealOnScroll />
      {/* Christmas, then New Year: picks the season from the date and switches itself off after 4 Jan. */}
      <SeasonalEffects season={season} />
      {season ? <FestivePopup href="/web-development" /> : null}

      <SidePopups
        popups={popups.map((p) => ({
          id: p.id,
          title: p.title,
          body: p.body,
          ctaLabel: p.ctaLabel,
          ctaUrl: p.ctaUrl,
          image: p.image,
          tabLabel: p.tabLabel,
          side: p.side,
          delaySeconds: p.delaySeconds,
        }))}
      />

      <MobileBottomNav phone={settings.phone} whatsapp={settings.whatsapp} siteName={settings.siteName} />
    </>
  );
}
