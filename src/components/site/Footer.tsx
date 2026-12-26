import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedinIcon,
  WhatsappIcon,
  XIcon,
  YoutubeIcon,
} from "@/components/ui/SocialIcons";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/site/Logo";
import { NewsletterForm } from "@/components/site/NewsletterForm";
import { FooterTabs } from "@/components/site/FooterTabs";
import { BranchFooterList, type BranchItem } from "@/components/sections/Branches";
import type { Settings } from "@/lib/queries";

type Item = { id: string; label: string; url: string; isExternal: boolean };

export function Footer({
  settings,
  serviceLinks,
  companyLinks,
  legalLinks,
  branches = [],
}: {
  settings: Settings;
  serviceLinks: Item[];
  companyLinks: Item[];
  legalLinks: Item[];
  branches?: BranchItem[];
}) {
  const waDigits = (settings.whatsapp || settings.phone).replace(/[^\d]/g, "");
  // WhatsApp and email sit with the social icons: for most visitors they are
  // the quicker way in than any profile. Both come from Settings → Contact.
  const socials = [
    { href: settings.instagram, Icon: InstagramIcon, label: "Instagram" },
    { href: waDigits ? `https://wa.me/${waDigits}` : "", Icon: WhatsappIcon, label: "WhatsApp" },
    { href: settings.email ? `mailto:${settings.email}` : "", Icon: Mail, label: "Email" },
    { href: settings.facebook, Icon: FacebookIcon, label: "Facebook" },
    { href: settings.linkedin, Icon: LinkedinIcon, label: "LinkedIn" },
    { href: settings.twitter, Icon: XIcon, label: "X" },
    { href: settings.youtube, Icon: YoutubeIcon, label: "YouTube" },
  ].filter((s) => s.href);

  const address = [settings.addressLine, settings.city, settings.state, settings.postalCode, settings.country]
    .filter(Boolean)
    .join(", ");

  return (
    /*
      The trailing padding is what keeps the legal row above the fixed mobile
      bar. It lives on the footer itself so the navy carries all the way down
      behind the bar and into the phone's safe area — a spacer outside the
      footer would show as a white strip.
    */
    <footer className="mobile-bar-clear bg-navy-950 text-navy-200">
      <Container size="wide">
        <div className="grid gap-12 py-16 lg:grid-cols-12 lg:gap-8 lg:py-20">
          <div className="lg:col-span-4">
            <Logo src={settings.logoDark} siteName={settings.siteName} height={104} />
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-navy-300">
              {settings.footerAbout || settings.description}
            </p>

            {socials.length ? (
              <div className="mt-7 flex gap-3">
                {socials.map(({ href, Icon, label }) => (
                  <a
                    key={label}
                    href={href}
                    // mailto: opens the mail app; a new tab would be left blank.
                    {...(href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                    aria-label={label}
                    title={label === "Email" ? `Email ${settings.siteName}` : `${settings.siteName} on ${label}`}
                    className="grid size-10 place-items-center rounded-full border border-white/15 text-navy-200 transition-all hover:-translate-y-0.5 hover:border-gold-400 hover:text-gold-300"
                  >
                    <Icon className="size-4" />
                  </a>
                ))}
              </div>
            ) : null}
          </div>

          <FooterTabs
            className="lg:col-span-8"
            tabs={[
              {
                key: "services",
                label: "Services",
                span: "lg:col-span-2",
                content: (
                  <>
                    <FooterHeading>Services</FooterHeading>
                    <FooterList items={serviceLinks} />
                  </>
                ),
              },
              {
                key: "company",
                label: "Company",
                span: "lg:col-span-2",
                content: (
                  <>
                    <FooterHeading>Company</FooterHeading>
                    <FooterList items={companyLinks} />
                  </>
                ),
              },
              {
                key: "contact",
                label: "Contact",
                span: "lg:col-span-4",
                content: (
                  <>
                      <FooterHeading>Get in touch</FooterHeading>
                      <ul className="space-y-4 text-sm lg:mt-5">
                        {/* The branches, once listed; the one Settings address until then. */}
                        {branches.length ? (
                          <li>
                            <BranchFooterList branches={branches} />
                          </li>
                        ) : address ? (
                          <li className="flex gap-3">
                            <MapPin className="mt-0.5 size-4 shrink-0 text-gold-400" aria-hidden />
                            <span className="text-navy-300">{address}</span>
                          </li>
                        ) : null}
                        {/* Primary, secondary and tertiary numbers, in that order. */}
                        {[settings.phone, settings.altPhone, settings.thirdPhone].filter(Boolean).map((phone) => (
                          <li key={phone} className="flex gap-3">
                            <Phone className="mt-0.5 size-4 shrink-0 text-gold-400" aria-hidden />
                            <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} title={`Call ${settings.siteName} on ${phone}`} className="hover:text-gold-300">
                              {phone}
                            </a>
                          </li>
                        ))}
                        {settings.email ? (
                          <li className="flex gap-3">
                            <Mail className="mt-0.5 size-4 shrink-0 text-gold-400" aria-hidden />
                            <a href={`mailto:${settings.email}`} title={`Email ${settings.siteName}`} className="break-all hover:text-gold-300">
                              {settings.email}
                            </a>
                          </li>
                        ) : null}
                      </ul>

                      <div className="mt-8">
                        <p className="text-sm font-medium text-white">Monthly growth insights</p>
                        <p className="mt-1 text-xs text-navy-400">No spam. Unsubscribe any time.</p>
                        <NewsletterForm className="mt-4" />
                      </div>
                  </>
                ),
              },
            ]}
          />
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 py-7 text-xs text-navy-400 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.siteName}. All rights reserved.
          </p>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {legalLinks.map((item) => (
              <li key={item.id}>
                <Link href={item.url} title={`${item.label} – ${settings.siteName}`} className="transition-colors hover:text-gold-300">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </footer>
  );
}

function FooterHeading({ children }: { children: React.ReactNode }) {
  // On phones the tab already names the section.
  return <h3 className="hidden text-sm font-semibold uppercase tracking-[0.18em] text-white lg:block">{children}</h3>;
}

function FooterList({ items }: { items: Item[] }) {
  return (
    <ul className="space-y-3 text-sm lg:mt-5">
      {items.map((item) => (
        <li key={item.id}>
          <Link
            href={item.url}
            title={item.label}
            target={item.isExternal ? "_blank" : undefined}
            rel={item.isExternal ? "noopener noreferrer" : undefined}
            className="text-navy-300 transition-colors hover:text-gold-300"
          >
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
