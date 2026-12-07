/**
 * Backfills the home page's new editable pieces with exactly what the page used
 * to render from code, so turning these on changes nothing visually until an
 * editor decides otherwise.
 *
 * Safe to re-run: every write is an upsert keyed on something stable, and
 * copy that an editor has already changed is left alone.
 */
import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../src/generated/prisma/client";
import { mariaDbConfig } from "../src/lib/db-config";
import { HOME_SECTIONS } from "../src/lib/home-sections";
import { LOCATIONS } from "./content/locations";

const prisma = new PrismaClient({ adapter: new PrismaMariaDb(mariaDbConfig()) });

/** The array that used to live at the top of the home page. */
const HIGHLIGHTS = [
  { icon: "Rocket", title: "Launch fast", description: "Sprint-based delivery with weekly demos, so momentum never stalls." },
  { icon: "ShieldCheck", title: "Own everything", description: "Source code, domains, hosting and ad accounts stay in your name." },
  { icon: "BadgeCheck", title: "Measurable work", description: "Every retainer reports on rankings, leads, spend and pipeline." },
  { icon: "Headset", title: "One point of contact", description: "A dedicated account manager across every service you buy." },
];

/**
 * Starting cards for "Top industries we serve", matched to the portals and
 * services Sahab India sells — LMS, locum management, limo and travel portals,
 * stores. Editable at /admin/industries.
 */
const INDUSTRIES = [
  { icon: "GraduationCap", image: "/uploads/stock/industry-education.webp", name: "Education & EdTech", description: "LMS portals, institute websites and admission campaigns." },
  { icon: "HeartPulse", image: "/uploads/stock/industry-healthcare.webp", name: "Healthcare & Locum Staffing", description: "Clinic websites, locum management portals and patient enquiries." },
  { icon: "Plane", image: "/uploads/stock/industry-travel.webp", name: "Travel & Tourism", description: "Booking-ready travel portals, packages and seasonal ad campaigns." },
  { icon: "Car", image: "/uploads/stock/industry-limousine.webp", name: "Limousine & Transport", description: "Limo booking portals, fleet dispatch and local search visibility." },
  { icon: "ShoppingBag", image: "/uploads/stock/industry-retail.webp", name: "Retail & E-commerce", description: "Shopify and custom stores, product ads and catalogue SEO." },
  { icon: "Building2", image: "/uploads/stock/industry-real-estate.webp", name: "Real Estate & Construction", description: "Project microsites, lead capture and ads that book site visits." },
  { icon: "UtensilsCrossed", image: "/uploads/stock/industry-hospitality.webp", name: "Hospitality & Restaurants", description: "Reservations, Google Business profiles, menus and reels." },
  { icon: "Briefcase", image: "/uploads/stock/industry-corporate.webp", name: "Corporate & B2B Services", description: "CRM and HRMS portals, company websites and lead generation." },
];

/**
 * Pictures for industries the client added in admin without one. Matched by
 * name and only filled while the card has none, so a picture they upload later
 * always wins.
 */
const EXTRA_PICTURES: Record<string, string> = {
  "Art & Music": "/uploads/stock/industry-art-music.webp",
  "Manufacturing & Suppliers": "/uploads/stock/industry-manufacturing.webp",
  "Portfolio & Service Website": "/uploads/stock/industry-websites.webp",
  "Fashion & Apparels": "/uploads/stock/industry-fashion.webp",
};

/** The two side popups the client asked for; editable at /admin/site-popups. */
const POPUPS = [
  {
    title: "Become a Referral Partner",
    body: "Know a business that needs a website, app or marketing? Refer them to Sahab India and earn on every deal that closes.",
    ctaLabel: "Join as a partner",
    ctaUrl: "/contact?topic=referral-partner",
    tabLabel: "Refer & earn",
    side: "LEFT",
    delaySeconds: 8,
    order: 0,
  },
  {
    title: "Claim Your New Client Discount",
    body: "Starting your first project with us? Ask for your new client discount on websites, apps and marketing.",
    ctaLabel: "Claim my discount",
    ctaUrl: "/contact?topic=new-client-discount",
    tabLabel: "New client offer",
    side: "RIGHT",
    delaySeconds: 4,
    order: 1,
  },
];

/** The four offers the client named for the banner carousel. Text, not prices: prices live on the services. */
const BANNERS = [
  {
    eyebrow: "E-commerce websites",
    title: "Launch your online store",
    subtitle: "Shopify and custom e-commerce websites built to sell, with payments, shipping and GST invoicing set up.",
    image: "/uploads/stock/industry-retail.webp",
    ctaLabel: "Build my store",
    ctaUrl: "/services/shopify-ecommerce-website",
    theme: "NAVY",
  },
  {
    eyebrow: "Google & Meta Ads",
    title: "Ads that bring leads, not just clicks",
    subtitle: "Google Search, YouTube, Facebook and Instagram campaigns managed against your cost per lead.",
    image: "/uploads/stock/service-meta-ads.webp",
    ctaLabel: "Grow with ads",
    ctaUrl: "/services/meta-ads",
    theme: "NAVY",
  },
  {
    eyebrow: "Social media",
    title: "Social media that builds your brand",
    subtitle: "Content calendars, reels, design and community management across every platform that matters.",
    image: "/uploads/stock/service-social-media.webp",
    ctaLabel: "Plan my social",
    ctaUrl: "/services/social-media-marketing",
    theme: "NAVY",
  },
  {
    eyebrow: "SEO & AEO",
    title: "Be the answer on Google and AI search",
    subtitle: "Search engine and answer engine optimisation, so customers find you on Google, ChatGPT and AI overviews.",
    image: "/uploads/stock/service-seo.webp",
    ctaLabel: "Get found",
    ctaUrl: "/services/seo-services",
    theme: "NAVY",
  },
];

