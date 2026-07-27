"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import AnimatedUnderline from "@/components/animated-underline";

export default function ResidentialAfterListings() {
  return (
    <>
      {/* Residential Services Section */}
      <section className="relative bg-gradient-to-b from-teal-900 to-teal-900 py-10 sm:py-12 md:py-14">
        <div className="container mx-auto max-w-6xl px-6">
          <h2 className="mb-6 text-center font-bold font-display text-3xl text-white sm:mb-8 sm:text-4xl md:text-5xl lg:text-6xl">
            How We Support Residential Clients
          </h2>
          {/* Animated underline */}
          <div className="mb-10">
            <AnimatedUnderline
              color="bg-[#C1272D]"
              delay={200}
              width="w-full max-w-5xl"
            />
          </div>
          <p className="mx-auto mb-12 max-w-5xl text-center text-lg text-teal-100 leading-relaxed md:text-xl">
            Our residential clients work directly with experienced professionals
            who guide every step of the process, from first showing through
            closing and beyond. CRD provides clear communication, strong
            negotiation, and local insight tailored to each client's goals.
          </p>
          <motion.div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-2">
            <motion.div className="relative flex items-start gap-4 overflow-hidden border-2 border-teal-600 bg-teal-800 p-6 shadow-md">
              <div className="relative flex h-8 w-8 flex-shrink-0 items-center justify-center bg-[#C1272D]">
                <svg
                  aria-hidden="true"
                  className="relative z-10 h-5 w-5 text-white"
                  fill="currentColor"
                  focusable="false"
                  viewBox="0 0 20 20"
                >
                  <path
                    clipRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    fillRule="evenodd"
                  />
                </svg>
              </div>
              <span className="font-medium text-lg text-teal-100">
                Buyer representation
              </span>
            </motion.div>
            <motion.div className="relative flex items-start gap-4 overflow-hidden border-2 border-teal-600 bg-teal-800 p-6 shadow-md">
              <div className="relative flex h-8 w-8 flex-shrink-0 items-center justify-center bg-[#C1272D]">
                <svg
                  aria-hidden="true"
                  className="relative z-10 h-5 w-5 text-white"
                  fill="currentColor"
                  focusable="false"
                  viewBox="0 0 20 20"
                >
                  <path
                    clipRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    fillRule="evenodd"
                  />
                </svg>
              </div>
              <span className="font-medium text-lg text-teal-100">
                Seller representation
              </span>
            </motion.div>
            <div className="relative flex items-start gap-4 overflow-hidden border-2 border-teal-600 bg-teal-800 p-6 shadow-md">
              <div className="relative flex h-8 w-8 flex-shrink-0 items-center justify-center bg-[#C1272D]">
                <svg
                  aria-hidden="true"
                  className="relative z-10 h-5 w-5 text-white"
                  fill="currentColor"
                  focusable="false"
                  viewBox="0 0 20 20"
                >
                  <path
                    clipRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    fillRule="evenodd"
                  />
                </svg>
              </div>
              <span className="font-medium text-lg text-teal-100">
                Residential investment properties
              </span>
            </div>
            <motion.div className="relative flex items-start gap-4 overflow-hidden border-2 border-teal-600 bg-teal-800 p-6 shadow-md">
              <div className="relative flex h-8 w-8 flex-shrink-0 items-center justify-center bg-[#C1272D]">
                <svg
                  aria-hidden="true"
                  className="relative z-10 h-5 w-5 text-white"
                  fill="currentColor"
                  focusable="false"
                  viewBox="0 0 20 20"
                >
                  <path
                    clipRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    fillRule="evenodd"
                  />
                </svg>
              </div>
              <span className="font-medium text-lg text-teal-100">
                Relocation support
              </span>
            </motion.div>
            <div className="relative flex items-start gap-4 overflow-hidden border-2 border-teal-600 bg-teal-800 p-6 shadow-md md:col-span-2 md:justify-center">
              <div className="relative flex h-8 w-8 flex-shrink-0 items-center justify-center bg-[#C1272D]">
                <svg
                  aria-hidden="true"
                  className="relative z-10 h-5 w-5 text-white"
                  fill="currentColor"
                  focusable="false"
                  viewBox="0 0 20 20"
                >
                  <path
                    clipRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    fillRule="evenodd"
                  />
                </svg>
              </div>
              <span className="font-medium text-lg text-teal-100">
                Market pricing and negotiation strategy
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Why CRD Section */}
      <section className="bg-gradient-to-b from-teal-900 to-teal-900 py-16 md:py-20">
        <div className="container mx-auto max-w-5xl px-6">
          <h2 className="mb-6 text-center font-bold font-display text-3xl text-white sm:mb-8 sm:text-4xl md:text-5xl lg:text-6xl">
            Why CRD?
          </h2>
          <div className="mb-12">
            <AnimatedUnderline color="bg-[#C1272D]" width="w-full max-w-5xl" />
          </div>
          <motion.div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <motion.div className="group relative overflow-hidden border-2 border-teal-600 bg-teal-800 p-8 shadow-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl md:p-10">
              <div className="absolute top-0 left-0 h-4 w-4 border-teal-600 border-t-2 border-l-2 opacity-20 transition-all duration-300 group-hover:border-brand-red-500 group-hover:opacity-100" />
              <div className="absolute top-0 right-0 h-4 w-4 border-teal-600 border-t-2 border-r-2 opacity-20 transition-all duration-300 group-hover:border-navy-700 group-hover:opacity-100" />
              {/* Red accent line on hover */}
              <div className="absolute top-0 right-0 left-0 h-0.5 bg-[#C1272D] opacity-0 transition-opacity duration-300 group-hover:opacity-40" />
              <h3 className="mb-6 font-bold font-sans text-lg text-white transition-colors duration-300 group-hover:text-brand-red-400 md:text-xl lg:text-2xl">
                Local Knowledge That Matters
              </h3>
              <div className="mb-6">
                <AnimatedUnderline
                  color="bg-[#C1272D]"
                  delay={100}
                  width="w-52"
                />
              </div>
              <p className="text-lg text-teal-100 leading-relaxed transition-colors duration-300">
                We understand Northwest Arkansas neighborhoods because we live
                here, and that insight helps clients make better decisions.
              </p>
            </motion.div>
            <div className="group relative overflow-hidden border-2 border-teal-600 bg-teal-800 p-8 shadow-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl md:p-10">
              <div className="absolute top-0 left-0 h-4 w-4 border-teal-600 border-t-2 border-l-2 opacity-20 transition-all duration-300 group-hover:border-navy-700 group-hover:opacity-100" />
              <div className="absolute top-0 right-0 h-4 w-4 border-teal-600 border-t-2 border-r-2 opacity-20 transition-all duration-300 group-hover:border-brand-red-500 group-hover:opacity-100" />
              {/* Navy accent line on hover */}
              <div className="absolute top-0 right-0 left-0 h-0.5 bg-navy-700 opacity-0 transition-opacity duration-300 group-hover:opacity-40" />
              <h3 className="mb-6 font-bold font-sans text-lg text-white transition-colors duration-300 group-hover:text-brand-red-400 md:text-xl lg:text-2xl">
                Client-First Representation
              </h3>
              <div className="mb-6">
                <AnimatedUnderline
                  color="bg-[#C1272D]"
                  delay={100}
                  width="w-52"
                />
              </div>
              <p className="text-lg text-teal-100 leading-relaxed transition-colors duration-300">
                Every transaction is handled with care, transparency, and a
                focus on what's best for the client.
              </p>
            </div>
            <motion.div className="group relative overflow-hidden border-2 border-teal-600 bg-teal-800 p-8 shadow-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl md:p-10">
              <div className="absolute top-0 left-0 h-4 w-4 border-teal-600 border-t-2 border-l-2 opacity-20 transition-all duration-300 group-hover:border-brand-red-500 group-hover:opacity-100" />
              <div className="absolute top-0 right-0 h-4 w-4 border-teal-600 border-t-2 border-r-2 opacity-20 transition-all duration-300 group-hover:border-brand-red-500 group-hover:opacity-100" />
              {/* Red accent line on hover */}
              <div className="absolute top-0 right-0 left-0 h-0.5 bg-[#C1272D] opacity-0 transition-opacity duration-300 group-hover:opacity-40" />
              <h3 className="mb-6 font-bold font-sans text-lg text-white transition-colors duration-300 group-hover:text-brand-red-400 md:text-xl lg:text-2xl">
                Clear, Confident Guidance
              </h3>
              <div className="mb-6">
                <AnimatedUnderline
                  color="bg-[#C1272D]"
                  delay={100}
                  width="w-52"
                />
              </div>
              <p className="text-lg text-teal-100 leading-relaxed transition-colors duration-300">
                From offer to close, we help clients move forward with clarity
                and confidence.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-teal-900 to-teal-900 py-12 sm:py-16 md:py-20">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-10 right-10 h-32 w-32 rounded-full border-2 border-white" />
          <div className="absolute bottom-10 left-10 h-24 w-24 rounded-full border-2 border-white" />
        </div>
        <div className="container relative z-10 mx-auto max-w-6xl px-6">
          <div className="border-2 border-teal-600 bg-teal-800 p-10 text-center shadow-2xl md:p-16">
            <h2 className="mb-6 font-bold text-white text-xl sm:mb-8 sm:text-2xl md:text-3xl lg:text-4xl">
              Looking for a Home in Northwest Arkansas?
            </h2>
            {/* Animated underline */}
            <div className="mb-8">
              <AnimatedUnderline
                color="bg-[#C1272D]"
                delay={200}
                width="w-full max-w-5xl"
              />
            </div>
            <p className="mx-auto mb-12 max-w-6xl text-lg text-teal-100 leading-relaxed md:text-xl">
              Whether you're buying your first home, relocating, or investing,
              our team is ready to help you find the right fit.
            </p>
            <div className="flex flex-col justify-center gap-4 sm:flex-row">
              <Link
                className="inline-flex min-h-[44px] items-center justify-center rounded-none border-2 border-teal-600 bg-teal-800 px-8 py-3 font-copperplate-medium font-medium text-sm text-white transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C1272D] hover:bg-teal-700 focus-visible:border-[#C1272D] focus-visible:outline-none active:border-[#C1272D]"
                href="#listings"
                onClick={(e) => {
                  e.preventDefault();
                  const element = document.querySelector("#listings");
                  if (element) {
                    element.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    });
                  }
                }}
                prefetch={false}
              >
                View Listings
              </Link>
              <a
                className="inline-flex min-h-[44px] items-center justify-center rounded-none border-2 border-white bg-transparent px-8 py-3 font-copperplate-medium font-medium text-sm text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/10 hover:text-white"
                href="mailto:hcicioni@crdred.com"
              >
                Contact Us
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
