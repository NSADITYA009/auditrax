import { motion, useReducedMotion } from "framer-motion";

export function HeroArc({ introComplete = true }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      className="pointer-events-none absolute bottom-[8%] right-[-10%] hidden h-[280px] w-[62vw] rounded-[50%] border-t border-[rgba(96,165,250,0.7)] opacity-85 md:block"
      style={{ filter: "drop-shadow(0 0 24px rgba(37, 99, 235, 0.42))" }}
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 8, filter: "blur(8px)" }}
      animate={
        introComplete
          ? { opacity: 0.85, scale: 1, y: 0, filter: "blur(0px)" }
          : { opacity: 0 }
      }
      transition={{
        duration: prefersReducedMotion ? 0.15 : 0.7,
        ease: [0.22, 1, 0.36, 1],
        delay: 0.45,
      }}
      aria-hidden="true"
    >
      <span
        className="absolute -top-[3px] left-[42%] h-[6px] w-[180px] rounded-full bg-[rgba(96,165,250,0.85)]"
        style={{ filter: "blur(10px)" }}
      />
    </motion.div>
  );
}
