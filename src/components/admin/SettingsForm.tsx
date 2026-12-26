"use client";

import { useActionState, useState } from "react";
import { saveSettings, type ActionState } from "@/app/admin/actions/content";
import { Alert, Card, FieldWrap, SubmitButton, Toggle, inputClass } from "@/components/admin/ui";
import { ImageInput } from "@/components/admin/ImageInput";
import { GalleryInput } from "@/components/admin/GalleryInput";
import { cn } from "@/lib/utils";

type Settings = Record<string, string | boolean | number | Date | unknown[] | null>;

const TABS = [
  { id: "brand", label: "Brand" },
  { id: "contact", label: "Contact" },
  { id: "billing", label: "Billing & payments" },
  { id: "social", label: "Social" },
  { id: "cta", label: "Call to action" },
  { id: "videos", label: "Video carousel" },
  { id: "chatbot", label: "Chat assistant" },
  { id: "seo", label: "SEO & analytics" },
] as const;

export function SettingsForm({ settings }: { settings: Settings }) {
  const [state, action] = useActionState<ActionState, FormData>(saveSettings, {});
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("brand");

  const value = (key: string) => String(settings[key] ?? "");

  return (
    <form action={action} className="space-y-6">
      {state.error ? <Alert tone="error">{state.error}</Alert> : null}
      {state.message ? <Alert tone="success">{state.message}</Alert> : null}

      <nav className="flex flex-wrap gap-2" aria-label="Settings sections">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            aria-current={tab === t.id}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium transition-colors",
              tab === t.id
                ? "bg-navy-900 text-white"
                : "border border-navy-900/15 text-navy-700 hover:border-gold-500 hover:bg-gold-50",
            )}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {/* All panels stay mounted so one save submits every field. */}
      <div className={tab === "brand" ? "space-y-6" : "hidden"}>
        <Card title="Identity">
          <div className="grid gap-5 sm:grid-cols-2">
            <FieldWrap label="Site name" htmlFor="siteName">
              <input id="siteName" name="siteName" defaultValue={value("siteName")} className={inputClass} />
            </FieldWrap>
            <FieldWrap label="Tagline" htmlFor="tagline">
              <input id="tagline" name="tagline" defaultValue={value("tagline")} className={inputClass} />
            </FieldWrap>
            <FieldWrap label="Company description" htmlFor="description" className="sm:col-span-2" help="Used in structured data and as a meta fallback.">
              <textarea id="description" name="description" rows={3} defaultValue={value("description")} className={inputClass} />
            </FieldWrap>
            <FieldWrap label="Footer blurb" htmlFor="footerAbout" className="sm:col-span-2">
              <textarea id="footerAbout" name="footerAbout" rows={3} defaultValue={value("footerAbout")} className={inputClass} />
            </FieldWrap>
          </div>
        </Card>

        <Card title="Logos" description="The dark logo is used on the navy header and footer.">
          <div className="grid gap-6 sm:grid-cols-2">
            <FieldWrap label="Logo — light backgrounds">
              <ImageInput name="logoLight" defaultValue={value("logoLight")} folder="brand" size="600 × 200 px, transparent PNG" />
            </FieldWrap>
            <FieldWrap label="Logo — dark backgrounds">
              <ImageInput name="logoDark" defaultValue={value("logoDark")} folder="brand" size="600 × 200 px, transparent PNG" />
            </FieldWrap>
            <FieldWrap label="Compact mark">
              <ImageInput name="logoMark" defaultValue={value("logoMark")} folder="brand" size="512 × 512 px, transparent PNG" />
            </FieldWrap>
            <FieldWrap label="Default social share image">
              <ImageInput name="ogImage" defaultValue={value("ogImage")} folder="brand" size="1200 × 630 px" />
            </FieldWrap>
          </div>
        </Card>

        <Card
          title="Page hero carousel"
          description="The small slideshow on the right of the banner on About, Services, Blog, Portfolio, Contact and other inner pages. A service can set its own. Empty uses portfolio cover images."
        >
          <GalleryInput
            name="pageHeroImages"
            defaultValue={Array.isArray(settings.pageHeroImages) ? (settings.pageHeroImages as unknown as string[]) : []}
            folder="pages"
            size="1200 × 750 px (16:10)"
          />
        </Card>
      </div>

      <div className={tab === "contact" ? "space-y-6" : "hidden"}>
        <Card title="Contact details">
          <div className="grid gap-5 sm:grid-cols-2">
            <FieldWrap label="Primary email" htmlFor="email">
              <input id="email" name="email" type="email" defaultValue={value("email")} className={inputClass} />
            </FieldWrap>
            <FieldWrap label="Secondary email" htmlFor="altEmail">
              <input id="altEmail" name="altEmail" type="email" defaultValue={value("altEmail")} className={inputClass} />
            </FieldWrap>
            <FieldWrap label="Primary phone" htmlFor="phone" help="Used in the header, buttons and everywhere a single number is shown.">
              <input id="phone" name="phone" defaultValue={value("phone")} placeholder="+91 98xxxxxxxx" className={inputClass} />
            </FieldWrap>
            <FieldWrap label="Secondary phone" htmlFor="altPhone">
              <input id="altPhone" name="altPhone" defaultValue={value("altPhone")} className={inputClass} />
            </FieldWrap>
            <FieldWrap label="Tertiary phone" htmlFor="thirdPhone" help="Shown in the footer and on the contact page.">
              <input id="thirdPhone" name="thirdPhone" defaultValue={value("thirdPhone")} className={inputClass} />
            </FieldWrap>
            <FieldWrap label="WhatsApp number" htmlFor="whatsapp" help="Adds the floating WhatsApp button. Include the country code.">
              <input id="whatsapp" name="whatsapp" defaultValue={value("whatsapp")} placeholder="+919812345678" className={inputClass} />
            </FieldWrap>
            <FieldWrap label="Working hours" htmlFor="workingHours">
              <input id="workingHours" name="workingHours" defaultValue={value("workingHours")} className={inputClass} />
            </FieldWrap>
          </div>
        </Card>

        <Card title="Address">
          <div className="grid gap-5 sm:grid-cols-2">
            <FieldWrap label="Street address" htmlFor="addressLine" className="sm:col-span-2">
              <input id="addressLine" name="addressLine" defaultValue={value("addressLine")} className={inputClass} />
            </FieldWrap>
            <FieldWrap label="City" htmlFor="city">
              <input id="city" name="city" defaultValue={value("city")} className={inputClass} />
            </FieldWrap>
            <FieldWrap label="State" htmlFor="state">
              <input id="state" name="state" defaultValue={value("state")} className={inputClass} />
            </FieldWrap>
            <FieldWrap label="PIN code" htmlFor="postalCode">
              <input id="postalCode" name="postalCode" defaultValue={value("postalCode")} className={inputClass} />
            </FieldWrap>
            <FieldWrap label="Country" htmlFor="country">
              <input id="country" name="country" defaultValue={value("country")} className={inputClass} />
            </FieldWrap>
            <FieldWrap
              label="Google Maps embed URL"
              htmlFor="mapEmbedUrl"
              className="sm:col-span-2"
              help="Paste any Google Maps link: the embed link, a share link, a maps.app.goo.gl link, or the whole embed code. The website turns it into a map."
            >
              <input id="mapEmbedUrl" name="mapEmbedUrl" defaultValue={value("mapEmbedUrl")} className={inputClass} />
            </FieldWrap>
          </div>
        </Card>
      </div>

      <div className={tab === "billing" ? "space-y-6" : "hidden"}>
        <Card
          title="Tax identity"
          description="Printed in the header of every quotation and invoice."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <FieldWrap label="GSTIN" htmlFor="gstin">
              <input id="gstin" name="gstin" defaultValue={value("gstin")} placeholder="07AAACS1234A1Z5" className={inputClass} />
            </FieldWrap>
            <FieldWrap label="PAN" htmlFor="pan">
              <input id="pan" name="pan" defaultValue={value("pan")} placeholder="AAACS1234A" className={inputClass} />
            </FieldWrap>
          </div>
        </Card>

        <Card
          title="Bank account"
          description="Shown in the payment details block on invoices and quotations. Leave every field blank to hide the block."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <FieldWrap label="Account holder name" htmlFor="bankAccountName" className="sm:col-span-2">
              <input
                id="bankAccountName"
                name="bankAccountName"
                defaultValue={value("bankAccountName")}
                placeholder="Defaults to the site name"
                className={inputClass}
              />
            </FieldWrap>
            <FieldWrap label="Bank name" htmlFor="bankName">
              <input id="bankName" name="bankName" defaultValue={value("bankName")} className={inputClass} />
            </FieldWrap>
            <FieldWrap label="Account number" htmlFor="bankAccountNumber">
              <input id="bankAccountNumber" name="bankAccountNumber" defaultValue={value("bankAccountNumber")} className={inputClass} />
            </FieldWrap>
            <FieldWrap label="IFSC code" htmlFor="bankIfsc">
              <input id="bankIfsc" name="bankIfsc" defaultValue={value("bankIfsc")} placeholder="HDFC0001234" className={inputClass} />
            </FieldWrap>
            <FieldWrap label="Branch" htmlFor="bankBranch">
              <input id="bankBranch" name="bankBranch" defaultValue={value("bankBranch")} className={inputClass} />
            </FieldWrap>
          </div>
        </Card>

        <Card title="UPI" description="The QR code is printed next to the bank details so a client can pay by scanning.">
          <div className="grid gap-6 sm:grid-cols-2">
            <FieldWrap label="UPI ID" htmlFor="upiId">
              <input id="upiId" name="upiId" defaultValue={value("upiId")} placeholder="sahabindia@okhdfcbank" className={inputClass} />
            </FieldWrap>
            <FieldWrap label="UPI QR code" help="A square image reads best. Upload the QR from your payment app.">
              <ImageInput name="upiQr" defaultValue={value("upiQr")} folder="brand" size="600 × 600 px (square)" />
            </FieldWrap>
            <FieldWrap
              label="Payment note"
              htmlFor="paymentNote"
              className="sm:col-span-2"
              help="One line under the payment details, e.g. how to share the transaction reference."
            >
              <textarea id="paymentNote" name="paymentNote" rows={2} defaultValue={value("paymentNote")} className={inputClass} />
            </FieldWrap>
          </div>
        </Card>
      </div>

      <div className={tab === "social" ? "space-y-6" : "hidden"}>
        <Card title="Social profiles" description="Blank fields are hidden from the site.">
          <div className="grid gap-5 sm:grid-cols-2">
            {[
              ["facebook", "Facebook"],
              ["instagram", "Instagram"],
              ["linkedin", "LinkedIn"],
              ["twitter", "X (Twitter)"],
              ["youtube", "YouTube"],
            ].map(([key, label]) => (
              <FieldWrap key={key} label={label} htmlFor={key}>
                {/*
                  type="text", not type="url": these live in a tab that is
                  hidden when another is open, and a browser validation failure
                  on a hidden field blocks the whole save with no message.
                  Missing schemes are added server-side instead.
                */}
                <input
                  id={key}
                  name={key}
                  type="text"
                  inputMode="url"
                  defaultValue={value(key)}
                  placeholder="https://"
                  className={inputClass}
                />
              </FieldWrap>
            ))}
          </div>
        </Card>
      </div>

      <div className={tab === "cta" ? "space-y-6" : "hidden"}>
        <Card
          title="Why-us band"
          description="The home page band with the brand panel. The promises beside it are edited under Home page → Why-us promises."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <FieldWrap label="Eyebrow" htmlFor="whyEyebrow">
              <input id="whyEyebrow" name="whyEyebrow" defaultValue={value("whyEyebrow")} className={inputClass} />
            </FieldWrap>
            <FieldWrap label="Button text" htmlFor="whyCtaLabel" help="Leave blank to hide the button.">
              <input id="whyCtaLabel" name="whyCtaLabel" defaultValue={value("whyCtaLabel")} className={inputClass} />
            </FieldWrap>
            <FieldWrap label="Heading" htmlFor="whyTitle" className="sm:col-span-2">
              <input id="whyTitle" name="whyTitle" defaultValue={value("whyTitle")} className={inputClass} />
            </FieldWrap>
            <FieldWrap label="Body" htmlFor="whyBody" className="sm:col-span-2">
              <textarea id="whyBody" name="whyBody" rows={3} defaultValue={value("whyBody")} className={inputClass} />
            </FieldWrap>
            <FieldWrap label="Button link" htmlFor="whyCtaUrl">
              <input id="whyCtaUrl" name="whyCtaUrl" defaultValue={value("whyCtaUrl")} placeholder="/about" className={inputClass} />
            </FieldWrap>
            <FieldWrap
              label="Panel picture"
              className="sm:col-span-2"
              help="Fills the navy panel. Left blank, the brand lockup is shown instead."
            >
              <ImageInput name="whyImage" defaultValue={value("whyImage")} folder="home" size="1024 × 768 px (4:3)" />
            </FieldWrap>
          </div>
        </Card>

        <Card title="Call-to-action band" description="Appears at the bottom of most pages.">
          <div className="grid gap-5 sm:grid-cols-2">
            <FieldWrap label="Heading" htmlFor="ctaTitle" className="sm:col-span-2">
              <input id="ctaTitle" name="ctaTitle" defaultValue={value("ctaTitle")} className={inputClass} />
            </FieldWrap>
            <FieldWrap label="Sub-heading" htmlFor="ctaSubtitle" className="sm:col-span-2">
              <textarea id="ctaSubtitle" name="ctaSubtitle" rows={2} defaultValue={value("ctaSubtitle")} className={inputClass} />
            </FieldWrap>
            <FieldWrap label="Button text" htmlFor="ctaButton">
              <input id="ctaButton" name="ctaButton" defaultValue={value("ctaButton")} className={inputClass} />
            </FieldWrap>
            <FieldWrap label="Button link" htmlFor="ctaUrl">
              <input id="ctaUrl" name="ctaUrl" defaultValue={value("ctaUrl")} className={inputClass} />
            </FieldWrap>
          </div>
        </Card>
      </div>

      <div className={tab === "videos" ? "space-y-6" : "hidden"}>
        <Card
          title="Home-page video carousel"
          description="The videos themselves are managed under Website → Video carousel."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Toggle
                name="videoEnabled"
                label="Show the video carousel"
                defaultChecked={settings.videoEnabled !== false}
                help="Turn off to hide the whole section without deleting any videos."
              />
            </div>
            <FieldWrap label="Section heading" htmlFor="videoTitle">
              <input id="videoTitle" name="videoTitle" defaultValue={value("videoTitle")} className={inputClass} />
            </FieldWrap>
            <FieldWrap
              label="Videos per row"
              htmlFor="videoPerRow"
              help="On desktop, for the wide shape. Reels keep a fixed reel-sized tile and fit as many as the row allows."
            >
              <select
                id="videoPerRow"
                name="videoPerRow"
                defaultValue={String(settings.videoPerRow ?? 3)}
                className={inputClass}
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n} per row
                  </option>
                ))}
              </select>
            </FieldWrap>
            <FieldWrap
              label="Card shape"
              htmlFor="videoAspect"
              help="Reels and YouTube Shorts are filmed portrait; landscape videos need the wide shape."
            >
              <select
                id="videoAspect"
                name="videoAspect"
                defaultValue={settings.videoAspect === "WIDE" ? "WIDE" : "REEL"}
                className={inputClass}
              >
                <option value="REEL">Reel — 9:16 portrait</option>
                <option value="WIDE">Wide — 16:9 landscape</option>
              </select>
            </FieldWrap>

            <FieldWrap label="Section sub-heading" htmlFor="videoSubtitle" className="sm:col-span-2">
              <textarea
                id="videoSubtitle"
                name="videoSubtitle"
                rows={2}
                defaultValue={value("videoSubtitle")}
                className={inputClass}
              />
            </FieldWrap>
          </div>
        </Card>
      </div>

      <div className={tab === "chatbot" ? "space-y-6" : "hidden"}>
        <Card
          title="Chat assistant"
          description="The three lines the assistant says on its own. Everything it answers is managed under Operations → Chatbot training."
        >
          <div className="grid gap-5">
            <FieldWrap
              label="Opening message"
              htmlFor="chatGreeting"
              help="Shown the moment a visitor opens the chat. Leave blank for the default."
            >
              <textarea
                id="chatGreeting"
                name="chatGreeting"
                rows={3}
                maxLength={600}
                placeholder="Hello! I'm Sahab, the assistant at Sahab India. Ask me about our services, pricing or recent work — or I can put you through to the team."
                defaultValue={value("chatGreeting")}
                className={inputClass}
              />
            </FieldWrap>

            <FieldWrap
              label="When it doesn't understand"
              htmlFor="chatFallback"
              help="Said when no trained answer and no built-in topic matches."
            >
              <textarea
                id="chatFallback"
                name="chatFallback"
                rows={3}
                maxLength={600}
                placeholder="I'm not sure I follow — I can help with services, pricing, our work and contact details."
                defaultValue={value("chatFallback")}
                className={inputClass}
              />
            </FieldWrap>

            <FieldWrap
              label="Asking to hand over"
              htmlFor="chatHandoffPrompt"
              help="Said just before the visitor is asked for their name and number."
            >
              <textarea
                id="chatHandoffPrompt"
                name="chatHandoffPrompt"
                rows={3}
                maxLength={600}
                placeholder="Of course — let me get someone from the team. Could you leave your name and a phone number or email so they can reach you?"
                defaultValue={value("chatHandoffPrompt")}
                className={inputClass}
              />
            </FieldWrap>

            <p className="rounded-xl bg-gold-50 px-4 py-3 text-sm text-gold-900">
              Services, pricing, portfolio and contact answers are built from live site data, so they stay correct on
              their own. To change one of those, add a trained answer and set “Replaces built-in answer”.
            </p>
          </div>
        </Card>
      </div>

      <div className={tab === "seo" ? "space-y-6" : "hidden"}>
        <Card title="Default metadata" description="Used on any page without its own meta tags.">
          <div className="grid gap-5">
            <FieldWrap label="Default meta title" htmlFor="metaTitle">
              <input id="metaTitle" name="metaTitle" defaultValue={value("metaTitle")} className={inputClass} />
            </FieldWrap>
            <FieldWrap label="Default meta description" htmlFor="metaDescription">
              <textarea id="metaDescription" name="metaDescription" rows={3} defaultValue={value("metaDescription")} className={inputClass} />
            </FieldWrap>
            <FieldWrap label="Default keywords" htmlFor="metaKeywords" help="Comma separated.">
              <input id="metaKeywords" name="metaKeywords" defaultValue={value("metaKeywords")} className={inputClass} />
            </FieldWrap>
          </div>
        </Card>

        <Card title="Structured data">
          <div className="grid gap-5 sm:grid-cols-2">
            <FieldWrap label="Organisation type" htmlFor="schemaOrgType" help="LocalBusiness and ProfessionalService need a street address under Contact; until one is filled in, Google is sent Organization instead, so the markup stays valid.">
              <select id="schemaOrgType" name="schemaOrgType" defaultValue={value("schemaOrgType") || "Organization"} className={inputClass}>
                <option value="Organization">Organization</option>
                <option value="LocalBusiness">LocalBusiness</option>
                <option value="ProfessionalService">ProfessionalService</option>
                <option value="Corporation">Corporation</option>
              </select>
            </FieldWrap>
            <FieldWrap label="Founded (year)" htmlFor="foundingYear">
              <input id="foundingYear" name="foundingYear" placeholder="2019" defaultValue={value("foundingYear")} className={inputClass} />
            </FieldWrap>
          </div>
        </Card>

        <Card title="Analytics & verification">
          <div className="grid gap-5 sm:grid-cols-2">
            <FieldWrap label="Google Analytics ID" htmlFor="gaMeasurementId" help="e.g. G-XXXXXXXXXX">
              <input id="gaMeasurementId" name="gaMeasurementId" defaultValue={value("gaMeasurementId")} className={inputClass} />
            </FieldWrap>
            <FieldWrap label="Google Tag Manager ID" htmlFor="gtmContainerId" help="e.g. GTM-XXXXXXX. Loads alongside the GA ID above. If this container already sends to that same GA property, clear the GA ID, or every visit is counted twice.">
              <input id="gtmContainerId" name="gtmContainerId" defaultValue={value("gtmContainerId")} className={inputClass} />
            </FieldWrap>
            <FieldWrap label="Search Console verification" htmlFor="searchConsoleId" className="sm:col-span-2" help="The content value from the HTML meta tag method.">
              <input id="searchConsoleId" name="searchConsoleId" defaultValue={value("searchConsoleId")} className={inputClass} />
            </FieldWrap>
          </div>
        </Card>

        <Card title="Indexing">
          <Toggle
            name="robotsIndexable"
            label="Allow search engines to index this site"
            help="Turn this off on a staging copy. It rewrites robots.txt and every page's robots meta tag."
            defaultChecked={Boolean(settings.robotsIndexable)}
          />
        </Card>
      </div>

      <div className="sticky bottom-0 -mx-4 flex justify-end border-t border-navy-900/10 bg-white/95 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6">
        <SubmitButton>Save settings</SubmitButton>
      </div>
    </form>
  );
}
