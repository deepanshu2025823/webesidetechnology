import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Icon } from "@/components/ui/Icon";
import { buttonClass } from "@/components/ui/Button";
import { Hero, type Slide } from "@/components/sections/Hero";
import { LogoMarquee } from "@/components/sections/LogoMarquee";
import { BrandPhilosophy } from "@/components/sections/BrandPhilosophy";
import { ServiceGrid } from "@/components/sections/ServiceGrid";
import { ProcessTimeline } from "@/components/sections/ProcessTimeline";
import { Testimonials } from "@/components/sections/Testimonials";
import { FaqAccordion } from "@/components/sections/FaqAccordion";
import { ProjectCard } from "@/components/sections/ProjectCard";
import { PostCard } from "@/components/sections/PostCard";
import { CtaBand } from "@/components/sections/CtaBand";
import { VideoCarousel } from "@/components/sections/VideoCarousel";
import { Carousel } from "@/components/ui/Carousel";
import { CategoryStrip, FestivalSection, OfferBanners } from "@/components/sections/HomeStrips";
import { WinterScene } from "@/components/sections/FestiveDecor";
import { currentSeason } from "@/lib/season";
import { JsonLd } from "@/components/JsonLd";
import {
  getClientLogos,
  getFaqs,
  getHeroSlides,
  getHighlights,
  getHomeSections,
  getIndustries,
  getOfferBanners,
  getFestivalPosts,
  getPosts,
  getProcessSteps,
  getProjects,
  getServices,
  getSettings,
  getStats,
  getTestimonials,
  getVideoSlides,
} from "@/lib/queries";
import { SPACING_CLASS, resolveSections, type HomeSectionKey } from "@/lib/home-sections";
import { buildMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export async function generateMetadata() {
  return buildMetadata({ path: "/" });
}

/**
 * A band on the page.
 *
 * `self` marks the sections that draw their own full-width container — the hero,
 * the logo strip, the showreel, the closing band. Everything else hands over
 * just its contents and is wrapped here, which is what lets one place decide
 * order, spacing and the alternating background.
 */
type Band = { node: ReactNode; self?: boolean; tone?: "navy" };

export default async function HomePage() {
  const [
    settings,
    slides,
    logos,
    services,
    stats,
    steps,
    projects,
    testimonials,
    posts,
    faqs,
    videos,
    highlights,
    industries,
    offerBanners,
    festivals,
    allServices,
    sectionRows,
  ] = await Promise.all([
    getSettings(),
    getHeroSlides(),
    getClientLogos(),
    getServices({ featuredOnly: true, take: 6 }),
    getStats(),
    getProcessSteps(),
    getProjects({ featuredOnly: true, take: 3 }),
    getTestimonials({ take: 6 }),
    getPosts({ take: 9 }),
    getFaqs("General"),
    getVideoSlides(),
    getHighlights(),
    getIndustries(),
    getOfferBanners(),
    getFestivalPosts(),
    getServices(),
    getHomeSections(),
  ]);

  const season = currentSeason();
  const festive = season !== null;

  // The client's Christmas & New Year artwork leads the hero carousel in season.
  const festiveSlide: Slide[] = festive
    ? [
        {
          id: "festive-2026",
          eyebrow: "Christmas & New Year Offer",
          title: "Flat 50% off on all ecommerce & portfolio websites",
          subtitle: "Celebrate the season with a website that sells. Warm wishes from the Sahab India Brand Media Services team — let's make the new year your brand's biggest yet.",
          image: "/festive/hero-christmas-2026.jpg",
          ctaLabel: "Get your website now",
          ctaUrl: "/web-development",
          altLabel: "See our portfolio",
          altUrl: "/portfolio",
        },
      ]
    : [];

  const heroSlides: Slide[] = slides.length
    ? slides.map((s) => ({
        id: s.id,
        eyebrow: s.eyebrow,
        title: s.title,
        subtitle: s.subtitle,
        image: s.image,
        ctaLabel: s.ctaLabel,
        ctaUrl: s.ctaUrl,
        altLabel: s.altLabel,
        altUrl: s.altUrl,
      }))
    : [
        {
          id: "fallback",
          eyebrow: settings.tagline,
          title: settings.siteName,
          subtitle: settings.description,
          image: null,
          ctaLabel: settings.ctaButton,
          ctaUrl: settings.ctaUrl,
          altLabel: "Our services",
          altUrl: "/services",
        },
      ];

  const bands: Partial<Record<HomeSectionKey, Band>> = {
    categories: allServices.length
      ? {
          self: true,
          node: (
            <>
              <CategoryStrip services={allServices.map((x) => ({ id: x.id, slug: x.slug, title: x.title, icon: x.icon }))} />
              {festive ? <WinterScene /> : null}
            </>
          ),
        }
      : undefined,

    offers: offerBanners.length ? { self: true, node: <OfferBanners banners={offerBanners} festive={festive} /> } : undefined,

    festivals: festivals.length ? { node: <FestivalSection posts={festivals} /> } : undefined,

    hero: {
      self: true,
      node: (
        <Hero
          slides={[...festiveSlide, ...heroSlides]}
          stats={stats.map((s) => ({ label: s.label, value: s.value, suffix: s.suffix }))}
        />
      ),
    },

    logos: { self: true, node: <LogoMarquee logos={logos} title="Trusted by growing brands" /> },

    brand: { self: true, node: <BrandPhilosophy /> },

    videos:
      settings.videoEnabled && videos.length
        ? {
            self: true,
            node: (
              <VideoCarousel
                items={videos.map((v) => ({
                  id: v.id,
                  title: v.title,
                  description: v.description,
                  url: v.url,
                  thumbnail: v.thumbnail,
                }))}
                title={settings.videoTitle}
                subtitle={settings.videoSubtitle}
                perRow={settings.videoPerRow}
                aspect={settings.videoAspect}
              />
            ),
          }
        : undefined,

    services: services.length
      ? {
          node: (
            <Container size="wide">
              <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <SectionHeading
                  eyebrow="What we do"
                  title="Technology and marketing under one roof"
                  description="From the website that carries your brand to the campaigns that fill your pipeline — built, run and reported by one accountable team."
                />
                <Link href="/services" title="All services" className={buttonClass("outline", "md", "shrink-0")}>
                  All services
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </div>

              <div className="mt-12">
                <ServiceGrid services={services} />
              </div>
            </Container>
          ),
        }
      : undefined,

    industries: industries.length
      ? {
          node: (
            <Container size="wide">
              <SectionHeading
                eyebrow="Industries"
                title="Top industries we serve"
                description="Websites, portals and campaigns shaped around how each sector actually sells — and the software it already runs on."
                align="center"
              />

              <ul data-reveal="stagger" className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
                {industries.map((industry) => (
                  <li
                    key={industry.id}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-navy-900/10 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-gold-400/60 hover:shadow-brand"
                  >
                    <div className="relative aspect-[3/2] overflow-hidden bg-navy-950">
                      {industry.image ? (
                        <Image
                          src={industry.image}
                          alt={industry.name}
                          title={industry.name}
                          fill
                          sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : null}
                      <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy-950/60 via-navy-950/0 to-transparent" />
                      <span className="absolute bottom-3 left-3 grid size-10 place-items-center rounded-xl bg-navy-900/90 text-gold-400 ring-1 ring-white/20 backdrop-blur transition-colors group-hover:bg-gold-500 group-hover:text-navy-950 sm:size-11">
                        <Icon name={industry.icon} className="size-5" />
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-4 sm:p-5">
                      <h3 className="text-sm font-semibold text-navy-900 sm:text-base">{industry.name}</h3>
                      {industry.description ? (
                        <p className="mt-1.5 hidden text-sm leading-relaxed text-slate-600 sm:block">{industry.description}</p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            </Container>
          ),
        }
      : undefined,

    why: {
      node: (
        <Container size="wide">
          <div className="grid items-center gap-14 lg:grid-cols-2">
            <div className="relative" data-reveal="zoom">
              {/* Gold frame offset behind the panel, for depth. */}
              <span aria-hidden className="absolute -left-4 -top-4 hidden h-full w-full rounded-3xl border-2 border-gold-400/40 lg:block" />
              <div className="relative overflow-hidden rounded-3xl border border-navy-900/10 bg-navy-950 p-10 shadow-brand">
                {/* An uploaded picture fills the panel; the brand lockup is the
                    fallback and keeps its own breathing room inside it. */}
                {settings.whyImage ? (
                  <Image
                    src={settings.whyImage}
                    alt={settings.whyTitle || settings.siteName}
                    title={settings.whyTitle || settings.siteName}
                    width={1024}
                    height={768}
                    className="-m-10 h-auto w-[calc(100%+5rem)] max-w-none"
                  />
                ) : (
                  <Image
                    src={settings.logoDark}
                    alt={`${settings.siteName} logo`}
                    title={settings.siteName}
                    width={1024}
                    height={512}
                    className="mx-auto h-auto w-full max-w-xs"
                  />
                )}
              </div>

              {stats.length > 3 ? (
                <div className="mt-6 grid grid-cols-3 gap-4">
                  {stats.slice(3, 6).map((stat) => (
                    <div key={stat.id} className="rounded-2xl border border-navy-900/10 bg-white p-5 text-center">
                      <p className="font-display text-2xl text-navy-900">
                        {stat.value}
                        <span className="text-gold-600">{stat.suffix}</span>
                      </p>
                      <p className="mt-1 text-xs uppercase tracking-wider text-slate-500">{stat.label}</p>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            <div>
              <SectionHeading
                eyebrow={settings.whyEyebrow}
                title={settings.whyTitle}
                description={settings.whyBody}
              />

              {highlights.length ? (
                <ul data-reveal="stagger" className="mt-10 grid gap-4 sm:grid-cols-2">
                  {highlights.map((item, i) => (
                    <li
                      key={item.id}
                      className="group relative overflow-hidden rounded-2xl border border-navy-900/10 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-gold-400/70 hover:shadow-brand"
                    >
                      {/* Gold wash that rises on hover. */}
                      <span aria-hidden className="absolute inset-x-0 bottom-0 h-0 bg-gradient-to-t from-gold-50 to-transparent transition-all duration-500 group-hover:h-full" />
                      <span aria-hidden className="absolute right-4 top-3 font-display text-4xl text-navy-900/[0.06]">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="relative grid size-11 place-items-center rounded-xl bg-navy-900 text-gold-400 transition-colors group-hover:bg-gold-500 group-hover:text-navy-950">
                        <Icon name={item.icon} className="size-5" />
                      </span>
                      <h3 className="relative mt-4 text-base font-semibold text-navy-900">{item.title}</h3>
                      <p className="relative mt-1.5 text-sm leading-relaxed text-slate-600">{item.description}</p>
                    </li>
                  ))}
                </ul>
              ) : null}

              {settings.whyCtaLabel ? (
                <Link href={settings.whyCtaUrl || "/about"} title={settings.whyCtaLabel} className={buttonClass("outline", "md", "mt-10")}>
                  {settings.whyCtaLabel}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              ) : null}
            </div>
          </div>
        </Container>
      ),
    },

    process: steps.length
      ? {
          node: (
            <Container size="wide">
              <SectionHeading
                eyebrow="How we work"
                title="A delivery process you can actually follow"
                description="Every engagement runs on the same rhythm — a written scope, a named owner, visible milestones and a report at the end of each cycle."
                align="center"
              />
              <div className="mt-14">
                <ProcessTimeline steps={steps} />
              </div>
            </Container>
          ),
        }
      : undefined,

    portfolio: projects.length
      ? {
          node: (
            <Container size="wide">
              <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <SectionHeading
                  eyebrow="Selected work"
                  title="Results we can point at"
                  description="A sample of recent builds and campaigns, with the numbers that mattered to the client."
                />
                <Link href="/portfolio" title="View portfolio" className={buttonClass("outline", "md", "shrink-0")}>
                  View portfolio
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </div>

              <ul data-reveal="stagger" className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {projects.map((project) => (
                  <li key={project.id}>
                    <ProjectCard project={project} />
                  </li>
                ))}
              </ul>
            </Container>
          ),
        }
      : undefined,

    testimonials: testimonials.length
      ? {
          tone: "navy",
          node: (
            <Container>
              <SectionHeading eyebrow="Client voices" title="What our clients say" align="center" tone="dark" />
              <div className="mt-14">
                <Testimonials items={testimonials} />
              </div>
            </Container>
          ),
        }
      : undefined,

    blog: posts.length
      ? {
          node: (
            <Container size="wide">
              <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <SectionHeading
                  eyebrow="Insights"
                  title="Notes from the workshop"
                  description="Practical writing on search, paid media, content and building software that sells."
                />
                <Link href="/blog" title="Read the blog" className={buttonClass("outline", "md", "shrink-0")}>
                  Read the blog
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </div>

              <Carousel label="Latest articles" className="mt-12" dots autoPlayMs={6000}>
                {posts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </Carousel>
            </Container>
          ),
        }
      : undefined,

    faq: faqs.length
      ? {
          node: (
            <Container>
              <SectionHeading eyebrow="Questions" title="Things clients ask before starting" align="center" />
              <div className="mt-12">
                <FaqAccordion items={faqs} />
              </div>
            </Container>
          ),
        }
      : undefined,

    cta: {
      self: true,
      node: (
        <CtaBand
          title={settings.ctaTitle}
          subtitle={settings.ctaSubtitle}
          buttonLabel={settings.ctaButton}
          buttonUrl={settings.ctaUrl}
          phone={settings.phone}
        />
      ),
    },
  };

  /*
   * The cream/white alternation is computed from the final order rather than
   * written onto each section, so reordering in admin cannot leave two cream
   * bands touching. The dark band sits outside the count — it reads as a break
   * in the rhythm either way, and letting it consume a turn would flip every
   * section after it.
   */
  let plainBands = 0;

  return (
    <>
      {faqs.length ? (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((faq) => ({
              "@type": "Question",
              name: faq.question,
              acceptedAnswer: { "@type": "Answer", text: faq.answer },
            })),
          }}
        />
      ) : null}

      {festiveOrder(resolveSections(sectionRows), festive).map((section) => {
        if (!section.isActive) return null;
        const band = bands[section.key];
        if (!band) return null;

        if (band.self) return <Fragment key={section.key}>{band.node}</Fragment>;

        const navy = band.tone === "navy";
        const shaded = !navy && plainBands++ % 2 === 1;

        return (
          <section
            key={section.key}
            className={cn(
              navy && "relative isolate overflow-hidden bg-navy-950",
              shaded && "bg-cream",
              SPACING_CLASS[section.spacing],
            )}
          >
            {navy ? (
              <div
                aria-hidden
                className="absolute inset-0 -z-10"
                style={{ background: "radial-gradient(50% 60% at 50% 0%, rgba(181,135,38,0.20), transparent 65%)" }}
              />
            ) : null}
            {/* Each band rises in as it scrolls into view. */}
            <div data-reveal>{band.node}</div>
          </section>
        );
      })}
    </>
  );
}

/** In the festive season the offer banner leads the page, above the service icons. */
function festiveOrder<T extends { key: string }>(sections: T[], festive: boolean): T[] {
  if (!festive) return sections;
  const c = sections.findIndex((s) => s.key === "categories");
  const o = sections.findIndex((s) => s.key === "offers");
  if (c < 0 || o < 0 || o < c) return sections;
  const out = [...sections];
  [out[c], out[o]] = [out[o], out[c]];
  return out;
}
