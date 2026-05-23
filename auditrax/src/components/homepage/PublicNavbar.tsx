"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";
import { CircleUserRound, Menu, Shield, X, House  } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";

import {
  getSessionUser,
  isAuthenticated as isSessionAuthenticated,
  signOutSession,
} from "@/lib/session-state";

type PublicPageKey =
  | "home"
  | "dashboard"
  | "standards"
  | "contact"
  | "subscription"
  | "about";

type NavbarUser = {
  id?: string;
  name?: string;
  email?: string;
  initials?: string;
  avatarUrl?: string;
  role?: "owner" | "admin" | "auditor" | "viewer" | "member";
  onboardingComplete?: boolean;
};

type SessionNavbarUser = {
  id?: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string;
  onboardingComplete?: boolean;
};

function normalizeRole(role?: string): NavbarUser["role"] {
  const normalized = String(role ?? "").trim().toLowerCase();
  if (
    normalized === "owner" ||
    normalized === "admin" ||
    normalized === "auditor" ||
    normalized === "viewer" ||
    normalized === "member"
  ) {
    return normalized;
  }
  return undefined;
}

type PublicNavbarProps = {
  activePage?: PublicPageKey;
  isAuthenticated?: boolean;
  user?: NavbarUser;
  onSignOut?: () => void;
};

function deriveActivePage(pathname: string): PublicPageKey {
  if (pathname === "/") return "home";
  if (pathname.startsWith("/app/dashboard") || pathname.startsWith("/dashboard")) return "dashboard";
  if (pathname.startsWith("/app/standards") || pathname.startsWith("/standards")) return "standards";
  if (pathname.startsWith("/app/subscription") || pathname.startsWith("/subscription")) return "subscription";
  if (pathname.startsWith("/app/contact") || pathname.startsWith("/contact")) return "contact";
  if (pathname.startsWith("/app/about") || pathname.startsWith("/about")) return "about";
  return "home";
}

function deriveInitials(user?: NavbarUser | null) {
  const provided = String(user?.initials ?? "").trim().toUpperCase();
  if (provided) return provided.slice(0, 2);

  const fullName = String(user?.name ?? "").trim();
  if (fullName) {
    const words = fullName.split(/\s+/).filter(Boolean);
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return `${words[0][0] ?? ""}${words[1][0] ?? ""}`.toUpperCase();
  }

  const email = String(user?.email ?? "").trim();
  if (email.includes("@")) return email.split("@")[0].slice(0, 2).toUpperCase();
  return "AU";
}

