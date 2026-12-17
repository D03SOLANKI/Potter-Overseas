import { site } from "@/lib/db";
import { links } from "@/lib/schema";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  let data = await site();
  return [
    ...Object.keys(links),
    ...data.categories.map((c) => "/category/" + c.id),
    ...data.products.map((p) => "/products/" + p.id),
    ...data.article.map((a) => "/resources/" + a.id),
  ].map((path) => ({
    url: (process.env.SITE_URL || "http://localhost:3000") + path,
  }));
}
