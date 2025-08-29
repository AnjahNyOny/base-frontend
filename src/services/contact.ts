// src/services/contact.ts
import axios from "axios";

export type ContactPayload = {
  nom: string;
  email: string;
  sujet: string;
  message: string;
  phone?: string;
  company?: string;
  meta?: Record<string, any>;
};

export type ContactResponse = {
  ok: boolean;
  threadId?: number;
  messageId?: string | number;
  [k: string]: any;
};

export async function sendContactMessage(payload: ContactPayload): Promise<ContactResponse> {
  const { data } = await axios.post("/api/contact/messages", payload, { timeout: 15000 });
  // ✅ compat: accepte ok OU success + alias de clés snake/camel si besoin
  return {
    ok: (data?.ok === true) || (data?.success === true),
    threadId: data?.threadId ?? data?.thread_id ?? null,
    messageId: data?.messageId ?? data?.message_id ?? null,
    ...data,
  };
}