import Link from "next/link";
import { getEventConfig } from "@/lib/event";
import { EmailMessageEditor } from "@/components/admin/EmailMessageEditor";

// El texto se edita en runtime desde este mismo panel — no se puede prerenderizar
// estático o quedaría pegado al valor que había en el momento del build.
export const dynamic = "force-dynamic";

export default async function AdminEmailMessagePage() {
  const event = await getEventConfig();

  return (
    <div className="min-h-screen bg-card-bg">
      <header className="flex items-center justify-between border-b border-gold/15 px-6 py-5 sm:px-10">
        <h1 className="font-serif text-xl tracking-wide text-gold">Mensaje de confirmación</h1>
        <Link
          href="/admin"
          className="text-sm text-paper-muted transition-colors duration-200 hover:text-gold-active"
        >
          ← Volver al panel
        </Link>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-8 sm:px-10">
        <p className="text-sm text-paper-muted">
          Este texto es el que recibe por email quien se registra eligiendo ese canal. El mensaje
          de WhatsApp usa plantillas fijas ya aprobadas por Meta y no se puede editar desde acá.
        </p>
        <div className="mt-6">
          <EmailMessageEditor initialBody={event.confirmationEmailBody ?? ""} event={event} />
        </div>
      </main>
    </div>
  );
}
