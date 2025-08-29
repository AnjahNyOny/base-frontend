// // src/services/addHandlersImpl.js
// import axios from "axios";
// import { fetchPageIdByLangAndTitle } from "../utils/pageUtils";

// const BASE_URL = process.env.VUE_APP_API_BASE;

// export async function CompanyOverview(newSection) {
//   try {
//     // 🔄 Récupérer dynamiquement l'ID de la page "about" dans la langue donnée
//     const pageId = await fetchPageIdByLangAndTitle("about", newSection.langue);

//     const payload = {
//       titre: newSection.titre,
//       description: newSection.description,
//       page_id: pageId,
//     };

//     const response = await axios.post(`${BASE_URL}/api/company-overview`, payload);
//     console.log("✅ CompanyOverview ajouté :", response.data);
//     return response.data;
//   } catch (error) {
//     console.error("❌ Erreur lors de l’ajout de CompanyOverview :", error.message);
//     throw error;
//   }
// }

// export default {
//   CompanyOverview,
//   // 🧩 Tu peux ajouter ici d'autres handlers (ex: TeamSection, FocusComponent, etc.)
// };
// src/services/addHandlersImpl.js
import axios from "axios";
import { fetchPageIdByLangAndTitle } from "../utils/pageUtils";


const BASE_URL = process.env.VUE_APP_API_BASE;
// Fallback + validation helpers
const API_BASE = BASE_URL || ""; // avoid 'undefined/api' if env is missing

function requireFields(obj, fields, context = "payload") {
  const missing = fields.filter((k) => obj[k] === undefined || obj[k] === null || (typeof obj[k] === 'string' && obj[k].trim() === ""));
  if (missing.length) {
    const msg = `Champs requis manquants pour ${context}: ${missing.join(', ')}`;
    console.error(msg, obj);
    throw new Error(msg);
  }
}

// ✅ Home Components
export async function HeroComponent(newSection) {
  return await genericAddHandler("home", "hero", newSection);
}

export async function ServicesComponent(newSection) {
  return await genericAddHandler("home", "services", newSection);
}

export async function RealisationComponent(newSection) {
  return await genericAddHandler("home", "realisation", newSection);
}

// ✅ About Components
export async function CompanyOverview(newSection) {
  return await genericAddHandler("about", "company-overview", newSection);
}

export async function TeamSection(newSection) {
  return await genericAddHandler("about", "team-section", newSection);
}

export async function WhyChooseUs(newSection) {
  return await genericAddHandler("about", "why-choose-us", newSection);
}

export async function QualityCommitment(newSection) {
  return await genericAddHandler("about", "quality-commitment", newSection);
}

// ✅ Portfolio Components
export async function CaseComponent(newSection) {
  return await genericAddHandler("portfolio", "case-component", newSection);
}

export async function ClientLogoComponent(newSection) {
  return await genericAddHandler("portfolio", "client-logo", newSection);
}

export async function FocusComponent(newSection) {
  return await genericAddHandler("portfolio", "focus", newSection);
}

export async function GallerieComponent(newSection) {
  return await genericAddHandler("portfolio", "gallerie", newSection);
}

async function genericAddHandler(pageCode, apiPath, newSection) {
  try {
    // 0) langue par défaut + nettoyage basique
    const langue = (newSection?.langue || 'fr').trim();

    // 1) Récupérer dynamiquement la page_id
    const pageId = await fetchPageIdByLangAndTitle(pageCode, langue);

    // 2) Valider les champs requis côté frontend (meilleur message que 400 générique)
    const titre = typeof newSection?.titre === 'string' ? newSection.titre.trim() : newSection?.titre;
    const description = typeof newSection?.description === 'string' ? newSection.description.trim() : newSection?.description;

    const payload = { titre, description, page_id: pageId };
    requireFields(payload, ["titre", "description", "page_id"], `${apiPath}`);

    // 3) Créer le contenu principal
    const response = await axios.post(`${API_BASE}/api/${apiPath}`, payload);
    const contenuId = response?.data?.data?.id || response?.data?.id;

    console.log(`✅ ${apiPath} ajouté avec succès :`, response?.data);

    // 4) Ajouter l'image si fournie
    const imgUrl = (newSection?.image_url || "").trim();
    if (contenuId && imgUrl) {
      const imagePayload = {
        contenu_id: contenuId,
        image_url: imgUrl,
        alt: (newSection?.alt || "").trim(),
      };
      console.log("📦 Payload envoyé pour image :", imagePayload);
      const imageRes = await axios.post(`${API_BASE}/api/images`, imagePayload);
      console.log("✅ Image ajoutée :", imageRes?.data);
    }

    return response?.data;
  } catch (error) {
    // surfacer mieux les erreurs backend
    const status = error?.response?.status;
    const backendMsg = error?.response?.data?.message || error?.response?.data?.error;
    console.error(`❌ Erreur lors de l’ajout de ${apiPath} (${status || 'n/a'}):`, backendMsg || error?.message);
    throw error;
  }
}

// // 🔄 Handler générique pour réduire la duplication de code
// async function genericAddHandler(pageCode, apiPath, newSection) {
//   try {
//     const pageId = await fetchPageIdByLangAndTitle(pageCode, newSection.langue);

//     const payload = {
//       titre: newSection.titre,
//       description: newSection.description,
//       page_id: pageId,
//       ...(newSection.image_url && { image_url: newSection.image_url }),
//       ...(newSection.alt && { alt: newSection.alt }),
//     };

//     const response = await axios.post(`${BASE_URL}/api/${apiPath}`, payload);
//     console.log(`✅ ${apiPath} ajouté :`, response.data);
//     return response.data;
//   } catch (error) {
//     console.error(`❌ Erreur lors de l’ajout de ${apiPath} :`, error.message);
//     throw error;
//   }
// }

export default {
  HeroComponent,
  ServicesComponent,
  RealisationComponent,
  CompanyOverview,
  TeamSection,
  WhyChooseUs,
  QualityCommitment,
  CaseComponent,
  ClientLogoComponent,
  FocusComponent,
  GallerieComponent,
};