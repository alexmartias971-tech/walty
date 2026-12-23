import { site } from "@/lib/site.config";

const pages = ["", "/carte-fidelite-digitale-guadeloupe", "/comparatif-carte-fidelite-digitale", "/produit", "/tarifs", "/a-propos", "/contact", "/mentions-legales", "/confidentialite", "/cgv", "/cgu", "/cookies", "/porteurs"];

export default function sitemap() {
  return pages.map((p) => ({ url: `${site.url}${p}`, lastModified: new Date("2026-12-23"), changeFrequency: "monthly", priority: p === "" ? 1 : 0.6 }));
}
