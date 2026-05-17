"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { CircleUserRound, Crown, Menu, Moon, PanelLeftClose, PanelLeftOpen, Sun, X } from "lucide-react";

import { PageTransition } from "@/components/layout/PageTransition";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress";
import { cn } from "@/lib/cn";
import { getOrganisation } from "@/lib/services";
import { buildUserInitials, getSessionUser, signOutSession } from "@/lib/session-state";

const SIDEBAR_STORAGE_KEY = "auditrax-sidebar-collapsed";
const APP_BACKGROUND_STORAGE_KEY = "auditrax-app-background";

const navItems = [
  { href: "/app/dashboard", label: "Overview", icon: DashboardIcon },
  { href: "/app/evidence-hub", label: "Evidence Hub", icon: FolderIcon },
  { href: "/app/assessments", label: "Assessments", icon: ClipboardIcon },
  { href: "/app/organisation", label: "Organisation", icon: UsersIcon },
  { href: "/app/standards", label: "Standards", icon: ShieldIcon, locked: true },
  { href: "/app/reports", label: "Reports", icon: ChartIcon, locked: true },
  { href: "/app/contact", label: "Support", icon: MailIcon, locked: true  },
  { href: "/app/settings", label: "Settings", icon: SettingsIcon },
];


const topNavItems = [
  { href: "/app/dashboard", label: "Dashboard" },
  { href: "/app/contact", label: "Support", locked: true },
];

