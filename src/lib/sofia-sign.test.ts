import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { describe, it } from "node:test";
import { createSignHandler, healthUrlFor, RateLimiter, type SignDeps } from "./sofia-sign.ts";
import { ipHash, leadHash, TICKET_TTL_MS } from "./sofia-ticket.ts";

const SECRET = "test-secret-0123456789-abcdefghijklmnop"; // gitleaks:allow (test fixture)
const IP = "203.0.113.7";
const NOW = 1_800_000_000_000;
const SITE = "https://jayconsejo.com";
const RELAY = "wss://relay.example.test/call";
const HEALTH = "https://relay.example.test/health";
const LOGGER = "https://logger.example.test/exec";

// F-009: company and industry are required, the website optional.
const FORM = {
  name: "  Ana Reyes ",
  email: " Ana@Example.com ",
  whatsapp: "0917 123 4567",
  company: " Reyes Studio ",
  website: "reyes.studio",
  industry: "Agency",
};
const VETTED = {
  name: "Ana Reyes",
  email: "Ana@Example.com",
  whatsapp: "+639171234567",
  company: "Reyes Studio",
  website: "https://reyes.studio",
  industry: "Agency",
};

type Route = (url: string, init?: RequestInit) => Promise<Response>;

function setup(
  opts: { env?: Record<string, string | undefined>; routes?: Record<string, Route>; online?: boolean } = {},
) {
  const logs: string[] = [];
  const calls: string[] = [];
  const routes: Record<string, Route> = {
    [HEALTH]: async () => Response.json({ ok: true }),
    ...opts.routes,
  };
  const deps: SignDeps = {
    env: {
      NODE_ENV: "production",
      SOFIA_RELAY_URL: RELAY,
      SOFIA_TICKET_SECRET: SECRET,
      ...opts.env,
    },
    fetch: (async (input: string | URL | Request, init?: RequestInit) => {
      const url = String(input);
      calls.push(url);
      const route = Object.entries(routes).find(([prefix]) => url.startsWith(prefix))?.[1];
      if (!route) throw new Error(`unexpected fetch ${url}`);
      return route(url, init);
    }) as typeof fetch,
    now: () => NOW,
    log: (line) => logs.push(line),
    logError: (line, err) => logs.push(err === undefined ? line : `${line} ${String(err)}`),
    limiter: new RateLimiter(),
    online: opts.online,
  };
  return { handle: createSignHandler(deps), logs, calls };
}

