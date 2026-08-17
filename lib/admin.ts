export type Registration = {
  id: string;
  name: string;
  contact_channel: "email" | "whatsapp";
  email: string | null;
  phone: string | null;
  wants_calendar: boolean;
  last_reminder_sent: string | null;
  created_at: string;
};

export type CountByDay = {
  date: string; // "YYYY-MM-DD"
  count: number;
};

export type AdminRegistrationsResponse = {
  registrations: Registration[];
  countsByDay: CountByDay[];
};
