/** Public site origin (no trailing slash). Used for metadata, sitemap, and JSON-LD. */
export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.crdrealestate.com";
  return raw.replace(TRAILING_SLASH, "");
}

const TRAILING_SLASH = /\/$/;

export const SITE_NAME = "CRD Real Estate & Development";

export const DEFAULT_TITLE =
  "CRD Real Estate & Development | Northwest Arkansas";

export const DEFAULT_DESCRIPTION =
  "Community Focused Results Driven. CRD provides commercial and residential real estate services, including acquisitions, dispositions, leasing, and development.";
