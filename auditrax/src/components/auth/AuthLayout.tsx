import React, { type ReactNode } from "react";

import { AuthBackground } from "@/components/auth/AuthBackground";
import { AuthLogo } from "@/components/auth/AuthLogo";
import { PublicNavbar } from "@/components/homepage/PublicNavbar";
import { PageTransition } from "@/components/layout/PageTransition";

type AuthLayoutProps = {
  children: ReactNode;
};

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#05060F] text-white">
      <AuthBackground />
      <PublicNavbar />
      <PageTransition className="relative z-10">
        <div className="flex min-h-screen items-center justify-center px-5 pb-10 pt-[118px] md:px-8">
          <div className="w-full max-w-[720px]">
            <AuthLogo />
            {children}
          </div>
        </div>
      </PageTransition>
    </div>
  );
}
