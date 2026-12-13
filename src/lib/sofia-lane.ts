/**
 * The websites page links to the call form with ?lane=websites, so Sofia knows what the caller
 * came for. Kept apart from the call client, which loads only when a call starts.
 */
export function laneFrom(search: string): "websites" | undefined {
  return new URLSearchParams(search).get("lane") === "websites" ? "websites" : undefined;
}

/** /samples is the websites page under its own address, so its visits can be counted apart. */
export function isWebsitesPath(pathname: string): boolean {
  return pathname === "/websites" || pathname === "/samples";
}

/** Where a "Talk to Sofia" link points from a page: from the websites page it carries the lane. */
export function contactHrefFrom(pathname: string): string {
  return isWebsitesPath(pathname) ? "/?lane=websites#contact" : "/#contact";
}
