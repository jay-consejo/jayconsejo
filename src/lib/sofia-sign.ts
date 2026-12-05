import { createHash } from "node:crypto";
import parsePhoneNumberFromString from "libphonenumber-js";
import { mintTicket, type TicketLead } from "./sofia-ticket.ts";

/**
 * POST /api/sofia/sign: vets the caller's details, then hands back what the browser needs
 * to start a call: a one-use ticket for our voice relay, plus the vetted lead. The browser
 * must send that exact lead back to the relay, because the ticket carries a hash of it.
 * Everything the handler touches from outside comes in through `SignDeps`, so tests can
 * drive every branch without a network or a clock.
 */

export type Lead = TicketLead;

export type SignDeps = {
  env: Record<string, string | undefined>;
  fetch: typeof fetch;
  now: () => number;
  log: (line: string) => void;
  logError: (line: string, err?: unknown) => void;
  limiter: RateLimiter;
  /** False refuses every request with 503 before anything else runs. Default true. */
  online?: boolean;
};

/** No leading = + - @: the lead lands in Google Sheets, which reads those as a formula. */
const EMAIL_REGEX = /^[^\s@=+\-][^\s@]*@[^\s@]+\.[^\s@]+$/;
const CONTROL_CHARS = /\p{Cc}/u;
const MAX_NAME_LENGTH = 80;
const MAX_EMAIL_LENGTH = 254;
const MAX_COMPANY_LENGTH = 100;
const MAX_INDUSTRY_LENGTH = 60;
const MAX_WEBSITE_LENGTH = 200;
/** Sheets reads a cell starting with one of these as a formula. */
const FORMULA_START = /^[=+\-@]/;
/** The form's industry choices (D-060). "Other" carries the visitor's own words. */
export const INDUSTRIES = ["E-commerce / online store", "Startup / SaaS", "Agency", "Local service business", "Finance / accounting"] as const;
const OTHER_INDUSTRY = "Other";
const HEALTH_TIMEOUT_MS = 1_500;
/** check_contact: give up and let the call go ahead instead of holding the caller. */
const OUTSIDE_TIMEOUT_MS = 5_000;
const MIN_SECRET_LENGTH = 32;

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const SITEVERIFY_TIMEOUT_MS = 5_000;
const MAX_HUMAN_TOKEN_LENGTH = 2048;
/** Must match the action the browser widget is rendered with. */
export const HUMAN_CHECK_ACTION = "sofia_call";
const SITE_HOSTNAMES = ["jayconsejo.com", "www.jayconsejo.com"];

const SITE_ORIGINS = ["https://jayconsejo.com", "https://www.jayconsejo.com"];
const LOCAL_ORIGIN = "http://localhost:3000";

const GENERIC_FAILURE = "Couldn't start the call. Please try again.";

export class RateLimiter {
  private readonly buckets = new Map<string, { count: number; windowStart: number }>();
  private readonly max: number;
  private readonly windowMs: number;

  constructor(max = 3, windowMs = 10 * 60 * 1000) {
    this.max = max;
    this.windowMs = windowMs;
  }

  hit(key: string, now: number): { ok: true } | { ok: false; retryAfter: number } {
    const bucket = this.buckets.get(key);
    if (!bucket || now - bucket.windowStart >= this.windowMs) {
      this.buckets.set(key, { count: 1, windowStart: now });
      return { ok: true };
    }
    if (bucket.count >= this.max) {
      return { ok: false, retryAfter: Math.ceil((bucket.windowStart + this.windowMs - now) / 1000) };
    }
    bucket.count += 1;
    return { ok: true };
  }
}

type Validated = { ok: true; lead: Lead } | { ok: false; error: string };

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** "" for a blank field, the address with https:// added when it has no scheme, or null if it isn't a web address. */
export function normalizeWebsite(raw: string): string | null {
  if (!raw) return "";
  if (raw.length > MAX_WEBSITE_LENGTH || CONTROL_CHARS.test(raw) || /\s/.test(raw)) return null;
  let url: URL;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.username || url.password) return null;
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(url.hostname)) return null;
  const path = url.pathname === "/" ? "" : url.pathname;
  return `${url.protocol}//${url.host}${path}${url.search}`;
}

type Prospect = { ok: true; company: string; website: string; industry: string } | { ok: false; error: string };

