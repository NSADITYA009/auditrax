"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

type PageTransitionProps = {
  children: ReactNode;
  className?: string;
};

export function PageTransition({ children, className = "" }: PageTransitionProps) {
  const prefersReducedMotion = useReducedMotion();

  const initial = prefersReducedMotion
    ? { opacity: 0 }
    : { opacity: 0, y: 10, filter: "blur(4px)" };
  const animate = prefersReducedMotion
    ? { opacity: 1 }
    : { opacity: 1, y: 0, filter: "blur(0px)" };
  const exit = prefersReducedMotion
    ? { opacity: 0 }
    : { opacity: 0, y: -8, filter: "blur(4px)" };

  return (
    <motion.div
      initial={initial}
      animate={animate}
      exit={exit}
      transition={{
        duration: prefersReducedMotion ? 0.15 : 0.26,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={`min-h-full ${className}`}
    >
      {children}
    </motion.div>
  );
}

