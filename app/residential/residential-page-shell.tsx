"use client";

import { motion, useReducedMotion } from "framer-motion";

interface ResidentialPageShellProps {
  children: React.ReactNode;
}

export default function ResidentialPageShell({
  children,
}: ResidentialPageShellProps) {
  const prefersReducedMotion = useReducedMotion();
  const shouldAnimate = !prefersReducedMotion;

  return (
    <div className="relative min-h-screen">
      {/* Page-load teal sweep - fills viewport from left */}
      <motion.div
        animate={
          shouldAnimate
            ? { clipPath: "inset(0 0% 0 0)" }
            : { clipPath: "inset(0 0% 0 0)" }
        }
        className="pointer-events-none fixed top-0 right-0 bottom-0 left-0 z-0 bg-teal-900"
        initial={
          shouldAnimate
            ? { clipPath: "inset(0 100% 0 0)" }
            : { clipPath: "inset(0 0% 0 0)" }
        }
        transition={{
          duration: shouldAnimate ? 0.55 : 0,
          ease: [0.16, 1, 0.3, 1],
          delay: 0.05,
        }}
      />

      {/* Sweep accent - diagonal gradient band crosses once (above content) */}
      {shouldAnimate && (
        <motion.div
          animate={{ x: "100vw" }}
          className="pointer-events-none fixed top-0 bottom-0 z-20 w-[40vw] origin-left"
          initial={{ x: "-40vw" }}
          style={{
            background:
              "linear-gradient(105deg, transparent 0%, rgba(255,255,255,0.06) 40%, rgba(255,255,255,0.1) 50%, rgba(255,255,255,0.06) 60%, transparent 100%)",
          }}
          transition={{
            duration: 0.9,
            ease: [0.16, 1, 0.3, 1],
            delay: 0.12,
          }}
        />
      )}

      {/* Subtle sheen - low-opacity gradient, gentle pulse */}
      {shouldAnimate && (
        <motion.div
          animate={{ opacity: [0.02, 0.05, 0.02] }}
          className="pointer-events-none fixed top-0 right-0 bottom-0 left-0 z-20"
          initial={{ opacity: 0.02 }}
          style={{
            background:
              "linear-gradient(120deg, transparent 30%, rgba(255,255,255,0.04) 50%, transparent 70%)",
          }}
          transition={{
            duration: 5,
            repeat: Number.POSITIVE_INFINITY,
            repeatType: "reverse",
          }}
        />
      )}

      {/* Content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
