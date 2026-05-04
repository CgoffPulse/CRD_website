import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/site-config";

const description =
  "Learn about CRD Real Estate & Development — our team, mission, and how we serve commercial and residential clients across Northwest Arkansas.";

export const metadata: Metadata = {
  title: "About Us",
  description,
  alternates: { canonical: "/about" },
  openGraph: {
    title: `About Us | ${SITE_NAME}`,
    description,
    url: "/about",
    type: "website",
  },
  twitter: {
    title: `About Us | ${SITE_NAME}`,
    description,
  },
};

export default function AboutLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
