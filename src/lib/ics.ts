export type CalendarAppointment = { id: string; address: string; starts_at: string; ends_at: string; weekly: boolean };

const TITLE = "Entrenamiento con Kike Bogantes";

/** 2026-12-05T09:30:00+01:00 → 20261205T083000Z */
export function icsDate(iso: string) {
  return new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function escapeText(text: string) {
  return text.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

export function buildIcs(appointment: CalendarAppointment) {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Kike Bogantes//Agenda//ES",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${appointment.id}@kike-bogantes`,
    `DTSTAMP:${icsDate(new Date().toISOString())}`,
    `DTSTART:${icsDate(appointment.starts_at)}`,
    `DTEND:${icsDate(appointment.ends_at)}`,
    `SUMMARY:${escapeText(TITLE)}`,
    `LOCATION:${escapeText(appointment.address)}`,
    ...(appointment.weekly ? ["RRULE:FREQ=WEEKLY"] : []),
    "BEGIN:VALARM",
    "TRIGGER:-PT1H",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeText(TITLE)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export function googleCalendarUrl(appointment: CalendarAppointment) {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: TITLE,
    dates: `${icsDate(appointment.starts_at)}/${icsDate(appointment.ends_at)}`,
    location: appointment.address,
  });
  if (appointment.weekly) params.set("recur", "RRULE:FREQ=WEEKLY");
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
