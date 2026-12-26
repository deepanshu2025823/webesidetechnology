import { ArrowRight, Calculator, Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/site/PageHero";
import { ContactForm } from "@/components/site/ContactForm";
import { JsonLd } from "@/components/JsonLd";
import { getBranches, getServices, getSettings } from "@/lib/queries";
import { breadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { BranchesSection } from "@/components/sections/Branches";
import { mapEmbedSrc } from "@/lib/map-embed";
import { absoluteUrl } from "@/lib/utils";

export async function generateMetadata() {
  const s = await getSettings();
  return buildMetadata({
    title: "Contact Us",
    description: `Talk to ${s.siteName} about your website, app or marketing campaign. Free consultation, response within one working day.`,
    path: "/contact",
  });
}

/**
 * `?topic=referral-partner` arrives from the side popups. It becomes the lead's
 * source, so the team can tell which offer brought the enquiry in, and starts
 * the message off so the visitor does not have to explain it again.
 */
function readTopic(raw: string | string[] | undefined) {
  const slug = (Array.isArray(raw) ? raw[0] : raw)?.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 40) ?? "";
  if (!slug) return null;
  const words = slug.replace(/-/g, " ").trim();
  return { slug, title: words.charAt(0).toUpperCase() + words.slice(1) };
}

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ topic?: string | string[] }> }) {
  const topic = readTopic((await searchParams).topic);
  const [settings, services, branches] = await Promise.all([getSettings(), getServices(), getBranches()]);
  // Any kind of Maps link works here, not only the embed URL Google allows in a frame.
  const mapSrc = await mapEmbedSrc(settings.mapEmbedUrl, [settings.addressLine, settings.city, settings.country].filter(Boolean).join(", "));

  const address = [settings.addressLine, settings.city, settings.state, settings.postalCode, settings.country]
    .filter(Boolean)
    .join(", ");

  const channels = [
    settings.phone && { icon: Phone, label: "Call us", value: settings.phone, href: `tel:${settings.phone.replace(/[^\d+]/g, "")}` },
    settings.altPhone && { icon: Phone, label: "Also call", value: settings.altPhone, href: `tel:${settings.altPhone.replace(/[^\d+]/g, "")}` },
    settings.thirdPhone && { icon: Phone, label: "Or call", value: settings.thirdPhone, href: `tel:${settings.thirdPhone.replace(/[^\d+]/g, "")}` },
    settings.whatsapp && {
      icon: MessageCircle,
      label: "WhatsApp",
      value: settings.whatsapp,
      href: `https://wa.me/${settings.whatsapp.replace(/[^\d]/g, "")}`,
    },
    settings.email && { icon: Mail, label: "Email", value: settings.email, href: `mailto:${settings.email}` },
    // With branches listed they get their own section below; until then, the one address.
    !branches.length && address && { icon: MapPin, label: "Office", value: address, href: null },
    settings.workingHours && { icon: Clock, label: "Hours", value: settings.workingHours, href: null },
  ].filter(Boolean) as { icon: typeof Phone; label: string; value: string; href: string | null }[];

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Contact", path: "/contact" }])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          url: absoluteUrl("/contact"),
          name: `Contact ${settings.siteName}`,
        }}
      />

      <PageHero
        eyebrow="Get in touch"
        title="Let's scope your next project"
        description="Send a brief and we'll come back with an approach, a timeline and an honest price — usually within one working day."
        crumbs={[{ name: "Contact", path: "/contact" }]}
      />

      <section className="py-16 sm:py-20">
        <Container size="wide">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="text-2xl text-navy-900">Talk to a human</h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                No call-centre scripts. You speak to the people who will actually run your project.
              </p>

              <ul className="mt-9 space-y-5">
                {channels.map(({ icon: Icon, label, value, href }) => (
                  <li key={label} className="flex gap-4">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-navy-900 text-gold-400">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
                      {href ? (
                        <a
                          href={href}
                          title={`${label}: ${value}`}
                          target={href.startsWith("http") ? "_blank" : undefined}
                          rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                          className="break-words text-base font-medium text-navy-900 transition-colors hover:text-gold-700"
                        >
                          {value}
                        </a>
                      ) : (
                        <p className="break-words text-base font-medium text-navy-900">{value}</p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>

              {mapSrc ? (
                <div className="mt-10 overflow-hidden rounded-2xl border border-navy-900/10">
                  <iframe
                    src={mapSrc}
                    title={`${settings.siteName} location`}
                    className="h-64 w-full"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              ) : null}
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-3xl border border-navy-900/10 bg-cream p-7 shadow-sm sm:p-9">
                <h2 className="text-2xl text-navy-900">Project enquiry</h2>
                <p className="mt-2 text-sm text-slate-600">Fields marked * are required.</p>
                {topic ? (
                  <p className="mt-6 rounded-xl border border-gold-400/50 bg-gold-50 px-4 py-3 text-sm text-navy-900">
                    You are asking about: <span className="font-semibold">{topic.title}</span>
                  </p>
                ) : null}
                <ContactForm
                  className="mt-7"
                  services={services.map((s) => s.title)}
                  source={topic ? `offer-${topic.slug}` : undefined}
                  defaultMessage={topic ? `I'm interested in: ${topic.title}.\n\n` : undefined}
                />
              </div>

              {/* Anyone who only wants a number can self-serve instead of waiting. */}
              <Link
                href="/cost-calculator"
                title="Cost calculator"
                className="mt-5 flex items-center gap-4 rounded-2xl border border-navy-900/10 bg-white px-6 py-5 transition-colors hover:border-gold-500 hover:bg-gold-50/40"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-navy-900 text-gold-400">
                  <Calculator className="size-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-navy-900">Just want a ballpark figure?</span>
                  <span className="block text-sm text-slate-600">
                    Price it yourself with our project cost calculator — takes a minute.
                  </span>
                </span>
                <ArrowRight className="size-5 shrink-0 text-gold-600" aria-hidden />
              </Link>
            </div>
          </div>
        </Container>
      </section>
      <BranchesSection branches={branches} />
    </>
  );
}