function isActive(pathname, href) {
  if (href === "/app/assessments" && pathname.startsWith("/app/assessments/")) return true;
  if (href === "/app/evidence-hub" && pathname.startsWith("/app/evidence-hub/")) return true;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function SidebarIcon({ children, className }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">{children}</svg>;
}
function DashboardIcon(props) { return <SidebarIcon {...props}><path d="M4 5.5h6v6H4z" /><path d="M14 5.5h6v3.75h-6z" /><path d="M14 13h6v5.5h-6z" /><path d="M4 15.25h6v3.25H4z" /></SidebarIcon>; }
function ClipboardIcon(props) { return <SidebarIcon {...props}><path d="M9 4.5h6l1 2h2v13H6v-13h2z" /><path d="M9 10h6" /><path d="M9 14h4" /></SidebarIcon>; }
function FolderIcon(props) { return <SidebarIcon {...props}><path d="M3.5 7.5h6l1.75 2H20.5v8.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" /><path d="M3.5 7.5V6a2 2 0 0 1 2-2h4l1.75 2H18a2 2 0 0 1 2 2v1.5" /></SidebarIcon>; }
function ShieldIcon(props) { return <SidebarIcon {...props}><path d="M12 3.5 19 6v5.5c0 4.25-2.8 7.2-7 9-4.2-1.8-7-4.75-7-9V6z" /><path d="m9.5 12 1.7 1.7 3.6-4" /></SidebarIcon>; }
function UsersIcon(props) { return <SidebarIcon {...props}><path d="M16 19c0-2.2-1.8-4-4-4s-4 1.8-4 4" /><path d="M12 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6" /><path d="M19 18c-.2-1.6-1.25-2.9-2.7-3.45" /><path d="M16.5 5.5a2.5 2.5 0 0 1 0 5" /></SidebarIcon>; }
function ChartIcon(props) { return <SidebarIcon {...props}><path d="M4.5 19.5h15" /><path d="M7 16v-5" /><path d="M12 16V7" /><path d="M17 16v-8" /></SidebarIcon>; }
function SettingsIcon(props) { return <SidebarIcon {...props}><path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7" /><path d="M19.5 12a7.8 7.8 0 0 0-.1-1.15l2-1.5-2-3.45-2.35.95a8.3 8.3 0 0 0-2-1.15L14.7 3h-5.4l-.35 2.7a8.3 8.3 0 0 0-2 1.15L4.6 5.9l-2 3.45 2 1.5a7.8 7.8 0 0 0 0 2.3l-2 1.5 2 3.45 2.35-.95a8.3 8.3 0 0 0 2 1.15l.35 2.7h5.4l.35-2.7a8.3 8.3 0 0 0 2-1.15l2.35.95 2-3.45-2-1.5c.07-.38.1-.76.1-1.15" /></SidebarIcon>; }
function MailIcon(props) { return <SidebarIcon {...props}><path d="M4 6.5h16v11H4z" /><path d="m4 8 8 5.5L20 8" /></SidebarIcon>; }
function BellIcon() { return <SidebarIcon className="h-4 w-4"><path d="M18 16v-5a6 6 0 0 0-12 0v5l-1.5 2h15z" /><path d="M9.5 20a2.7 2.7 0 0 0 5 0" /></SidebarIcon>; }
function SearchIcon() { return <SidebarIcon className="h-4 w-4"><path d="m20 20-4.2-4.2" /><circle cx="11" cy="11" r="6" /></SidebarIcon>; }
function ChevronIcon() { return <SidebarIcon className="h-4 w-4"><path d="m6 9 6 6 6-6" /></SidebarIcon>; }
function BuildingIcon() { return <SidebarIcon className="h-4 w-4"><path d="M4 20h16" /><path d="M6 20V5h8v15" /><path d="M14 9h4v11" /><path d="M9 8h2" /><path d="M9 12h2" /><path d="M9 16h2" /></SidebarIcon>; }
function ExternalIcon() { return <SidebarIcon className="h-3.5 w-3.5"><path d="M7 7h10v10" /><path d="M17 7 7 17" /></SidebarIcon>; }

export function AppShell({ children }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [organisation, setOrganisation] = useState(null);
  const [hoveredSidebarHref, setHoveredSidebarHref] = useState(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [appBackground, setAppBackground] = useState("landing");

  useEffect(() => {
    getOrganisation().then(setOrganisation);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const stored = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
      if (stored === "true" || stored === "false") {
        setIsSidebarCollapsed(stored === "true");
        return;
      }

      if (window.matchMedia("(min-width: 1024px) and (max-width: 1280px)").matches) {
        setIsSidebarCollapsed(true);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const stored = window.localStorage.getItem(APP_BACKGROUND_STORAGE_KEY);
      setAppBackground(stored === "white" ? "white" : "landing");
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsMobileDrawerOpen(false), 0);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  function toggleSidebar() {
    setIsSidebarCollapsed((current) => {
      const next = !current;
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      return next;
    });
  }

  async function logout() {
    signOutSession();
    await signOut({ redirect: false });
    window.location.assign("/");
  }

  function toggleAppBackground() {
    setAppBackground((current) => {
      const next = current === "landing" ? "white" : "landing";
      window.localStorage.setItem(APP_BACKGROUND_STORAGE_KEY, next);
      return next;
    });
  }

  const topNavActiveLabel = pathname.startsWith("/app/dashboard")
    ? "Dashboard"
    : pathname.startsWith("/app/contact")
      ? "Contact"
      : pathname.startsWith("/app/subscription") || pathname.startsWith("/subscription")
          ? "Subscription"
          : "Dashboard";

  const desktopSidebarWidth = isSidebarCollapsed ? "76px" : "260px";
  const isLandingBackground = appBackground === "landing";
  const storedUser = getSessionUser();
  const currentUser = session?.user || storedUser || {};
  const profileName = currentUser.name || storedUser?.name || "Auditrax User";
  const profileEmail = currentUser.email || storedUser?.email || "";
  const profileRole = String(currentUser.role || storedUser?.role || "member").trim().toLowerCase();
  const profileRoleLabel = profileRole ? profileRole.charAt(0).toUpperCase() + profileRole.slice(1) : "Member";
  const profileImage = currentUser.image || storedUser?.avatarUrl || "";
  const workspaceName = organisation?.name || "Audit Sandbox";

  return (
    <div
      className={cn(
        "app-shell min-h-screen w-full overflow-x-clip text-[var(--color-foreground)]",
        isLandingBackground ? "app-shell-landing-bg" : "app-shell-white-bg"
      )}
    >
      <div
        className="min-h-screen w-full lg:grid lg:transition-[grid-template-columns] lg:duration-[240ms] lg:ease-out"
        style={{ gridTemplateColumns: `${desktopSidebarWidth} minmax(0,1fr)` }}
      >
        <aside className="relative hidden border-r border-[rgba(148,163,184,0.16)] bg-[rgba(3,12,28,0.92)] px-3 py-5 text-[rgba(226,232,240,0.82)] shadow-[20px_0_70px_rgba(3,12,28,0.18)] backdrop-blur-2xl lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:transition-all lg:duration-[240ms] lg:ease-out">
          <div className={cn("mb-5 flex items-center", isSidebarCollapsed ? "justify-center" : "justify-between px-2")}>
            <Link
              href="/app/dashboard"
              className={cn("flex items-center gap-3 text-lg font-semibold text-white", isSidebarCollapsed ? "justify-center" : "")}
              aria-label="Auditrax home"
            >
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-dark text-sm font-bold text-[var(--color-sidebar)]">
                A
              </span>
              <span
                className={cn(
                  "origin-left whitespace-nowrap text-lg transition-all duration-150",
                  isSidebarCollapsed ? "w-0 scale-95 opacity-0" : "w-auto scale-100 opacity-100"
                )}
              >
                Auditrax
              </span>
            </Link>
            {!isSidebarCollapsed ? (
              <SidebarToggleButton collapsed={isSidebarCollapsed} onToggle={toggleSidebar} />
            ) : null}
          </div>

          {isSidebarCollapsed ? (
            <div className="mb-4 flex justify-center">
              <SidebarToggleButton collapsed={isSidebarCollapsed} onToggle={toggleSidebar} />
            </div>
          ) : null}

          <nav className={cn("space-y-2", isSidebarCollapsed ? "px-0" : "px-1")}>
            {navItems.map((item) => (
              <SidebarLink
                key={item.href}
                item={item}
                active={isActive(pathname, item.href)}
                hovered={hoveredSidebarHref === item.href}
                onHover={setHoveredSidebarHref}
                collapsed={isSidebarCollapsed}
              />
            ))}
          </nav>

          <div className="mt-auto space-y-3">
            {isSidebarCollapsed ? (
              <div className="flex justify-center">
                <TooltipWrapper label={`Current plan: ${organisation?.currentPlan ?? "Pro"}`}>
                  <Link
                    href="/subscription"
                    aria-label={`Current plan: ${organisation?.currentPlan ?? "Pro"}`}
                    className="grid h-10 w-10 place-items-center rounded-xl border border-[rgba(148,163,184,0.18)] bg-[rgba(255,255,255,0.08)] text-[rgba(226,232,240,0.86)] transition hover:bg-[rgba(255,255,255,0.14)] hover:text-white"
                  >
                    <Crown className="size-4" />
                  </Link>
                </TooltipWrapper>
              </div>
            ) : (
              <div className="glass-dark flex flex-col gap-4 rounded-[var(--radius-md)] p-4 transition-opacity duration-150">
                <div>
                  <p className="text-xs font-semibold text-[rgba(226,232,240,0.82)]">Current Plan</p>
                  <p className="mt-2 text-sm font-semibold text-white">{organisation?.currentPlan ?? "Pro"}</p>
                  {/* <p className="mt-2 text-xs text-[rgba(203,213,225,0.72)]">Renews on 24 May 2026</p> */}
                </div>
                {/* <div className="flex flex-col gap-3">
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-[rgba(226,232,240,0.82)]"><span>Evidence Storage</span></div>
                    <ProgressBar value={48.7} className="mt-2 bg-white/10" />
                    <p className="mt-2 text-right text-xs font-semibold text-[rgba(226,232,240,0.82)]">48.7 GB / 100 GB</p>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-[rgba(226,232,240,0.82)]"><span>Users</span></div>
                    <ProgressBar value={60} className="mt-2 bg-white/10" />
                    <p className="mt-2 text-right text-xs font-semibold text-[rgba(226,232,240,0.82)]">6 / 10</p>
                  </div>
                </div> */}
                {/* <Link href="/subscription">
                  <Button variant="secondary" size="sm" className="w-full border-white/10 bg-white/10 text-white hover:bg-white/15">
                    Manage Subscription
                    <ExternalIcon />
                  </Button>
                </Link> */}
              </div>
            )}

            <div className={cn("flex items-center", isSidebarCollapsed ? "justify-center" : "rounded-xl border border-[rgba(148,163,184,0.16)] bg-[rgba(255,255,255,0.07)] px-3 py-2")}>
                <TooltipWrapper label={profileName}>
                  <button
                    type="button"
                    aria-label={`${profileName} profile`}
                    className={cn("group flex items-center gap-2 text-left", isSidebarCollapsed ? "justify-center" : "w-full")}
                  >
                  <span className="grid size-9 place-items-center overflow-hidden rounded-full border border-[rgba(148,163,184,0.22)] bg-[rgba(255,255,255,0.10)] text-sm font-bold text-white">
                    {profileImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={profileImage} alt={profileName} className="h-full w-full object-cover" />
                    ) : (
                      <CircleUserRound className="size-5 text-white" aria-hidden="true" />
                    )}
                  </span>
                  {!isSidebarCollapsed ? (
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-semibold text-white">{profileName}</span>
                      <span className="block truncate text-[11px] text-[rgba(203,213,225,0.76)]">{profileRoleLabel}</span>
                    </span>
                  ) : null}
                </button>
              </TooltipWrapper>
            </div>
          </div>
        </aside>

        <div className="app-main flex min-h-screen w-full min-w-0 flex-col overflow-x-hidden">
          <header className="app-top-navbar sticky top-0 z-50">
            <div className="app-top-navbar-inner">
              <div className="app-navbar-left">
                <button
                  type="button"
                  aria-label="Open navigation menu"
                  onClick={() => setIsMobileDrawerOpen(true)}
                  className="grid h-10 w-10 place-items-center rounded-[10px] border border-[rgba(255,255,255,0.14)] bg-[rgba(255,255,255,0.08)] text-[#CBD5E1] transition hover:bg-[rgba(255,255,255,0.12)] hover:text-white lg:hidden"
                >
                  <Menu className="size-5" />
                </button>

                <button className="workspace-selector" type="button">
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="grid size-6 shrink-0 place-items-center rounded-md bg-[rgba(37,99,235,0.2)] text-blue-200"><BuildingIcon /></span>
                    <span className="truncate">{workspaceName}</span>
                  </span>
                </button>
              </div>

              <nav className="app-navbar-center hidden xl:flex">
                {topNavItems.map((item) => {
                  const active = item.label === topNavActiveLabel;
                  const isLocked = item.locked;

                  if (isLocked) {
                    return (
                      <div
                        key={item.href}
                        aria-label={`${item.label} (Locked)`}
                        className={cn(
                          "app-nav-link",
                          active && "app-nav-link-active",
                          "cursor-not-allowed select-none opacity-50 grayscale"
                        )}
                        title={`${item.label} is coming soon`}
                      >
                        {item.label}
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "app-nav-link",
                        active && "app-nav-link-active"
                      )}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              <div className="app-navbar-right">
                <label className="search-bar hidden lg:flex">
                  <SearchIcon />
                  <input placeholder="Search controls, evidence, policies..." className="min-w-0 flex-1 bg-transparent text-sm text-[#F8FAFC] outline-none placeholder:text-[#94A3B8]" />
                  <span className="search-kbd">Cmd K</span>
                </label>
                <button
                  type="button"
                  className="nav-icon-button"
                  onClick={toggleAppBackground}
                  aria-label={isLandingBackground ? "Switch app background to white" : "Switch app background to landing page colour"}
                  title={isLandingBackground ? "Use white background" : "Use landing background"}
                >
                  {isLandingBackground ? <Sun className="size-4" aria-hidden="true" /> : <Moon className="size-4" aria-hidden="true" />}
                </button>
                {/* <button className="nav-icon-button relative" aria-label="Notifications">
                  <BellIcon />
                  <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-red-500 text-[10px] font-bold text-white">2</span>
                </button> */}
                <details className="relative">
                  <summary className="avatar-button flex cursor-pointer list-none items-center gap-2 text-sm font-medium">
                    <span className="avatar-chip grid size-7 place-items-center overflow-hidden rounded-full text-xs font-bold text-white">
                      {profileImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={profileImage} alt={profileName} className="h-full w-full object-cover" />
                      ) : (
                        <CircleUserRound className="size-4 text-white" aria-hidden="true" />
                      )}
                    </span>
                    <ChevronIcon />
                  </summary>
                  <div className="absolute right-0 mt-2 grid w-44 gap-1 rounded-[var(--radius-sm)] border border-[rgba(148,163,184,0.24)] bg-[rgba(6,17,31,0.92)] p-2 text-[#CBD5E1] shadow-[0_18px_36px_rgba(2,6,23,0.36)] backdrop-blur-2xl">
                    <div className="border-b border-white/10 px-2 py-1.5">
                      <p className="truncate text-sm font-semibold text-white">{profileName}</p>
                      <p className="truncate text-[11px] text-[rgba(203,213,225,0.76)]">{profileEmail || profileRoleLabel}</p>
                    </div>
                    <Link href="/app/settings" className="rounded px-2 py-1.5 text-sm hover:bg-white/10 hover:text-white">Profile</Link>
                    <Link href="/app/settings" className="rounded px-2 py-1.5 text-sm hover:bg-white/10 hover:text-white">Settings</Link>
                    <button className="rounded px-2 py-1.5 text-left text-sm hover:bg-white/10 hover:text-white" type="button" onClick={logout}>Logout</button>
                  </div>
                </details>
              </div>
            </div>
          </header>
          <main className="app-page-content min-h-[calc(100vh-56px)] w-full min-w-0 flex-1 px-4 pb-10 pt-7 md:px-8 md:pb-10 md:pt-7 xl:px-8 2xl:px-10">
            <AnimatePresence mode="wait" initial={false}>
              <PageTransition key={pathname}>
                {children}
              </PageTransition>
            </AnimatePresence>
          </main>
        </div>
      </div>

      <MobileSidebarDrawer
        open={isMobileDrawerOpen}
        onClose={() => setIsMobileDrawerOpen(false)}
        pathname={pathname}
        organisation={organisation}
        logout={logout}
      />
    </div>
  );
}

function SidebarToggleButton({ collapsed, onToggle }) {
  return (
    <button
      type="button"
      aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      onClick={onToggle}
      className="grid h-9 w-9 place-items-center rounded-[10px] border border-[rgba(255,255,255,0.14)] bg-[rgba(255,255,255,0.08)] text-[#CBD5E1] transition hover:bg-[rgba(255,255,255,0.12)] hover:text-white"
    >
      {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
    </button>
  );
}

function SidebarLink({ item, active, hovered, onHover, collapsed }) {
  const Icon = item.icon;
  const isLocked = item.locked;

  if (isLocked) {
    return (
      <div
        role="button"
        tabIndex={-1}
        aria-label={`${item.label} (Locked)`}
        title={collapsed ? item.label : undefined}
        onMouseEnter={() => onHover(null)}
        onMouseLeave={() => onHover(null)}
        className={cn(
          "group relative flex rounded-xl border text-sm font-medium transition-colors",
          collapsed ? "mx-auto h-11 w-11 items-center justify-center px-0 py-0" : "items-center gap-3 px-4 py-3",
          "border-white/10 text-[rgba(148,163,184,0.7)] cursor-not-allowed bg-white/0"
        )}
      >
        <span className="absolute inset-0 rounded-xl bg-[rgba(148,163,184,0.10)]" />

        <div className="relative z-10 flex items-center gap-2">
          <Icon className="h-4 w-4 shrink-0 text-[rgba(148,163,184,0.75)]" />
          {!collapsed ? (
            <span className="whitespace-nowrap">{item.label}</span>
          ) : null}
        </div>

        {!collapsed ? (
          <span className="relative z-10 ml-auto inline-flex items-center gap-1 rounded-full border border-[rgba(148,163,184,0.22)] bg-[rgba(148,163,184,0.10)] px-2 py-0.5 text-[10px] font-semibold text-[rgba(148,163,184,0.9)]">
            <span aria-hidden="true">🔒</span> Locked
          </span>
        ) : (
          <span className="pointer-events-none absolute left-[calc(100%+12px)] top-1/2 z-30 -translate-y-1/2 whitespace-nowrap rounded-md border border-[rgba(148,163,184,0.24)] bg-[rgba(6,17,31,0.94)] px-2 py-1 text-xs font-medium text-white opacity-0 shadow-[0_12px_30px_rgba(2,6,23,0.35)] transition-opacity duration-150 group-hover:opacity-100">
            🔒 {item.label} (Locked)
          </span>
        )}
      </div>
    );
  }

  return (
    <Link
      href={item.href}
      aria-label={item.label}
      title={collapsed ? item.label : undefined}
      onMouseEnter={() => onHover(item.href)}
      onMouseLeave={() => onHover(null)}
      className={cn(
        "group relative flex rounded-xl border text-sm font-medium transition-colors",
        collapsed ? "mx-auto h-11 w-11 items-center justify-center px-0 py-0" : "items-center gap-3 px-4 py-3",
        active ? "border-white/15 text-white shadow-sm" : "border-transparent text-[rgba(226,232,240,0.82)] hover:text-white"
      )}
    >
      {active ? (
        <motion.span
          layoutId={collapsed ? "auditrax-sidebar-active-collapsed" : "auditrax-sidebar-active-expanded"}
          className={cn("absolute inset-0 rounded-xl", collapsed ? "bg-[rgba(37,99,235,0.9)]" : "bg-[rgba(37,99,235,0.85)]")}
          transition={{ duration: 0.22, ease: "easeOut" }}
        />
      ) : hovered ? (
        <motion.span
          layoutId={collapsed ? "auditrax-sidebar-hover-collapsed" : "auditrax-sidebar-hover-expanded"}
          className="absolute inset-0 rounded-xl bg-[rgba(255,255,255,0.08)]"
          transition={{ duration: 0.18, ease: "easeOut" }}
        />
      ) : null}

      <Icon className={cn("relative z-10 h-4 w-4 shrink-0 transition-colors", active ? "text-white" : "text-[rgba(203,213,225,0.72)] group-hover:text-white")} />

      {!collapsed ? (
        <span className="relative z-10 whitespace-nowrap transition-opacity duration-150">{item.label}</span>
      ) : (
        <span className="pointer-events-none absolute left-[calc(100%+12px)] top-1/2 z-30 -translate-y-1/2 whitespace-nowrap rounded-md border border-[rgba(148,163,184,0.24)] bg-[rgba(6,17,31,0.94)] px-2 py-1 text-xs font-medium text-white opacity-0 shadow-[0_12px_30px_rgba(2,6,23,0.35)] transition-opacity duration-150 group-hover:opacity-100">
          {item.label}
        </span>
      )}
    </Link>
  );
}


function MobileSidebarDrawer({ open, onClose, pathname, organisation, logout }) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50 lg:hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={onClose}
            className="absolute inset-0 bg-[rgba(2,6,23,0.62)] backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: -24, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -24, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="relative h-full w-[280px] border-r border-[rgba(148,163,184,0.16)] bg-[rgba(3,12,28,0.96)] px-4 py-5 text-[rgba(226,232,240,0.82)] shadow-[20px_0_70px_rgba(3,12,28,0.28)] backdrop-blur-2xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <Link href="/app/dashboard" className="flex items-center gap-3 text-lg font-semibold text-white" onClick={onClose}>
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-sm font-bold text-[var(--color-sidebar)]">A</span>
                Auditrax
              </Link>
              <button
                type="button"
                aria-label="Close sidebar"
                onClick={onClose}
                className="grid h-9 w-9 place-items-center rounded-[10px] border border-[rgba(255,255,255,0.14)] bg-[rgba(255,255,255,0.08)] text-[#CBD5E1] transition hover:bg-[rgba(255,255,255,0.12)] hover:text-white"
              >
                <X className="size-4" />
              </button>
            </div>

            <nav className="space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(pathname, item.href);
                if (item.locked) {
                  return (
                    <div
                      key={item.href}
                      role="button"
                      tabIndex={-1}
                      aria-label={`${item.label} (Locked)`}
                      className={cn(
                        "group relative flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium transition-colors",
                        active ? "border-white/15 bg-[rgba(37,99,235,0.85)] text-white shadow-sm" : "border-white/10 bg-white/[0.02] text-[rgba(148,163,184,0.85)]",
                        "cursor-not-allowed"
                      )}
                      title={item.label}
                    >
                      <Icon className={cn("h-4 w-4 shrink-0", "text-[rgba(148,163,184,0.85)]")} />
                      <span className="min-w-0 truncate">{item.label}</span>
                      <span className="ml-auto inline-flex items-center gap-1 rounded-full border border-[rgba(148,163,184,0.22)] bg-[rgba(148,163,184,0.10)] px-2 py-0.5 text-[10px] font-semibold text-[rgba(148,163,184,0.95)]">
                        🔒 Locked
                      </span>
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium transition-colors",
                      active ? "border-white/15 bg-[rgba(37,99,235,0.85)] text-white shadow-sm" : "border-transparent text-[rgba(226,232,240,0.82)] hover:bg-[rgba(255,255,255,0.08)] hover:text-white"
                    )}
                  >
                    <Icon className={cn("h-4 w-4 shrink-0", active ? "text-white" : "text-[rgba(203,213,225,0.72)]")} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="glass-dark mt-5 flex flex-col gap-4 rounded-[var(--radius-md)] p-4">
              <div>
                <p className="text-xs font-semibold text-[rgba(226,232,240,0.82)]">Current Plan</p>
                <p className="mt-2 text-sm font-semibold text-white">{organisation?.currentPlan ?? "Pro"}</p>
                {/* <p className="mt-2 text-xs text-[rgba(203,213,225,0.72)]">Renews on 24 May 2026</p> */}
              </div>
              <Link href="/subscription" onClick={onClose}>
                <Button variant="secondary" size="sm" className="w-full border-white/10 bg-white/10 text-white hover:bg-white/15">
                  Manage Subscription
                  <ExternalIcon />
                </Button>
              </Link>
            </div>

            <div className="mt-auto pt-5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  logout();
                }}
                className="w-full rounded-xl border border-[rgba(148,163,184,0.24)] bg-[rgba(255,255,255,0.08)] px-3 py-2 text-sm font-medium text-[#CBD5E1] transition hover:bg-[rgba(255,255,255,0.12)] hover:text-white"
              >
                Logout
              </button>
            </div>
          </motion.aside>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function TooltipWrapper({ label, children }) {
  return (
    <div className="group relative">
      {children}
      <span className="pointer-events-none absolute left-[calc(100%+12px)] top-1/2 z-30 -translate-y-1/2 whitespace-nowrap rounded-md border border-[rgba(148,163,184,0.24)] bg-[rgba(6,17,31,0.94)] px-2 py-1 text-xs font-medium text-white opacity-0 shadow-[0_12px_30px_rgba(2,6,23,0.35)] transition-opacity duration-150 group-hover:opacity-100">
        {label}
      </span>
    </div>
  );
}
