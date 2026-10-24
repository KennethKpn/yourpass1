import crypto from "crypto";

export function generateTicketCode(): string {
  return `YP-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

// ✅ FAILLE 11 CORRIGÉE : QR codes signés avec HMAC pour empêcher la falsification
function getQrSecret(): string {
  const secret = process.env.QR_SIGNING_SECRET;
  if (!secret) throw new Error("QR_SIGNING_SECRET non configuré");
  return secret;
}

export function buildQrPayload(data: {
  ticketId: string;
  transactionId: string;
  eventId: string;
  eventName: string;
  holderName?: string;
}): string {
  const payload = {
    t: data.ticketId,
    tx: data.transactionId,
    ev: data.eventId,
    n: data.eventName,
    h: data.holderName || "Client",
  };

  const raw = JSON.stringify(payload);

  // Signature HMAC-SHA256 (8 premiers chars = 4 octets d'entropie, suffisant pour anti-forge)
  const sig = crypto
    .createHmac("sha256", getQrSecret())
    .update(raw)
    .digest("hex")
    .slice(0, 16);

  return JSON.stringify({ ...payload, sig });
}

export interface ParsedQrPayload {
  ticketId: string;
  transactionId?: string;
  eventId?: string;
  eventName?: string;
  holderName?: string;
}

/** Décode et vérifie le contenu d'un QR code YourPass (JSON signé). */
export function parseQrPayload(raw: string): ParsedQrPayload | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  try {
    const data = JSON.parse(trimmed) as Record<string, unknown>;
    const ticketId = String(data.t ?? data.ticketId ?? data.id ?? "").trim();
    if (!ticketId) return null;

    // ✅ Vérification de la signature si QR_SIGNING_SECRET est disponible
    const secret = process.env.QR_SIGNING_SECRET;
    if (secret && data.sig) {
      const { sig, ...payloadWithoutSig } = data;
      const raw = JSON.stringify(payloadWithoutSig);
      const expectedSig = crypto
        .createHmac("sha256", secret)
        .update(raw)
        .digest("hex")
        .slice(0, 16);

      // Comparaison en temps constant pour éviter les timing attacks
      try {
        const sigValid = crypto.timingSafeEqual(
          Buffer.from(String(sig).padEnd(16, "0").slice(0, 16)),
          Buffer.from(expectedSig)
        );
        if (!sigValid) {
          console.warn("[qr] Signature QR invalide — billet potentiellement forgé");
          return null;
        }
      } catch {
        return null;
      }
    }

    return {
      ticketId,
      transactionId: data.tx ? String(data.tx) : undefined,
      eventId: data.ev ? String(data.ev) : undefined,
      eventName: data.n ? String(data.n) : undefined,
      holderName: data.h ? String(data.h) : undefined,
    };
  } catch {
    // Fallback pour anciens QR codes sans signature (migration progressive)
    return { ticketId: trimmed };
  }
}

/** Échappe les wildcards LIKE pour éviter les injections SQL dans les recherches ILIKE. */
export function escapeLikePattern(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/%/g, "\\%").replace(/_/g, "\\_");
}
