"use client";

import { useSession } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { isAuthenticated, signInSession } from "@/lib/session-state";

export default function AuthenticatedLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [authed, setAuthed] = useState(null);

  useEffect(() => {
    const authCheck = window.setTimeout(() => {
      if (status === "loading") return;

      if (status === "authenticated") {
        signInSession();

        // Check if user has an organisation
        if (!session?.user?.org_id) {
          // Redirect to onboarding if no org
          if (!pathname.startsWith("/onboarding")) {
            router.replace("/onboarding");
          }
          setAuthed(true);
          return;
        }

        setAuthed(true);
        return;
      }

      if (isAuthenticated()) {
        setAuthed(true);
        return;
      }

      const redirectPath = pathname || "/app/dashboard";
      router.replace(`/login?redirect=${encodeURIComponent(redirectPath)}`);
      setAuthed(false);
    }, 0);

    return () => window.clearTimeout(authCheck);
  }, [pathname, router, status, session?.user?.org_id]);

  if (authed !== true) return null;

  return <AppShell>{children}</AppShell>;
}
