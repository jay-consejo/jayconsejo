import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { CALL_CONSENT, PRIVACY_UPDATED, privacyCopy } from "./privacy-copy.ts";
import { siteConfig } from "./site-config.ts";

const allText = (online: boolean) => {
  const c = privacyCopy({ online });
  return Object.values(c)
    .flatMap((v) => (Array.isArray(v) ? v.map((x) => (typeof x === "string" ? x : `${x.name} ${x.use}`)) : []))
    .join(" ");
};

describe("privacyCopy", () => {
  it("describes email only while Sofia is offline", () => {
    const c = privacyCopy({ online: false });
    const text = allText(false);
    assert.equal(c.call.length, 0);
    assert.match(text, /email/i);
    assert.doesNotMatch(text, /contact form|Bedrock|Nova Sonic|Mistral|Google Sheets|transcri|WhatsApp|us-west-2/i);
  });

  it("names every service that handles a call once Sofia is online", () => {
    const text = allText(true);
    for (const name of ["Amazon Bedrock", "Nova Sonic", "Mistral", "Google Sheets", "Google Docs", "Google Drive", "Google Calendar", "Apps Script", "Cloudflare"]) {
      assert.ok(text.includes(name), `missing ${name}`);
    }
  });

  for (const online of [true, false]) {
    it(`names Cloudflare as the host and no longer names Vercel (${online ? "online" : "offline"})`, () => {
      const c = privacyCopy({ online });
      const cloudflare = c.providers.find((p) => p.name === "Cloudflare");
      assert.match(cloudflare?.use ?? "", /hosts/);
      assert.doesNotMatch(allText(online), /Vercel/);
    });
  }

  it("says calls are transcribed and summarized by AI, and how long records are kept", () => {
    const text = allText(true);
    assert.match(text, /transcribed/);
    assert.match(text, /summarized by AI/);
    assert.match(privacyCopy({ online: true }).retention.join(" "), /12 months/);
  });

  it("says the call is recorded, where the recording and transcript are kept, and for how long", () => {
    const text = allText(true);
    assert.doesNotMatch(text, /transcript is not kept|do not record/i);
    assert.match(text, /The call is recorded/);
    assert.match(text, /audio recording and the written transcript are saved in a private Google Drive folder that only Jay can open/);
    assert.match(privacyCopy({ online: true }).retention.join(" "), /audio recording, the written transcript[^.]*12 months/);
  });

  // F-009: the call form asks for company, website and industry, and Jay prepares from public information.
  it("lists the company details the call form asks for, and the research done with them", () => {
    const c = privacyCopy({ online: true });
    assert.match(c.collected.join(" "), /company name, company website \(if you give one\) and industry/);
    assert.match(c.call.join(" "), /company name, website and industry/);
    assert.match(c.use.join(" "), /publicly available information about your company/);
    assert.doesNotMatch(allText(false), /industry/);
  });

  it("never claims nothing is shared with third parties", () => {
    for (const online of [false, true]) {
      assert.doesNotMatch(allText(online), /(do not|never) (sell, rent, or )?share/i);
    }
  });
});

