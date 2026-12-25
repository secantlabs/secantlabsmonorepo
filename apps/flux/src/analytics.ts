/**
 * Flux's telemetry: pageviews plus a handful of milestones, into the same GA4
 * property as Warp, the landing page and the lessons. Reports tell them apart by
 * page path (/flux/), and milestones shared with Warp keep Warp's names.
 *
 * Silent on localhost (events print to the console) and inside an iframe, so
 * neither dev work nor an embedding page inflates the numbers.
 *
 * **The scene never reaches Google.** It lives in the URL hash. GA leaves the hash
 * out of the page address today, but that is its choice to change, so the address
 * is set here without one. Milestones carry no expressions either.
 */

const GA_MEASUREMENT_ID = "G-KSXRQBEMD9";

export type Milestone =
  | "first_field_entered"
  | "first_point_moved"
  | "first_curve_added"
  | "share_copied"
  | "shared_link_opened"
  | "tutorial_opened";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
const EMBEDDED = window.self !== window.top;

/** Called once from main.tsx, before React, so a crash still counts as a visit. */
export function initTelemetry(): void {
  if (LOCAL || EMBEDDED) return;

  const dataLayer = (window.dataLayer = window.dataLayer ?? []);
  window.gtag = function gtag() {
    // gtag.js only recognises a real `arguments` object, not an array.
    dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", GA_MEASUREMENT_ID, {
    // Query kept (utm_* is how a campaign is recognised), hash dropped.
    page_location: location.origin + location.pathname + location.search,
  });

  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(s);
}

const fired = new Set<Milestone>();

/**
 * Record that this visit got somewhere, once. The question is how many visits
 * reach a step, so the second share or the fortieth drag is not news.
 */
export function milestone(name: Milestone): void {
  if (fired.has(name)) return;
  fired.add(name);
  if (LOCAL) console.info("[flux:telemetry]", name);
  window.gtag?.("event", name);
}
