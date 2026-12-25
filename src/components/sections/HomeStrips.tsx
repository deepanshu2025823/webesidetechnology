import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Carousel } from "@/components/ui/Carousel";
import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { cn } from "@/lib/utils";
import { servicePath } from "@/lib/service-url";
import { Bow, FestiveStyles, FestiveTitle, Firework, Garland, SnowGround } from "@/components/sections/FestiveDecor";

/**
 * The row of service icons straight under the header, like a marketplace's
 * category bar: every service one tap away from the top of the home page.
 */
export function CategoryStrip({ services }: { services: { id: string; slug: string; title: string; icon: string }[] }) {
  if (!services.length) return null;
  return (
    <div className="border-b border-navy-900/10 bg-white">
      <Container size="wide">
        <Carousel
          label="Services"
          itemClass="basis-auto"
          gap="gap-2 sm:gap-3"
          trackClass="py-3"
          arrows
        >
          {services.map((s) => (
            <Link
              key={s.id}
              href={servicePath(s.slug)}
              title={s.title}
              className="group flex w-20 flex-col items-center gap-2 rounded-2xl px-1 py-2 text-center transition-colors hover:bg-gold-50 sm:w-24"
            >
              <span className="grid size-12 place-items-center rounded-full bg-navy-900 text-gold-400 shadow-sm transition-all group-hover:-translate-y-0.5 group-hover:bg-gold-500 group-hover:text-navy-950 sm:size-14">
                <Icon name={s.icon} className="size-5 sm:size-6" />
              </span>
              <span className="line-clamp-2 text-[11px] font-medium leading-tight text-navy-800 sm:text-xs">{s.title}</span>
            </Link>
          ))}
        </Carousel>
      </Container>
    </div>
  );
}

type Banner = {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string | null;
  ctaLabel: string;
  ctaUrl: string;
  theme: string;
};

const THEMES: Record<string, { panel: string; title: string; text: string; button: string; eyebrow: string }> = {
  NAVY: {
    panel: "bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800",
    title: "text-white",
    text: "text-navy-200",
    button: "bg-gold-500 text-navy-950 hover:bg-gold-400",
    eyebrow: "bg-gold-500/15 text-gold-300 ring-1 ring-gold-400/40",
  },
  GOLD: {
    panel: "bg-gradient-to-br from-gold-400 via-gold-500 to-gold-600",
    title: "text-navy-950",
    text: "text-navy-900/80",
    button: "bg-navy-950 text-white hover:bg-navy-800",
    eyebrow: "bg-navy-950/10 text-navy-950 ring-1 ring-navy-950/20",
  },
  LIGHT: {
    panel: "bg-gradient-to-br from-cream via-white to-gold-50",
    title: "text-navy-950",
    text: "text-slate-600",
    button: "bg-navy-900 text-white hover:bg-navy-800",
    eyebrow: "bg-gold-500/15 text-gold-800 ring-1 ring-gold-400/40",
  },
};

/**
 * The offer banner carousel. A slide with a picture shows it full-bleed with
 * the text over a fade; without one it is drawn from the text on the brand
 * colours - so offers can go live before any artwork is designed.
 */
