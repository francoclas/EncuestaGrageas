import { getSupabaseServerClient } from "./supabase-server";

export type ReminderScheduleEntry = {
  date: string; // "YYYY-MM-DD"
  enabled: boolean;
};

/** Lee el calendario de recordatorios desde `reminder_schedule`. Vacío si Supabase no está configurado. */
export async function getReminderSchedule(): Promise<ReminderScheduleEntry[]> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("reminder_schedule")
    .select("reminder_date, enabled")
    .order("reminder_date");

  if (error || !data) return [];

  return data.map((row) => ({ date: row.reminder_date, enabled: row.enabled }));
}
