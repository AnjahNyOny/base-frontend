import { io, Socket } from "socket.io-client";

const API_BASE =
  (import.meta as any).env?.VITE_API_BASE || "http://localhost:5001";

// ---- Types d’évènements émis par le serveur
export type IngestedPayload = {
  type: "insert" | "dedupe";
  threadId: number;
  subject: string;
  from: { name: string; email: string };
  preview?: string;
  uid?: number;
  gmailMsgId?: string | number | null;
  gmailThrId?: string | number | null;
  at?: number;
};

interface ServerToClientEvents {
  "message.ingested": (msg: IngestedPayload) => void;
}
interface ClientToServerEvents {} // si plus tard tu émets des events vers le back

let socket: Socket<ServerToClientEvents, ClientToServerEvents> | null = null;

export function useSocket() {
  if (!socket) {
    socket = io(API_BASE, {
      withCredentials: true,
    });

    socket.on("connect", () => {
      console.log("[socket] connected", socket?.id);
    });

    socket.on("disconnect", () => {
      console.log("[socket] disconnected");
    });
  }
  return socket;
}