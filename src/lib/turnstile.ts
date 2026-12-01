/**
 * Cloudflare Turnstile in the browser: the bot check that runs before every call is signed.
 * The widget is invisible unless Cloudflare wants a click. Each token works once, so every
 * sign asks for a new one (reset, then execute).
 */

type TurnstileOptions = {
  sitekey: string;
  action: string;
  appearance: "always" | "execute" | "interaction-only";
  execution: "render" | "execute";
  size: "normal" | "flexible" | "compact";
  theme: "light" | "dark" | "auto";
  retry: "auto" | "never";
  callback: (token: string) => void;
  "error-callback": (code: string) => boolean | void;
  "timeout-callback": () => void;
  "expired-callback": () => void;
};

type TurnstileApi = {
  render(el: HTMLElement, options: TurnstileOptions): string;
  execute(widgetId: string): void;
  reset(widgetId: string): void;
  remove(widgetId: string): void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
/** Must match HUMAN_CHECK_ACTION on the server. */
const ACTION = "sofia_call";
/** Long enough for a person to solve a challenge if Cloudflare shows one. */
const TOKEN_TIMEOUT_MS = 60_000;

let loading: Promise<TurnstileApi> | null = null;

/** Adds the script once; safe to call early (on form focus) so it's ready by submit. */
export function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (loading) return loading;
  loading = new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("turnstile missing")));
    script.onerror = () => reject(new Error("turnstile script failed"));
    document.head.appendChild(script);
  }).catch((err: unknown) => {
    loading = null; // a later attempt (the retry button) may load it
    throw err;
  });
  return loading;
}

export type HumanCheck = {
  /** A fresh one-use token. Rejects on a widget error, a challenge timeout or after 60 s. */
  getToken(): Promise<string>;
  remove(): void;
};

export function createHumanCheck(siteKey: string, slot: HTMLElement): HumanCheck {
  let widgetId: string | null = null;
  let pending: { resolve: (t: string) => void; reject: (e: Error) => void; timer: ReturnType<typeof setTimeout> } | null =
    null;

  const settle = (outcome: { token: string } | { error: string }) => {
    const p = pending;
    if (!p) return;
    pending = null;
    clearTimeout(p.timer);
    if ("token" in outcome) p.resolve(outcome.token);
    else p.reject(new Error(outcome.error));
  };

  return {
    async getToken() {
      const api = await loadTurnstile();
      return new Promise<string>((resolve, reject) => {
        settle({ error: "superseded" });
        const timer = setTimeout(() => settle({ error: "timeout" }), TOKEN_TIMEOUT_MS);
        pending = { resolve, reject, timer };
        try {
          if (widgetId === null) {
            widgetId = api.render(slot, {
              sitekey: siteKey,
              action: ACTION,
              appearance: "interaction-only",
              execution: "execute",
              // "flexible" is at least 300 px wide; a phone's card is narrower than that.
              size: slot.clientWidth < 300 ? "compact" : "flexible",
              theme: document.documentElement.classList.contains("light") ? "light" : "dark",
              // Errors end the attempt; the fallback card's retry starts a new one.
              retry: "never",
              callback: (token) => settle({ token }),
              "error-callback": (code) => {
                settle({ error: `widget error ${code}` });
                return true; // handled: no uncaught error in the console
              },
              "timeout-callback": () => settle({ error: "challenge timeout" }),
              "expired-callback": () => {},
            });
          } else {
            api.reset(widgetId);
          }
          api.execute(widgetId);
        } catch (err) {
          settle({ error: err instanceof Error ? err.message : "widget failed" });
        }
      });
    },
    remove() {
      settle({ error: "removed" });
      if (widgetId !== null && window.turnstile) window.turnstile.remove(widgetId);
      widgetId = null;
    },
  };
}
