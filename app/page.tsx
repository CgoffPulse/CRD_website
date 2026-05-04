import type { Metadata } from "next";
import AboutSection from "@/components/AboutSection";
import ClientLogoBanner from "@/components/ClientLogoBanner";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import WorkWithCRD from "@/components/WorkWithCRD";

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