export function OfferBanners({ banners, festive = false }: { banners: Banner[]; festive?: boolean }) {
  if (!banners.length) return null;
  return (
    // Bottom padding keeps the dots inside this band instead of running into
    // the hero below it.
    <div className="bg-white pb-6 pt-4 sm:pb-8 sm:pt-6">
      {festive ? <FestiveStyles /> : null}
      <Container size="wide">
        <Carousel label="Offers" itemClass="basis-full" gap="gap-4" autoPlayMs={5000} dots>
          {banners.map((b, i) => {
            const t = THEMES[b.theme] ?? THEMES.NAVY;
            const onPhoto = Boolean(b.image);
            const external = /^https?:\/\//i.test(b.ctaUrl);
            const inner = (
              <div
                className={cn(
                  "relative isolate flex min-h-[220px] items-center overflow-hidden rounded-3xl sm:min-h-[300px] lg:min-h-[360px]",
                  onPhoto ? "bg-navy-950" : t.panel,
                  festive && "min-h-[440px] items-start ring-2 ring-gold-400/60 sm:min-h-[400px] sm:items-center lg:min-h-[420px]",
                )}
              >
                {festive ? (
                  <>
                    <Garland bulbs={9} />
                    <Bow className="-left-1 -top-1 w-12 sm:w-20" />
                    <Firework className="right-2 top-6 size-24 sm:right-10 sm:top-8 sm:size-32" />
                    <Firework className="right-20 top-20 size-14 sm:right-44 sm:top-12 sm:size-20" delay={1.3} colors={["#f9a8d4", "#fde68a", "#fb923c"]} />
                    <SnowGround />
                  </>
                ) : null}
                {b.image ? (
                  <>
                    <Image src={b.image} alt={b.title} title={b.title} fill priority={i === 0} sizes="(max-width: 1280px) 100vw, 1240px" className="-z-10 object-cover" />
                    <span aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950/85 via-navy-950/50 to-transparent" />
                  </>
                ) : (
                  <>
                    <span aria-hidden className="absolute -right-20 -top-24 -z-10 size-96 rounded-full bg-white/10 blur-2xl" />
                    <span aria-hidden className="absolute -bottom-24 right-1/4 -z-10 size-72 rounded-full bg-gold-400/20 blur-3xl" />
                  </>
                )}
                <div className={cn("max-w-xl px-6 py-8 sm:px-12 sm:py-12", festive && "relative z-10 pb-14 pt-20 sm:pb-16 sm:pt-20")}>
                  {festive ? <FestiveTitle className="mb-1 ml-6 sm:ml-8" /> : null}
                  {b.eyebrow && !festive ? (
                    <span className={cn("inline-flex rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em]", onPhoto ? THEMES.NAVY.eyebrow : t.eyebrow)}>
                      {b.eyebrow}
                    </span>
                  ) : null}
                  <p className={cn("mt-4 font-display text-3xl leading-tight sm:text-4xl lg:text-5xl", onPhoto ? "text-white" : t.title, festive && "mt-5 text-[1.9rem] sm:text-4xl")}>{b.title}</p>
                  {b.subtitle ? <p className={cn("mt-3 text-sm sm:text-base", onPhoto ? "text-navy-100" : t.text)}>{b.subtitle}</p> : null}
                  {b.ctaLabel && b.ctaUrl ? (
                    <span className={cn("mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors", onPhoto ? THEMES.NAVY.button : t.button)}>
                      {b.ctaLabel}
                      <ArrowRight className="size-4" aria-hidden />
                    </span>
                  ) : null}
                </div>
              </div>
            );
            return b.ctaUrl ? (
              <Link key={b.id} href={b.ctaUrl} title={b.ctaLabel || b.title} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="block">
                {inner}
              </Link>
            ) : (
              <div key={b.id}>{inner}</div>
            );
          })}
        </Carousel>
      </Container>
    </div>
  );
}

/** Festival greetings - Diwali, Holi, Independence Day - as a carousel. */
export function FestivalSection({
  posts,
}: {
  posts: { id: string; title: string; caption: string; image: string }[];
}) {
  return (
    <Container size="wide">
      <SectionHeading eyebrow="Celebrations" title="Festive moments" description="Wishes and creatives from our team for every festival." align="center" />
      <Carousel label="Festival greetings" className="mt-12" itemClass="basis-[75%] sm:basis-1/3 lg:basis-1/4" dots>
        {posts.map((p) => (
          <figure key={p.id} className="group overflow-hidden rounded-2xl border border-navy-900/10 bg-white shadow-sm">
            <div className="relative aspect-[4/5] overflow-hidden">
              <Image src={p.image} alt={p.title} title={p.title} fill sizes="(max-width: 640px) 75vw, 25vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
            </div>
            <figcaption className="p-4">
              <p className="font-display text-lg text-navy-900">{p.title}</p>
              {p.caption ? <p className="mt-1 line-clamp-2 text-sm text-slate-600">{p.caption}</p> : null}
            </figcaption>
          </figure>
        ))}
      </Carousel>
    </Container>
  );
}
