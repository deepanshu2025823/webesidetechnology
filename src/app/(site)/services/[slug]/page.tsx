import { notFound, permanentRedirect } from "next/navigation";
import { getServiceBySlug } from "@/lib/queries";
import { servicePath } from "@/lib/service-url";

type Params = { params: Promise<{ slug: string }> };

// Services now live at short top-level URLs (/seo, /social-media, ...).
// Old /services/<slug> links keep working with a permanent redirect.
export default async function OldServiceUrl({ params }: Params) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) notFound();
  permanentRedirect(servicePath(service.slug));
}
