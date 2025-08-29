// src/services/contactContent.ts
import axios from "axios";

export type ContactLabel = {
  id: number;
  titre: string;
  description: string;
};

export type ContactPageContent = {
  mainId: number | null;
  titre: string;
  description: string;
  labels: ContactLabel[];
};

export async function fetchContactPageContent(langue = "fr"): Promise<ContactPageContent> {
  const { data } = await axios.get("/api/contactClient-content", { params: { langue } });
  // structure déjà conforme à ton contrôleur
  return data as ContactPageContent;
}