import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "../globals.css";
import { Analytics } from "@vercel/analytics/react";
import { MotionProvider } from "@/components/motion-provider";
import { SiteJsonLd } from "@/components/site-json-ld";
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_TITLE,
  getSiteUrl,
  SITE_NAME,
} from "@/lib/site-config";

const copperplateBold = localFont({
  src: "../public/font/Copperplate Bold.ttf",
  variable: "--font-copperplate-bold",
  display: "swap",
  weight: "700",
});

const copperplateMedium = localFont({
  src: "../public/font/Copperplate-Cd Medium.ttf",
  variable: "--font-copperplate-medium",
  display: "swap",
  weight: "500",
});

const siteUrl = getSiteUrl();
const siteName = SITE_NAME;
const defaultTitle = DEFAULT_TITLE;
const defaultDescription = DEFAULT_DESCRIPTION;

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: defaultTitle,
    template: `%s | ${siteName}`,
  },
  description: defaultDescription,
  applicationName: siteName,
  referrer: "origin-when-cross-origin",
  keywords: [
    "CRD Real Estate & Development",
    "Northwest Arkansas real estate",
    "commercial real estate",
    "residential real estate",
    "property development",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  manifest: "/images/favicon/site.webmanifest",
  icons: {
    icon: [
      {
        url: "/images/favicon/favicon.ico",
      },
      {
        url: "/images/favicon/favicon-32x32.png",
        sizes: "32x32",
        type: "image/png",
      },
      {
        url: "/images/favicon/favicon-16x16.png",
        sizes: "16x16",
        type: "image/png",
      },
    ],
    apple: [
      {
        url: "/images/favicon/apple-touch-icon.png",
        sizes: "180x180",
      },
    ],
    shortcut: ["/images/favicon/favicon.ico"],
  },
  openGraph: {
    title: defaultTitle,
    description: defaultDescription,
    url: "/",
    siteName,
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: `${siteName} social preview image`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: defaultDescription,
    images: ["/twitter-image"],
  },
  category: "real estate",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      className={`${copperplateBold.variable} ${copperplateMedium.variable}`}
      lang="en"
    >
      <body className="antialiased">
        <SiteJsonLd />
        <MotionProvider>{children}</MotionProvider>
      </body>
      <Analytics />
    </html>
  );
}