function validateProspect(d: Record<string, unknown>): Prospect {
  const company = str(d.company);
  if (company.length < 2 || CONTROL_CHARS.test(company) || FORMULA_START.test(company)) {
    return { ok: false, error: "Please enter your company name." };
  }
  if (company.length > MAX_COMPANY_LENGTH) {
    return { ok: false, error: `Please keep your company name to ${MAX_COMPANY_LENGTH} characters or fewer.` };
  }
  const website = normalizeWebsite(str(d.website));
  if (website === null) return { ok: false, error: "Please enter a valid website, or leave it blank." };
  const choice = str(d.industry);
  let industry: string;
  if ((INDUSTRIES as readonly string[]).includes(choice)) {
    industry = choice;
  } else if (choice === OTHER_INDUSTRY) {
    const other = str(d.industryOther);
    if (other.length < 2 || CONTROL_CHARS.test(other) || FORMULA_START.test(other)) {
      return { ok: false, error: "Please tell us your industry." };
    }
    if (other.length > MAX_INDUSTRY_LENGTH) {
      return { ok: false, error: `Please keep your industry to ${MAX_INDUSTRY_LENGTH} characters or fewer.` };
    }
    industry = `${OTHER_INDUSTRY}: ${other}`;
  } else {
    return { ok: false, error: "Please choose your industry." };
  }
  return { ok: true, company, website, industry };
}

export function validateLead(data: unknown): Validated {
  if (!data || typeof data !== "object") {
    return { ok: false, error: "Please check your info." };
  }
  const { name, email, whatsapp } = data as Record<string, unknown>;
  const n = typeof name === "string" ? name.trim() : "";
  const e = typeof email === "string" ? email.trim() : "";
  const w = typeof whatsapp === "string" ? whatsapp.trim() : "";

  if (n.length < 2 || CONTROL_CHARS.test(n)) {
    return { ok: false, error: "Please enter your name (2+ characters)." };
  }
  if (n.length > MAX_NAME_LENGTH) {
    return { ok: false, error: `Please keep your name to ${MAX_NAME_LENGTH} characters or fewer.` };
  }
  if (e.length > MAX_EMAIL_LENGTH || CONTROL_CHARS.test(e) || !EMAIL_REGEX.test(e)) {
    return { ok: false, error: "Please enter a valid email." };
  }
  const parsed = parsePhoneNumberFromString(w, "PH");
  if (!parsed?.isValid()) {
    return { ok: false, error: "Please enter a valid phone number with country code." };
  }
  const prospect = validateProspect(data as Record<string, unknown>);
  if (!prospect.ok) return { ok: false, error: prospect.error };
  const { company, website, industry } = prospect;
  // The page the caller started from. Only the one known value counts; anything else is dropped, not refused.
  const lane = (data as Record<string, unknown>).lane === "websites" ? { lane: "websites" as const } : {};
  return { ok: true, lead: { name: n, email: e, whatsapp: parsed.number, company, website, industry, ...lane } };
}

/**
 * The caller's IP. CLIENT_IP_HEADER names the one header the host sets and the caller can't
 * (cf-connecting-ip on Cloudflare); when it's set, nothing else is read, so a missing header
 * gives "unknown" rather than a value the caller chose. Unset keeps the Vercel rule.
 */
function getIp(req: Request, env: SignDeps["env"]): string {
  const header = env.CLIENT_IP_HEADER?.trim();
  if (header) return req.headers.get(header)?.trim() || "unknown";
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip") ?? "unknown";
}

type AppEnv = "production" | "preview" | "development";

/**
 * Which environment this is. An explicit APP_ENV wins; then Vercel's own marker; with neither,
 * production (local `next dev` aside). Unknown values count as production, so a host that
 * forgets the marker gets the strict rules, never the test-key ones.
 */
function appEnv(env: SignDeps["env"]): AppEnv {
  const marker = env.APP_ENV ?? env.VERCEL_ENV;
  if (marker === "preview" || marker === "development") return marker;
  if (marker === undefined && env.NODE_ENV === "development") return "development";
  return "production";
}

function shortHash(value: string): string {
  return createHash("sha256").update(value).digest("hex").slice(0, 16);
}

/** ws(s)://host/call → http(s)://host/health. Null unless it's a ws or wss URL. */
export function healthUrlFor(relayUrl: string): string | null {
  let url: URL;
  try {
    url = new URL(relayUrl);
  } catch {
    return null;
  }
  if (url.protocol !== "ws:" && url.protocol !== "wss:") return null;
  url.protocol = url.protocol === "wss:" ? "https:" : "http:";
  url.pathname = url.pathname.replace(/\/call\/?$/, "") + "/health";
  url.search = "";
  return url.toString();
}

function isLoopback(relayUrl: string): boolean {
  try {
    const host = new URL(relayUrl).hostname;
    return host === "localhost" || host === "127.0.0.1" || host === "[::1]";
  } catch {
    return false;
  }
}

/**
 * A preview's own addresses, exactly: the PREVIEW_ORIGINS list, plus a Vercel preview's
 * deployment and branch URLs. Empty outside a preview, so production never accepts them.
 */
