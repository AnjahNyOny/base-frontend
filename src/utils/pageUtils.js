// src/utils/pageUtils.js
import axios from "axios";
import pageCodeToTitle from "@/config/pageCodeToTitle"; // Assure-toi que ce fichier existe bien

const BASE_URL = process.env.VUE_APP_API_BASE;

/**
 * Récupère dynamiquement l'ID d'une page à partir du code (home, about...) et de la langue.
 */
export async function fetchPageIdByLangAndTitle(code = "home", langue = "fr") {
  try {
    const titre = pageCodeToTitle[code]?.[langue];
    if (!titre) throw new Error(`Titre introuvable pour le code '${code}' et la langue '${langue}'`);

    const response = await axios.get(`${BASE_URL}/api/page-id?langue=${langue}&titre=${encodeURIComponent(titre)}`);
    return response.data.page_id;
  } catch (error) {
    console.error("❌ Erreur lors de la récupération de l'ID de la page :", error.message);
    throw error;
  }
}