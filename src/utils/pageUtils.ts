// src/utils/pageUtils.ts
import http, { apiUrl } from "@/api/http";

type Lang = "fr" | "en";

const codeToSlug: Record<string, { fr: string; en: string }> = {
  home:      { fr: "accueil",   en: "home" },
  about:     { fr: "a-propos",  en: "about" },
  portfolio: { fr: "portfolio", en: "portfolio" },
  contact:   { fr: "contact",   en: "contact" },
};

type PageIdResponse =
  | { page_id: number }
  | { id: number }
  | number;

export async function fetchPageIdByCode(
  code: string = "home",
  langue: Lang = "fr"
): Promise<number> {
  const lc = String(code || "").toLowerCase();
  const l: Lang = langue === "en" ? "en" : "fr";

  const entry = codeToSlug[lc];
  if (!entry) throw new Error(`Code de page inconnu: "${code}"`);

  const slug = entry[l];
  const url = `${apiUrl("page-id-by-slug")}?langue=${l}&slug=${encodeURIComponent(slug)}`;

  const { data } = await http.get<PageIdResponse>(url);
  if (typeof data === "number") return data;
  if ("page_id" in data && typeof data.page_id === "number") return data.page_id;
  if ("id" in data && typeof data.id === "number") return data.id;

  throw new Error("Réponse inattendue de /page-id-by-slug");
}
