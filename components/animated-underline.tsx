"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

interface AnimatedUnderlineProps {
  className?: string;
  color?: string;
  delay?: number;
  width?: string;
}

export default function AnimatedUnderline({
  className = "",
  width = "w-52",
  color = "bg-[#C12E2E]",
  delay = 0,
}: AnimatedUnderlineProps) {
  const [isFadedIn, setIsFadedIn] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const underlineRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion() === true;

  useEffect(() => {
    let fadeTimer: ReturnType<typeof setTimeout> | undefined;
    let expandTimer: ReturnType<typeof setTimeout> | undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            observer.unobserve(entry.target);

            if (reduceMotion) {
              setIsFadedIn(true);
              setIsExpanded(true);
            } else {
              fadeTimer = setTimeout(() => {
                setIsFadedIn(true);

                expandTimer = setTimeout(() => {
                  setIsExpanded(true);
                }, 220);
              }, delay);
            }
          }
        }
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px",
      }
    );

    const currentRef = underlineRef.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (fadeTimer) {
        clearTimeout(fadeTimer);
      }
      if (expandTimer) {
        clearTimeout(expandTimer);
      }
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [delay, reduceMotion]);

  const normalizedWidth = width.replace("max-w-5xl", "max-w-6xl");

  const fadeDurationClass = reduceMotion
    ? "duration-150"
    : "duration-300 ease-out";
  const expandDurationClass = reduceMotion
    ? "duration-150 ease-out"
    : "duration-700 ease-out";

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div
        className={`${normalizedWidth} overflow-hidden transition-opacity ${fadeDurationClass} ${
          isFadedIn ? "opacity-100" : "opacity-0"
        }`}
        ref={underlineRef}
      >
        <div
          className={`h-0.5 w-full ${color} origin-center transform-gpu transition-transform ${expandDurationClass} ${
            isExpanded ? "scale-x-100" : "scale-x-0"
          }`}
        />
      </div>
    </div>
  );
}
