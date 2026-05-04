"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type NavTheme = "default" | "residentialTeal";

const navLinks = [
  { href: "/about", label: "About" },
  { href: "/commercial", label: "Commercial" },
  { href: "/residential", label: "Residential" },
  { href: "/development", label: "Development" },
  { href: "/team", label: "Team" },
];

function getNavVariants(prefersReducedMotion: boolean | null) {
  return {
    hidden: prefersReducedMotion
      ? { opacity: 0 }
      : {
          opacity: 0,
          y: -18,
          scaleY: 0.94,
          transformOrigin: "top center" as const,
        },
    visible: {
      opacity: 1,
      y: 0,
      scaleY: 1,
      transition: {
        duration: prefersReducedMotion ? 0.22 : 0.42,
        ease: [0.16, 1, 0.3, 1] as const,
        when: "beforeChildren" as const,
      },
    },
  };
}

interface NavigationProps {
  theme?: NavTheme;
}

export default function Navigation({ theme = "default" }: NavigationProps) {
  const [isOpen, setIsOpen] = useState(false);
  const isTeal = theme === "residentialTeal";
  const [isMounted, setIsMounted] = useState(false);
  const [desktopIntroReady, setDesktopIntroReady] = useState(false);
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const shouldAnimateDesktopNav = pathname === "/";

  // Ensure component only renders dropdown after hydration
  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (pathname !== "/") {
      setDesktopIntroReady(true);
      return;
    }

    setDesktopIntroReady(false);
    let timerId: number | undefined;
    const frameId = window.requestAnimationFrame(() => {
      timerId = window.setTimeout(() => {
        setDesktopIntroReady(true);
      }, 80);
    });

    return () => {
      window.cancelAnimationFrame(frameId);
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
    };
  }, [pathname]);

  // Filter out the current route from mobile navigation
  const filteredNavLinks = navLinks.filter((link) => link.href !== pathname);
  let desktopAnimateState: "hidden" | "visible" = "visible";
  if (shouldAnimateDesktopNav) {
    if (desktopIntroReady) {
      desktopAnimateState = "visible";
    } else {
      desktopAnimateState = "hidden";
    }
  }

  return (
    <>
      {/* Desktop Navigation */}
      <motion.nav
        animate={desktopAnimateState}
        className="hidden w-full shrink-0 items-center justify-center space-x-6 lg:flex lg:space-x-8"
        initial={shouldAnimateDesktopNav ? "hidden" : false}
        key={`desktop-nav-${pathname}`}
        variants={getNavVariants(prefersReducedMotion)}
      >
        {navLinks.map((link, index) => (
          <motion.div
            className="overflow-hidden will-change-[transform,opacity]"
            custom={index}
            key={link.href}
            variants={{
              hidden: () => {
                if (prefersReducedMotion) {
                  return {
                    opacity: 0,
                  };
                }
                return {
                  opacity: 0,
                  y: -24,
                  x: -8,
                  scale: 0.95,
                  transformOrigin: "top center",
                };
              },
              visible: (itemIndex: number) => ({
                opacity: 1,
                y: 0,
                x: 0,
                scale: 1,
                transition: {
                  delay: 0.16 + itemIndex * 0.07,
                  duration: prefersReducedMotion ? 0.2 : 0.46,
                  ease: [0.16, 1, 0.3, 1],
                },
              }),
            }}
          >
            <Link
              className={`group relative inline-block font-copperplate-medium font-semibold text-sm normal-case tracking-[0.06em] transition-colors duration-200 md:text-base lg:text-lg ${
                isTeal
                  ? "text-white hover:text-teal-50"
                  : "text-gray-800 hover:text-black"
              }`}
              href={link.href}
            >
              {link.label}
              {/* Subtle accent underline on hover */}
              <span className="absolute bottom-0 left-0 h-0.5 w-0 bg-[#C12E2E] transition-all duration-300 group-hover:w-full" />
            </Link>
          </motion.div>
        ))}
      </motion.nav>

      {/* Mobile Navigation with DropdownMenu */}
      {isMounted ? (
        <DropdownMenu onOpenChange={setIsOpen} open={isOpen}>
          <DropdownMenuTrigger asChild>
            <button
              aria-label="Toggle menu"
              className={`flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center p-2 focus:outline-none focus:ring-0 lg:hidden ${
                isTeal ? "text-white" : "text-gray-800"
              }`}
              type="button"
            >
              <motion.svg
                animate={{ rotate: isOpen ? 90 : 0 }}
                aria-label={isOpen ? "Close menu" : "Open menu"}
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                viewBox="0 0 24 24"
              >
                <title>{isOpen ? "Close menu" : "Open menu"}</title>
                <AnimatePresence mode="wait">
                  {isOpen ? (
                    <motion.path
                      animate={{ opacity: 1, pathLength: 1 }}
                      d="M6 18L18 6M6 6l12 12"
                      exit={{ opacity: 0, pathLength: 0 }}
                      initial={{ opacity: 0, pathLength: 0 }}
                      key="close"
                      transition={{ duration: 0.2, ease: "easeInOut" }}
                    />
                  ) : (
                    <motion.path
                      animate={{ opacity: 1, pathLength: 1 }}
                      d="M4 6h16M4 12h16M4 18h16"
                      exit={{ opacity: 0, pathLength: 0 }}
                      initial={{ opacity: 0, pathLength: 0 }}
                      key="menu"
                      transition={{ duration: 0.2, ease: "easeInOut" }}
                    />
                  )}
                </AnimatePresence>
              </motion.svg>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className={`min-w-[180px] p-4 shadow-lg data-[state=closed]:duration-300 data-[state=open]:duration-500 lg:hidden ${
              isTeal
                ? "border-teal-700 bg-teal-900"
                : "border-gray-200 bg-white"
            }`}
          >
            <AnimatePresence>
              {filteredNavLinks.map((link, index) => {
                let underlineDelay = 0;
                if (prefersReducedMotion !== true && isOpen) {
                  underlineDelay = index * 0.1 + 0.2;
                }
                return (
                  <motion.div
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    initial={{ opacity: 0, x: -20 }}
                    key={link.href}
                    transition={{
                      delay: index * 0.08,
                      duration: 0.4,
                      ease: [0.4, 0, 0.2, 1],
                    }}
                  >
                    <DropdownMenuItem
                      asChild
                      className={
                        isTeal ? "focus:bg-teal-800" : "focus:bg-gray-100"
                      }
                    >
                      <Link
                        className={`group flex w-full cursor-pointer items-center px-3 py-3 font-copperplate-medium font-semibold text-xl normal-case tracking-[0.06em] transition-colors duration-200 focus:outline-none ${
                          isTeal
                            ? "text-white hover:text-teal-50 focus:text-teal-50"
                            : "text-gray-800 hover:text-black focus:text-black"
                        }`}
                        href={link.href}
                        onClick={() => setIsOpen(false)}
                      >
                        <span className="relative inline-block w-full min-w-0">
                          {link.label}
                          {/* Staggered red underline — scaleX avoids layout-driven width animation */}
                          <motion.span
                            animate={{
                              scaleX: isOpen ? 1 : 0,
                            }}
                            className="absolute bottom-0 left-0 h-0.5 w-full origin-left bg-[#C12E2E]"
                            initial={{ scaleX: 0 }}
                            transition={{
                              delay: underlineDelay,
                              duration: prefersReducedMotion === true ? 0 : 0.4,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                          />
                        </span>
                      </Link>
                    </DropdownMenuItem>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <button
          aria-label="Toggle menu"
          className={`flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center p-2 focus:outline-none focus:ring-0 lg:hidden ${
            isTeal ? "text-white" : "text-gray-800"
          }`}
          type="button"
        >
          <svg
            aria-label="Open menu"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <title>Open menu</title>
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      )}
    </>
  );
}
