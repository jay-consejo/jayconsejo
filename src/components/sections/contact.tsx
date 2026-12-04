"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { CheckCircle2, ChevronDown, Mail } from "lucide-react";
import parsePhoneNumberFromString from "libphonenumber-js";
import PhoneInput, { type Country } from "react-phone-number-input";
import "react-phone-number-input/style.css";
import { CountrySelect } from "@/components/country-select";
import { useSofiaState, type SofiaStatus } from "@/components/sofia-state";
import { useSofiaCall } from "@/components/use-sofia-call";
import { JAY_EMAIL } from "@/components/sections/contact-email";
import { SectionHeading } from "@/components/section-heading";
import type { CallState, LeadForm } from "@/lib/sofia-call-client";
import { CALL_CONSENT } from "@/lib/privacy-copy";
import { laneFrom } from "@/lib/sofia-lane";
import { createHumanCheck, loadTurnstile, type HumanCheck } from "@/lib/turnstile";

// Loaded on first use, so the call screen doesn't add to the homepage bundle.
const SofiaCall = dynamic(() => import("@/components/sofia-call").then((m) => m.SofiaCall));

/** The page-wide status (it hides the floating Sofia button) for each call phase. */
const STATUS_FOR: Record<CallState["phase"], SofiaStatus> = {
  signing: "signing",
  mic: "signing",
  connecting: "connecting",
  talking: "talking",
  ended: "locked",
  busy: "busy",
  fallback: "fallback",
  refused: "error",
};

const timelineSteps = [
  "You Submit",
  "Talk to Sofia",
  "Project Brief",
  "Meeting With Jay",
];

type Lead = LeadForm;
type FieldErrors = Partial<Record<"name" | "whatsapp" | "email" | "company" | "website" | "industry" | "industryOther", string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** The same list the server accepts (D-060); "Other" asks for the visitor's own words. */
const INDUSTRIES = ["E-commerce / online store", "Startup / SaaS", "Agency", "Local service business", "Finance / accounting"];
const OTHER = "Other";

const INPUT_CLASS =
  "mt-2 flex h-12 w-full rounded-sm border border-input-line bg-background px-4 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus-visible:border-accent-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-gold/30 aria-[invalid=true]:border-destructive/70 aria-[invalid=true]:focus-visible:ring-destructive/30";

type ValidationResult =
  | { ok: true; lead: Lead }
  | { ok: false; errors: FieldErrors };

function validateLead(
  formData: FormData,
  whatsappValue: string,
): ValidationResult {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const errors: FieldErrors = {};

  if (name.length < 2) {
    errors.name = "Please enter your name (2+ characters).";
  }
  if (!EMAIL_REGEX.test(email)) {
    errors.email = "Please enter a valid email (e.g., you@example.com).";
  }

  const parsed = parsePhoneNumberFromString(whatsappValue);
  if (!parsed?.isValid()) {
    errors.whatsapp =
      "Please enter a valid WhatsApp number.";
  }

  const company = String(formData.get("company") ?? "").trim();
  const website = String(formData.get("website") ?? "").trim();
  const industry = String(formData.get("industry") ?? "");
  const industryOther = String(formData.get("industryOther") ?? "").trim();
  if (company.length < 2) errors.company = "Please enter your company name.";
  if (website && (/\s/.test(website) || !website.includes("."))) {
    errors.website = "Please enter a valid website, or leave it blank.";
  }
  if (!industry) errors.industry = "Please choose your industry.";
  else if (industry === OTHER && industryOther.length < 2) errors.industryOther = "Please tell us your industry.";

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    lead: {
      name,
      email,
      whatsapp: parsed!.number,
      company,
      website,
      industry,
      ...(industry === OTHER ? { industryOther } : {}),
    },
  };
}

