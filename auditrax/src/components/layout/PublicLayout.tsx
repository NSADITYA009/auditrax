"use client";

import type { ReactNode } from "react";

import { PublicNavbar } from "@/components/homepage/PublicNavbar";
import { PageTransition } from "@/components/layout/PageTransition";
import { cn } from "@/lib/cn";

type PublicPageKey =
  | "home"
  | "dashboard"
  | "standards"
  | "contact"
  | "subscription";

type PublicLayoutUser = {
  id?: string;
  name?: string;
  email?: string;
  initials?: string;
  avatarUrl?: string;
  role?: "owner" | "admin" | "auditor" | "viewer" | "member";
  onboardingComplete?: boolean;
};

type PublicLayoutProps = {
  activePage?: PublicPageKey;
  isAuthenticated?: boolean;
  user?: PublicLayoutUser;
  onSignOut?: () => void;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  withTopPadding?: boolean;
};

export function PublicLayout({
  activePage,
  isAuthenticated,
  user,
  onSignOut,
  children,
  className,
  contentClassName,
  withTopPadding = true,
}: PublicLayoutProps) {
  const Navbar = PublicNavbar as any;

  return (
    <div
      className={cn(
        "min-h-screen w-full overflow-x-hidden bg-[var(--color-background)] text-[var(--color-foreground)]",
        className
      )}
    >
      <Navbar
        activePage={activePage}
        isAuthenticated={isAuthenticated}
        user={user}
        onSignOut={onSignOut}
      />
      <PageTransition>
        <main
          className={cn(
            "w-full",
            withTopPadding ? "pt-[112px]" : "",
            contentClassName
          )}
        >
          {children}
        </main>
      </PageTransition>
    </div>
  );
}
