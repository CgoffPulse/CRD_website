"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export default function ResidentialHero() {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const reduceMotion = prefersReducedMotion === true;
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(false);
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 10);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Simulate image load completion
    const timer = setTimeout(() => {
      setImageLoaded(true);
    }, 30);

    return () => clearTimeout(timer);
  }, []);

  return (
    <section className="relative flex min-h-[70svh] w-full items-center justify-center overflow-hidden pt-36 md:min-h-[82svh] md:pt-44">
      {/* Background Image - extends behind header */}
      <motion.div
        animate={{ opacity: 1 }}
        className="absolute top-0 right-0 bottom-0 left-0 z-0 h-full w-full"
        initial={{ opacity: 0 }}
        transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
      >
        <motion.div
          animate={{ opacity: imageLoaded ? 1 : 0, scale: 1, rotate: 0 }}
          className="absolute inset-0 h-full w-full"
          initial={{ opacity: 0, scale: 1.1, rotate: -2 }}
          transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
        >
          <div className="relative h-full w-full">
            <Image
              alt="Rogers, Arkansas - Residential Real Estate"
              className="object-cover blur-sm"
              fill
              onLoad={() => setImageLoaded(true)}
              priority
              quality={90}
              sizes="100vw"
              src="/images/Rogers_AR_Hero.jpg"
            />
          </div>
        </motion.div>
        {/* Dark overlay for better text contrast */}
        <motion.div
          animate={isVisible ? { opacity: 1 } : { opacity: 0 }}
          className="absolute inset-0 bg-black/40"
          initial={{ opacity: 0 }}
          key={`${pathname}-overlay`}
          transition={{ duration: 0.45, delay: 0.05 }}
        />
        {/* Animated border sweep effect */}
        <motion.div
          animate={
            isVisible
              ? { clipPath: "inset(0 0 0 0)" }
              : { clipPath: "inset(0 100% 0 0)" }
          }
          className="absolute inset-0 border-4 border-brand-red-700"
          initial={{ clipPath: "inset(0 100% 0 0)" }}
          key={`${pathname}-border`}
          style={{ opacity: 0.3 }}
          transition={{ duration: 0.55, delay: 0.1, ease: [0.4, 0, 0.2, 1] }}
        />
      </motion.div>

      {/* Overlaid Content - starts below header */}
      <motion.div
        animate={{ opacity: 1, y: 0 }}
        className="container relative z-10 mx-auto max-w-5xl px-4 py-8 text-center sm:px-6 md:px-8 md:py-12 lg:px-10 lg:py-16"
        initial={{ opacity: 0, y: 50 }}
        transition={{ duration: 0.45, delay: 0.15, ease: [0.4, 0, 0.2, 1] }}
      >
        {/* Teal panel behind text - slides in from left - hidden on mobile */}
        <motion.div
          animate={{ opacity: 1, x: 0, rotateY: 0 }}
          className="absolute inset-0 z-1 hidden border-2 border-teal-600 bg-teal-800 md:block"
          initial={{ opacity: 0, x: -100, rotateY: -15 }}
          style={{ transformPerspective: 1000 }}
          transition={{ duration: 0.4, delay: 0.22, ease: [0.4, 0, 0.2, 1] }}
        >
          {/* Corner accents */}
          <div className="absolute top-0 left-0 h-6 w-6 border-teal-600 border-t-2 border-l-2" />
          <div className="absolute top-0 right-0 h-6 w-6 border-teal-600 border-t-2 border-r-2" />
          <div className="absolute bottom-0 left-0 h-6 w-6 border-teal-600 border-b-2 border-l-2" />
          <div className="absolute right-0 bottom-0 h-6 w-6 border-teal-600 border-r-2 border-b-2" />
        </motion.div>
        <div className="relative z-10">
          <motion.h1
            animate={isVisible ? { opacity: 1 } : { opacity: 0 }}
            className="mb-4 px-2 pt-10 font-bold font-display text-3xl text-white leading-tight md:mb-3 md:pt-0 md:text-3xl md:text-white lg:mb-4 lg:text-4xl"
            initial={{ opacity: 0 }}
            key={`${pathname}-heading`}
            transition={{ duration: 0.35, delay: 0.3 }}
          >
            {/* Mobile: 3 lines */}
            <motion.span
              animate={{ opacity: 1, x: 0, rotateX: 0 }}
              className="inline-block text-[#C1272D] md:hidden"
              initial={{ opacity: 0, x: -100, rotateX: 90 }}
              transition={{ duration: 0.35, delay: 0.3, ease: "backOut" }}
            >
              Residential
            </motion.span>
            <br className="md:hidden" />
            <motion.span
              animate={{ opacity: 1, x: 0, rotateX: 0 }}
              className="inline-block md:hidden"
              initial={{ opacity: 0, x: 100, rotateX: -90 }}
              transition={{ duration: 0.35, delay: 0.34, ease: "backOut" }}
            >
              Real Estate
            </motion.span>
            <br className="md:hidden" />
            <motion.span
              animate={{ opacity: 1, x: 0, rotateX: 0 }}
              className="inline-block md:hidden"
              initial={{ opacity: 0, x: -100, rotateX: 90 }}
              transition={{ duration: 0.35, delay: 0.38, ease: "backOut" }}
            >
              in NWA
            </motion.span>
            {/* Desktop: 2 lines */}
            <motion.span
              animate={{ opacity: 1, x: 0, rotateX: 0 }}
              className="hidden md:inline-block"
              initial={{ opacity: 0, x: -100, rotateX: 90 }}
              transition={{ duration: 0.35, delay: 0.3, ease: "backOut" }}
            >
              <span className="text-[#C1272D]">Residential</span> Real Estate
            </motion.span>
            <br className="hidden md:block" />
            <motion.span
              animate={{ opacity: 1, x: 0, rotateX: 0 }}
              className="hidden md:inline-block"
              initial={{ opacity: 0, x: 100, rotateX: -90 }}
              transition={{ duration: 0.35, delay: 0.38, ease: "backOut" }}
            >
              in Northwest Arkansas
            </motion.span>
          </motion.h1>

          <motion.p
            animate={
              reduceMotion
                ? { opacity: 1, y: 0 }
                : { opacity: 1, scale: 1, filter: "blur(0px)" }
            }
            className="mx-auto mb-6 max-w-5xl px-2 text-base text-white leading-relaxed md:mb-4 md:text-lg md:text-white lg:mb-6 lg:text-xl"
            initial={
              reduceMotion
                ? { opacity: 0, y: 12 }
                : { opacity: 0, scale: 0.8, filter: "blur(8px)" }
            }
            transition={{ duration: 0.4, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            Local expertise and thoughtful guidance for buyers, sellers, and
            investors across Northwest Arkansas.
          </motion.p>

          <motion.div
            animate={{ opacity: 1 }}
            className="flex flex-col justify-center gap-3 px-2 sm:flex-row sm:gap-4"
            initial={{ opacity: 0 }}
            transition={{ duration: 0.3, delay: 0.58 }}
          >
            <motion.div
              animate={{ opacity: 1, x: 0, scale: 1 }}
              initial={{ opacity: 0, x: -80, scale: 0.5 }}
              transition={{ duration: 0.35, delay: 0.58, ease: "backOut" }}
            >
              <Link
                className="inline-flex min-h-[44px] items-center justify-center rounded-none border-2 border-white bg-teal-800 px-5 py-2.5 font-copperplate-medium font-semibold text-white text-xs transition-all duration-300 hover:scale-105 hover:border-[#C1272D] hover:bg-teal-700 hover:text-white focus-visible:border-[#C1272D] focus-visible:outline-none active:border-[#C1272D] sm:px-6 sm:py-3 sm:text-sm md:border-teal-600 md:bg-teal-800 md:px-8 md:text-white md:active:border-[#C1272D] md:focus-visible:border-[#C1272D] md:hover:border-[#C1272D] md:hover:bg-teal-700 md:hover:text-white"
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
                View Current Listings
              </Link>
            </motion.div>
            <motion.div
              animate={
                isVisible
                  ? { opacity: 1, x: 0, scale: 1 }
                  : { opacity: 0, x: 80, scale: 0.5 }
              }
              initial={{ opacity: 0, x: 80, scale: 0.5 }}
              key={`${pathname}-button2`}
              transition={{ duration: 0.35, delay: 0.68, ease: "backOut" }}
            >
              <a
                className="inline-flex min-h-[44px] items-center justify-center rounded-none border-2 border-white bg-transparent px-5 py-2.5 font-copperplate-medium font-semibold text-white text-xs transition-all duration-300 hover:scale-105 hover:bg-teal-50 hover:text-teal-900 sm:px-6 sm:py-3 sm:text-sm md:border-teal-600 md:px-8 md:text-white md:hover:bg-teal-800 md:hover:text-white"
                href="mailto:hcicioni@crdred.com"
              >
                Contact Us
              </a>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