export function PublicNavbar({
  activePage,
  isAuthenticated,
  user,
  onSignOut,
}: PublicNavbarProps = {}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: nextAuthSession, status } = useSession();
  const prefersReducedMotion = useReducedMotion();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [sessionAuthenticated, setSessionAuthenticated] = useState(false);
  const [sessionUser, setSessionUserState] = useState<NavbarUser | null>(null);

  const nextAuthSessionUser = nextAuthSession?.user as SessionNavbarUser | undefined;
  const nextAuthUser: NavbarUser | null = nextAuthSessionUser
    ? {
        id: nextAuthSessionUser.id,
        name: nextAuthSessionUser.name ?? undefined,
        email: nextAuthSessionUser.email ?? undefined,
        avatarUrl: nextAuthSessionUser.image ?? undefined,
        role: normalizeRole(nextAuthSessionUser.role),
        onboardingComplete: nextAuthSessionUser.onboardingComplete,
      }
    : null;
  const resolvedIsAuthenticated =
    isAuthenticated ?? (status === "authenticated" ? true : sessionAuthenticated);
  const resolvedUser = user ?? nextAuthUser ?? sessionUser ?? null;
  const userName = resolvedUser?.name?.trim() || "Auditrax User";
  const userEmail = resolvedUser?.email?.trim() || "No email added";
  const dashboardHref = resolvedIsAuthenticated
    ? "/app/dashboard"
    : "/login?redirect=/app/dashboard";
  const resolvedActive = activePage ?? deriveActivePage(pathname);

  const navLinks: Array<{ key: PublicPageKey; label: string; href: string }> = useMemo(
    () => [
      { key: "home", label: "Home", href: "/" },
      { key: "standards", label: "Standards", href: "/standards" },
      { key: "subscription", label: "Subscription", href: "/subscription" },
      { key: "contact", label: "Contact", href: "/contact" },
      { key: "about", label: "About", href: "/about" },
    ],
    [dashboardHref]
  );

  useEffect(() => {
    if (typeof window === "undefined") return;

    const syncFromSession = () => {
      const storedUser = getSessionUser();
      setSessionAuthenticated(isSessionAuthenticated());
      setSessionUserState(
        storedUser
          ? {
              ...storedUser,
              role: normalizeRole(storedUser.role),
            }
          : null
      );
    };

    syncFromSession();
    window.addEventListener("storage", syncFromSession);
    window.addEventListener("focus", syncFromSession);

    return () => {
      window.removeEventListener("storage", syncFromSession);
      window.removeEventListener("focus", syncFromSession);
    };
  }, []);

  async function handleSignOut() {
    if (onSignOut) await Promise.resolve(onSignOut());
    signOutSession();

    setSessionAuthenticated(false);
    setSessionUserState(null);
    setIsMenuOpen(false);
    await signOut({ redirect: false });
    router.replace("/");
    router.refresh();
  }

  return (
    <motion.header
      initial={{ opacity: 0, y: -14, filter: "blur(8px)" }}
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
          {resolvedIsAuthenticated ? (
            <>
              

              <details className="relative">
                <summary
                  className="profile-button flex h-[42px] w-[42px] cursor-pointer list-none items-center justify-center overflow-hidden rounded-full border border-[rgba(186,215,247,0.18)] text-[13px] font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.10),0_10px_24px_rgba(2,6,23,0.24)] transition hover:border-[rgba(96,165,250,0.34)] hover:bg-[rgba(255,255,255,0.10)]"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(15, 23, 42, 0.72), rgba(6, 17, 31, 0.62))",
                  }}
                >
                  {resolvedUser?.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <CircleUserRound className="size-5 text-[#D8ECF8]" aria-hidden="true" />
                  ) : (
                    <CircleUserRound className="size-5 text-[#D8ECF8]" aria-hidden="true" />
                  )}
                </summary>
                 
                <div className="absolute right-0 z-50 mt-2 w-64 rounded-2xl border border-[rgba(186,215,247,0.16)] bg-[rgba(6,17,31,0.94)] p-2 text-[#E2E8F0] shadow-[0_18px_36px_rgba(2,6,23,0.38)] backdrop-blur-xl">
                  <div className="rounded-xl border border-[rgba(186,215,247,0.12)] bg-[rgba(255,255,255,0.04)] px-3 py-2">
                    <p className="truncate text-sm font-semibold text-white">{userName}</p>
                    <p className="truncate text-xs text-[rgba(226,232,240,0.72)]">{userEmail}</p>
                  </div>
                  <div className="mt-2 grid gap-1">
                    <Link href="/app/dashboard" className="rounded-lg px-3 py-2 text-sm hover:bg-white/10">
                      Dashboard
                    </Link>
                    <Link href="/app/settings" className="rounded-lg px-3 py-2 text-sm hover:bg-white/10">
                      Settings
                    </Link>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="rounded-lg px-3 py-2 text-left text-sm hover:bg-white/10"
                    >
                      Sign out
                    </button>
                  </div>
                </div>
              </details>
              <Link
                  href="/dashboard"
                  aria-label="Go to dashboard"
                  className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-[14px] border border-[rgba(186,215,247,0.14)] bg-[rgba(255,255,255,0.045)] text-[#D8ECF8] transition hover:border-[rgba(186,215,247,0.24)] hover:bg-[rgba(255,255,255,0.08)] hover:text-white"
                >
                  <House className="size-5" aria-hidden="true" />
                </Link>

              <button
                type="button"
                onClick={handleSignOut}
                className="signout-button inline-flex h-[42px] items-center rounded-[14px] border border-[rgba(186,215,247,0.14)] bg-[rgba(255,255,255,0.045)] px-[18px] text-sm font-semibold text-[#D8ECF8] transition hover:border-[rgba(186,215,247,0.24)] hover:bg-[rgba(255,255,255,0.08)] hover:text-white"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex h-11 items-center rounded-[14px] border border-[rgba(186,215,247,0.14)] bg-[rgba(255,255,255,0.045)] px-5 text-sm font-semibold text-[#D8ECF8] transition hover:border-[rgba(186,215,247,0.24)] hover:bg-[rgba(255,255,255,0.07)]"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="inline-flex h-11 items-center rounded-[14px] bg-[linear-gradient(135deg,#22D3EE,#2563EB)] px-5 text-sm font-bold text-[#020617] shadow-[0_14px_30px_rgba(34,211,238,0.22),inset_0_1px_0_rgba(255,255,255,0.22)] transition hover:-translate-y-px"
              >
                Get started -&gt;
              </Link>
            </>
          )}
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
            {resolvedIsAuthenticated ? (
              <div className="mb-3 flex items-center gap-3 rounded-xl border border-[rgba(186,215,247,0.14)] bg-white/5 px-3 py-2">
                <span
                  className="grid h-10 w-10 place-items-center overflow-hidden rounded-full border border-[rgba(186,215,247,0.18)] text-xs font-bold text-white"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(15, 23, 42, 0.72), rgba(6, 17, 31, 0.62))",
                  }}
                >
                  {resolvedUser?.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <CircleUserRound className="size-5 text-[#D8ECF8]" aria-hidden="true" />
                  ) : (
                    <CircleUserRound className="size-5 text-[#D8ECF8]" aria-hidden="true" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">{userName}</p>
                  <p className="truncate text-xs text-[rgba(226,232,240,0.72)]">{userEmail}</p>
                </div>
              </div>
            ) : null}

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

            {resolvedIsAuthenticated ? (
              <div className="mt-3 grid gap-2">
                <Link
                  href="/app/settings"
                  onClick={() => setIsMenuOpen(false)}
                  className="inline-flex h-11 w-full items-center justify-center rounded-[14px] border border-[rgba(186,215,247,0.14)] bg-[rgba(255,255,255,0.045)] px-5 text-sm font-semibold text-[#D8ECF8]"
                >
                  Profile / Settings
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex h-11 w-full items-center justify-center rounded-[14px] border border-[rgba(186,215,247,0.14)] bg-[rgba(255,255,255,0.045)] px-5 text-sm font-semibold text-[#D8ECF8]"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="mt-3 grid gap-2">
                <Link
                  href="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="inline-flex h-11 w-full items-center justify-center rounded-[14px] border border-[rgba(186,215,247,0.14)] bg-[rgba(255,255,255,0.045)] px-5 text-sm font-semibold text-[#D8ECF8]"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setIsMenuOpen(false)}
                  className="inline-flex h-11 w-full items-center justify-center rounded-[14px] bg-[linear-gradient(135deg,#22D3EE,#2563EB)] px-6 text-sm font-bold text-[#020617]"
                >
                  Get started -&gt;
                </Link>
              </div>
            )}
          </div>
        ) : null}
      </nav>
    </motion.header>
  );
}
