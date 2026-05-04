import { DEVELOPMENT_FAQS } from "@/lib/development-faqs";
import { getSiteUrl } from "@/lib/site-config";

export function DevelopmentFaqJsonLd() {
  const pageUrl = `${getSiteUrl()}/development`;
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: DEVELOPMENT_FAQS.map((item) => {
      return {
        "@type": "Question",
        name: item.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.a,
        },
      };
    }),
    url: pageUrl,
  };

  return (
    <script
      // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD requires a serialized graph in-page
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
      type="application/ld+json"
    />
  );
}
