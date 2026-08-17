import type { Registration } from "./admin";
import { formatDateTimeShortEs } from "./format";

const CSV_HEADERS = ["Nombre", "Canal", "Contacto", "Quiere calendario", "Fecha de registro"];

const CHANNEL_LABELS: Record<Registration["contact_channel"], string> = {
  email: "Email",
  whatsapp: "WhatsApp",
};

function csvEscape(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/** Arma el CSV completo (header + filas) a partir de los registros ya cargados en el cliente. */
export function buildRegistrationsCsv(registrations: Registration[]): string {
  const rows = registrations.map((registration) => {
    const contact = registration.contact_channel === "email" ? registration.email : registration.phone;
    return [
      registration.name,
      CHANNEL_LABELS[registration.contact_channel],
      contact ?? "",
      registration.wants_calendar ? "Sí" : "No",
      formatDateTimeShortEs(registration.created_at),
    ]
      .map(csvEscape)
      .join(",");
  });

  return [CSV_HEADERS.join(","), ...rows].join("\r\n");
}

/** Dispara la descarga de un CSV en el navegador, con BOM UTF-8 (para que Excel no rompa acentos/ñ). */
export function downloadCsv(filename: string, csvContent: string): void {
  const BOM = String.fromCharCode(0xfeff);
  const blob = new Blob([BOM + csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}
