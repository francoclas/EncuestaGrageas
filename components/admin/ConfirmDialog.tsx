"use client";

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  isLoading,
  error,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel: string;
  isLoading: boolean;
  error?: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-sm rounded-lg border border-gold/20 bg-card-bg p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <h3 className="font-serif text-lg text-paper">{title}</h3>
        {description && <p className="mt-2 text-sm text-paper-muted">{description}</p>}
        {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="cursor-pointer rounded-full border border-gold/30 px-4 py-1.5 text-sm text-paper-muted transition-colors duration-200 hover:border-gold-active hover:text-gold-active disabled:cursor-not-allowed disabled:opacity-40"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="cursor-pointer rounded-full bg-red-500/90 px-4 py-1.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "Eliminando..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
