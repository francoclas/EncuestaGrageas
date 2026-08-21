"use client";

import { useMemo, useState } from "react";
import type { ReminderScheduleEntry } from "@/lib/reminders";

const WEEKDAY_LABELS = ["L", "M", "M", "J", "V", "S", "D"];

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function toYmd(year: number, month: number, day: number): string {
  return `${year}-${pad(month + 1)}-${pad(day)}`;
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

/** 0 = lunes ... 6 = domingo, para alinear la grilla con encabezados L-D. */
function firstWeekdayMondayFirst(year: number, month: number): number {
  const jsDay = new Date(year, month, 1).getDay();
  return (jsDay + 6) % 7;
}

/** Fecha calendario (YYYY-MM-DD) de una fecha ISO, en la zona horaria del evento. */
function toEventYmd(iso: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Montevideo" }).format(new Date(iso));
}

export function ReminderCalendar({
  eventDate,
  initialSchedule,
}: {
  eventDate: string | null;
  initialSchedule: ReminderScheduleEntry[];
}) {
  const eventYmd = eventDate ? toEventYmd(eventDate) : null;

  const initialCursor = useMemo(() => {
    const base = eventDate ? new Date(eventDate) : new Date();
    return { year: base.getFullYear(), month: base.getMonth() };
  }, [eventDate]);

  const [cursor, setCursor] = useState(initialCursor);
  const [marked, setMarked] = useState<Set<string>>(
    () => new Set(initialSchedule.filter((entry) => entry.enabled).map((entry) => entry.date))
  );
  const [pending, setPending] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  const monthLabel = new Intl.DateTimeFormat("es-AR", { month: "long", year: "numeric" }).format(
    new Date(cursor.year, cursor.month, 1)
  );

  const cells: Array<{ day: number; ymd: string } | null> = [];
  const leadingBlanks = firstWeekdayMondayFirst(cursor.year, cursor.month);
  for (let i = 0; i < leadingBlanks; i++) cells.push(null);
  const totalDays = daysInMonth(cursor.year, cursor.month);
  for (let day = 1; day <= totalDays; day++) {
    cells.push({ day, ymd: toYmd(cursor.year, cursor.month, day) });
  }

  async function toggleDate(ymd: string) {
    const wasMarked = marked.has(ymd);
    setError(null);
    setMarked((current) => {
      const next = new Set(current);
      if (wasMarked) next.delete(ymd);
      else next.add(ymd);
      return next;
    });
    setPending((current) => new Set(current).add(ymd));

    try {
      const res = await fetch("/api/admin/reminder-schedule", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: ymd, enabled: !wasMarked }),
      });
      if (!res.ok) throw new Error("request failed");
    } catch {
      setError("No pudimos guardar ese día. Probá de nuevo.");
      setMarked((current) => {
        const reverted = new Set(current);
        if (wasMarked) reverted.add(ymd);
        else reverted.delete(ymd);
        return reverted;
      });
    } finally {
      setPending((current) => {
        const next = new Set(current);
        next.delete(ymd);
        return next;
      });
    }
  }

  function changeMonth(delta: number) {
    setCursor((current) => {
      const date = new Date(current.year, current.month + delta, 1);
      return { year: date.getFullYear(), month: date.getMonth() };
    });
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => changeMonth(-1)}
          aria-label="Mes anterior"
          className="cursor-pointer rounded-full border border-gold/30 px-3 py-1 text-sm text-paper-muted transition-colors duration-200 hover:border-gold-active hover:text-gold-active"
        >
          ‹
        </button>
        <p className="text-sm font-medium text-paper capitalize">{monthLabel}</p>
        <button
          type="button"
          onClick={() => changeMonth(1)}
          aria-label="Mes siguiente"
          className="cursor-pointer rounded-full border border-gold/30 px-3 py-1 text-sm text-paper-muted transition-colors duration-200 hover:border-gold-active hover:text-gold-active"
        >
          ›
        </button>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1.5 text-center">
        {WEEKDAY_LABELS.map((label, i) => (
          <div key={i} className="text-xs text-paper-muted uppercase">
            {label}
          </div>
        ))}
        {cells.map((cell, i) => {
          if (!cell) return <div key={i} />;

          const isEventDay = cell.ymd === eventYmd;
          const isMarked = marked.has(cell.ymd);
          const isPending = pending.has(cell.ymd);

          if (isEventDay) {
            return (
              <div
                key={i}
                title="Día del evento: el recordatorio especial se manda automáticamente, no depende del calendario."
                className="flex aspect-square items-center justify-center rounded-md border border-blue text-sm text-blue"
              >
                {cell.day}
              </div>
            );
          }

          return (
            <button
              key={i}
              type="button"
              disabled={isPending}
              onClick={() => toggleDate(cell.ymd)}
              className={`aspect-square rounded-md border text-sm transition-colors duration-200 disabled:opacity-60 ${
                isMarked
                  ? "border-gold-active bg-gold-active/20 text-gold-active"
                  : "border-gold/15 text-paper-muted hover:border-gold/40 hover:text-paper"
              }`}
            >
              {cell.day}
            </button>
          );
        })}
      </div>

      {error && <p className="mt-3 text-xs text-red-400">{error}</p>}
    </div>
  );
}
