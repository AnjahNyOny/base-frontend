// services/saveHandlersImpl.js
import axios from "axios";

export async function saveHero({ heroContent, heroButtons, heroImage }) {
  const payload = JSON.parse(JSON.stringify({ heroContent, heroButtons, heroImage }));
  const response = await axios.put("/api/hero", payload);
  return response.data;
}

export async function saveServices({ serviceTitle, services }) {
  // Build payload expected by backend: { servicesTitle, servicesList }
  const payload = {
    servicesTitle: {
      id: serviceTitle?.id,
      titre: serviceTitle?.titre ?? "",
      description: serviceTitle?.description ?? "",
      date_publication: serviceTitle?.date_publication ?? null,
    },
    servicesList: (services || []).map((s) => ({
      id: s?.id,
      titre: s?.titre ?? "",
      description: s?.description ?? "",
      icon: s?.icon ?? null,
      date_publication: s?.date_publication ?? null,
    })),
  };

  const BASE = (process.env.VUE_APP_API_BASE || "").replace(/\/+$/, "");
  const { data } = await axios.put(`${BASE}/api/services`, payload);
  return data;
}

export async function saveRealisation({ realisationTitle, realisationStats }) {
  const payload = JSON.parse(JSON.stringify({ realisationTitle, realisationStats }));
  const response = await axios.put("/api/realisations", payload);
  return response.data;
}

export async function saveOverview({ overviewTitle, companyOverviewSections }) {
  const payload = JSON.parse(JSON.stringify({ overviewTitle, companyOverviewSections }));
  const response = await axios.put("/api/company-overview", payload);
  return response.data;
}

// services/saveHandlersImpl.js


export async function saveWhyChooseUs({ whyChooseUsTitle, whyChooseUsList }) {
  const BASE = (process.env.VUE_APP_API_BASE || "").replace(/\/+$/, "");
  // Normalize payload to backend’s expected shape
  const payload = {
    whyChooseUsTitle: {
      id:           whyChooseUsTitle?.id,
      titre:        whyChooseUsTitle?.titre ?? "",
      description:  whyChooseUsTitle?.description ?? "",
      date_publication: whyChooseUsTitle?.date_publication ?? null,
    },
    whyChooseUsList: (whyChooseUsList || []).map(i => ({
      id:              i?.id,
      titre:           i?.titre ?? "",
      description:     i?.description ?? "",
      // If you keep images client-side like Services, omit here and use /api/images separately
      date_publication: i?.date_publication ?? null,
    })),
  };

  const { data } = await axios.put(`${BASE}/api/why-choose-us`, payload);
  return data;
}

export async function saveQualityCommitment({ qualityCommitmentTitle }) {
  const payload = JSON.parse(JSON.stringify({ qualityCommitmentTitle }));
  const response = await axios.put("/api/quality-commitment", payload);
  return response.data;
}

export async function saveTeamMember({ teamTitle, teamMembers }) {
  const payload = JSON.parse(JSON.stringify({ teamTitle, teamMembers }));
  const response = await axios.put("/api/team-section", payload);
  return response.data;
}

export async function saveCaseStudies({ caseStudiesTitle, caseStudies }) {
  const payload = JSON.parse(JSON.stringify({ caseStudiesTitle, caseStudies }));
  const response = await axios.put("/api/case-studies", payload);
  return response.data;
}

export async function saveClientLogos({ partnerTitle, logoList }) {
  const payload = JSON.parse(JSON.stringify({ partnerTitle, logoList }));
  const response = await axios.put("/api/client-logos", payload);
  return response.data;
}

export async function saveGalerieSection({ galerieTitle, galerieProjects }) {
  const payload = JSON.parse(JSON.stringify({ galerieTitle, galerieProjects }));
  const response = await axios.put("/api/galerie-section", payload);
  return response.data;
}

export async function saveFocusSection({ focusTitle, focusList }) {
  const payload = JSON.parse(JSON.stringify({ focusTitle, focusList }));
  const response = await axios.put("/api/focus-section", payload);
  return response.data;
}

export async function saveContact({ main, upserts = [], deletes = [] }) {
  if (!main) throw new Error("Payload 'main' manquant");

  // 1) Crée / met à jour le contenu principal (titre + description)
  let mainId = main.id || null;

  if (mainId) {
    await axios.put(`/api/contact-main/${mainId}`, {
      titre: main.titre,
      description: main.description,
    });
  } else {
    const { data } = await axios.post(`/api/contact-main`, {
      langue: main.langue,       // le backend résout page_id via langue+slug=contact
      titre: main.titre,
      description: main.description,
    });
    // ⚠️ Assure-toi que le backend renvoie { id: newId }
    mainId = data?.id ?? null;
  }

  // 2) Upserts des labels
  //    - si id existe => PUT
  //    - sinon => POST (en passant la langue pour résoudre page_id côté backend)
  for (const l of upserts) {
    const payload = { titre: l.titre, description: l.description };
    if (l.id) {
      await axios.put(`/api/contact-labels/${l.id}`, payload);
    } else {
      await axios.post(`/api/contact-labels`, { ...payload, langue: main.langue });
    }
  }

  // 3) Suppressions des labels
  for (const id of deletes) {
    await axios.delete(`/api/contact-labels/${id}`);
  }

  return { success: true, mainId };
}
