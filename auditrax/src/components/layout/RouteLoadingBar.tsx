"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export function RouteLoadingBar() {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const startTimer = window.setTimeout(() => setLoading(true), 0);
    const timer = window.setTimeout(() => setLoading(false), 420);
    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(timer);
    };
  }, [pathname]);

  return (
    <AnimatePresence>
      {loading ? (
        <motion.div
          className="route-loading-bar fixed left-0 top-0 z-[9999] h-[2px] bg-gradient-to-r from-blue-600 to-blue-400 shadow-[0_0_14px_rgba(37,99,235,0.55)]"
          initial={{ width: "0%", opacity: 1 }}
          animate={{ width: "100%", opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0.2 : 0.42,
            ease: [0.22, 1, 0.36, 1],
          }}
        />
      ) : null}
    </AnimatePresence>
  );
}

