"use client";

import Link from "next/link";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import TeamHero from "./TeamHero";
import TeamMemberCard from "./TeamMemberCard";
import { TEAM_MEMBERS } from "./teamMembers";

export default function TeamPage() {
  return (
    <>
      <Header />
      <TeamHero />
      <main className="min-h-screen bg-gray-50">
        {/* Leadership Section */}
        <section className="py-12 md:py-16" id="leadership">
          <div className="container mx-auto max-w-7xl px-6">
            <div className="space-y-16">
              {TEAM_MEMBERS.map((member) => {
                return (
                  <TeamMemberCard key={member.name} member={member} />
                );
              })}
            </div>
          </div>
        </section>

        {/* Supporting Section */}
        <section className="bg-gray-50 py-10">
          <div className="container mx-auto max-w-4xl px-6">
            <p className="mx-auto max-w-3xl text-center text-base text-gray-700 leading-relaxed">
              CRD is supported by a network of experienced professionals and
              trusted partners across brokerage, development, construction, and
              advisory services—allowing our team to provide comprehensive
              insight and seamless execution across a wide range of real estate
              needs in Northwest Arkansas.
            </p>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-12 md:py-16">
          <div className="container mx-auto max-w-4xl px-6">
            <div className="text-center">
              <h2 className="mb-3 font-bold font-display text-2xl text-black sm:mb-4 sm:text-3xl md:text-4xl">
                Work With a Team That Knows Northwest Arkansas
              </h2>
              <p className="mx-auto mb-8 max-w-2xl text-gray-700 text-lg">
                Whether you're buying, selling, leasing, investing, or planning
                a development, our team is ready to help you move forward with
                confidence.
              </p>
              <div className="flex flex-col justify-center gap-4 sm:flex-row">
                <a
                  className="btn-primary inline-flex items-center justify-center rounded-none px-8 py-3 text-sm"
                  href="mailto:hcicioni@crdred.com"
                >
                  Contact Us
                </a>
                <Link
                  className="btn-secondary inline-flex items-center justify-center rounded-none px-8 py-3 text-sm"
                  href="/"
                >
                  Work With CRD
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