function previewOrigins(env: SignDeps["env"]): string[] {
  if (appEnv(env) !== "preview") return [];
  const listed = (env.PREVIEW_ORIGINS ?? "").split(",").map((o) => o.trim()).filter((o) => o.startsWith("https://"));
  const vercel = env.APP_ENV === undefined ? [env.VERCEL_URL, env.VERCEL_BRANCH_URL] : [];
  return [...listed, ...vercel.filter((host): host is string => !!host).map((host) => `https://${host}`)];
}

/**
 * Only our own pages may spend a caller's tickets. The local origin is allowed
 * in development, and for a local production build that talks to a relay on this machine.
 */
function originAllowed(origin: string | null, env: SignDeps["env"]): boolean {
  if (!origin) return false;
  if (SITE_ORIGINS.includes(origin)) return true;
  if (previewOrigins(env).includes(origin)) return true;
  const local = env.NODE_ENV === "development" || isLoopback(env.SOFIA_RELAY_URL ?? "");
  return local && origin === LOCAL_ORIGIN;
}

/** A form or text/plain body is a "simple" request another site can send without a preflight. */
function isJson(req: Request): boolean {
  const type = req.headers.get("content-type") ?? "";
  return type.split(";")[0]?.trim().toLowerCase() === "application/json";
}

/** Repeat-caller check against the call logger. Fails open: any error lets the call go ahead. */
async function alreadyContacted(lead: Lead, deps: SignDeps): Promise<{ matchedOn: string } | null> {
  const loggerUrl = deps.env.SOFIA_LOGGER_URL;
  const loggerApiKey = deps.env.SOFIA_LOGGER_API_KEY;
  if (!loggerUrl || !loggerApiKey) return null;
  try {
    // POST so the email, number and key stay out of URLs (and out of request logs). Apps Script
    // answers a POST with a 302 to its reply, which fetch follows as a GET. text/plain keeps
    // it a simple request; the script reads the raw body either way.
    const res = await deps.fetch(loggerUrl, {
      method: "POST",
      headers: { "content-type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "check_contact",
        api_key: loggerApiKey,
        email: lead.email,
        whatsapp: lead.whatsapp,
      }),
      redirect: "follow",
      signal: AbortSignal.timeout(OUTSIDE_TIMEOUT_MS),
    });
    if (!res.ok) {
      deps.logError(`[sofia/sign] check_contact non-200 ${res.status} — failing open`);
      return null;
    }
    const result = (await res.json()) as {
      has_recent_call?: boolean;
      last_call_duration_sec?: number;
      matched_on?: "email" | "whatsapp" | null;
    };
    if (result.has_recent_call && (result.last_call_duration_sec ?? 0) >= 30) {
      return { matchedOn: result.matched_on ?? "?" };
    }
    return null;
  } catch (err) {
    deps.logError("[sofia/sign] check_contact threw — failing open", err);
    return null;
  }
}

type HumanCheck = { ok: true } | { ok: false; reason: "refused" | "unreachable" };

/**
 * Cloudflare Turnstile: the browser sends a one-use token from the widget, and siteverify
 * says whether a person produced it. Off when TURNSTILE_SECRET_KEY is unset (local dev,
 * fresh clones). When Cloudflare can't answer, no ticket goes out: the caller gets the
 * "leave your details" card instead.
 */
async function verifyHuman(token: unknown, ip: string, ipKey: string, deps: SignDeps): Promise<HumanCheck> {
  const secret = deps.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    deps.log("[sofia/sign] human check off (TURNSTILE_SECRET_KEY unset)");
    return { ok: true };
  }
  if (typeof token !== "string" || !token || token.length > MAX_HUMAN_TOKEN_LENGTH) {
    deps.log(`[sofia/sign] human check refused ip=${ipKey} reason=missing-or-oversized-token`);
    return { ok: false, reason: "refused" };
  }
  let result: {
    success?: boolean;
    action?: string;
    hostname?: string;
    "error-codes"?: string[];
    metadata?: { result_with_testing_key?: boolean };
  };
  try {
    const res = await deps.fetch(SITEVERIFY_URL, {
      method: "POST",
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(SITEVERIFY_TIMEOUT_MS),
    });
    if (!res.ok) {
      deps.logError(`[sofia/sign] siteverify non-200 ${res.status} ip=${ipKey}`);
      return { ok: false, reason: "unreachable" };
    }
    result = await res.json();
  } catch (err) {
    deps.logError(`[sofia/sign] siteverify failed ip=${ipKey}`, err instanceof Error ? err.message : undefined);
    return { ok: false, reason: "unreachable" };
  }
  const codes = Array.isArray(result["error-codes"]) ? result["error-codes"].map(String) : [];
  if (codes.includes("internal-error")) {
    deps.logError(`[sofia/sign] siteverify internal-error ip=${ipKey}`);
    return { ok: false, reason: "unreachable" };
  }
  const production = appEnv(deps.env) === "production";
  // Cloudflare's test keys (used on previews) pass with no action and a placeholder hostname.
  // Production never accepts them: a test secret there would switch the check off.
  const testKey = result.metadata?.result_with_testing_key === true;
  const hostnameOk = !production || SITE_HOSTNAMES.includes(result.hostname ?? "");
  const actionOk = result.action === HUMAN_CHECK_ACTION || (testKey && !production);
  if (result.success !== true || (testKey && production) || !actionOk || !hostnameOk) {
    const why =
      result.success !== true
        ? codes.join(",") || "not-success"
        : testKey && production
          ? "test-key-in-production"
          : !hostnameOk
            ? "hostname"
            : "action";
    deps.log(`[sofia/sign] human check refused ip=${ipKey} reason=${why}`);
    return { ok: false, reason: "refused" };
  }
  return { ok: true };
}

