"use client";

import { type HTMLMotionProps, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type MouseEvent, useEffect, useState } from "react";

type CommercialHeroParagraphMotion = NonNullable<
  HTMLMotionProps<"p">["animate"]
>;

/** Resting state for the hero paragraph, respecting reduced-motion. */
function commercialHeroParagraphInitial(
  reduceMotion: boolean
): CommercialHeroParagraphMotion {
  if (reduceMotion) {
    return { opacity: 0, y: 12 };
  }
  return { opacity: 0, scale: 0.8, filter: "blur(8px)" };
}

/** Animation target for the hero paragraph, respecting reduced-motion. */
function commercialHeroParagraphTarget(
  isVisible: boolean,
  reduceMotion: boolean
): CommercialHeroParagraphMotion {
  if (!isVisible) {
    return commercialHeroParagraphInitial(reduceMotion);
  }
  if (reduceMotion) {
    return { opacity: 1, y: 0 };
  }
  return { opacity: 1, scale: 1, filter: "blur(0px)" };
}

/** Smooth-scrolls to an in-page anchor instead of jumping to the hash. */
function scrollToSection(event: MouseEvent<HTMLAnchorElement>, id: string) {
  event.preventDefault();
  const element = document.querySelector(id);
  if (element) {
    element.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

/** Headline copy: three stacked lines on mobile, two on desktop. */
function CommercialHeroHeading({
  isVisible,
  pathname,
}: {
  isVisible: boolean;
  pathname: string;
}) {
  return (
    <motion.h1
      animate={isVisible ? { opacity: 1 } : { opacity: 0 }}
      className="mb-4 px-2 font-bold font-display text-3xl text-white leading-tight md:mb-3 md:text-3xl md:text-black lg:mb-4 lg:text-4xl"
      initial={{ opacity: 0 }}
      key={`${pathname}-heading`}
      transition={{ duration: 0.35, delay: 0.3 }}
    >
      {/* Mobile: 3 lines */}
      <motion.span
        animate={
          isVisible
            ? { opacity: 1, x: 0, rotateX: 0 }
            : { opacity: 0, x: -100, rotateX: 90 }
        }
        className="inline-block md:hidden"
        initial={{ opacity: 0, x: -100, rotateX: 90 }}
        key={`${pathname}-span1`}
        transition={{ duration: 0.35, delay: 0.3, ease: "backOut" }}
      >
        Commercial
      </motion.span>
      <br className="md:hidden" />
      <motion.span
        animate={
          isVisible
            ? { opacity: 1, x: 0, rotateX: 0 }
            : { opacity: 0, x: 100, rotateX: -90 }
        }
        className="inline-block md:hidden"
        initial={{ opacity: 0, x: 100, rotateX: -90 }}
        key={`${pathname}-span2`}
        transition={{ duration: 0.35, delay: 0.34, ease: "backOut" }}
      >
        Real Estate
      </motion.span>
      <br className="md:hidden" />
      <motion.span
        animate={
          isVisible
            ? { opacity: 1, x: 0, rotateX: 0 }
            : { opacity: 0, x: -100, rotateX: 90 }
        }
        className="inline-block md:hidden"
        initial={{ opacity: 0, x: -100, rotateX: 90 }}
        key={`${pathname}-span3`}
        transition={{ duration: 0.35, delay: 0.38, ease: "backOut" }}
      >
        in NWA
      </motion.span>
      {/* Desktop: 2 lines */}
      <motion.span
        animate={
          isVisible
            ? { opacity: 1, x: 0, rotateX: 0 }
            : { opacity: 0, x: -100, rotateX: 90 }
        }
        className="hidden md:inline-block"
        initial={{ opacity: 0, x: -100, rotateX: 90 }}
        key={`${pathname}-span4`}
        transition={{ duration: 0.35, delay: 0.3, ease: "backOut" }}
      >
        Commercial Real Estate
      </motion.span>
      <br className="hidden md:block" />
      <motion.span
        animate={
          isVisible
            ? { opacity: 1, x: 0, rotateX: 0 }
            : { opacity: 0, x: 100, rotateX: -90 }
        }
        className="hidden md:inline-block"
        initial={{ opacity: 0, x: 100, rotateX: -90 }}
        key={`${pathname}-span5`}
        transition={{ duration: 0.35, delay: 0.38, ease: "backOut" }}
      >
        in Northwest Arkansas
      </motion.span>
    </motion.h1>
  );
}

/** Background image, dark overlay, and animated border sweep. */
function CommercialHeroBackdrop({
  imageLoaded,
  isVisible,
  onImageLoad,
  pathname,
}: {
  imageLoaded: boolean;
  isVisible: boolean;
  onImageLoad: () => void;
  pathname: string;
}) {
  return (
    <motion.div
      animate={isVisible ? { opacity: 1 } : { opacity: 0 }}
      className="absolute top-0 right-0 bottom-0 left-0 z-0 h-full w-full"
      initial={{ opacity: 0 }}
      key={`${pathname}-bg`}
      transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
    >
      <motion.div
        animate={
          isVisible && imageLoaded
            ? { opacity: 1, scale: 1, rotate: 0 }
            : { opacity: 0, scale: 1.1, rotate: 2 }
        }
        className="absolute inset-0 h-full w-full"
        initial={{ opacity: 0, scale: 1.1, rotate: 2 }}
        key={`${pathname}-image`}
        transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
      >
        <div className="relative h-full w-full">
          <Image
            alt="Rogers, Arkansas Skyline - Commercial Real Estate"
            className="object-cover blur-sm"
            fill
            onLoad={onImageLoad}
            priority
            quality={90}
            sizes="100vw"
            src="/images/Rogers_Skyline.webp"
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
            : { clipPath: "inset(0 0 0 100%)" }
        }
        className="absolute inset-0 border-4 border-brand-red-700"
        initial={{ clipPath: "inset(0 0 0 100%)" }}
        key={`${pathname}-border`}
        style={{ opacity: 0.3 }}
        transition={{ duration: 0.55, delay: 0.1, ease: [0.4, 0, 0.2, 1] }}
      />
    </motion.div>
  );
}

export default function CommercialHero() {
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
      <CommercialHeroBackdrop
        imageLoaded={imageLoaded}
        isVisible={isVisible}
        onImageLoad={() => setImageLoaded(true)}
        pathname={pathname}
      />

      {/* Overlaid Content - starts below header */}
      <motion.div
        animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
        className="container relative z-10 mx-auto max-w-5xl px-4 py-8 text-center sm:px-6 md:px-8 md:py-12 lg:px-10 lg:py-16"
        initial={{ opacity: 0, y: 50 }}
        key={`${pathname}-content`}
        transition={{ duration: 0.45, delay: 0.15, ease: [0.4, 0, 0.2, 1] }}
      >
        {/* White fully opaque background behind text - slides in from right - hidden on mobile */}
        <motion.div
          animate={
            isVisible
              ? { opacity: 1, x: 0, rotateY: 0 }
              : { opacity: 0, x: 100, rotateY: 15 }
          }
          className="absolute inset-0 z-1 hidden border-2 border-black bg-gray-50 md:block"
          initial={{ opacity: 0, x: 100, rotateY: 15 }}
          key={`${pathname}-white-bg`}
          style={{ transformPerspective: 1000 }}
          transition={{ duration: 0.4, delay: 0.22, ease: [0.4, 0, 0.2, 1] }}
        >
          {/* Corner accents */}
          <div className="absolute top-0 left-0 h-6 w-6 border-black border-t-2 border-l-2" />
          <div className="absolute top-0 right-0 h-6 w-6 border-black border-t-2 border-r-2" />
          <div className="absolute bottom-0 left-0 h-6 w-6 border-black border-b-2 border-l-2" />
          <div className="absolute right-0 bottom-0 h-6 w-6 border-black border-r-2 border-b-2" />
        </motion.div>
        <div className="relative z-10">
          <CommercialHeroHeading isVisible={isVisible} pathname={pathname} />

          <motion.p
            animate={commercialHeroParagraphTarget(isVisible, reduceMotion)}
            className="mx-auto mb-6 max-w-5xl px-2 text-base text-white leading-relaxed md:mb-4 md:text-black md:text-lg lg:mb-6 lg:text-xl"
            initial={commercialHeroParagraphInitial(reduceMotion)}
            key={`${pathname}-paragraph`}
            transition={{ duration: 0.4, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            Strategic guidance for buying, leasing, and selling commercial
            property across Northwest Arkansas.
          </motion.p>

          <motion.div
            animate={isVisible ? { opacity: 1 } : { opacity: 0 }}
            className="flex flex-col justify-center gap-3 px-2 sm:flex-row sm:gap-4"
            initial={{ opacity: 0 }}
            key={`${pathname}-buttons-container`}
            transition={{ duration: 0.3, delay: 0.58 }}
          >
            <motion.div
              animate={
                isVisible
                  ? { opacity: 1, x: 0, scale: 1 }
                  : { opacity: 0, x: -80, scale: 0.5 }
              }
              initial={{ opacity: 0, x: -80, scale: 0.5 }}
              key={`${pathname}-button1`}
              transition={{ duration: 0.35, delay: 0.58, ease: "backOut" }}
            >
              <Link
                className="inline-flex min-h-[44px] items-center justify-center rounded-none border-2 border-white bg-transparent px-5 py-2.5 font-copperplate-medium font-semibold text-white text-xs transition-all duration-300 hover:scale-105 hover:bg-gray-50 hover:text-black sm:px-6 sm:py-3 sm:text-sm md:border-black md:px-8 md:text-black md:hover:bg-black md:hover:text-white"
                href="#buy-listings"
                onClick={(e) => scrollToSection(e, "#buy-listings")}
                prefetch={false}
              >
                for sale
              </Link>
            </motion.div>
            <motion.div
              animate={{ opacity: 1, x: 0, scale: 1 }}
              initial={{ opacity: 0, x: -40, scale: 0.5 }}
              transition={{ duration: 0.35, delay: 0.63, ease: "backOut" }}
            >
              <Link
                className="inline-flex min-h-[44px] items-center justify-center rounded-none border-2 border-white bg-transparent px-5 py-2.5 font-copperplate-medium font-semibold text-white text-xs transition-all duration-300 hover:scale-105 hover:bg-gray-50 hover:text-black sm:px-6 sm:py-3 sm:text-sm md:border-black md:px-8 md:text-black md:hover:bg-black md:hover:text-white"
                href="#lease-listings"
                onClick={(e) => scrollToSection(e, "#lease-listings")}
                prefetch={false}
              >
                for lease
              </Link>
            </motion.div>
            <motion.div
              animate={{ opacity: 1, x: 0, scale: 1 }}
              initial={{ opacity: 0, x: 80, scale: 0.5 }}
              transition={{ duration: 0.35, delay: 0.68, ease: "backOut" }}
            >
              <a
                className="inline-flex min-h-[44px] items-center justify-center rounded-none border-2 border-white bg-gray-50 px-5 py-2.5 font-copperplate-medium font-semibold text-black text-xs transition-all duration-300 hover:scale-105 hover:bg-black hover:text-white sm:px-6 sm:py-3 sm:text-sm md:border-black md:bg-black md:px-8 md:text-white md:hover:bg-gray-50 md:hover:text-black"
                href="mailto:hcicioni@crdred.com"
              >
                Talk With Our Team
              </a>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
