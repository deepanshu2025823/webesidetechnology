import Link from "next/link";
import { ArrowUpRight, Globe } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/site/PageHero";
import { JsonLd } from "@/components/JsonLd";
import { getLocationPages } from "@/lib/queries";
import { breadcrumbJsonLd, buildMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return buildMetadata({
    title: "Locations we serve",
    description: "Web development, apps, SEO and digital marketing for businesses in India, the US, UK, UAE, Canada, Europe and beyond.",
    path: "/locations",
  });
}

export default async function LocationsPage() {
  const locations = await getLocationPages();
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Locations", path: "/locations" }])} />
      <PageHero
        eyebrow="Where we work"
        title="Locations we serve"
        description="One team in India, working with businesses across the world."
        crumbs={[{ name: "Locations", path: "/locations" }]}
      />
      <section className="py-16 sm:py-20">
        <Container size="wide">
          <ul data-reveal="stagger" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {locations.map((l) => (
              <li key={l.id}>
                <Link
                  href={`/locations/${l.slug}`}
                  title={l.region}
                  className="group flex h-full flex-col rounded-2xl border border-navy-900/10 bg-white p-6 transition-all hover:-translate-y-1 hover:border-gold-400/60 hover:shadow-brand"
                >
                  <span className="grid size-11 place-items-center rounded-xl bg-navy-900 text-gold-400">
                    <Globe className="size-5" aria-hidden />
                  </span>
                  <p className="mt-4 font-display text-xl text-navy-900">{l.region}</p>
                  <p className="mt-2 line-clamp-3 flex-1 text-sm text-slate-600">{l.intro}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 group-hover:text-gold-700">
                    View <ArrowUpRight className="size-4" aria-hidden />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
