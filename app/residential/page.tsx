import type { Metadata } from "next";
import { Suspense } from "react";
import { getResidentialListings } from "@/app/admin/actions/residential-listings";
import AnimatedUnderline from "@/components/animated-underline";
import Footer from "@/components/footer";
import Header from "@/components/header";
import { SITE_NAME } from "@/lib/site-config";
import { ListingsSkeleton } from "./listings-skeleton";
import ResidentialAfterListings from "./residential-after-listings";
import ResidentialHero from "./residential-hero";
import ResidentialListings from "./residential-listings";
import ResidentialPageShell from "./residential-page-shell";

const description =
  "RESIDE by CRD — residential listings and homes for sale across Northwest Arkansas, with local expertise from CRD Real Estate & Development.";

export const metadata: Metadata = {
  title: "Residential Real Estate | RESIDE",
  description,
  alternates: { canonical: "/residential" },
  openGraph: {
    title: `Residential Real Estate | RESIDE | ${SITE_NAME}`,
    description,
    url: "/residential",
    type: "website",
    images: [
      {
        url: "/residential/opengraph-image",
        width: 1200,
        height: 630,
        alt: "RESIDE — Residential Real Estate",
      },
    ],
  },
  twitter: {
    title: `Residential Real Estate | RESIDE | ${SITE_NAME}`,
    description,
    images: ["/residential/twitter-image"],
  },
};

// Async component that fetches data inside Suspense boundary for proper streaming
async function ResidentialListingsSection() {
  const listings = await getResidentialListings();
  return <ResidentialListings listings={listings} />;
}

export default async function ResidentialPage() {
  return (
    <>
      <Header logoVariant="residential" theme="residentialTeal" />
      <ResidentialPageShell>
        <main
          className={[
            "min-h-screen bg-teal-900",
            "[&_.text-teal-50]:text-white",
            "[&_.text-teal-100]:text-white",
            "[&_.text-teal-200]:text-white",
            "[&_.text-teal-300]:text-white",
            "[&_.text-teal-500]:text-white",
          ].join(" ")}
        >
          <ResidentialHero />

          {/* Intro Section */}
          <section className="relative bg-gradient-to-b from-teal-900 to-teal-900 py-12 sm:py-16 md:py-20">
            <div className="container mx-auto max-w-6xl px-6">
              <div className="group relative border-2 border-teal-600 bg-teal-800 p-8 shadow-xl md:p-12">
                {/* Corner accents with red and navy */}
                <div className="absolute top-0 left-0 h-6 w-6 border-teal-600 border-t-2 border-l-2 transition-colors duration-300 group-hover:border-brand-red-500" />
                <div className="absolute top-0 right-0 h-6 w-6 border-teal-600 border-t-2 border-r-2 transition-colors duration-300 group-hover:border-navy-700" />
                <div className="absolute bottom-0 left-0 h-6 w-6 border-teal-600 border-b-2 border-l-2 transition-colors duration-300 group-hover:border-navy-700" />
                <div className="absolute right-0 bottom-0 h-6 w-6 border-teal-600 border-r-2 border-b-2 transition-colors duration-300 group-hover:border-brand-red-500" />
                {/* Red and navy accent lines */}
                <div className="absolute top-0 right-0 left-0 h-0.5 bg-[#C1272D] opacity-30 transition-opacity duration-300 group-hover:opacity-50" />
                <div className="absolute right-0 bottom-0 left-0 h-0.5 bg-navy-700 opacity-30 transition-opacity duration-300 group-hover:opacity-50" />

                <div className="prose prose-lg relative z-10 max-w-none">
                  <p className="mb-8 text-lg text-teal-50 leading-relaxed md:text-xl">
                    CRD Real Estate & Development provides residential real
                    estate representation rooted in deep local knowledge and
                    genuine client advocacy. Serving Bentonville, Rogers,
                    Springdale, Fayetteville, and surrounding communities, our
                    team helps clients navigate buying, selling, and investing
                    decisions with clarity and confidence.
                  </p>
                  <p className="text-lg text-teal-50 leading-relaxed md:text-xl">
                    Because we live and work in Northwest Arkansas, we
                    understand how neighborhoods, schools, amenities, and
                    long-term growth plans shape real estate value. Our approach
                    is personal, strategic, and focused on outcomes that make
                    sense both today and long term.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Listings Section - Data fetching happens inside Suspense for streaming */}
          <section
            className="relative bg-teal-900 py-12 md:py-16"
            id="listings"
          >
            <div className="container mx-auto max-w-7xl px-6">
              <div className="mb-16 text-center">
                <div className="mb-6 inline-block">
                  <span className="relative border-teal-600 border-b-2 pb-2 font-semibold text-white text-xs uppercase tracking-widest md:text-sm">
                    <span className="absolute right-0 bottom-0 left-0 h-0.5 bg-[#C1272D] opacity-40" />
                    AVAILABLE PROPERTIES
                  </span>
                </div>
                <h2 className="mb-4 font-bold font-display text-3xl text-white sm:mb-6 sm:text-4xl md:text-5xl lg:text-6xl">
                  Current Residential Listings
                </h2>
                <div className="mb-6">
                  <AnimatedUnderline
                    color="bg-[#C1272D]"
                    delay={200}
                    width="w-full max-w-5xl"
                  />
                </div>
                <p className="text-base text-white uppercase tracking-wider md:text-lg">
                  Explore a selection of available homes and properties across
                  Northwest Arkansas.
                </p>
              </div>
              <Suspense fallback={<ListingsSkeleton />}>
                <ResidentialListingsSection />
              </Suspense>
            </div>
          </section>
          <ResidentialAfterListings />
        </main>
      </ResidentialPageShell>
      <Footer theme="residentialTeal" />
    </>
  );
}
