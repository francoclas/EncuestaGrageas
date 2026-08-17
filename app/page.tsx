import { getEventConfig } from "@/lib/event";
import { formatEventDateEs } from "@/lib/format";
import { BOOK, EVENT_EXTRAS, VENUE_MAP_URL, VENUE_NAME } from "@/lib/config";
import { RegistrationForm } from "@/components/RegistrationForm";

// La fecha del evento vive en Supabase (`event_config`) para poder editarla
// sin redeployar, así que esta página no puede quedar cacheada estáticamente.
export const dynamic = "force-dynamic";

/** Linkea "Hotel Dazzler" a un mapa dentro del texto de ubicación, sin tocar el resto. */
function LocationLine({ location }: { location: string }) {
  const venueIndex = location.indexOf(VENUE_NAME);
  if (venueIndex === -1) return <>{location}</>;

  const before = location.slice(0, venueIndex);
  const after = location.slice(venueIndex + VENUE_NAME.length);

  return (
    <>
      {before}
      <a
        href={VENUE_MAP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="underline decoration-ink-muted/40 underline-offset-2 transition-colors hover:decoration-gold"
      >
        {VENUE_NAME}
      </a>
      {after}
    </>
  );
}

export default async function Home() {
  const event = await getEventConfig();
  const dateLine = event.date ? formatEventDateEs(event.date) : "Fecha a confirmar";

  return (
    <main className="flex flex-1 flex-col items-center bg-page-bg px-6 py-16 sm:py-24">
      <div className="w-full max-w-xl">
        <header className="text-center">
          <p className="text-sm tracking-[0.2em] text-ink-muted uppercase">{BOOK.author}</p>
          <h1 className="mt-3 font-serif text-5xl tracking-wide text-gold sm:text-6xl">
            {BOOK.title.toUpperCase()}
          </h1>
          <div className="mx-auto mt-5 h-px w-16 bg-gold" />
          <p className="mx-auto mt-5 max-w-md text-ink/80">{BOOK.subtitle}</p>
        </header>

        <div className="mt-10 rounded-lg border border-gold/30 bg-page-bg px-6 py-5 text-center">
          <p className="font-serif text-lg text-ink">{event.name}</p>
          <p className="mt-1 text-sm text-ink-muted">{dateLine}</p>
          <p className="text-sm text-ink-muted">
            <LocationLine location={event.location} />
          </p>

          {EVENT_EXTRAS.length > 0 && (
            <ul className="mx-auto mt-4 w-fit space-y-1 border-t border-gold/20 pt-4 text-left">
              {EVENT_EXTRAS.map((extra) => (
                <li key={extra} className="flex items-start gap-2 text-sm text-ink-muted">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-gold" />
                  {extra}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-10 rounded-lg bg-card-bg px-6 py-8 sm:px-10 sm:py-10">
          <RegistrationForm />
        </div>
      </div>
    </main>
  );
}
