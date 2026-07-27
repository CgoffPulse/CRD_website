"use client";

import { motion, useReducedMotion } from "framer-motion";

const PRIMARY_EASE = [0.16, 1, 0.3, 1] as const;
const STRIP_DELAY_S = 2.2;
const STRIP_DURATION_S = 0.48;
const TEXT_BASE_DELAY_S = STRIP_DELAY_S + 0.22;
const STAGGER_S = 0.08;

export default function Hero() {
  const prefersReducedMotion = useReducedMotion();
  const reduce = prefersReducedMotion === true;

  const stripTransition = reduce
    ? { duration: 0.2, ease: PRIMARY_EASE }
    : {
        delay: STRIP_DELAY_S,
        duration: STRIP_DURATION_S,
        ease: PRIMARY_EASE,
      };

  const lineTransition = (extraDelay: number) =>
    reduce
      ? { duration: 0.2, ease: PRIMARY_EASE }
      : {
          delay: TEXT_BASE_DELAY_S + extraDelay,
          duration: 0.45,
          ease: PRIMARY_EASE,
        };

  return (
    <section className="relative flex min-h-0 flex-col overflow-hidden text-white md:min-h-dvh md:justify-end">
      {/* Self-hosted video background */}
      <div className="relative aspect-video w-full shrink-0 md:absolute md:inset-0">
        <div className="relative size-full">
          <video
            autoPlay
            className="pointer-events-none absolute inset-0 size-full object-cover"
            loop
            muted
            playsInline
            poster="/videos/hero-bg-poster.jpg"
            preload="metadata"
          >
            <source src="/videos/hero-bg.webm" type="video/webm" />
            <source src="/videos/hero-bg.mp4" type="video/mp4" />
          </video>
          <div className="pointer-events-none absolute inset-0 z-1 bg-linear-to-t from-black/50 via-black/10 to-transparent" />
        </div>
      </div>

      {/* Subtle corner accents */}
      <div className="pointer-events-none absolute inset-0 z-10">
        <div className="absolute top-0 left-0 h-24 w-24 border-white/20 border-t-2 border-l-2 md:h-32 md:w-32" />
        <div className="absolute top-0 right-0 h-24 w-24 border-white/20 border-t-2 border-r-2 md:h-32 md:w-32" />
        <div className="absolute bottom-0 left-0 h-24 w-24 border-white/20 border-b-2 border-l-2 md:h-32 md:w-32" />
        <div className="absolute right-0 bottom-0 h-24 w-24 border-white/20 border-r-2 border-b-2 md:h-32 md:w-32" />
      </div>

      {/* Full-bleed strip: transform reveal (no gridTemplateRows) */}
      <div className="relative z-20 w-full overflow-hidden md:justify-self-end">
        <motion.div
          animate={{ y: "0%", opacity: 1 }}
          className="w-full bg-black px-2 pt-6 pb-4 text-center md:px-4 md:pt-8 md:pb-6 lg:pt-10 lg:pb-8"
          initial={
            reduce ? { y: "0%", opacity: 0 } : { y: "-100%", opacity: 1 }
          }
          transition={stripTransition}
        >
          <motion.h2 className="mb-2 px-2 font-display font-semibold text-2xl text-white uppercase leading-tight tracking-wide md:mb-3 md:text-3xl lg:text-4xl">
            <motion.span
              animate={{ opacity: 1, y: 0 }}
              className="block"
              initial={{ opacity: 0, y: 16 }}
              transition={lineTransition(0)}
            >
              Community Focused
            </motion.span>
            <motion.span
              animate={{ opacity: 1, y: 0 }}
              className="block"
              initial={{ opacity: 0, y: 16 }}
              transition={lineTransition(STAGGER_S)}
            >
              Results Driven
            </motion.span>
          </motion.h2>
          <motion.p
            animate={{ opacity: 1, y: 0 }}
            className="px-6 py-2 text-center font-light text-lg text-white leading-relaxed tracking-wide sm:px-8 md:px-10 md:text-xl lg:text-2xl"
            initial={{ opacity: 0, y: 14 }}
            transition={lineTransition(STAGGER_S * 2 + 0.06)}
          >
            Commercial, Residential, and Development
            <span className="md:hidden" />
            <br className="md:hidden" />
            <span className="hidden md:inline"> </span>Real Estate Across
            Northwest Arkansas
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}
