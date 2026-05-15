"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Shield, X } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";

type PublicPageKey = "home" | "dashboard" | "standards" | "contact" | "subscription";

type PublicNavbarProps = {
  activePage?: PublicPageKey;
};

const navLinks: Array<{ key: PublicPageKey; label: string; href: string }> = [
  { key: "home", label: "Home", href: "/" },
  { key: "dashboard", label: "Dashboard", href: "/app/dashboard" },
  { key: "standards", label: "Standards", href: "/app/standards" },
  { key: "contact", label: "Contact", href: "/app/contact" },
  { key: "subscription", label: "Subscription", href: "/app/subscription" },
];

function deriveActivePage(pathname: string): PublicPageKey {
  if (pathname === "/") return "home";
  if (pathname.startsWith("/app/dashboard") || pathname.startsWith("/dashboard")) return "dashboard";
  if (pathname.startsWith("/app/standards") || pathname.startsWith("/standards")) return "standards";
  if (pathname.startsWith("/app/contact") || pathname.startsWith("/contact")) return "contact";
  if (pathname.startsWith("/app/subscription") || pathname.startsWith("/subscription")) return "subscription";
  return "home";
}

export function PublicNavbar({ activePage }: PublicNavbarProps = {}) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const resolvedActive = activePage ?? deriveActivePage(pathname);

  return (
    <motion.header
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -14, filter: "blur(8px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: prefersReducedMotion ? 0.2 : 0.62, ease: [0.22, 1, 0.36, 1], delay: 0.05 }}
      className="public-navbar-wrapper pointer-events-none fixed inset-x-0 top-5 z-50 flex justify-center"
    >
      <nav
        aria-label="Main navigation"
        className="public-navbar relative pointer-events-auto grid h-[72px] w-[min(1440px,calc(100%-48px))] grid-cols-[auto_1fr_auto] items-center rounded-[26px] border border-[rgba(186,215,247,0.16)] px-7 text-white shadow-[0_18px_44px_rgba(2,6,23,0.34),inset_0_1px_0_rgba(255,255,255,0.10),inset_0_-1px_0_rgba(186,215,247,0.06)] backdrop-blur-[28px] [background:linear-gradient(135deg,rgba(5,6,15,0.88),rgba(6,17,31,0.78),rgba(11,27,53,0.68))]"
      >
        <span
          className="pointer-events-none absolute left-6 right-6 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(216,236,248,0.24),transparent)]"
          aria-hidden="true"
        />

        <Link href="/" className="relative z-10 flex items-center gap-3 text-[22px] font-extrabold tracking-[-0.03em] text-white">
          <span className="grid size-[42px] place-items-center rounded-[14px] border border-[rgba(186,215,247,0.24)] bg-[linear-gradient(135deg,rgba(34,211,238,0.24),rgba(37,99,235,0.45))] text-[#D8ECF8] shadow-[0_10px_28px_rgba(37,99,235,0.24),inset_0_1px_0_rgba(255,255,255,0.2)]">
            <Shield className="size-5" aria-hidden="true" />
          </span>
          <span className="hidden sm:block">Auditrax</span>
        </Link>

        <div className="hidden items-center justify-center gap-2 xl:flex">
          {navLinks.map((link) => {
            const active = resolvedActive === link.key;
            return (
              <Link
                key={link.key}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex h-9 items-center rounded-full px-3.5 text-[13px] font-semibold tracking-[-0.01em] transition-all ${
                  active
                    ? "border border-[rgba(96,165,250,0.32)] bg-[rgba(37,99,235,0.24)] text-white shadow-[0_8px_22px_rgba(37,99,235,0.22),inset_0_1px_0_rgba(255,255,255,0.14)]"
                    : "text-[rgba(226,232,240,0.78)] hover:bg-[rgba(255,255,255,0.07)] hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="hidden items-center gap-3 xl:flex">
          <Link
            href="/login"
            className="inline-flex h-11 items-center rounded-[14px] border border-[rgba(186,215,247,0.14)] bg-[rgba(255,255,255,0.045)] px-5 text-sm font-semibold text-[#D8ECF8] transition hover:border-[rgba(186,215,247,0.24)] hover:bg-[rgba(255,255,255,0.07)]"
          >
            Sign in
          </Link>
          <Link
            href="/app/dashboard"
            className="inline-flex h-11 items-center rounded-[14px] bg-[linear-gradient(135deg,#22D3EE,#2563EB)] px-5 text-sm font-bold text-[#020617] shadow-[0_14px_30px_rgba(34,211,238,0.22),inset_0_1px_0_rgba(255,255,255,0.22)] transition hover:-translate-y-px"
          >
            Get started -&gt;
          </Link>
        </div>

        <button
          type="button"
          className="relative z-10 ml-auto grid size-10 place-items-center rounded-xl border border-white/16 bg-[rgba(255,255,255,0.05)] text-[#CBD5E1] transition-colors hover:bg-[rgba(255,255,255,0.12)] hover:text-white xl:hidden"
          onClick={() => setIsMenuOpen((value) => !value)}
          aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>

        {isMenuOpen ? (
          <div className="mobile-nav-menu absolute inset-x-0 top-[calc(100%+10px)] z-50 rounded-[22px] border border-[rgba(148,163,184,0.22)] bg-[rgba(6,17,31,0.88)] p-4 shadow-[0_18px_44px_rgba(2,6,23,0.34)] backdrop-blur-[24px] xl:hidden">
            <div className="grid gap-1.5">
              {navLinks.map((link) => {
                const active = resolvedActive === link.key;
                return (
                  <Link
                    key={link.key}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setIsMenuOpen(false)}
                    className={`rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                      active
                        ? "border border-[rgba(96,165,250,0.32)] bg-[rgba(37,99,235,0.24)] text-white"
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
                className="inline-flex h-11 w-full items-center justify-center rounded-[14px] border border-[rgba(186,215,247,0.14)] bg-[rgba(255,255,255,0.045)] px-5 text-sm font-semibold text-[#D8ECF8]"
              >
                Sign in
              </Link>
              <Link
                href="/app/dashboard"
                onClick={() => setIsMenuOpen(false)}
                className="inline-flex h-11 w-full items-center justify-center rounded-[14px] bg-[linear-gradient(135deg,#22D3EE,#2563EB)] px-6 text-sm font-bold text-[#020617]"
              >
                Get started -&gt;
              </Link>
            </div>
          </div>
        ) : null}
      </nav>
    </motion.header>
  );
}