/** The three branch cities the site already names; addresses to be filled in admin. */
const BRANCHES = ["Faridabad", "Noida", "Pune"];

const WHY = {
  whyEyebrow: "Why Sahab India",
  whyTitle: "An agency that behaves like your in-house team",
  whyBody:
    "No handoffs between vendors, no finger-pointing when a campaign underperforms. Strategy, build and growth sit in one place, with one plan and one report.",
  whyCtaLabel: "More about us",
  whyCtaUrl: "/about",
};

async function main() {
  // ------------------------------------------------------------ sections
  // A section added after the first run lands straight after the one it
  // follows in code, wherever an editor has since moved that one. Without
  // this it would take its index as an order and tie with whatever holds it.
  for (const [index, section] of HOME_SECTIONS.entries()) {
    if (await prisma.homeSection.findUnique({ where: { key: section.key } })) continue;
    // Straight after the section it follows in code; first in code means top.
    const before = index === 0 ? null : await prisma.homeSection.findUnique({ where: { key: HOME_SECTIONS[index - 1].key } });
    if (index > 0 && !before) continue;
    const order = before ? before.order + 1 : 0;
    await prisma.homeSection.updateMany({ where: { order: { gte: order } }, data: { order: { increment: 1 } } });
    await prisma.homeSection.create({ data: { key: section.key, label: section.label, order } });
    console.log(`sections: added ${section.key} ${before ? `after ${before.key}` : "at the top"}`);
  }

  for (const [index, section] of HOME_SECTIONS.entries()) {
    await prisma.homeSection.upsert({
      where: { key: section.key },
      // An editor's ordering and spacing must survive a re-run; only the label
      // is refreshed, since that tracks the code.
      update: { label: section.label },
      create: { key: section.key, label: section.label, order: index },
    });
  }
  console.log(`sections: ${HOME_SECTIONS.length} in place`);

  // ---------------------------------------------------------- highlights
  const existing = await prisma.highlight.count();
  if (existing === 0) {
    await prisma.highlight.createMany({
      data: HIGHLIGHTS.map((h, order) => ({ ...h, order })),
    });
    console.log(`highlights: seeded ${HIGHLIGHTS.length}`);
  } else {
    console.log(`highlights: ${existing} already present, left alone`);
  }

  // ---------------------------------------------------------- industries
  const industries = await prisma.industry.count();
  if (industries === 0) {
    await prisma.industry.createMany({ data: INDUSTRIES.map((i, order) => ({ ...i, order })) });
    console.log(`industries: seeded ${INDUSTRIES.length}`);
  } else {
    // Cards seeded before pictures existed get theirs; one an editor has
    // already given a picture keeps it.
    let pictured = 0;
    const pictures = [...INDUSTRIES.map((i) => [i.name, i.image] as const), ...Object.entries(EXTRA_PICTURES)];
    for (const [name, image] of pictures) {
      const { count } = await prisma.industry.updateMany({ where: { name, image: null }, data: { image } });
      pictured += count;
    }
    console.log(`industries: ${industries} already present, ${pictured} given a picture`);
  }

  // -------------------------------------------------------------- popups
  const popups = await prisma.sitePopup.count();
  if (popups === 0) {
    await prisma.sitePopup.createMany({ data: POPUPS });
    console.log(`popups: seeded ${POPUPS.length}`);
  } else {
    console.log(`popups: ${popups} already present, left alone`);
  }

  // ---------------------------------------------- banners, branches, places
  if ((await prisma.offerBanner.count()) === 0) {
    await prisma.offerBanner.createMany({ data: BANNERS.map((b, order) => ({ ...b, order })) });
    console.log(`banners: seeded ${BANNERS.length}`);
  }
  if ((await prisma.branch.count()) === 0) {
    await prisma.branch.createMany({ data: BRANCHES.map((name, order) => ({ name, order })) });
    console.log(`branches: seeded ${BRANCHES.length} (addresses to fill in admin)`);
  }
  if ((await prisma.locationPage.count()) === 0) {
    await prisma.locationPage.createMany({ data: LOCATIONS.map((l, order) => ({ ...l, order })) });
    console.log(`location pages: seeded ${LOCATIONS.length}`);
  }

  // ------------------------------------------------------- why-us block
  const settings = await prisma.siteSettings.findUnique({
    where: { id: 1 },
    select: { whyTitle: true, gaMeasurementId: true },
  });

  if (settings && !settings.whyTitle) {
    await prisma.siteSettings.update({ where: { id: 1 }, data: WHY });
    console.log("why block: copy backfilled from the code it replaces");
  } else {
    console.log("why block: already has copy, left alone");
  }

  // --------------------------------------------------------- analytics
  // The measurement ID the client sent. Only set when empty, so a later change
  // in the admin panel is not reverted by a re-run.
  const GA_ID = "G-PS0C6YL5WQ";
  if (settings && !settings.gaMeasurementId) {
    await prisma.siteSettings.update({ where: { id: 1 }, data: { gaMeasurementId: GA_ID } });
    console.log(`analytics: set to ${GA_ID}`);
  } else {
    console.log(`analytics: already set to ${settings?.gaMeasurementId}, left alone`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
