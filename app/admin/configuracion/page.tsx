import { AdminHeader } from "@/components/admin/AdminHeader";

export default function AdminConfiguracionPage() {
  return (
    <div className="min-h-screen bg-card-bg">
      <AdminHeader />

      <main className="mx-auto max-w-3xl px-6 py-8 sm:px-10">
        <p className="text-sm text-paper-muted">
          Próximamente: fecha y lugar del evento, hoy definidos en el código.
        </p>
      </main>
    </div>
  );
}