// Privacy-law gaps (PH Data Privacy Act 2012, Australian Privacy Principles, GDPR basics).
describe("privacyCopy legal notice", () => {
  for (const online of [false, true]) {
    const c = privacyCopy({ online });
    const label = online ? "online" : "offline";

    it(`names the controller and privacy contact, not the company (${label})`, () => {
      const who = c.controller.join(" ");
      assert.match(who, /Jay Consejo/);
      assert.match(who, /sole proprietor/);
      assert.match(who, /Manila, Philippines/);
      assert.match(who, /data protection officer/i);
      assert.ok(who.includes(siteConfig.email));
      assert.match(who, /available on request by email/);
      assert.match(who, /Data Privacy Act of 2012/);
      assert.match(who, /We follow the Australian Privacy Principles/);
      assert.ok(!allText(online).includes(siteConfig.legalEntity), "names the LLC");
    });

    it(`gives the complaint routes in PH, AU and the EU (${label})`, () => {
      const text = c.complaints.join(" ");
      assert.match(text, /National Privacy Commission/);
      assert.match(text, /privacy\.gov\.ph/);
      assert.match(text, /oaic\.gov\.au/);
      assert.match(text, /local data protection authority/);
    });

    it(`promises breach notice within 72 hours (${label})`, () => {
      assert.match(c.breach.join(" "), /72 hours/);
      assert.match(c.breach.join(" "), /National Privacy Commission/);
    });

    it(`states the legal basis (${label})`, () => {
      assert.match(c.use.join(" "), /legitimate interest/);
      if (online) assert.match(c.use.join(" "), /consent/);
    });

    it(`says where data is processed and what protects it abroad (${label})`, () => {
      const text = c.transfers.join(" ");
      assert.match(text, /United States/);
      assert.match(text, /standard contractual terms/);
      assert.match(text, /data processing agreements/);
      if (online) assert.match(text, /us-west-2[^.]*Oregon/);
    });

    it(`sets a fixed retention for emails (${label})`, () => {
      const text = c.retention.join(" ");
      assert.doesNotMatch(text, /as long as we need/);
      assert.match(text, /no work follows, we delete them within 12 months/);
      if (online) {
        assert.match(text, /trash for up to 30 days/);
        assert.match(text, /logs are kept for 30 days/);
      }
    });

    it(`lists every right, how to use it, the deadline and no fee (${label})`, () => {
      const text = c.rights.join(" ");
      for (const right of ["access", "correct", "delete", "restrict", "object", "copy", "withdraw your consent"]) {
        assert.ok(text.includes(right), `missing ${right}`);
      }
      assert.ok(text.includes(siteConfig.email));
      assert.match(text, /within 30 days/);
      assert.match(text, /no fee/);
    });

    it(`says the site is not for children (${label})`, () => {
      assert.match(c.children.join(" "), /under 18/);
      assert.match(c.children.join(" "), /do not knowingly collect/);
    });

    it(`says which visitors' IP addresses are seen and why (${label})`, () => {
      assert.match(c.collected.join(" "), /IP address/);
      assert.match(c.analytics.join(" "), /IP address/);
      if (online) {
        // The phone country defaults to US; nothing reads the visitor's country from their IP.
        assert.doesNotMatch(c.collected.join(" "), /country from your IP|country code/);
        assert.match(c.collected.join(" "), /never logs your IP address[^.]*\. It keeps only a one-way hash/);
        assert.match(c.collected.join(" "), /do not ask for health or financial details/);
      }
    });

    it(`makes no claim it cannot back (${label})`, () => {
      const text = allText(online);
      assert.doesNotMatch(text, /\btrain/i);
      assert.doesNotMatch(text, /Telnyx|phone callback|call you back/i);
      assert.doesNotMatch(text, /must follow the Australian|bound by the Australian/i);
    });
  }

  it("says Sofia is an AI that makes no decisions with legal effect", () => {
    const text = privacyCopy({ online: true }).call.join(" ");
    assert.match(text, /Sofia is an AI/);
    assert.match(text, /legal or similar effects/);
    assert.match(text, /Jay[^.]*decides/);
    assert.match(text, /under their terms/);
  });

  it("is dated December 2026", () => {
    assert.equal(PRIVACY_UPDATED, "December 2026");
    assert.equal(privacyCopy({ online: true }).updated, PRIVACY_UPDATED);
  });
});

describe("call consent line", () => {
  const line = `${CALL_CONSENT.text} ${CALL_CONSENT.link}.`;

  it("says recorded, transcribed by AI, processed in the US and kept 12 months", () => {
    assert.match(line, /[Rr]ecorded/);
    assert.match(line, /transcribed by AI/);
    assert.match(line, /in the US/);
    assert.match(line, /12 months/);
  });

  it("fits two lines at 375 px", () => {
    assert.ok(line.length <= 90, `${line.length} characters`);
  });

  it("sits above the start-call button with a link to /privacy", () => {
    const src = readFileSync(new URL("../components/sections/contact.tsx", import.meta.url), "utf8");
    const consent = src.indexOf("CALL_CONSENT.text");
    const button = src.indexOf("Talk to Sofia\n");
    assert.ok(consent > 0 && button > consent, "consent line must come before the button");
    assert.match(src.slice(consent, button), /href="\/privacy"[\s\S]*CALL_CONSENT\.link/);
    assert.doesNotMatch(src, /The call is recorded so I can follow up/);
  });
});
