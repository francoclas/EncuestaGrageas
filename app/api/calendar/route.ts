import { NextResponse } from "next/server";
import { getEventConfig } from "@/lib/event";
import { buildIcsContent } from "@/lib/calendar";

export async function GET() {
  const event = await getEventConfig();
  const ics = buildIcsContent(event);

  if (!ics) {
    return NextResponse.json(
      { error: "La fecha del evento todavía no está confirmada." },
      { status: 404 }
    );
  }

  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="grageas.ics"',
    },
  });
}
