import { siteConfig } from "./site-config.ts";

/** Shown under the privacy page title. Change it whenever the policy changes. */
export const PRIVACY_UPDATED = "December 2026";

/** The consent line above the start-call button; the link goes to /privacy. */
export const CALL_CONSENT = {
  text: "Recorded and transcribed by AI, processed in the US, kept 12 months.",
  link: "Privacy Policy",
};

/**
 * The privacy page copy. Parts depend on whether Sofia's call is live: while it is offline the
 * site only takes email, so the page describes email only.
 */
export type PrivacyCopy = {
  updated: string;
  /** Who We Are: the controller and privacy contact. */
  controller: string[];
  /** Information We Collect. */
  collected: string[];
  /** Calls with Sofia; empty while the call is offline. */
  call: string[];
  /** Analytics and Security. */
  analytics: string[];
  /** Service providers, in the order shown. */
  providers: { name: string; use: string }[];
  /** How We Use Your Information. */
  use: string[];
  /** Where Your Data Is Processed. */
  transfers: string[];
  /** Data Retention. */
  retention: string[];
  /** Your Rights. */
  rights: string[];
  /** Data Breaches. */
  breach: string[];
  /** Children. */
  children: string[];
  /** Complaints. */
  complaints: string[];
};

export function privacyCopy({ online }: { online: boolean }): PrivacyCopy {
  const email = siteConfig.email;
  return {
    updated: PRIVACY_UPDATED,
    controller: [
      "This site and its services are run by Jay Consejo, a sole proprietor based in Manila, Philippines. Client contracts are signed through a US limited liability company. Jay is the controller of your personal data: he decides how it is used. “We” and “us” in this policy mean Jay.",
      `Privacy contact and data protection officer: Jay Consejo, ${email}. Postal address: available on request by email.`,
      "We handle personal data under the Philippine Data Privacy Act of 2012. We follow the Australian Privacy Principles, and we give visitors from the EU the rights set out in the GDPR.",
    ],
    collected: [
      online
        ? "When you email us, we receive your email address and whatever you write. When you request a call with Sofia, you give us your name, email address, WhatsApp number, company name, company website (if you give one) and industry, and we collect what you say on the call."
        : "When you email us, we receive your email address and whatever you write.",
      ...(online
        ? [
            "Your voice and the call recording are personal data, and we treat them like the rest: only to follow up with you. We do not ask for health or financial details; the call asks only for a budget range.",
          ]
        : []),
      online
        ? "Cloudflare and Vercel see your IP address when you use the site, to deliver pages and stop bots. The call form uses the country from your IP address to preselect your phone country code. The call server never logs your IP address. It keeps only a one-way hash of it, to limit repeat calls and abuse."
        : "Cloudflare and Vercel see your IP address when you use the site, to deliver pages and stop bots.",
      "We do not collect data automatically through cookies or tracking scripts, except as described under Analytics and Security below.",
    ],
    call: online
      ? [
          "Sofia is an AI voice assistant. Your voice is processed live by Amazon Nova Sonic on Amazon Bedrock so that Sofia can understand and answer you. The call is recorded, and transcribed as it happens.",
          "After the call, the transcript is summarized by AI, using Mistral on Amazon Bedrock. The summary, your name, email address and WhatsApp number, your company name, website and industry, and details from the call such as your project type, budget range and timeline are saved to a Google Sheet that only Jay can open. The audio recording and the written transcript are saved in a private Google Drive folder that only Jay can open, and linked from that Sheet.",
          "Before a call starts, we check your email address and WhatsApp number against recent calls, to limit repeat calls. If you book a meeting during the call, your name and email address go to Jay's Google Calendar, which sends you the invite.",
          "Sofia is an AI, not a person, and she makes no decisions about you with legal or similar effects. Jay reads every brief and decides on every project himself. The AI providers process call data to deliver the service, under their terms.",
        ]
      : [],
    analytics: [
      "This site runs through Cloudflare. Cloudflare Web Analytics counts page views and measures how fast pages load, along with the referring site, browser, device type and country. It does not use cookies or local storage, and it does not build a profile of you.",
      "Cloudflare also checks that visitors are not automated bots. That check sets one cookie, cf_clearance, which records that your browser passed. It is not used for analytics or advertising. Cloudflare receives your IP address for both.",
    ],
    providers: [
      { name: "Vercel", use: "hosts this website." },
      { name: "Cloudflare", use: "delivers the site, measures traffic and blocks bots (see Analytics and Security)." },
      { name: "Google (Gmail)", use: "receives your emails." },
      ...(online
        ? [
            { name: "Amazon Web Services", use: "runs the call server, and Amazon Nova Sonic and Mistral on Amazon Bedrock." },
            { name: "Google Sheets, Google Docs, Google Drive, Google Calendar and Google Apps Script", use: "store call records, transcripts and recordings, and send meeting invites." },
          ]
        : []),
    ],
    use: [
      online
        ? "We use your information only to reply to you, to hold and follow up on calls, and to talk about potential projects. Before a meeting, we may look up publicly available information about your company, such as its website, to prepare. We do not sell or rent your information, and we do not use it for advertising."
        : "We use your information only to reply to you and to talk about potential projects. We do not sell or rent it, and we do not use it for advertising.",
      online
        ? "Our legal basis is your consent when you start a call, including its recording, and our legitimate interest in replying to business enquiries and keeping the site secure. You can withdraw your consent at any time (see Your Rights)."
        : "Our legal basis is our legitimate interest in replying to business enquiries and keeping the site secure.",
      "The services below handle it for us, each only to provide its part of this site:",
    ],
    transfers: [
      online
        ? "We are based in the Philippines, and the services we use process your data in the United States and other countries. The call server and Amazon Bedrock (Nova Sonic for the voice, Mistral Large 3 for the summary) run in the AWS us-west-2 region in Oregon, United States. Google (Gmail, Sheets, Docs, Drive, Calendar and Apps Script), Cloudflare (site delivery, bot checks and Web Analytics) and Vercel (hosting) process data in the United States and around the world."
        : "We are based in the Philippines, and the services we use process your data in the United States and other countries. Google (Gmail), Cloudflare (site delivery, bot checks and Web Analytics) and Vercel (hosting) process data in the United States and around the world.",
      "When your data leaves your country, we rely on each provider's standard contractual terms and data processing agreements to protect it, and we stay responsible for it.",
    ],
    retention: [
      "Emails, and the details you send us in them, are kept while we discuss or do work together. If no work follows, we delete them within 12 months of our last exchange.",
      ...(online
        ? [
            "Call records, meaning the audio recording, the written transcript, the summary and the details saved from a call, are kept for 12 months after the call and then deleted. Deleted files stay in Google Drive's trash for up to 30 days before they are gone for good.",
            "The call server's logs are kept for 30 days.",
          ]
        : []),
      "You can ask us to delete your data at any time.",
    ],
    rights: [
      "You can ask to access, correct or delete your data, to restrict or object to how we use it, or to get a copy of it to take elsewhere. Where we rely on your consent, you can withdraw your consent at any time.",
      online
        ? `Email ${email} with the subject “Privacy request” and the email address or WhatsApp number you used. We may ask you to confirm it is you. We reply within 30 days, and there is no fee.`
        : `Email ${email} with the subject “Privacy request” and the email address you used. We may ask you to confirm it is you. We reply within 30 days, and there is no fee.`,
    ],
    breach: [
      "If a breach of your personal data is likely to cause you harm, we will tell you and the National Privacy Commission within 72 hours of learning about it.",
    ],
    children: [
      "This site is for business enquiries and is not meant for anyone under 18. We do not knowingly collect children's data. If you think a child has sent us personal data, email us and we will delete it.",
    ],
    complaints: [
      `If you think we have mishandled your data, tell us first at ${email} and we will reply within 30 days. You can also complain to the National Privacy Commission in the Philippines (privacy.gov.ph), the Office of the Australian Information Commissioner (oaic.gov.au) or, if you are in the EU, your local data protection authority.`,
    ],
  };
}
