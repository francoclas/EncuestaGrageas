"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AdminTabs } from "./AdminTabs";

export function AdminHeader({ children }: { children?: ReactNode }) {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  }

  return (
    <header className="border-b border-gold/15 px-6 py-5 sm:px-10">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-xl tracking-wide text-gold">Panel de Grageas</h1>
        <div className="flex items-center gap-4">
          {children}
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="cursor-pointer text-sm text-paper-muted transition-colors duration-200 hover:text-gold-active disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoggingOut ? "Saliendo..." : "Cerrar sesión"}
          </button>
        </div>
      </div>
      <div className="mt-4">
        <AdminTabs />
      </div>
    </header>
  );
}
