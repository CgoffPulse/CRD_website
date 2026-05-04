import { DEFAULT_DESCRIPTION, getSiteUrl, SITE_NAME } from "@/lib/site-config";

/** Organization + WebSite structured data for all public pages. */
export function SiteJsonLd() {
  const base = getSiteUrl();
  const orgId = `${base}/#organization`;
  const websiteId = `${base}/#website`;
  const logoUrl = `${base}/images/CRD_Logo.png`;

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "RealEstateAgent",
        "@id": orgId,
        name: SITE_NAME,
        url: base,
        logo: logoUrl,
        image: logoUrl,
        description: DEFAULT_DESCRIPTION,
        address: {
          "@type": "PostalAddress",
          streetAddress: "115 S 2nd St",
          addressLocality: "Rogers",
          addressRegion: "AR",
          postalCode: "72756",
          addressCountry: "US",
        },
        areaServed: {
          "@type": "AdministrativeArea",
          name: "Northwest Arkansas",
        },
        sameAs: [
          "https://www.instagram.com/crd.red/",
          "https://www.facebook.com/CRDred",
        ],
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: base,
        name: SITE_NAME,
        publisher: { "@id": orgId },
      },
    ],
  };

  return (
    <script
      // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD requires a serialized graph in-page
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
      type="application/ld+json"
    />
  );
}
