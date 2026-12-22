import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Gift } from "lucide-react";
import { getServices } from "@/lib/queries";
import { servicePath } from "@/lib/service-url";

/**
 * Promotional cards for the sidebar of detail pages - services, case studies
 * and articles - so a reader who has just finished one page sees where to go
 * next and what it costs.
 *
 * Built from featured services and the new-client offer, so they follow the
 * catalogue and prices set in admin without a separate ad list to keep up.
 */
export async function SideAds({ exclude, limit = 2 }: { exclude?: string[]; limit?: number }) {
  const services = (await getServices({ featuredOnly: true }))
    .filter((s) => !exclude?.includes(s.id) && s.coverImage)
    // Rotate by the day, so the same reader does not always see the same two.
    .sort((a, b) => ((a.order + new Date().getDate()) % 7) - ((b.order + new Date().getDate()) % 7))
    .slice(0, limit);

  return (
    <div className="space-y-5">
      <Link
        href="/contact?topic=new-client-discount"
        title="New client offer"
        className="group relative block overflow-hidden rounded-2xl bg-navy-950 p-6 text-white shadow-brand"
      >
        <span aria-hidden className="absolute -right-10 -top-10 size-40 rounded-full bg-gold-500/20 blur-2xl transition-transform duration-500 group-hover:scale-125" />
        <span className="relative inline-flex items-center gap-1.5 rounded-full bg-gold-500 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-navy-950">
          <Gift className="size-3.5" aria-hidden /> New client offer
        </span>
        <p className="relative mt-4 font-display text-2xl leading-snug">Your first project, at a special price</p>
        <p className="relative mt-2 text-sm text-navy-200">Websites, apps, ads and SEO. Ask for the new client discount.</p>
        <span className="relative mt-5 inline-flex items-center gap-2 text-sm font-semibold text-gold-300 group-hover:text-gold-200">
          Claim the offer <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
        </span>
      </Link>

      {services.map((s) => (
        <Link
          key={s.id}
          href={servicePath(s.slug)}
          title={s.title}
          className="group block overflow-hidden rounded-2xl border border-navy-900/10 bg-white transition-all hover:-translate-y-0.5 hover:border-gold-400/60 hover:shadow-brand"
        >
          <div className="relative aspect-[16/9]">
            <Image src={s.coverImage!} alt={s.title} title={s.title} fill sizes="360px" className="object-cover transition-transform duration-700 group-hover:scale-105" />
            {s.priceFrom ? (
              <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-navy-900 shadow">
                From ₹{s.priceFrom.toLocaleString("en-IN")}
              </span>
            ) : null}
          </div>
          <div className="p-5">
            <p className="font-semibold text-navy-900 group-hover:text-gold-800">{s.title}</p>
            <p className="mt-1 line-clamp-2 text-sm text-slate-600">{s.shortDescription}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
