// Short, memorable public URLs for services: sahabindia.com/seo instead of
// /services/seo-services. A service whose slug is not listed here is served
// at /<its slug>, so new services from the admin get a top-level URL too.
const SHORT: Record<string, string> = {
  "seo-services": "seo",
  "social-media-marketing": "social-media",
  "web-portals-custom-software": "custom-software",
  "pr-services": "pr",
  "blog-content-writing": "content-writing",
  "whatsapp-business-api": "whatsapp-api",
  "bulk-sms-services": "bulk-sms",
  "ivr-solutions": "ivr",
  "brand-logo-cover": "logo-design",
  "shopify-ecommerce-website": "shopify",
};

// Extra easy-to-type addresses that redirect to a service.
const ALIASES: Record<string, string> = {
  ads: "google-ads",
  "website-development": "web-development",
  "website-design": "web-development",
  apps: "app-development",
  "app-development-services": "app-development",
  whatsapp: "whatsapp-business-api",
  sms: "bulk-sms-services",
  logo: "brand-logo-cover",
  "event-management": "event-marketing",
};

const FROM_SHORT = Object.fromEntries(Object.entries(SHORT).map(([slug, short]) => [short, slug]));

export function servicePath(slug: string) {
  return `/${SHORT[slug] ?? slug}`;
}

/** Service slug a top-level path segment points at (short URL, alias or the slug itself). */
export function serviceSlugFor(segment: string) {
  return FROM_SHORT[segment] ?? ALIASES[segment] ?? segment;
}
