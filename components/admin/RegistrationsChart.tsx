"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { CountByDay } from "@/lib/admin";
import { formatShortDayEs } from "@/lib/format";

export function RegistrationsChart({ data }: { data: CountByDay[] }) {
  if (data.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-paper-muted">
        Todavía no hay registros para graficar.
      </p>
    );
  }

  const chartData = data.map((day) => ({ ...day, label: formatShortDayEs(day.date) }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid stroke="rgba(205,163,73,0.12)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: "#a49c8a", fontSize: 12 }}
            axisLine={{ stroke: "rgba(205,163,73,0.2)" }}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: "#a49c8a", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={32}
          />
          <Tooltip
            cursor={{ fill: "rgba(205,163,73,0.08)" }}
            contentStyle={{
              background: "#262320",
              border: "1px solid rgba(205,163,73,0.3)",
              borderRadius: 4,
            }}
            labelStyle={{ color: "#e2c06f" }}
            itemStyle={{ color: "#f8f3ee" }}
          />
          <Bar dataKey="count" name="Registros" fill="#cda349" radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
