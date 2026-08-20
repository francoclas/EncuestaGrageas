"use client";

import { useEffect, useMemo, useState } from "react";
import type { Registration } from "@/lib/admin";
import { formatDateTimeShortEs } from "@/lib/format";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";

const PAGE_SIZE = 20;

type PendingDelete =
  | { kind: "single"; registration: Registration }
  | { kind: "bulk"; ids: string[] };

export function RegistrationsTable({
  registrations,
  onChanged,
}: {
  registrations: Registration[];
  onChanged: () => void;
}) {
  const [page, setPage] = useState(0);
  const [query, setQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return registrations;
    return registrations.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        (r.email ?? "").toLowerCase().includes(q) ||
        (r.phone ?? "").toLowerCase().includes(q)
    );
  }, [registrations, query]);

  useEffect(() => {
    setPage(0);
  }, [query]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const pageItems = useMemo(
    () => filtered.slice(currentPage * PAGE_SIZE, currentPage * PAGE_SIZE + PAGE_SIZE),
    [filtered, currentPage]
  );

  const visibleIds = pageItems.map((r) => r.id);
  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id));

  function toggleOne(id: string) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAllVisible() {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (allVisibleSelected) {
        visibleIds.forEach((id) => next.delete(id));
      } else {
        visibleIds.forEach((id) => next.add(id));
      }
      return next;
    });
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const res =
        pendingDelete.kind === "single"
          ? await fetch(`/api/admin/registrations/${pendingDelete.registration.id}`, {
              method: "DELETE",
            })
          : await fetch("/api/admin/registrations/bulk-delete", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ids: pendingDelete.ids }),
            });

      if (!res.ok) throw new Error("request failed");

      setSelectedIds(new Set());
      setPendingDelete(null);
      onChanged();
    } catch {
      setDeleteError("No pudimos eliminar. Probá de nuevo.");
    } finally {
      setIsDeleting(false);
    }
  }

  function cancelDelete() {
    setPendingDelete(null);
    setDeleteError(null);
  }

  if (registrations.length === 0) {
    return <p className="py-10 text-center text-sm text-paper-muted">Todavía no hay registros.</p>;
  }

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar por nombre, email o teléfono..."
          className="w-full rounded-md border border-gold/20 bg-transparent px-3 py-2 text-sm text-paper placeholder:text-paper-muted/60 outline-none transition-colors duration-200 focus:border-gold-active sm:max-w-xs"
        />
        {selectedIds.size > 0 && (
          <div className="flex items-center gap-4 rounded-md border border-gold/20 bg-gold/5 px-3 py-1.5 text-sm text-paper">
            <span>{selectedIds.size} seleccionados</span>
            <button
              type="button"
              onClick={() => setPendingDelete({ kind: "bulk", ids: Array.from(selectedIds) })}
              className="cursor-pointer text-red-400 transition-colors duration-200 hover:text-red-300"
            >
              Eliminar seleccionados
            </button>
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <p className="py-10 text-center text-sm text-paper-muted">
          No encontramos registros que coincidan con &quot;{query}&quot;.
        </p>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gold/20 text-xs tracking-wide text-paper-muted uppercase">
                  <th className="w-8 py-2 pr-3 font-medium">
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      onChange={toggleAllVisible}
                      aria-label="Seleccionar todos los visibles"
                      className="h-4 w-4 accent-gold-active"
                    />
                  </th>
                  <th className="py-2 pr-4 font-medium">Nombre</th>
                  <th className="py-2 pr-4 font-medium">Canal</th>
                  <th className="py-2 pr-4 font-medium">Contacto</th>
                  <th className="py-2 pr-4 font-medium">Calendario</th>
                  <th className="py-2 pr-4 font-medium">Registrado</th>
                  <th className="w-8 py-2 pr-2 font-medium" />
                </tr>
              </thead>
              <tbody>
                {pageItems.map((registration) => (
                  <tr key={registration.id} className="border-b border-gold/10">
                    <td className="py-2.5 pr-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(registration.id)}
                        onChange={() => toggleOne(registration.id)}
                        aria-label={`Seleccionar a ${registration.name}`}
                        className="h-4 w-4 accent-gold-active"
                      />
                    </td>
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
                    <td className="py-2.5 pr-2 text-right">
                      <button
                        type="button"
                        onClick={() => setPendingDelete({ kind: "single", registration })}
                        aria-label={`Eliminar a ${registration.name}`}
                        className="cursor-pointer text-paper-muted transition-colors duration-200 hover:text-red-400"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.5}
                          className="h-4 w-4"
                        >
                          <path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-8 0 1 13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1l1-13" />
                        </svg>
                      </button>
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
        </>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title={
          pendingDelete?.kind === "single"
            ? `¿Seguro que querés eliminar a ${pendingDelete.registration.name}?`
            : `¿Eliminar ${pendingDelete?.kind === "bulk" ? pendingDelete.ids.length : 0} registros?`
        }
        description="Esta acción no se puede deshacer."
        confirmLabel="Eliminar"
        isLoading={isDeleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      />
    </div>
  );
}
