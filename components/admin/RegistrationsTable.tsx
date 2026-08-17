"use client";

import { useMemo, useState } from "react";
import type { Registration } from "@/lib/admin";
import { formatDateTimeShortEs } from "@/lib/format";

const PAGE_SIZE = 20;

export function RegistrationsTable({ registrations }: { registrations: Registration[] }) {
  const [page, setPage] = useState(0);

  const pageCount = Math.max(1, Math.ceil(registrations.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const pageItems = useMemo(
    () => registrations.slice(currentPage * PAGE_SIZE, currentPage * PAGE_SIZE + PAGE_SIZE),
    [registrations, currentPage]
  );

  if (registrations.length === 0) {
    return <p className="py-10 text-center text-sm text-paper-muted">Todavía no hay registros.</p>;
  }

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-gold/20 text-xs tracking-wide text-paper-muted uppercase">
              <th className="py-2 pr-4 font-medium">Nombre</th>
              <th className="py-2 pr-4 font-medium">Canal</th>
              <th className="py-2 pr-4 font-medium">Contacto</th>
              <th className="py-2 pr-4 font-medium">Calendario</th>
              <th className="py-2 pr-4 font-medium">Registrado</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((registration) => (
              <tr key={registration.id} className="border-b border-gold/10">
                <td className="py-2.5 pr-4 text-paper">{registration.name}</td>
                <td className="py-2.5 pr-4 text-paper-muted capitalize">
                  {registration.contact_channel}
                </td>
                <td className="py-2.5 pr-4 text-paper-muted">
                  {registration.contact_channel === "email"
                    ? registration.email
                    : registration.phone}
                </td>
                <td className="py-2.5 pr-4 text-paper-muted">
                  {registration.wants_calendar ? (
                    <span className="text-gold-active">✓</span>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="py-2.5 pr-4 whitespace-nowrap text-paper-muted">
                  {formatDateTimeShortEs(registration.created_at)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pageCount > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-paper-muted">
          <button
            type="button"
            onClick={() => setPage((current) => Math.max(0, current - 1))}
            disabled={currentPage === 0}
            className="cursor-pointer rounded-full border border-gold/30 px-4 py-1.5 transition-colors duration-200 hover:border-gold-active hover:text-gold-active disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-gold/30 disabled:hover:text-paper-muted"
          >
            Anterior
          </button>
          <span>
            Página {currentPage + 1} de {pageCount}
          </span>
          <button
            type="button"
            onClick={() => setPage((current) => Math.min(pageCount - 1, current + 1))}
            disabled={currentPage === pageCount - 1}
            className="cursor-pointer rounded-full border border-gold/30 px-4 py-1.5 transition-colors duration-200 hover:border-gold-active hover:text-gold-active disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-gold/30 disabled:hover:text-paper-muted"
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  );
}