/** Public by design (it's in the page either way); unset means no bot check, e.g. local dev. */
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export function Contact({ defaultCountry = "US" }: { defaultCountry?: string }) {
  // The bot-check widget lives in a slot outside the form, because the form is replaced by
  // the call once it starts, and a retry or re-sign still needs the widget.
  const humanSlot = useRef<HTMLDivElement>(null);
  const humanCheck = useRef<HumanCheck | null>(null);
  useEffect(() => () => humanCheck.current?.remove(), []);
  const getToken = TURNSTILE_SITE_KEY
    ? () => {
        if (!humanSlot.current) return Promise.reject(new Error("no slot"));
        humanCheck.current ??= createHumanCheck(TURNSTILE_SITE_KEY, humanSlot.current);
        return humanCheck.current.getToken();
      }
    : undefined;
  const { status, setStatus } = useSofiaState();
  const [lead, setLead] = useState<Lead | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [whatsapp, setWhatsapp] = useState<string>(lead?.whatsapp ?? "");
  const [industry, setIndustry] = useState<string>(lead?.industry ?? "");
  const call = useSofiaCall((s) => {
    if (s.phase === "refused") {
      if (s.status === 409) {
        setServerMessage(s.message || "We already have your info. Jay will reach out within 24 hours.");
        setStatus("already_contacted");
        return;
      }
      setErrorMsg(
        s.status === 429 ? "Too many attempts. Please wait a few minutes." : s.message || "Please check your info.",
      );
    }
    setStatus(STATUS_FOR[s.phase]);
  }, getToken);
  const callPhase = call.state && call.state.phase !== "refused" ? call.state.phase : null;
  // The progress strip under the card: 0 submit, 1 talk, 2 brief. Hidden on the fallback cards.
  const stripStep =
    callPhase === "busy" || callPhase === "fallback" ? null : callPhase === "ended" ? 2 : callPhase ? 1 : 0;

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const result = validateLead(new FormData(e.currentTarget), whatsapp);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    const lane = laneFrom(window.location.search);
    const next = lane ? { ...result.lead, lane } : result.lead;
    setLead(next);
    setErrorMsg(null);
    // Before any await: the call's audio has to start inside this gesture.
    call.start(next);
  }

  return (
    <section id="contact" aria-labelledby="contact-title" className="border-t border-border px-6 py-20 md:py-28">
      <div className="mx-auto grid max-w-6xl lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-14">
        <SectionHeading
          className="lg:col-span-5"
          id="contact-title"
          title="Book a Call"
          intro="Tell Sofia, my AI assistant, about your project right here on this page. She asks a few questions and books a time with me."
        />

        <div
          className={`mt-10 max-w-3xl rounded-sm border border-border bg-card md:p-10 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:max-w-none lg:self-start ${callPhase === "talking" ? "p-5" : "p-8"}`}
        >
          {callPhase && lead ? (
            <SofiaCall call={call} lead={lead} onRetry={() => call.start(lead)} />
          ) : status === "already_contacted" ? (
            <div className="space-y-4 py-4 text-center">
              <CheckCircle2 className="mx-auto size-12 text-accent-gold" aria-hidden />
              <h3 className="font-wide text-2xl font-light text-foreground">We Already Have Your Info</h3>
              <p className="text-text-secondary">{serverMessage ?? "Jay will reach out within 24 hours."}</p>
              <p className="text-xs text-text-secondary/70">
                If something urgent came up, reply to the invite email.
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              // Start loading the bot check early, so it's ready by the time the form is sent.
              onFocus={TURNSTILE_SITE_KEY ? () => void loadTurnstile().catch(() => {}) : undefined}
              className="space-y-5"
              noValidate
            >
              {status === "error" && errorMsg && (
                <div
                  role="alert"
                  className="rounded-sm border border-destructive/40 bg-destructive/8 px-4 py-3 text-sm text-destructive"
                >
                  {errorMsg}
                </div>
              )}
              <div>
                <label
                  htmlFor="name"
                  className="text-sm font-medium text-foreground"
                >
                  Your Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  autoComplete="name"
                  defaultValue={lead?.name ?? ""}
                  aria-invalid={errors.name ? true : undefined}
                  aria-describedby={errors.name ? "name-error" : undefined}
                  placeholder="e.g. Maria Santos"
                  className="mt-2 flex h-12 w-full rounded-sm border border-input-line bg-background px-4 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus-visible:border-accent-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-gold/30 aria-[invalid=true]:border-destructive/70 aria-[invalid=true]:focus-visible:ring-destructive/30"
                />
                {errors.name && (
                  <p id="name-error" className="mt-1.5 text-xs text-destructive">
                    {errors.name}
                  </p>
                )}
              </div>
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="whatsapp"
                    className="text-sm font-medium text-foreground"
                  >
                    WhatsApp Number
                  </label>
                  <PhoneInput
                    id="whatsapp"
                    international
                    defaultCountry={defaultCountry as Country}
                    value={whatsapp}
                    onChange={(v) => setWhatsapp(v ?? "")}
                    autoComplete="tel"
                    aria-invalid={errors.whatsapp ? true : undefined}
                    aria-describedby={errors.whatsapp ? "whatsapp-error" : undefined}
                    placeholder="917 555 0123"
                    countrySelectComponent={CountrySelect}
                    className={`jc-phone-input mt-2${errors.whatsapp ? " is-invalid" : ""}`}
                  />
                  {errors.whatsapp && (
                    <p id="whatsapp-error" className="mt-1.5 text-xs text-destructive">
                      {errors.whatsapp}
                    </p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="email"
                    className="text-sm font-medium text-foreground"
                  >
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    maxLength={254}
                    autoComplete="email"
                    defaultValue={lead?.email ?? ""}
                    aria-invalid={errors.email ? true : undefined}
                    aria-describedby={errors.email ? "email-error" : undefined}
                    placeholder="maria@company.com"
                    className="mt-2 flex h-12 w-full rounded-sm border border-input-line bg-background px-4 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus-visible:border-accent-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-gold/30 aria-[invalid=true]:border-destructive/70 aria-[invalid=true]:focus-visible:ring-destructive/30"
                  />
                  {errors.email && (
                    <p id="email-error" className="mt-1.5 text-xs text-destructive">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label htmlFor="company" className="text-sm font-medium text-foreground">
                    Company
                  </label>
                  <input
                    id="company"
                    name="company"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    autoComplete="organization"
                    defaultValue={lead?.company ?? ""}
                    aria-invalid={errors.company ? true : undefined}
                    aria-describedby={errors.company ? "company-error" : undefined}
                    placeholder="e.g. Santos Bakery"
                    className={INPUT_CLASS}
                  />
                  {errors.company && (
                    <p id="company-error" className="mt-1.5 text-xs text-destructive">
                      {errors.company}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="website" className="text-sm font-medium text-foreground">
                    Company Website <span className="font-normal text-text-secondary">(optional)</span>
                  </label>
                  <input
                    id="website"
                    name="website"
                    type="text"
                    inputMode="url"
                    maxLength={200}
                    autoComplete="url"
                    autoCapitalize="none"
                    spellCheck={false}
                    defaultValue={lead?.website ?? ""}
                    aria-invalid={errors.website ? true : undefined}
                    aria-describedby={errors.website ? "website-error" : undefined}
                    placeholder="santosbakery.com"
                    className={INPUT_CLASS}
                  />
                  {errors.website && (
                    <p id="website-error" className="mt-1.5 text-xs text-destructive">
                      {errors.website}
                    </p>
                  )}
                </div>
              </div>
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label htmlFor="industry" className="text-sm font-medium text-foreground">
                    Industry
                  </label>
                  <div className="relative">
                    <select
                      id="industry"
                      name="industry"
                      required
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      aria-invalid={errors.industry ? true : undefined}
                      aria-describedby={errors.industry ? "industry-error" : undefined}
                      className={`${INPUT_CLASS} appearance-none pr-10 ${industry ? "" : "text-muted-foreground"}`}
                    >
                      <option value="" disabled>
                        Choose one
                      </option>
                      {INDUSTRIES.map((label) => (
                        <option key={label} value={label} className="text-foreground">
                          {label}
                        </option>
                      ))}
                      <option value={OTHER} className="text-foreground">
                        Other
                      </option>
                    </select>
                    <ChevronDown
                      aria-hidden
                      className="pointer-events-none absolute top-1/2 right-3 mt-1 size-4 -translate-y-1/2 text-text-secondary"
                    />
                  </div>
                  {errors.industry && (
                    <p id="industry-error" className="mt-1.5 text-xs text-destructive">
                      {errors.industry}
                    </p>
                  )}
                </div>
                {industry === OTHER && (
                  <div>
                    <label htmlFor="industryOther" className="text-sm font-medium text-foreground">
                      Your Industry
                    </label>
                    <input
                      id="industryOther"
                      name="industryOther"
                      type="text"
                      required
                      minLength={2}
                      maxLength={60}
                      defaultValue={lead?.industryOther ?? ""}
                      aria-invalid={errors.industryOther ? true : undefined}
                      aria-describedby={errors.industryOther ? "industryOther-error" : undefined}
                      placeholder="e.g. Dental clinic"
                      className={INPUT_CLASS}
                    />
                    {errors.industryOther && (
                      <p id="industryOther-error" className="mt-1.5 text-xs text-destructive">
                        {errors.industryOther}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="flex gap-3 rounded-sm border border-border bg-surface p-4">
                <Mail className="mt-0.5 size-5 shrink-0 text-accent-text" aria-hidden />
                <div>
                  <FormNote />
                  <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                    Your browser will ask to use your microphone.
                  </p>
                </div>
              </div>

              <p className="text-center text-xs leading-relaxed text-text-secondary">
                {CALL_CONSENT.text}{" "}
                <Link
                  href="/privacy"
                  className="font-medium whitespace-nowrap text-accent-text underline underline-offset-3"
                >
                  {CALL_CONSENT.link}
                </Link>
                .
              </p>
              <button
                type="submit"
                className="inline-flex h-12 w-full items-center justify-center rounded-sm bg-primary px-6 text-base font-semibold text-primary-foreground transition-colors hover:bg-accent-light"
              >
                Talk to Sofia
              </button>
              <p className="text-center text-sm text-text-secondary">
                No mic right now? Email me at{" "}
                <a
                  href={`mailto:${JAY_EMAIL}?subject=${encodeURIComponent("Project inquiry")}`}
                  className="font-medium whitespace-nowrap text-accent-text underline-offset-3 hover:underline"
                >
                  {JAY_EMAIL}
                </a>
                .
              </p>
            </form>
          )}
          {/* Empty and invisible unless Cloudflare asks the visitor for a click. */}
          <div ref={humanSlot} />
        </div>

        {stripStep !== null && <ProgressStrip current={stripStep} />}
      </div>
    </section>
  );
}

function FormNote() {
  return (
    <p className="text-sm leading-relaxed text-text-secondary">
      Submit, and <strong className="text-foreground">Sofia</strong>, my AI assistant, picks up right here in your
      browser. She takes a short brief so I come to our call ready.
    </p>
  );
}

/** The four steps under the card, marking where the visitor is. */
function ProgressStrip({ current }: { current: number }) {
  return (
    <ol className="mt-8 flex max-w-3xl flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2 lg:col-span-5 lg:row-start-2 lg:mt-10 lg:flex-col lg:items-start lg:gap-3 lg:self-start">
      {timelineSteps.map((label, i) => (
        <li
          key={label}
          aria-current={i === current ? "step" : undefined}
          className={`flex items-center gap-3 text-sm ${i === current ? "font-semibold text-foreground" : "text-text-secondary"}`}
        >
          <span className="flex items-center gap-2">
            <span
              aria-hidden
              className={`size-2 border-2 ${
                i <= current ? "border-accent-gold bg-accent-gold" : "border-border"
              }`}
            />
            {label}
          </span>
          {i < timelineSteps.length - 1 && <span className="hidden h-px w-6 bg-border sm:inline-block lg:hidden" aria-hidden />}
        </li>
      ))}
    </ol>
  );
}
