"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Shield, X } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";

import { isAuthenticated } from "@/lib/session-state";

const baseLinks = [
  { key: "home", label: "Home" },
  { key: "dashboard", label: "Dashboard" },
  { key: "standards", label: "Standards" },
  { key: "contact", label: "Contact" },
  { key: "subscription", label: "Subscription" },
];

function deriveActivePage(pathname) {
  if (pathname === "/") return "home";
  if (pathname === "/standards") return "standards";
  if (pathname === "/contact") return "contact";
  if (pathname === "/subscription") return "subscription";
  if (pathname === "/dashboard") return "dashboard";
  return undefined;
}

export function PublicNavbar({ activePage, isAuthenticated: isAuthenticatedOverride } = {}) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [sessionAuthed, setSessionAuthed] = useState(false);
  const [introComplete, setIntroComplete] = useState(pathname !== "/");
  const isHomepage = pathname === "/";

  useEffect(() => {
    if (typeof isAuthenticatedOverride === "boolean") return;
    setSessionAuthed(isAuthenticated());
  }, [isAuthenticatedOverride]);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isHomepage) {
      setIntroComplete(true);
      return;
    }

    if (typeof window === "undefined") return;
    const markComplete = () => setIntroComplete(true);

    if (window.__auditraxStartupComplete) {
      markComplete();
      return;
    }

    const fallbackTimer = window.setTimeout(markComplete, 2600);
    window.addEventListener("auditrax:startup-complete", markComplete, { once: true });

    return () => {
      window.clearTimeout(fallbackTimer);
      window.removeEventListener("auditrax:startup-complete", markComplete);
    };
  }, [isHomepage]);

  const isAuthed =
    typeof isAuthenticatedOverride === "boolean"
      ? isAuthenticatedOverride
      : sessionAuthed;

  const dashboardHref = isAuthed
    ? "/app/dashboard"
    : "/login?next=/app/dashboard&reason=dashboard";

  const standardsHref = pathname === "/" ? "#supported-standards" : "/standards";

  const navLinks = useMemo(
    () =>
      baseLinks.map((link) => {
        if (link.key === "dashboard") return { ...link, href: dashboardHref };
        if (link.key === "standards") return { ...link, href: standardsHref };
        if (link.key === "home") return { ...link, href: "/" };
        if (link.key === "contact") return { ...link, href: "/contact" };
        return { ...link, href: "/subscription" };
      }),
    [dashboardHref, standardsHref]
  );

  const resolvedActivePage = activePage ?? deriveActivePage(pathname);

  return (
    <motion.header
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -14, filter: "blur(8px)" }}
      animate={
        introComplete
          ? { opacity: 1, y: 0, filter: "blur(0px)" }
          : { opacity: 0 }
      }
      transition={{
        duration: prefersReducedMotion ? 0.15 : 0.62,
        ease: [0.22, 1, 0.36, 1],
        delay: 0.05,
      }}
      className="public-navbar-wrapper pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center sm:top-5"
    >
      <nav
        aria-label="Main navigation"
        className="public-navbar relative pointer-events-auto flex h-16 w-[calc(100%-24px)] max-w-[1440px] items-center justify-between rounded-[20px] border border-[rgba(186,215,247,0.16)] bg-[linear-gradient(135deg,rgba(6,17,31,0.78),rgba(15,23,42,0.62))] px-4 text-white shadow-[0_18px_44px_rgba(2,6,23,0.34),inset_0_1px_1px_rgba(216,236,248,0.14),inset_0_-1px_0_rgba(255,255,255,0.04)] backdrop-blur-[26px] sm:h-[72px] sm:w-[min(1440px,calc(100%-48px))] sm:rounded-[26px] sm:px-7"
      >
        <span
          className="pointer-events-none absolute left-6 right-6 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.38),transparent)] opacity-75"
          aria-hidden="true"
        />

        <Link
          href="/"
          className="group relative z-10 flex items-center gap-3 text-[22px] font-bold tracking-[-0.03em] text-white"
        >
          <span className="grid size-9 place-items-center rounded-[14px] border border-[rgba(147,197,253,0.32)] bg-[linear-gradient(135deg,rgba(37,99,235,0.95),rgba(30,64,175,0.8))] text-[#dbeafe] shadow-[0_10px_28px_rgba(37,99,235,0.24),inset_0_1px_0_rgba(255,255,255,0.2)] sm:size-[42px]">
            <Shield className="size-4 sm:size-5" aria-hidden="true" />
          </span>
          <span className="hidden sm:block">Auditrax</span>
        </Link>

        <div className="hidden items-center gap-2 lg:flex">
          {navLinks.map((link) => {
            const isActive = resolvedActivePage === link.key;
            return (
              <Link
                key={link.key}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={`rounded-full px-4 py-2 text-sm font-semibold tracking-[0.04em] transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[rgba(96,165,250,0.85)] ${
                  isActive
                    ? "border border-[rgba(96,165,250,0.34)] bg-[rgba(37,99,235,0.22)] text-white shadow-[0_8px_22px_rgba(37,99,235,0.24),inset_0_1px_0_rgba(255,255,255,0.12)]"
                    : "text-[rgba(226,232,240,0.78)] hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <Link href="/login">
            <span className="inline-flex h-11 items-center justify-center rounded-full border border-[rgba(148,163,184,0.24)] bg-[rgba(255,255,255,0.05)] px-5 text-sm font-semibold text-[#f8fafc] backdrop-blur-[16px] transition-all hover:border-[rgba(203,213,225,0.36)] hover:bg-[rgba(255,255,255,0.09)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[rgba(96,165,250,0.85)]">
              Log in
            </span>
          </Link>

          <Link href="/contact">
            <span className="inline-flex h-11 items-center justify-center rounded-full bg-[linear-gradient(135deg,#2563EB,#1D4ED8)] px-6 text-sm font-semibold text-white shadow-[0_14px_30px_rgba(37,99,235,0.3),inset_0_1px_0_rgba(255,255,255,0.18)] transition-all hover:-translate-y-px hover:shadow-[0_18px_38px_rgba(37,99,235,0.36),inset_0_1px_0_rgba(255,255,255,0.22)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[rgba(96,165,250,0.85)]">
              Enquire for Demo
            </span>
          </Link>
        </div>

        <button
          type="button"
          className="relative z-10 grid size-10 place-items-center rounded-xl border border-white/16 bg-[rgba(255,255,255,0.05)] text-[#CBD5E1] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-colors hover:bg-[rgba(255,255,255,0.12)] hover:text-white lg:hidden"
          onClick={() => setIsMenuOpen((value) => !value)}
          aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>

        {isMenuOpen ? (
          <div className="mobile-nav-menu absolute inset-x-0 top-[calc(100%+10px)] z-50 rounded-[22px] border border-[rgba(148,163,184,0.22)] bg-[rgba(6,17,31,0.88)] p-4 shadow-[0_18px_44px_rgba(2,6,23,0.34)] backdrop-blur-[24px] lg:hidden">
            <div className="grid gap-1.5">
              {navLinks.map((link) => {
                const isActive = resolvedActivePage === link.key;
                return (
                  <Link
                    key={link.key}
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setIsMenuOpen(false)}
                    className={`rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[rgba(96,165,250,0.85)] ${
                      isActive
                        ? "bg-[rgba(37,99,235,0.22)] text-white"
                        : "text-[#cbd5e1] hover:bg-[rgba(255,255,255,0.08)] hover:text-white"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>

            <div className="mt-3 grid gap-2">
              <Link
                href="/login"
                onClick={() => setIsMenuOpen(false)}
                className="inline-flex h-11 w-full items-center justify-center rounded-full border border-[rgba(148,163,184,0.24)] bg-[rgba(255,255,255,0.05)] px-5 text-sm font-semibold text-[#f8fafc] backdrop-blur-[16px] transition-colors hover:bg-[rgba(255,255,255,0.09)]"
              >
                Log in
              </Link>

              <Link
                href="/contact"
                onClick={() => setIsMenuOpen(false)}
                className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[linear-gradient(135deg,#2563EB,#1D4ED8)] px-6 text-sm font-semibold text-white shadow-[0_14px_30px_rgba(37,99,235,0.3)] transition-all hover:-translate-y-px hover:shadow-[0_18px_38px_rgba(37,99,235,0.36)]"
              >
                Enquire for Demo
              </Link>
            </div>
          </div>
        ) : null}
      </nav>
    </motion.header>
  );
}
