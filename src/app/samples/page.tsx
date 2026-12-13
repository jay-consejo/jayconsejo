import type { Metadata } from "next";
import { metadata as websitesMetadata } from "../websites/page";

// The websites page under the address that outreach emails link to, so those visits show as
// their own path in Web Analytics. Not in the sitemap; search engines are sent to /websites.
export const metadata: Metadata = { ...websitesMetadata, robots: { index: false, follow: true } };

export { default } from "../websites/page";