async function relayHealthy(healthUrl: string, deps: SignDeps): Promise<boolean> {
  try {
    const res = await deps.fetch(healthUrl, {
      cache: "no-store",
      signal: AbortSignal.timeout(HEALTH_TIMEOUT_MS),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function createSignHandler(deps: SignDeps): (req: Request) => Promise<Response> {
  return async function handleSign(req) {
    const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
      Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });

    if (deps.online === false) {
      return json({ error: "Sofia is offline." }, 503);
    }

    if (!originAllowed(req.headers.get("origin"), deps.env)) {
      deps.log("[sofia/sign] origin refused");
      return json({ error: "Not allowed." }, 403);
    }
    if (!isJson(req)) {
      deps.log("[sofia/sign] non-JSON body refused");
      return json({ error: "Not allowed." }, 415);
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return json({ error: "Please check your info." }, 400);
    }
    const validation = validateLead(body);
    if (!validation.ok) {
      return json({ error: validation.error }, 400);
    }
    const { lead } = validation;

    const ip = getIp(req, deps.env);
    const ipKey = shortHash(ip);
    const rate = deps.limiter.hit(ip, deps.now());
    if (!rate.ok) {
      deps.log(`[sofia/sign] rate-limit hit ip=${ipKey}`);
      return json(
        { error: "Too many attempts — please wait a few minutes." },
        429,
        { "Retry-After": String(rate.retryAfter) },
      );
    }

    const human = await verifyHuman((body as Record<string, unknown>).humanToken, ip, ipKey, deps);
    if (!human.ok) {
      if (human.reason === "unreachable") {
        // 200 like the relay health check: an expected state the page shows a card for.
        return json({ code: "unavailable", error: "Sofia isn't available right now. Leave your details and Jay will reach out." });
      }
      return json({ code: "bot_check", error: "Not allowed." }, 403);
    }

    const contacted = await alreadyContacted(lead, deps);
    if (contacted) {
      deps.log(`[sofia/sign] already_contacted ip=${ipKey} matched_on=${contacted.matchedOn}`);
      return json(
        {
          code: "already_contacted",
          message:
            "We already have your info — Jay will reach out within 24 hours. Check your email for the invite.",
        },
        409,
      );
    }

    return signNova(lead, ip, ipKey, deps, json);
  };
}

type Json = (body: unknown, status?: number, headers?: Record<string, string>) => Response;

async function signNova(lead: Lead, ip: string, ipKey: string, deps: SignDeps, json: Json): Promise<Response> {
  const relayUrl = deps.env.SOFIA_RELAY_URL ?? "";
  const secret = deps.env.SOFIA_TICKET_SECRET ?? "";
  const healthUrl = healthUrlFor(relayUrl);
  if (!healthUrl || secret.length < MIN_SECRET_LENGTH) {
    deps.logError(
      `[sofia/sign] Nova config incomplete: SOFIA_RELAY_URL ${healthUrl ? "ok" : "missing or not ws(s)"}, SOFIA_TICKET_SECRET ${secret.length >= MIN_SECRET_LENGTH ? "ok" : "missing or too short"}`,
    );
    return json({ error: GENERIC_FAILURE }, 502);
  }

  // Check the relay here, so the browser never opens a socket to a relay that's down.
  // Answered as 200: it's an expected state the page shows a card for, and browsers log
  // every 4xx/5xx response as a console error.
  if (!(await relayHealthy(healthUrl, deps))) {
    deps.logError(`[sofia/sign] relay health check failed ip=${ipKey}`);
    return json({ code: "unavailable", error: "Sofia isn't available right now. Leave your details and Jay will reach out." });
  }

  const { ticket, expiresAt } = mintTicket(lead, ip, secret, deps.now());
  deps.log(
    `[sofia/sign] ticket ip=${ipKey} name=${shortHash(lead.name)} email=${shortHash(lead.email)} t=${deps.now()}`,
  );
  return json({ ticket, relayUrl, lead, expiresAt });
}
