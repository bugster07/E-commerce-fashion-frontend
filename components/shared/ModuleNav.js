"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MODULE_NAV } from "../../lib/moduleNav";

export default function ModuleNav({ group, className }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Module" className={className}>
      {MODULE_NAV[group].map(([label, href]) => (
        <Link key={href} href={href} className={`shrink-0 rounded-lg px-3 py-2 text-sm ${pathname === href ? "bg-[#FF3F6C] text-white" : "hover:bg-gray-100 dark:hover:bg-gray-800"}`}>{label}</Link>
      ))}
    </nav>
  );
}