function request(body: unknown, headers: Record<string, string> = { origin: SITE }): Request {
  return new Request("https://jayconsejo.com/api/sofia/sign", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": `${IP}, 10.0.0.1`, ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function decodeTicket(ticket: string) {
  const [body, mac] = ticket.split(".");
  return {
    payload: JSON.parse(Buffer.from(body, "base64url").toString("utf8")),
    macOk: createHmac("sha256", SECRET).update(body).digest("base64url") === mac,
  };
}

function assertNoLeaks(logs: string[], ...values: string[]) {
  for (const line of logs) {
    for (const v of values) assert.ok(!line.includes(v), `log line leaks ${v}: ${line}`);
  }
}

describe("sofia sign", () => {
  it("returns a ticket, the relay URL and the vetted lead, uncached", async () => {
    const { handle, logs, calls } = setup();
    const res = await handle(request(FORM));

    assert.equal(res.status, 200);
    assert.equal(res.headers.get("cache-control"), "no-store");
    const data = await res.json();
    assert.deepEqual(Object.keys(data).sort(), ["expiresAt", "lead", "relayUrl", "ticket"]);
    assert.equal(data.relayUrl, RELAY);
    assert.deepEqual(data.lead, VETTED);
    assert.equal(data.expiresAt, NOW + TICKET_TTL_MS);
    assert.deepEqual(calls, [HEALTH]);

    const { payload, macOk } = decodeTicket(data.ticket);
    assert.ok(macOk);
    assert.deepEqual(Object.keys(payload), ["v", "nonce", "exp", "leadHash", "ipHash"]);
    assert.equal(payload.exp, NOW + TICKET_TTL_MS);
    assert.equal(payload.leadHash, leadHash(VETTED, SECRET));
    assert.equal(payload.ipHash, ipHash(IP, SECRET));
    assertNoLeaks(logs, IP, SECRET, VETTED.email, data.ticket);
  });

  it("keeps the website lane in the vetted lead and the ticket hash, and drops any other lane (F-010)", async () => {
    const web = await (await setup().handle(request({ ...FORM, lane: "websites" }))).json();
    assert.equal(web.lead.lane, "websites");
    assert.equal(decodeTicket(web.ticket).payload.leadHash, leadHash({ ...VETTED, lane: "websites" }, SECRET));
    for (const lane of ["WEBSITES", "hack", "systems", ["websites"], 1]) {
      const data = await (await setup().handle(request({ ...FORM, lane }))).json();
      assert.equal("lane" in data.lead, false, String(lane));
      assert.equal(decodeTicket(data.ticket).payload.leadHash, leadHash(VETTED, SECRET), String(lane));
    }
  });

  it("refuses other origins and requests with no origin", async () => {
    const refused: Record<string, string>[] = [{ origin: "https://evil.example" }, {}, { origin: "http://localhost:3000" }];
    for (const headers of refused) {
      const { handle, calls } = setup();
      const res = await handle(request(FORM, headers));
      assert.equal(res.status, 403, JSON.stringify(headers));
      assert.deepEqual(calls, [], "no outside calls for a refused origin");
    }
  });

  it("accepts the www origin", async () => {
    const { handle } = setup();
    assert.equal((await handle(request(FORM, { origin: "https://www.jayconsejo.com" }))).status, 200);
  });

  it("accepts localhost in development and with a relay on this machine", async () => {
    const local = { origin: "http://localhost:3000" };
    const dev = setup({ env: { NODE_ENV: "development" } });
    assert.equal((await dev.handle(request(FORM, local))).status, 200);

    const loopback = setup({
      env: { SOFIA_RELAY_URL: "ws://localhost:8787/call" },
      routes: { "http://localhost:8787/health": async () => Response.json({ ok: true }) },
    });
    assert.equal((await loopback.handle(request(FORM, local))).status, 200);
  });

  describe("Vercel previews", () => {
    const PREVIEW_ENV = {
      VERCEL_ENV: "preview",
      VERCEL_URL: "jayconsejo-abc123xyz-team.vercel.app",
      VERCEL_BRANCH_URL: "jayconsejo-git-relay-test-team.vercel.app",
    };

    it("accepts a preview's own deployment and branch URLs", async () => {
      for (const origin of ["https://jayconsejo-abc123xyz-team.vercel.app", "https://jayconsejo-git-relay-test-team.vercel.app"]) {
        const { handle } = setup({ env: PREVIEW_ENV });
        assert.equal((await handle(request(FORM, { origin }))).status, 200, origin);
      }
    });

    it("refuses other previews, lookalikes and plain http in a preview", async () => {
      const refused = [
        "https://jayconsejo-other999-team.vercel.app",
        "http://jayconsejo-abc123xyz-team.vercel.app",
        "https://jayconsejo-abc123xyz-team.vercel.app.evil.example",
        "https://x.jayconsejo-abc123xyz-team.vercel.app",
        "https://evil.vercel.app",
      ];
      for (const origin of refused) {
        const { handle, calls } = setup({ env: PREVIEW_ENV });
        assert.equal((await handle(request(FORM, { origin }))).status, 403, origin);
        assert.deepEqual(calls, [], origin);
      }
    });

    it("leaves production as it was: its own vercel.app URLs stay refused", async () => {
      for (const env of [
        { ...PREVIEW_ENV, VERCEL_ENV: "production" },
        { ...PREVIEW_ENV, VERCEL_ENV: undefined },
      ]) {
        const { handle } = setup({ env });
        assert.equal((await handle(request(FORM, { origin: "https://jayconsejo-abc123xyz-team.vercel.app" }))).status, 403);
        assert.equal((await handle(request(FORM, { origin: SITE }))).status, 200);
      }
    });

    it("ignores an empty preview URL", async () => {
      const { handle } = setup({ env: { VERCEL_ENV: "preview", VERCEL_URL: "", VERCEL_BRANCH_URL: undefined } });
      assert.equal((await handle(request(FORM, { origin: "https://" }))).status, 403);
    });
  });

  describe("APP_ENV previews (any host)", () => {
    const PREVIEW = "https://abc123-jayconsejo.example.workers.dev";
    const ENV = { APP_ENV: "preview", PREVIEW_ORIGINS: `${PREVIEW}, https://branch-jayconsejo.example.workers.dev` };

    it("accepts exactly the listed preview origins", async () => {
      for (const origin of [PREVIEW, "https://branch-jayconsejo.example.workers.dev"]) {
        const { handle } = setup({ env: ENV });
        assert.equal((await handle(request(FORM, { origin }))).status, 200, origin);
      }
    });

    it("refuses lookalikes, plain http and unlisted previews", async () => {
      for (const origin of [
        "http://abc123-jayconsejo.example.workers.dev",
        `${PREVIEW}.evil.example`,
        "https://x.abc123-jayconsejo.example.workers.dev",
        "https://other-jayconsejo.example.workers.dev",
      ]) {
        const { handle, calls } = setup({ env: ENV });
        assert.equal((await handle(request(FORM, { origin }))).status, 403, origin);
        assert.deepEqual(calls, [], origin);
      }
    });

    it("ignores PREVIEW_ORIGINS in production, explicit or by default", async () => {
      for (const env of [{ ...ENV, APP_ENV: "production" }, { ...ENV, APP_ENV: undefined }]) {
        const { handle } = setup({ env });
        assert.equal((await handle(request(FORM, { origin: PREVIEW }))).status, 403);
        assert.equal((await handle(request(FORM, { origin: SITE }))).status, 200);
      }
    });

    it("lets an explicit APP_ENV=production override a Vercel preview", async () => {
      const { handle } = setup({
        env: { APP_ENV: "production", VERCEL_ENV: "preview", VERCEL_URL: "jayconsejo-abc123xyz-team.vercel.app" },
      });
      assert.equal((await handle(request(FORM, { origin: "https://jayconsejo-abc123xyz-team.vercel.app" }))).status, 403);
    });
  });

  describe("client IP header", () => {
    const CF = { CLIENT_IP_HEADER: "cf-connecting-ip" };
    const cfRequest = (ip: string | null, xff: string) =>
      request(FORM, { origin: SITE, "x-forwarded-for": xff, ...(ip ? { "cf-connecting-ip": ip } : {}) });

    it("keys the ticket and the limit on the configured header, not a spoofable x-forwarded-for", async () => {
      const { handle } = setup({ env: CF });
      const res = await handle(cfRequest(IP, "198.51.100.1"));
      assert.equal(res.status, 200);
      assert.equal(decodeTicket((await res.json()).ticket).payload.ipHash, ipHash(IP, SECRET));
      // Rotating x-forwarded-for doesn't buy more tries: 2 more pass, the 4th is limited.
      for (const xff of ["198.51.100.2", "198.51.100.3"]) assert.equal((await handle(cfRequest(IP, xff))).status, 200);
      assert.equal((await handle(cfRequest(IP, "198.51.100.4"))).status, 429);
    });

    it("never falls back to x-forwarded-for when the configured header is missing", async () => {
      const { handle } = setup({ env: CF });
      const res = await handle(cfRequest(null, `${IP}, 10.0.0.1`));
      assert.equal(res.status, 200);
      assert.notEqual(decodeTicket((await res.json()).ticket).payload.ipHash, ipHash(IP, SECRET));
    });

    it("keeps the x-forwarded-for first hop when no header is configured (Vercel)", async () => {
      const { handle } = setup();
      const res = await handle(cfRequest("198.51.100.9", `${IP}, 10.0.0.1`));
      assert.equal(decodeTicket((await res.json()).ticket).payload.ipHash, ipHash(IP, SECRET));
    });
  });

  it("rejects bad JSON and bad details with 400", async () => {
    const { handle } = setup();
    assert.equal((await handle(request("{not json"))).status, 400);
    const res = await handle(request({ ...FORM, email: "nope" }));
    assert.equal(res.status, 400);
    assert.equal((await res.json()).error, "Please enter a valid email.");
    assert.equal((await handle(request({ ...FORM, whatsapp: "123" }))).status, 400);
  });

  it("asks for the company and industry, and takes Other with the visitor's own words", async () => {
    const cases: [Record<string, string>, number, string?][] = [
      [{ company: "" }, 400, "Please enter your company name."],
      [{ company: "A" }, 400, "Please enter your company name."],
      [{ company: "C".repeat(101) }, 400, "Please keep your company name to 100 characters or fewer."],
      [{ company: "C".repeat(100) }, 200],
      [{ industry: "" }, 400, "Please choose your industry."],
      [{ industry: "Crypto" }, 400, "Please choose your industry."],
      [{ industry: "Other", industryOther: "" }, 400, "Please tell us your industry."],
      [{ industry: "Other", industryOther: "D".repeat(61) }, 400, "Please keep your industry to 60 characters or fewer."],
      [{ industry: "Other", industryOther: "Dental clinic" }, 200],
    ];
    for (const [over, status, error] of cases) {
      const { handle, calls } = setup();
      const res = await handle(request({ ...FORM, ...over }));
      assert.equal(res.status, status, JSON.stringify(over).slice(0, 60));
      if (error) {
        assert.equal((await res.json()).error, error);
        assert.deepEqual(calls, [], "nothing outside is called for a refused lead");
      }
    }
    const { handle } = setup();
    const data = await (await handle(request({ ...FORM, industry: "Other", industryOther: " Dental clinic " }))).json();
    assert.equal(data.lead.industry, "Other: Dental clinic");
  });

  it("takes a blank website, adds https:// to a bare one, and refuses one that isn't a web address", async () => {
    const ok: [string, string][] = [
      ["", ""],
      ["  ", ""],
      ["reyes.studio", "https://reyes.studio"],
      ["https://www.reyes.studio/", "https://www.reyes.studio"],
      ["http://reyes.studio/about", "http://reyes.studio/about"],
    ];
    for (const [website, expected] of ok) {
      const { handle } = setup();
      const res = await handle(request({ ...FORM, website }));
      assert.equal(res.status, 200, website);
      assert.equal((await res.json()).lead.website, expected, website);
    }
    for (const website of ["not a site", "localhost", "javascript:alert(1)", "ftp://reyes.studio", "https://user:pw@reyes.studio", "w".repeat(201) + ".com"]) {
      const { handle } = setup();
      const res = await handle(request({ ...FORM, website }));
      assert.equal(res.status, 400, website.slice(0, 40));
      assert.equal((await res.json()).error, "Please enter a valid website, or leave it blank.");
    }
  });

  it("refuses a company or industry that a spreadsheet would read as a formula, or with control characters", async () => {
    for (const over of [{ company: "=HYPERLINK(1)" }, { company: "+Acme" }, { company: "Acme\u0000Co" }, { industry: "Other", industryOther: "@cmd" }]) {
      const { handle } = setup();
      assert.equal((await handle(request({ ...FORM, ...over }))).status, 400, JSON.stringify(over));
    }
  });

  it("binds the prospect details into the ticket and keeps them out of the logs", async () => {
    const { handle, logs } = setup();
    const data = await (await handle(request(FORM))).json();
    assert.equal(decodeTicket(data.ticket).payload.leadHash, leadHash(VETTED, SECRET));
    assert.notEqual(leadHash(VETTED, SECRET), leadHash({ ...VETTED, company: "Other Co" }, SECRET));
    assertNoLeaks(logs, VETTED.company, "reyes.studio");
  });

  it("refuses an email that a spreadsheet would read as a formula", async () => {
    const { handle } = setup();
    for (const email of ["=cmd@example.com", "+sum@example.com", "-1@example.com", "@x@example.com"]) {
      const res = await handle(request({ ...FORM, email }));
      assert.equal(res.status, 400, email);
      assert.equal((await res.json()).error, "Please enter a valid email.");
    }
  });

  it("caps the name at 80 and the email at 254 characters", async () => {
    const at = (n: number) => "a".repeat(n - "@example.com".length) + "@example.com";
    const cases: [Record<string, string>, number, string?][] = [
      [{ name: "A".repeat(80) }, 200],
      [{ name: "A".repeat(81) }, 400, "Please keep your name to 80 characters or fewer."],
      [{ email: at(254) }, 200],
      [{ email: at(255) }, 400, "Please enter a valid email."],
    ];
    for (const [over, status, error] of cases) {
      const { handle, calls } = setup();
      const res = await handle(request({ ...FORM, ...over }));
      assert.equal(res.status, status, JSON.stringify(over).slice(0, 40));
      if (error) {
        assert.equal((await res.json()).error, error);
        assert.deepEqual(calls, [], "nothing outside is called for a refused lead");
      }
    }
  });

  it("refuses control characters in the name or email, but not accents or other scripts", async () => {
    for (const over of [{ name: "Ana\u0000Reyes" }, { name: "Ana\u0007" }, { name: "Ana\u0085Reyes" }, { email: "ana\u007f@example.com" }]) {
      const { handle, calls } = setup();
      assert.equal((await handle(request({ ...FORM, ...over }))).status, 400, JSON.stringify(over));
      assert.deepEqual(calls, []);
    }
    for (const name of ["José Ñúñez", "王小明", "Anne-Marie O'Brien"]) {
      const { handle } = setup();
      assert.equal((await handle(request({ ...FORM, name }))).status, 200, name);
    }
  });

  it("rate-limits the 4th try from one IP with Retry-After", async () => {
    const { handle, logs } = setup();
    for (let i = 0; i < 3; i++) assert.equal((await handle(request(FORM))).status, 200);
    const res = await handle(request(FORM));
    assert.equal(res.status, 429);
    assert.equal(res.headers.get("retry-after"), "600");
    assertNoLeaks(logs, IP);
  });

  it("returns 409 for a recent caller, checked against the vetted phone number", async () => {
    let checked = "";
    let init: RequestInit | undefined;
    const { handle, logs, calls } = setup({
      env: { SOFIA_LOGGER_URL: LOGGER, SOFIA_LOGGER_API_KEY: "logger-key-value" },
      routes: {
        [LOGGER]: async (url, i) => {
          checked = url;
          init = i;
          return Response.json({ has_recent_call: true, last_call_duration_sec: 45, matched_on: "email" });
        },
      },
    });
    const res = await handle(request(FORM));
    assert.equal(res.status, 409);
    assert.equal((await res.json()).code, "already_contacted");
    // Audit L5: email, number and key go in a POST body, never in the URL.
    assert.equal(checked, LOGGER, "no query string");
    assert.equal(init?.method, "POST");
    const sent = JSON.parse(String(init?.body));
    assert.deepEqual(sent, {
      action: "check_contact",
      api_key: "logger-key-value",
      email: VETTED.email,
      whatsapp: VETTED.whatsapp,
    });
    assert.ok(!calls.some((u) => u === HEALTH), "no relay probe after a 409");
    assertNoLeaks(logs, IP, "logger-key-value");
  });

  it("lets the call go ahead when the logger fails", async () => {
    const { handle } = setup({
      env: { SOFIA_LOGGER_URL: LOGGER, SOFIA_LOGGER_API_KEY: "logger-key-value" },
      routes: { [LOGGER]: async () => new Response("oops", { status: 500 }) },
    });
    assert.equal((await handle(request(FORM))).status, 200);
  });

  it("answers unavailable (200, no ticket) when the relay is down, erroring or slow", async () => {
    const down: Route = async () => {
      throw new TypeError("fetch failed");
    };
    const erroring: Route = async () => new Response("bad gateway", { status: 502 });
    const slow: Route = (_url, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => reject(init.signal?.reason));
      });
    for (const [label, route] of [["down", down], ["erroring", erroring], ["slow", slow]] as const) {
      const { handle, logs } = setup({ routes: { [HEALTH]: route } });
      const started = Date.now();
      const res = await handle(request(FORM));
      assert.equal(res.status, 200, label);
      const body = await res.json();
      assert.equal(body.code, "unavailable");
      assert.equal(body.ticket, undefined);
      assert.equal(res.headers.get("cache-control"), "no-store");
      assert.ok(Date.now() - started < 2_500, `${label} probe gave up in time`);
      assertNoLeaks(logs, IP);
    }
  });

  it("returns 502 without printing values when config is missing or weak", async () => {
    const cases: Record<string, string | undefined>[] = [
      { SOFIA_RELAY_URL: undefined },
      { SOFIA_RELAY_URL: "https://relay.example.test/call" },
      { SOFIA_TICKET_SECRET: undefined },
      { SOFIA_TICKET_SECRET: "short-secret-value" },
    ];
    for (const env of cases) {
      const { handle, logs, calls } = setup({ env });
      const res = await handle(request(FORM));
      assert.equal(res.status, 502, JSON.stringify(env));
      assert.deepEqual(calls, [], "no probe without a complete config");
      assert.ok(logs.some((l) => l.includes("Nova config incomplete")));
      assertNoLeaks(logs, "short-secret-value", "https://relay.example.test", SECRET, IP);
    }
  });
});

