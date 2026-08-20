"use client";

import { useMemo, useState } from "react";
import type { EventInfo } from "@/lib/config";
import {
  CONFIRMATION_EMAIL_VARIABLES,
  DEFAULT_CONFIRMATION_EMAIL_BODY,
  buildConfirmationEmailVars,
  renderConfirmationEmailBody,
} from "@/lib/emailTemplate";

export function EmailMessageEditor({
  initialBody,
  event,
}: {
  initialBody: string;
  event: EventInfo;
}) {
  const [body, setBody] = useState(initialBody || DEFAULT_CONFIRMATION_EMAIL_BODY);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  const preview = useMemo(() => {
    const vars = buildConfirmationEmailVars("Juana Pérez", event);
    return renderConfirmationEmailBody(body, vars);
  }, [body, event]);

  async function handleSave() {
    setStatus("saving");
    try {
      const res = await fetch("/api/admin/email-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmationEmailBody: body }),
      });
      if (!res.ok) throw new Error("request failed");
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="email-body" className="block text-sm font-medium text-paper">
          Cuerpo del mensaje
        </label>
        <textarea
          id="email-body"
          value={body}
          onChange={(e) => {
            setBody(e.target.value);
            setStatus("idle");
          }}
          rows={12}
          className="mt-2 w-full rounded-md border border-gold/20 bg-transparent px-3 py-2 text-sm leading-relaxed text-paper outline-none transition-colors duration-200 focus:border-gold-active"
        />
        <p className="mt-2 text-xs text-paper-muted">
          Variables disponibles: {CONFIRMATION_EMAIL_VARIABLES.join(" · ")}. El botón &quot;Agregar a
          Google Calendar&quot; (cuando corresponde) y el adjunto de calendario se agregan
          automáticamente después de este texto — no hace falta incluirlos acá.
        </p>
      </div>

      <div>
        <p className="text-sm font-medium text-paper">Preview</p>
        <div className="mt-2 rounded-md border border-gold/15 bg-black/20 p-4 text-sm whitespace-pre-line text-paper-muted">
          {preview}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleSave}
          disabled={status === "saving"}
          className="cursor-pointer rounded-full bg-gold px-5 py-1.5 text-sm font-medium text-ink transition hover:bg-gold-light disabled:opacity-60"
        >
          {status === "saving" ? "Guardando..." : "Guardar"}
        </button>
        {status === "saved" && <span className="text-sm text-gold-active">Guardado.</span>}
        {status === "error" && (
          <span className="text-sm text-red-400">No pudimos guardar. Probá de nuevo.</span>
        )}
      </div>
    </div>
  );
}
