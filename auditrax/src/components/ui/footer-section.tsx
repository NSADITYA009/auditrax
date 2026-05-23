"use client";

import React from "react";
import type { ComponentProps, ReactNode } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  ShieldCheck,
  Globe,
  Camera,
  CirclePlay,
  Mail,
  Phone,
} from "lucide-react";

type FooterLink = {
  label: string;
  href: string;
};

type FooterSection = {
  label: string;
  links: FooterLink[];
};

type AnimatedContainerProps = {
  children: ReactNode;
  className?: string;
};

type SocialLink = {
  label: string;
  href: string;
  icon: (props: ComponentProps<typeof Globe>) => ReactNode;
};

const productSection: FooterSection = {
  label: "Product",
  links: [
    { label: "Features", href: "#features" },
  ],
};

const platformSection: FooterSection = {
  label: "Platform",
  links: [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Integrations", href: "#integrations" },
    { label: "Readiness Reports", href: "#reports" },
    { label: "Security", href: "#security" },
  ],
};

const companySection: FooterSection = {
  label: "Company",
  links: [
    { label: "About Us", href: "/about" },
    { label: "FAQs", href: "/faqs" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
  ],
};

const footerSections: FooterSection[] = [productSection, platformSection, companySection];

const socialLinks: SocialLink[] = [
  { label: "LinkedIn", href: "#", icon: Globe },
  { label: "Instagram", href: "#", icon: Camera },
  { label: "YouTube", href: "#", icon: CirclePlay },
];

const contactEmail = "email1@example.com";
const contactPhone = "Phone number 1";
const contactPhoneHref = "+10000000000";

function AnimatedContainer({ children, className }: AnimatedContainerProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-cyan-300/10 bg-[#071326] text-slate-300 md:mt-20 rounded-t-[2rem] md:rounded-t-[3rem]">
      <div className="mx-auto w-full max-w-[1180px] px-6 py-12 md:px-10 md:py-14">
        <AnimatedContainer className="grid gap-12 lg:grid-cols-[1.15fr_2fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-3 text-white">
              <span className="grid size-10 place-items-center rounded-xl border border-cyan-300/20 bg-cyan-400/10 text-cyan-300">
                <ShieldCheck className="size-5" aria-hidden="true" />
              </span>
              <span className="text-2xl font-semibold tracking-[-0.03em]">Auditrax</span>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-6 text-slate-400">
              AI-assisted ISO 27001 readiness, evidence mapping, and compliance gap analysis for B2B SaaS teams.
            </p>
            <p className="mt-4 text-sm text-slate-400">© {year} Auditrax. All rights reserved.</p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  className="inline-flex items-center gap-2 rounded-full border border-cyan-300/15 bg-cyan-400/5 px-3 py-1.5 text-xs font-medium text-cyan-100 transition-colors hover:border-cyan-300/40 hover:bg-cyan-400/15"
                >
                  <social.icon className="size-3.5" aria-hidden="true" />
                  <span>{social.label}</span>
                </a>
              ))}
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {footerSections.map((section) => (
              <div key={section.label}>
                <h3 className="text-sm font-semibold tracking-wide text-white">{section.label}</h3>
                <ul className="mt-4 space-y-2.5">
                  {section.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-sm text-slate-400 transition-colors hover:text-cyan-200"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div>
              <h3 className="text-sm font-semibold tracking-wide text-white">Contact Us</h3>
              <ul className="mt-4 space-y-3">
                <li className="text-sm text-slate-400">
                  <a
                    href={`mailto:${contactEmail}`}
                    className="inline-flex items-center gap-2 transition-colors hover:text-cyan-200"
                  >
                    <Mail className="size-3.5" aria-hidden="true" />
                    <span>{contactEmail}</span>
                  </a>
                </li>
                <li className="text-sm text-slate-300">
                  <a href={`tel:${contactPhoneHref}`} className="inline-flex items-center gap-2 transition-colors hover:text-cyan-200">
                    <Phone className="size-3.5" aria-hidden="true" />
                    <span>{contactPhone}</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </AnimatedContainer>
      </div>
    </footer>
  );
}
