import { createHmac, randomBytes } from "node:crypto";

/**
 * One-use call tickets for the voice relay. The relay verifies them with the same shared
 * secret, so every byte has to match its rules: the lead and IP hashes, the payload key
 * order, and a MAC over the base64url body string. `sofia-ticket.vectors.json` pins this.
 */

/**
 * company, website and industry come from the F-009 form fields; a lead without them hashes as before.
 * lane is set when the caller started from the websites page.
 */
export type TicketLead = { name: string; email: string; whatsapp: string; company?: string; website?: string; industry?: string; lane?: "websites" };

export type TicketPayload = {
  v: 1;
  nonce: string;
  /** Expiry, Unix ms. */
  exp: number;
  leadHash: string;
  ipHash: string;
};

export const TICKET_TTL_MS = 60_000;

const b64 = (data: Buffer | string) => Buffer.from(data).toString("base64url");
const hmac = (secret: string, data: string) => createHmac("sha256", secret).update(data).digest();

/** Keyed hash of the vetted lead, so the browser can't swap details after the server checked them. */
export function leadHash(lead: TicketLead, secret: string): string {
  const base = [lead.name.trim(), lead.email.trim().toLowerCase(), lead.whatsapp.replace(/[^\d+]/g, "")];
  const extra = [lead.company ?? "", lead.website ?? "", lead.industry ?? ""].map((v) => v.trim());
  // The website lane adds one prefixed line, only when set. Line counts (3, 4, 6, 7) keep the forms apart.
  const lane = lead.lane === "websites" ? ["lane:websites"] : [];
  const canonical = [...base, ...(extra.some(Boolean) ? extra : []), ...lane].join("\n");
  return b64(hmac(secret, `lead:${canonical}`));
}

export function ipHash(ip: string, secret: string): string {
  return b64(hmac(secret, `ip:${ip}`)).slice(0, 22);
}

export function newNonce(): string {
  return randomBytes(16).toString("base64url");
}

export function signTicket(payload: TicketPayload, secret: string): string {
  // Fixed key order: the relay checks the MAC over these exact bytes.
  const ordered: TicketPayload = {
    v: payload.v,
    nonce: payload.nonce,
    exp: payload.exp,
    leadHash: payload.leadHash,
    ipHash: payload.ipHash,
  };
  const body = b64(JSON.stringify(ordered));
  return `${body}.${b64(hmac(secret, body))}`;
}

export function mintTicket(
  lead: TicketLead,
  ip: string,
  secret: string,
  now: number = Date.now(),
): { ticket: string; expiresAt: number } {
  const exp = now + TICKET_TTL_MS;
  const ticket = signTicket(
    { v: 1, nonce: newNonce(), exp, leadHash: leadHash(lead, secret), ipHash: ipHash(ip, secret) },
    secret,
  );
  return { ticket, expiresAt: exp };
}
