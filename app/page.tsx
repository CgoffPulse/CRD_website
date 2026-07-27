import type { Metadata } from "next";
import AboutSection from "@/components/about-section";
import ClientLogoBanner from "@/components/client-logo-banner";
import Footer from "@/components/footer";
import Header from "@/components/header";
import Hero from "@/components/hero";
import WorkWithCRD from "@/components/work-with-crd";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <Header />
      <main className="pt-26 sm:pt-26">
        <Hero />
        <AboutSection />
        <WorkWithCRD />
        <ClientLogoBanner />
      </main>
      <Footer />
    </>
  );
}
