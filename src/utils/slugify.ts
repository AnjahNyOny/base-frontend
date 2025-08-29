/**
 * Génère un slug pour un titre donné, en fonction de la langue.
 * @param title Le titre d'une page
 * @param lang La langue pour générer le slug
 * @returns Le slug correspondant
 */
export function generateSlug(title: string, lang: string): string {
  const titleToSlug: Record<string, Record<string, string>> = {
    fr: {
      "À Propos": "a-propos",
      "Contact": "contact",
      "Portfolio": "portfolio",
      // Ajoute d'autres titres en français ici si nécessaire
    },
    en: {
      "About": "about",
      "Contact Us": "contact-us",
      "Portfolio": "portfolio",
      // Ajoute d'autres titres en anglais ici si nécessaire
    },
  };

  // Si le titre existe dans le mapping pour la langue donnée, retourne le slug correspondant
  if (titleToSlug[lang] && titleToSlug[lang][title]) {
    return titleToSlug[lang][title];
  }

  // Sinon, normalise le titre : supprime les accents, remplace les espaces par des tirets
  return title
    .normalize("NFD") // Décompose les caractères avec accents
    .replace(/[\u0300-\u036f]/g, "") // Supprime les diacritiques (accents)
    .toLowerCase()
    .replace(/\s+/g, "-") // Remplace les espaces par des tirets
    .replace(/[^a-z0-9-]/g, ""); // Supprime les caractères non autorisés
}