describe("sofia sign: outside calls time out after 5 s", () => {
  const hang: Route = (_url, init) =>
    new Promise((_resolve, reject) => {
      init?.signal?.addEventListener("abort", () => reject(init.signal?.reason));
    });
  const timed = async (run: () => Promise<Response>) => {
    const started = Date.now();
    const res = await run();
    return { res, ms: Date.now() - started };
  };

  it("lets the call go ahead when check_contact hangs", { timeout: 10_000 }, async () => {
    const logger = setup({
      env: { SOFIA_LOGGER_URL: LOGGER, SOFIA_LOGGER_API_KEY: "logger-key-value" },
      routes: { [LOGGER]: hang },
    });
    const { res, ms } = await timed(() => logger.handle(request(FORM)));

    assert.equal(res.status, 200, "check_contact fails open");
    assert.ok((await res.json()).ticket);
    assert.ok(ms >= 4_500 && ms < 6_500, `gave up after ${ms} ms`);
    assertNoLeaks(logger.logs, IP, "logger-key-value");
  });
});

describe("sofia sign: content type", () => {
  it("refuses a body that isn't sent as JSON with 415", async () => {
    for (const type of ["text/plain", "application/x-www-form-urlencoded", "multipart/form-data; boundary=x", ""]) {
      const { handle, calls } = setup();
      const res = await handle(request(FORM, { origin: SITE, "content-type": type }));
      assert.equal(res.status, 415, type || "(none)");
      assert.deepEqual(calls, [], "no outside calls for a non-JSON body");
    }
  });

  it("accepts application/json with parameters, in any case", async () => {
    for (const type of ["application/json; charset=utf-8", "Application/JSON"]) {
      const { handle } = setup();
      assert.equal((await handle(request(FORM, { origin: SITE, "content-type": type }))).status, 200, type);
    }
  });
});

