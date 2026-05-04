import type { Metadata } from "next";
import { DevelopmentFaqJsonLd } from "@/components/development-faq-json-ld";
import { SITE_NAME } from "@/lib/site-config";

const description =
  "Real estate development advisory in Northwest Arkansas — entitlements, mixed-use, adaptive reuse, and strategic project support from CRD.";

export const metadata: Metadata = {
  title: "Real Estate Development",
  description,
  alternates: { canonical: "/development" },
  openGraph: {
    title: `Real Estate Development | ${SITE_NAME}`,
    description,
    url: "/development",
    type: "website",
  },
  twitter: {
    title: `Real Estate Development | ${SITE_NAME}`,
    description,
  },
};

export default function DevelopmentLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <DevelopmentFaqJsonLd />
      {children}
    </>
  );
}
