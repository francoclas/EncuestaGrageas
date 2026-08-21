"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/admin", label: "Registros" },
  { href: "/admin/mensaje", label: "Mensajes" },
  { href: "/admin/configuracion", label: "Configuración" },
] as const;

export function AdminTabs() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-6">
      {TABS.map((tab) => {
        const active = tab.href === "/admin" ? pathname === "/admin" : pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`border-b-2 pb-2 text-sm transition-colors duration-200 ${
              active
                ? "border-gold-active text-gold-active"
                : "border-transparent text-paper-muted hover:text-gold-active"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
