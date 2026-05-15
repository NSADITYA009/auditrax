"use client";

import Link from "next/link";
import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/cn";

type NavigationItem = {
  id: number;
  label: string;
  subMenus?: {
    title: string;
    items: {
      label: string;
      description: string;
      icon: React.ElementType;
      href?: string;
      onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
    }[];
  }[];
  href?: string;
  link?: string;
  onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
};

type Props = {
  navItems: NavigationItem[];
  className?: string;
  menuClassName?: string;
  tone?: "dark" | "light";
};

export function DropdownNavigation({ navItems, className, menuClassName, tone = "light" }: Props) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [isHover, setIsHover] = useState<number | null>(null);
  const reduceMotion = useReducedMotion();
  const isDark = tone === "dark";

  function handleHover(menuLabel: string | null) {
    setOpenMenu(menuLabel);
  }

  return (
    <nav className={cn("relative flex items-center justify-center", className)} aria-label="Primary navigation">
      <ul className="relative flex items-center gap-1">
        {navItems.map((navItem) => {
          const href = navItem.href ?? navItem.link ?? "#";
          const hasSubMenus = Boolean(navItem.subMenus?.length);

          return (
            <li
              key={navItem.label}
              className="relative"
              onMouseEnter={() => handleHover(hasSubMenus ? navItem.label : null)}
              onMouseLeave={() => handleHover(null)}
            >
              <Link
                href={href}
                onClick={navItem.onClick}
                className={cn(
                  "group relative flex cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors duration-300",
                  isDark ? "text-white/68 hover:text-white" : "text-[var(--color-muted)] hover:text-[var(--color-foreground)]"
                )}
                onMouseEnter={() => setIsHover(navItem.id)}
                onMouseLeave={() => setIsHover(null)}
              >
                {(isHover === navItem.id || openMenu === navItem.label) && (
                  <motion.span
                    layoutId={isDark ? "auditrax-dark-nav-hover" : "auditrax-light-nav-hover"}
                    className={cn(
                      "absolute inset-0 rounded-full",
                      isDark ? "bg-white/10" : "bg-[rgba(37,99,235,0.08)]"
                    )}
                    transition={reduceMotion ? { duration: 0 } : { duration: 0.22, ease: "easeOut" }}
                  />
                )}
                <span className="relative z-10">{navItem.label}</span>
                {hasSubMenus ? (
                  <ChevronDown
                    className={cn(
                      "relative z-10 size-4 transition-transform duration-300",
                      openMenu === navItem.label ? "rotate-180" : ""
                    )}
                    aria-hidden="true"
                  />
                ) : null}
              </Link>

              <AnimatePresence>
                {openMenu === navItem.label && hasSubMenus ? (
                  <div className="absolute left-1/2 top-full z-50 pt-3 -translate-x-1/2">
                    <motion.div
                      initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                      className={cn(
                        "w-max overflow-hidden rounded-[22px] border p-4 shadow-[0_24px_80px_rgba(15,23,42,0.18)] backdrop-blur-2xl",
                        isDark
                          ? "border-white/12 bg-[#07111f]/88 text-white"
                          : "border-[var(--color-border)] bg-white/82 text-[var(--color-foreground)]",
                        menuClassName
                      )}
                    >
                      <div className="flex gap-8 overflow-hidden">
                        {navItem.subMenus?.map((sub) => (
                          <motion.div layout className="min-w-56" key={sub.title}>
                            <h3 className={cn("mb-4 text-xs font-semibold uppercase tracking-[0.16em]", isDark ? "text-white/46" : "text-[var(--color-muted)]")}>
                              {sub.title}
                            </h3>
                            <ul className="flex flex-col gap-3">
                              {sub.items.map((item) => {
                                const Icon = item.icon;
                                return (
                                  <li key={item.label}>
                                    <Link
                                      href={item.href ?? "#"}
                                      onClick={item.onClick}
                                      className={cn(
                                        "group flex items-start gap-3 rounded-2xl p-2.5 transition-colors duration-300",
                                        isDark ? "hover:bg-white/8" : "hover:bg-white/70"
                                      )}
                                    >
                                      <span
                                        className={cn(
                                          "flex size-10 shrink-0 items-center justify-center rounded-xl border transition-colors duration-300",
                                          isDark
                                            ? "border-white/12 bg-white/6 text-white/78 group-hover:bg-white/12 group-hover:text-white"
                                            : "border-[var(--color-border)] bg-white/64 text-[var(--color-accent)] group-hover:bg-white"
                                        )}
                                      >
                                        <Icon className="size-5" aria-hidden="true" />
                                      </span>
                                      <span className="w-max leading-5">
                                        <span className={cn("block text-sm font-semibold", isDark ? "text-white" : "text-[var(--color-foreground)]")}>
                                          {item.label}
                                        </span>
                                        <span className={cn("block max-w-64 text-xs transition-colors duration-300", isDark ? "text-white/52 group-hover:text-white/72" : "text-[var(--color-muted)] group-hover:text-[var(--color-foreground)]")}>
                                          {item.description}
                                        </span>
                                      </span>
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  </div>
                ) : null}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
