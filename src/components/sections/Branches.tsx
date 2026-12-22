import { Building2, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { cn } from "@/lib/utils";

export type BranchItem = {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  mapUrl: string;
  isHeadOffice: boolean;
};

const tel = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

/** The offices as cards, for the About and Contact pages. */
export function BranchCards({ branches, className }: { branches: BranchItem[]; className?: string }) {
  if (!branches.length) return null;
  return (
    <ul data-reveal="stagger" className={cn("grid gap-5 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {branches.map((b) => (
        <li key={b.id} className="flex flex-col rounded-2xl border border-navy-900/10 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-gold-400/60 hover:shadow-brand">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-navy-900 text-gold-400">
              <Building2 className="size-5" aria-hidden />
            </span>
            <div>
              <p className="font-display text-xl text-navy-900">{b.name}</p>
              {b.isHeadOffice ? <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-700">Head office</p> : null}
            </div>
          </div>
          <ul className="mt-5 flex-1 space-y-2.5 text-sm text-slate-600">
            {b.address ? (
              <li className="flex gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-gold-600" aria-hidden />
                <span className="whitespace-pre-line">{b.address}</span>
              </li>
            ) : null}
            {b.phone ? (
              <li className="flex gap-2.5">
                <Phone className="mt-0.5 size-4 shrink-0 text-gold-600" aria-hidden />
                <a href={tel(b.phone)} title={`Call ${b.name} on ${b.phone}`} className="hover:text-gold-700">{b.phone}</a>
              </li>
            ) : null}
            {b.email ? (
              <li className="flex gap-2.5">
                <Mail className="mt-0.5 size-4 shrink-0 text-gold-600" aria-hidden />
                <a href={`mailto:${b.email}`} title={`Email ${b.name}`} className="break-all hover:text-gold-700">{b.email}</a>
              </li>
            ) : null}
          </ul>
          {b.mapUrl ? (
            <a
              href={b.mapUrl}
              title={`Directions to ${b.name}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 self-start rounded-full border border-navy-900/15 px-4 py-2 text-sm font-semibold text-navy-800 transition-colors hover:border-gold-500 hover:bg-gold-50"
            >
              <Navigation className="size-4" aria-hidden /> Directions
            </a>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

/** A full section with a heading, for pages that want the offices on their own band. */
export function BranchesSection({ branches }: { branches: BranchItem[] }) {
  if (!branches.length) return null;
  return (
    <section className="py-16 sm:py-20">
      <Container size="wide">
        <SectionHeading
          eyebrow="Our offices"
          title={`${branches.length === 1 ? "Our branch" : `${branches.length} branches`}, one team`}
          description="Visit us, call the nearest office, or work with us remotely from anywhere."
          align="center"
        />
        <BranchCards branches={branches} className="mt-12" />
      </Container>
    </section>
  );
}

/** Compact list for the footer. */
export function BranchFooterList({ branches }: { branches: BranchItem[] }) {
  return (
    <ul className="space-y-4 text-sm">
      {branches.map((b) => (
        <li key={b.id} className="flex gap-3">
          <MapPin className="mt-0.5 size-4 shrink-0 text-gold-400" aria-hidden />
          <span>
            <span className="block font-medium text-white">
              {b.name}
              {b.isHeadOffice ? <span className="ml-1.5 text-[10px] uppercase tracking-wider text-gold-400">HQ</span> : null}
            </span>
            {b.address ? <span className="block whitespace-pre-line text-navy-300">{b.address}</span> : null}
            {b.phone ? (
              <a href={tel(b.phone)} title={`Call ${b.name} on ${b.phone}`} className="block text-navy-300 hover:text-gold-300">
                {b.phone}
              </a>
            ) : null}
          </span>
        </li>
      ))}
    </ul>
  );
}
