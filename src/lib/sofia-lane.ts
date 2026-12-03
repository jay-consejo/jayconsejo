/**
 * The websites page links to the call form with ?lane=websites, so Sofia knows what the caller
 * came for. Kept apart from the call client, which loads only when a call starts.
 */
export function laneFrom(search: string): "websites" | undefined {
  return new URLSearchParams(search).get("lane") === "websites" ? "websites" : undefined;
}

/** Where a "Talk to Sofia" link points from a page: from /websites it carries the lane. */
export function contactHrefFrom(pathname: string): string {
  return pathname === "/websites" ? "/?lane=websites#contact" : "/#contact";
}
