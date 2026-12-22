import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";
import { servicePath } from "@/lib/service-url";

export type ServiceItem = {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  icon: string;
  coverImage?: string | null;
  category?: { name: string } | null;
};

export function ServiceGrid({ services, columns = 3 }: { services: ServiceItem[]; columns?: 2 | 3 | 4 }) {
  const grid = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" }[columns];

  return (
    <ul data-reveal="stagger" className={cn("grid gap-6", grid)}>
      {services.map((service) => (
        <li key={service.id}>
          <ServiceCard service={service} />
        </li>
      ))}
    </ul>
  );
}

/** One service: picture, icon badge, category, title, summary. */
export function ServiceCard({ service }: { service: ServiceItem }) {
  return (
    <Link
      href={servicePath(service.slug)}
      title={service.title}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-navy-900/10 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-gold-400/60 hover:shadow-brand"
    >
      {/* Picture on top, icon as a badge on its edge, so a service is
          recognisable at a glance and still matches the icon in menus. */}
      <div className="relative aspect-[16/9] overflow-hidden bg-navy-950">
        {service.coverImage ? (
          <Image
            src={service.coverImage}
            alt={service.title}
            title={service.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : null}
        <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy-950/50 to-transparent" />
      </div>
      <div className="relative flex flex-1 flex-col px-7 pb-7">
      <span className="-mt-6 grid size-12 place-items-center rounded-xl bg-navy-900 text-gold-400 ring-4 ring-white transition-colors group-hover:bg-gold-500 group-hover:text-navy-950">
        <Icon name={service.icon} className="size-6" />
      </span>

      {service.category ? (
        <span className="mt-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-700">
          {service.category.name}
        </span>
      ) : null}

      <h3 className="mt-2 text-lg font-semibold text-navy-900 transition-colors group-hover:text-gold-800">
        {service.title}
      </h3>

      <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">{service.shortDescription}</p>

      <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 transition-colors group-hover:text-gold-700">
        Explore service
        <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
      </span>
      </div>
    </Link>
  );
}
