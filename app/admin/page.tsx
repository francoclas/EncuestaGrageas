"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { AdminRegistrationsResponse } from "@/lib/admin";
import { buildRegistrationsCsv, downloadCsv } from "@/lib/csv";
import { todayYmdEs } from "@/lib/format";
import { RegistrationsChart } from "@/components/admin/RegistrationsChart";
import { RegistrationsTable } from "@/components/admin/RegistrationsTable";
import { AddRegistrationModal } from "@/components/admin/AddRegistrationModal";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<AdminRegistrationsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const refetch = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/registrations");

      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (!res.ok) {
        throw new Error("request failed");
      }

      const json = (await res.json()) as AdminRegistrationsResponse;
      setData(json);
      setError(null);
    } catch {
      setError("No pudimos cargar los registros. Probá recargar la página.");
    }
  }, [router]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  }

  function handleExportCsv() {
    if (!data || data.registrations.length === 0) return;
    const csv = buildRegistrationsCsv(data.registrations);
    downloadCsv(`grageas-registros-${todayYmdEs()}.csv`, csv);
  }

  const total = data?.registrations.length ?? 0;
  const emailCount = data?.registrations.filter((r) => r.contact_channel === "email").length ?? 0;
  const whatsappCount = total - emailCount;

  return (
    <div className="min-h-screen bg-card-bg">
      <header className="flex items-center justify-between border-b border-gold/15 px-6 py-5 sm:px-10">
        <h1 className="font-serif text-xl tracking-wide text-gold">Panel de Grageas</h1>
        <div className="flex items-center gap-4">
          <Link
            href="/admin/mensaje"
            className="text-sm text-paper-muted transition-colors duration-200 hover:text-gold-active"
          >
            Mensaje de email
          </Link>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={!data || data.registrations.length === 0}
            className="cursor-pointer rounded-full border border-gold/30 px-4 py-1.5 text-sm text-paper-muted transition-colors duration-200 hover:border-gold-active hover:text-gold-active disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-gold/30 disabled:hover:text-paper-muted"
          >
            Exportar CSV
          </button>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="cursor-pointer text-sm text-paper-muted transition-colors duration-200 hover:text-gold-active disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoggingOut ? "Saliendo..." : "Cerrar sesión"}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8 sm:px-10">
        {error && <p className="mb-6 text-sm text-red-400">{error}</p>}

        {!data && !error && <p className="text-sm text-paper-muted">Cargando...</p>}

        {data && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <MetricCard label="Total anotados" value={total} />
              <MetricCard label="Por email" value={emailCount} />
              <MetricCard label="Por WhatsApp" value={whatsappCount} />
            </div>

            <section className="mt-8 rounded-lg border border-gold/15 p-5 sm:p-6">
              <h2 className="font-serif text-lg text-paper">Registros por día</h2>
              <div className="mt-4">
                <RegistrationsChart data={data.countsByDay} />
              </div>
            </section>

            <section className="mt-8 rounded-lg border border-gold/15 p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-lg text-paper">Registros</h2>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(true)}
                  className="cursor-pointer rounded-full border border-gold/30 px-4 py-1.5 text-sm text-paper-muted transition-colors duration-200 hover:border-gold-active hover:text-gold-active"
                >
                  Agregar registro manual
                </button>
              </div>
              <div className="mt-4">
                <RegistrationsTable registrations={data.registrations} onChanged={refetch} />
              </div>
            </section>
          </>
        )}
      </main>

      <AddRegistrationModal
        open={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onCreated={refetch}
      />
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-gold/15 px-5 py-4">
      <p className="text-xs tracking-wide text-paper-muted uppercase">{label}</p>
      <p className="mt-1 font-serif text-3xl text-gold">{value}</p>
    </div>
  );
}
