"use client";

import Link from "next/link";
import React from "react";
import { motion } from "framer-motion";

export type NavItem = {
  label: string;
  href?: string;
  onClick?: () => void;
};

type NavHeaderProps = {
  items?: NavItem[];
  activeLabel?: string;
  className?: string;
};

function NavHeader({ items = [], activeLabel = "Home", className = "" }: NavHeaderProps) {
  return (
    <ul
      className={`mx-auto flex w-fit items-center gap-0.5 rounded-full border border-[rgba(148,163,184,0.22)] bg-[linear-gradient(180deg,rgba(30,41,59,0.72),rgba(15,23,42,0.66))] p-1.5 shadow-[0_8px_22px_rgba(2,6,23,0.2),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-[20px] ${className}`}
      aria-label="Primary navigation"
    >
      {items.map((item) => (
        <Tab
          key={item.label}
          item={item}
          active={item.label === activeLabel}
        />
      ))}
    </ul>
  );
}

type TabProps = {
  item: NavItem;
  active?: boolean;
};

const Tab = ({ item, active = false }: TabProps) => {
  const classes = active
    ? "text-white"
    : "text-[#cbd5e1] hover:text-white";

  const content = (
    <span
      className={`relative block rounded-full px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.11em] transition-colors md:px-5 md:py-2.5 md:text-sm ${classes}`}
    >
      {active ? (
        <motion.span
          layoutId="nav-header-active-pill"
          className="absolute inset-0 -z-10 rounded-full border border-[rgba(147,197,253,0.42)] bg-[linear-gradient(135deg,#2563eb,#1d4ed8)] shadow-[0_10px_20px_rgba(37,99,235,0.28)]"
          transition={{ type: "spring", stiffness: 380, damping: 34 }}
        />
      ) : null}
      {item.label}
    </span>
  );

  if (item.href) {
    return (
      <li className="relative">
        <Link href={item.href} onClick={item.onClick}>
          {content}
        </Link>
      </li>
    );
  }

  return (
    <li className="relative">
      <button type="button" onClick={item.onClick}>
        {content}
      </button>
    </li>
  );
};

export default NavHeader;
