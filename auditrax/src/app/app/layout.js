"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { isAuthenticated } from "@/lib/session-state";

export default function AuthenticatedLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const authed = isAuthenticated();

  useEffect(() => {
    if (authed) return;

    const redirectPath = pathname || "/app/dashboard";
    router.replace(`/login?redirect=${encodeURIComponent(redirectPath)}`);
  }, [authed, pathname, router]);

  if (!authed) return null;

  return <AppShell>{children}</AppShell>;
}
