import { DEFAULT_EVENT, EventInfo } from "./config";
import { getSupabaseServerClient } from "./supabase-server";

/** Lee la config del evento desde `event_config` (fila id=1). Cae a DEFAULT_EVENT si falta. */
export async function getEventConfig(): Promise<EventInfo> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return DEFAULT_EVENT;

  const { data, error } = await supabase
    .from("event_config")
    .select(
      "event_name, event_date, event_end_date, location, description, confirmation_email_body"
    )
    .eq("id", 1)
    .maybeSingle();

  if (error || !data) return DEFAULT_EVENT;

  return {
    name: data.event_name ?? DEFAULT_EVENT.name,
    date: data.event_date ?? null,
    endDate: data.event_end_date ?? null,
    location: data.location ?? DEFAULT_EVENT.location,
    description: data.description ?? DEFAULT_EVENT.description,
    confirmationEmailBody: data.confirmation_email_body ?? null,
  };
}
