import Link from "next/link";
import { Shield } from "lucide-react";

const columns = [
  {
    title: "Product",
    links: [
      { label: "Dashboard", href: "/dashboard" },
      { label: "Assessments", href: "/assessments" },
      { label: "Evidence Hub", href: "/evidence-hub" },
      { label: "Reports", href: "/reports" },
      { label: "Standards", href: "/standards" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#" },
      { label: "Contact", href: "/contact" },
      { label: "Careers", href: "#" },
      { label: "Security", href: "#" },
      { label: "Privacy", href: "#" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Documentation", href: "#" },
      { label: "Help Center", href: "#" },
      { label: "Blog", href: "#" },
      { label: "Guides", href: "#" },
      { label: "API", href: "#" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms of Service", href: "#" },
      { label: "Privacy Policy", href: "#" },
      { label: "Data Processing Addendum", href: "#" },
      { label: "Security", href: "#" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-[#06111f] text-[#CBD5E1]">
      <div className="hero-container grid gap-10 py-12 md:grid-cols-[1.3fr_repeat(4,1fr)]">
        <div>
          <Link href="/" className="flex items-center gap-3 text-2xl font-semibold tracking-[-0.03em] text-white">
            <span className="grid size-10 place-items-center rounded-2xl bg-[rgba(37,99,235,0.18)] text-[#7aa9ff]">
              <Shield className="size-5" aria-hidden="true" />
            </span>
            Auditrax
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-7 text-[#94A3B8]">
            AI-powered compliance and audit platform for modern organisations.
          </p>
        </div>

        {columns.map((column) => (
          <div key={column.title}>
            <p className="text-sm font-semibold text-white">{column.title}</p>
            <div className="mt-4 grid gap-2.5">
              {column.links.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="text-sm text-[#CBD5E1] transition hover:text-white"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10">
        <div className="hero-container py-5 text-sm text-[#94A3B8]">
          Copyright 2026 Auditrax. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
