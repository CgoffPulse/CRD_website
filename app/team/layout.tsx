import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/site-config";

const description =
  "Meet the CRD Real Estate & Development leadership team — experience across commercial, residential, and development in Northwest Arkansas.";

export const metadata: Metadata = {
  title: "Our Team",
  description,
  alternates: { canonical: "/team" },
  openGraph: {
    title: `Our Team | ${SITE_NAME}`,
    description,
    url: "/team",
    type: "website",
  },
  twitter: {
    title: `Our Team | ${SITE_NAME}`,
    description,
  },
};

export default function TeamLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