describe("healthUrlFor", () => {
  it("maps the call URL to the health URL", () => {
    assert.equal(healthUrlFor("wss://sofia.jayconsejo.com/call"), "https://sofia.jayconsejo.com/health");
    assert.equal(healthUrlFor("ws://localhost:8787/call"), "http://localhost:8787/health");
    assert.equal(healthUrlFor("ws://localhost:8787/call?x=1"), "http://localhost:8787/health");
  });

  it("refuses anything that isn't ws or wss", () => {
    assert.equal(healthUrlFor(""), null);
    assert.equal(healthUrlFor("not a url"), null);
    assert.equal(healthUrlFor("https://sofia.jayconsejo.com/call"), null);
  });
});

describe("sofia sign: offline", () => {
  it("refuses every request with 503 and calls nothing", async () => {
    const { handle, calls } = setup({ online: false });
    for (const req of [request(FORM), request(FORM, {}), request("not json")]) {
      const res = await handle(req);
      assert.equal(res.status, 503);
      assert.deepEqual(await res.json(), { error: "Sofia is offline." });
    }
    assert.deepEqual(calls, []);
  });
});

describe("sofia sign: human check (Turnstile)", () => {
  const VERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
  const TS_SECRET = "turnstile-secret-for-tests"; // gitleaks:allow (test fixture)
  const TOKEN = "token.from.widget";
  const env = { TURNSTILE_SECRET_KEY: TS_SECRET };
  const passing: Route = async () =>
    Response.json({ success: true, action: "sofia_call", hostname: "jayconsejo.com", "error-codes": [] });

  it("mints a ticket once siteverify passes, posting secret, token and IP as a form", async () => {
    let sent: RequestInit | undefined;
    const { handle, logs } = setup({
      env,
      routes: { [VERIFY]: async (_u, init) => ((sent = init), passing(_u, init)) },
    });
    const res = await handle(request({ ...FORM, humanToken: TOKEN }));
    assert.equal(res.status, 200);
    assert.equal(typeof (await res.json()).ticket, "string");
    assert.equal(sent?.method, "POST");
    const form = new URLSearchParams(String(sent?.body));
    assert.equal(form.get("secret"), TS_SECRET);
    assert.equal(form.get("response"), TOKEN);
    assert.equal(form.get("remoteip"), IP);
    assertNoLeaks(logs, TOKEN, TS_SECRET);
  });

  it("refuses a missing token with 403 bot_check, without calling siteverify", async () => {
    const { handle, calls } = setup({ env, routes: { [VERIFY]: passing } });
    const res = await handle(request(FORM));
    assert.equal(res.status, 403);
    assert.equal((await res.json()).code, "bot_check");
    assert.ok(!calls.some((u) => u.startsWith(VERIFY)));
  });

  it("refuses a token over 2048 characters without calling siteverify", async () => {
    const { handle, calls } = setup({ env, routes: { [VERIFY]: passing } });
    const res = await handle(request({ ...FORM, humanToken: "x".repeat(2049) }));
    assert.equal(res.status, 403);
    assert.ok(!calls.some((u) => u.startsWith(VERIFY)));
  });

  it("refuses a token siteverify rejects (fake or reused) with 403 and no ticket", async () => {
    const { handle, logs } = setup({
      env,
      routes: { [VERIFY]: async () => Response.json({ success: false, "error-codes": ["timeout-or-duplicate"] }) },
    });
    const res = await handle(request({ ...FORM, humanToken: TOKEN }));
    assert.equal(res.status, 403);
    const body = await res.json();
    assert.equal(body.code, "bot_check");
    assert.equal(body.ticket, undefined);
    assert.ok(logs.some((l) => l.includes("timeout-or-duplicate")));
  });

  it("refuses a passing token minted for another action", async () => {
    const { handle } = setup({
      env,
      routes: { [VERIFY]: async () => Response.json({ success: true, action: "login", hostname: "jayconsejo.com" }) },
    });
    assert.equal((await handle(request({ ...FORM, humanToken: TOKEN }))).status, 403);
  });

  it("in production, refuses a passing token from another hostname", async () => {
    const { handle } = setup({
      env: { ...env, VERCEL_ENV: "production" },
      routes: { [VERIFY]: async () => Response.json({ success: true, action: "sofia_call", hostname: "evil.example" }) },
    });
    assert.equal((await handle(request({ ...FORM, humanToken: TOKEN }))).status, 403);
  });

  it("fails closed with the unavailable card when siteverify can't be reached", async () => {
    const { handle } = setup({
      env,
      routes: {
        [VERIFY]: async () => {
          throw new Error("network down");
        },
      },
    });
    const res = await handle(request({ ...FORM, humanToken: TOKEN }));
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.code, "unavailable");
    assert.equal(body.ticket, undefined);
  });

  it("fails closed when siteverify answers non-200 or internal-error", async () => {
    for (const route of [
      async () => new Response("bad gateway", { status: 502 }),
      async () => Response.json({ success: false, "error-codes": ["internal-error"] }),
    ] as Route[]) {
      const { handle } = setup({ env, routes: { [VERIFY]: route } });
      const body = await (await handle(request({ ...FORM, humanToken: TOKEN }))).json();
      assert.equal(body.code, "unavailable");
      assert.equal(body.ticket, undefined);
    }
  });

  it("runs before the repeat-caller check, so bots never reach the logger", async () => {
    const { handle, calls } = setup({
      env: { ...env, SOFIA_LOGGER_URL: LOGGER, SOFIA_LOGGER_API_KEY: "k" },
      routes: { [VERIFY]: async () => Response.json({ success: false, "error-codes": ["invalid-input-response"] }) },
    });
    await handle(request({ ...FORM, humanToken: TOKEN }));
    assert.ok(!calls.some((u) => u.startsWith(LOGGER)));
  });

  // Cloudflare's always-pass test secret answers with no action and hostname example.com.
  const testKeyPass: Route = async () =>
    Response.json({ success: true, hostname: "example.com", "error-codes": [], metadata: { result_with_testing_key: true } });

  it("outside production, accepts Cloudflare's test-key pass (previews run on test keys)", async () => {
    const { handle } = setup({ env: { ...env, VERCEL_ENV: "preview" }, routes: { [VERIFY]: testKeyPass } });
    assert.equal((await handle(request({ ...FORM, humanToken: "XXXX.DUMMY.TOKEN.XXXX" }))).status, 200);
  });

  it("with no environment marker (a new host), treats the site as production and refuses a test-key pass", async () => {
    const { handle, logs } = setup({ env, routes: { [VERIFY]: testKeyPass } });
    assert.equal((await handle(request({ ...FORM, humanToken: "XXXX.DUMMY.TOKEN.XXXX" }))).status, 403);
    assert.ok(logs.some((l) => l.includes("test-key")));
  });

  it("accepts a test-key pass only when APP_ENV says preview or development", async () => {
    for (const APP_ENV of ["preview", "development"]) {
      const { handle } = setup({ env: { ...env, APP_ENV }, routes: { [VERIFY]: testKeyPass } });
      assert.equal((await handle(request({ ...FORM, humanToken: "XXXX.DUMMY.TOKEN.XXXX" }))).status, 200, APP_ENV);
    }
    for (const APP_ENV of ["production", "prod", "staging"]) {
      const { handle } = setup({ env: { ...env, APP_ENV }, routes: { [VERIFY]: testKeyPass } });
      assert.equal((await handle(request({ ...FORM, humanToken: "XXXX.DUMMY.TOKEN.XXXX" }))).status, 403, APP_ENV);
    }
  });

  it("in local development (NODE_ENV=development, no marker), accepts a test-key pass", async () => {
    const { handle } = setup({ env: { ...env, NODE_ENV: "development" }, routes: { [VERIFY]: testKeyPass } });
    assert.equal((await handle(request({ ...FORM, humanToken: "XXXX.DUMMY.TOKEN.XXXX" }))).status, 200);
  });

  it("in production, refuses a test-key pass, so test keys can't switch the check off", async () => {
    const { handle, logs } = setup({ env: { ...env, VERCEL_ENV: "production" }, routes: { [VERIFY]: testKeyPass } });
    assert.equal((await handle(request({ ...FORM, humanToken: "XXXX.DUMMY.TOKEN.XXXX" }))).status, 403);
    assert.ok(logs.some((l) => l.includes("test-key")));
  });

  it("is off when no secret is set: mints a ticket, never calls siteverify, logs that it's off", async () => {
    const { handle, calls, logs } = setup();
    const res = await handle(request(FORM));
    assert.equal(res.status, 200);
    assert.ok(!calls.some((u) => u.startsWith(VERIFY)));
    assert.ok(logs.some((l) => l.includes("human check off")));
  });
});
