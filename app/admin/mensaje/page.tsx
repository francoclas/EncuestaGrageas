import { getEventConfig } from "@/lib/event";
import { getReminderSchedule } from "@/lib/reminders";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { EmailMessageEditor } from "@/components/admin/EmailMessageEditor";
import { HelpPopover } from "@/components/admin/HelpPopover";
import { ReminderCalendar } from "@/components/admin/ReminderCalendar";

// El texto se edita en runtime desde este mismo panel — no se puede prerenderizar
// estático o quedaría pegado al valor que había en el momento del build.
export const dynamic = "force-dynamic";

export default async function AdminEmailMessagePage() {
  const [event, schedule] = await Promise.all([getEventConfig(), getReminderSchedule()]);

  return (
    <div className="min-h-screen bg-card-bg">
      <AdminHeader />

      <main className="mx-auto max-w-3xl space-y-10 px-6 py-8 sm:px-10">
        <section>
          <h2 className="font-serif text-lg text-paper">Mensaje de confirmación</h2>
          <p className="mt-2 text-sm text-paper-muted">
            Este texto es el que recibe por email quien se registra eligiendo ese canal, y también
            el que se manda en los recordatorios programados más abajo. El mensaje de WhatsApp usa
            plantillas fijas ya aprobadas por Meta y no se puede editar desde acá.
          </p>
          <div className="mt-6">
            <EmailMessageEditor initialBody={event.confirmationEmailBody ?? ""} event={event} />
          </div>
        </section>

        <section>
          <div className="flex items-center gap-2">
            <h2 className="font-serif text-lg text-paper">Calendario de recordatorios</h2>
            <HelpPopover text="Marcá los días en los que querés que se envíe un recordatorio a todos los registrados. El texto del mensaje es el mismo que configuraste arriba — el calendario solo define cuándo se manda, no qué dice." />
          </div>
          <p className="mt-2 text-sm text-paper-muted">
            El día del evento (marcado en azul) manda un mensaje especial automáticamente y no
            necesita configurarse acá.
          </p>
          <div className="mt-6">
            <ReminderCalendar eventDate={event.date} initialSchedule={schedule} />
          </div>
        </section>
      </main>
    </div>
  );
}
