import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Globe } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/site/PageHero";
import { CtaBand } from "@/components/sections/CtaBand";
import { ServiceGrid } from "@/components/sections/ServiceGrid";
import { SideAds } from "@/components/sections/SideAds";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { JsonLd } from "@/components/JsonLd";
import { buttonClass } from "@/components/ui/Button";
import { getLocationPage, getLocationPages, getServices, getSettings } from "@/lib/queries";
import { breadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { staticParams } from "@/lib/build-safe";
import { absoluteUrl } from "@/lib/utils";
import { servicePath } from "@/lib/service-url";
import { withSeoAttributes } from "@/lib/rich-html";

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return staticParams("/locations/[slug]", async () => (await getLocationPages()).map((l) => ({ slug: l.slug })));
}

export async function generateMetadata({ params }: Params) {
  const { slug } = await params;
  const page = await getLocationPage(slug);
  if (!page) return buildMetadata({ title: "Location not found", noIndex: true });
  return buildMetadata({
    title: page.metaTitle || page.headline,
    description: page.metaDescription || page.intro,
    path: `/locations/${page.slug}`,
  });
}

/**
 * One country or region: what Sahab India does for businesses there, every
 * service linked, and the region named in the page's structured data as the
 * area served - the on-page signals for "agency in <place>" searches.
 */
export default async function LocationPage({ params }: Params) {
  const { slug } = await params;
  const [page, services, settings, others] = await Promise.all([
    getLocationPage(slug),
    getServices(),
    getSettings(),
    getLocationPages(),
  ]);
  if (!page) notFound();

  const url = absoluteUrl(`/locations/${page.slug}`);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Locations", path: "/locations" },
          { name: page.region, path: `/locations/${page.slug}` },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: page.headline,
          description: page.metaDescription || page.intro,
          url,
          provider: { "@id": absoluteUrl("/#organization") },
          areaServed: { "@type": page.countryCode && page.countryCode.length === 2 ? "Country" : "Place", name: page.region },
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: `${settings.siteName} services`,
            itemListElement: services.map((s) => ({
              "@type": "Offer",
              itemOffered: { "@type": "Service", name: s.title, url: absoluteUrl(servicePath(s.slug)) },
            })),
          },
        }}
      />

      <PageHero
        eyebrow={page.region}
        title={page.headline}
        description={page.intro}
        crumbs={[
          { name: "Locations", path: "/locations" },
          { name: page.region, path: `/locations/${page.slug}` },
        ]}
      />

      <section className="py-16 sm:py-20">
        <Container size="wide">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-8">
              <div className="prose prose-brand max-w-none" dangerouslySetInnerHTML={{ __html: withSeoAttributes(page.body, page.region) }} />
              <div className="mt-10 flex flex-wrap gap-3">
                <Link href="/contact" title="Get a free consultation" className={buttonClass("primary", "md")}>
                  Get a free consultation <ArrowRight className="size-4" aria-hidden />
                </Link>
                <Link href="/portfolio" title="See our work" className={buttonClass("outline", "md")}>
                  See our work
                </Link>
              </div>
            </div>
            <aside className="lg:col-span-4">
              <div className="sticky top-28">
                <SideAds limit={1} />
              </div>
            </aside>
          </div>
        </Container>
      </section>

      <section className="bg-cream py-16 sm:py-20">
        <Container size="wide">
          <SectionHeading eyebrow={`Services in ${page.region}`} title={`What we do for businesses in ${page.region}`} />
          <div className="mt-12">
            <ServiceGrid services={services} />
          </div>
        </Container>
      </section>

      {others.length > 1 ? (
        <section className="py-14">
          <Container size="wide">
            <h2 className="text-lg font-semibold text-navy-900">We also work with businesses in</h2>
            <ul className="mt-5 flex flex-wrap gap-2">
              {others
                .filter((o) => o.id !== page.id)
                .map((o) => (
                  <li key={o.id}>
                    <Link
                      href={`/locations/${o.slug}`}
                      title={o.region}
                      className="inline-flex items-center gap-1.5 rounded-full border border-navy-900/15 px-4 py-2 text-sm text-navy-800 transition-colors hover:border-gold-500 hover:bg-gold-50"
                    >
                      <Globe className="size-4 text-gold-600" aria-hidden />
                      {o.region}
                    </Link>
                  </li>
                ))}
            </ul>
          </Container>
        </section>
      ) : null}

      <CtaBand
        title={`Ready to grow in ${page.region}?`}
        subtitle={settings.ctaSubtitle}
        buttonLabel={settings.ctaButton}
        buttonUrl={settings.ctaUrl}
        phone={settings.phone}
      />
    </>
  );
}
