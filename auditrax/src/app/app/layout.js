"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { isAuthenticated } from "@/lib/session-state";

export default function AuthenticatedLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [authed, setAuthed] = useState(null);

  useEffect(() => {
    const authCheck = window.setTimeout(() => {
      if (isAuthenticated()) {
        setAuthed(true);
        return;
      }

      const redirectPath = pathname || "/app/dashboard";
      router.replace(`/login?redirect=${encodeURIComponent(redirectPath)}`);
      setAuthed(false);
    }, 0);

    return () => window.clearTimeout(authCheck);
  }, [pathname, router]);

  if (authed !== true) return null;

  return <AppShell>{children}</AppShell>;
}
