import { describe, expect, it } from "vitest";
import { buildIcs, googleCalendarUrl, icsDate } from "@/lib/ics";
import { buildReminderEmail, escapeHtml, tomorrowMadrid } from "@/lib/reminder-rules";
import { WA_GENERAL, WHATSAPP_DISPLAY, WHATSAPP_NUMBER } from "@/lib/site";
import { parseMeasure, progressSchema } from "@/lib/progress-schema";

const appointment = { id: "abc", address: "Calle Mayor 1, Madrid", starts_at: "2026-12-07T09:00:00+01:00", ends_at: "2026-12-07T10:00:00+01:00", weekly: false };

describe("calendar export", () => {
  it("converts to UTC", () => expect(icsDate(appointment.starts_at)).toBe("20261207T080000Z"));
  it("builds a one-off event", () => {
    const ics = buildIcs(appointment);
    expect(ics).toContain("DTSTART:20261207T080000Z");
    expect(ics).not.toContain("RRULE");
  });
  it("repeats weekly appointments", () => expect(buildIcs({ ...appointment, weekly: true })).toContain("RRULE:FREQ=WEEKLY"));
  it("builds a Google Calendar link", () => expect(googleCalendarUrl(appointment)).toContain("calendar.google.com"));
});

describe("reminders", () => {
  it("finds tomorrow in Madrid", () => expect(tomorrowMadrid(new Date("2026-12-05T23:30:00Z"))).toBe("2026-12-07"));
  it("escapes html", () => expect(escapeHtml("<b>&")).toBe("&lt;b&gt;&amp;"));
  it("does not inject markup from the name", () => expect(buildReminderEmail({ name: "<script>", day: "2026-12-07", time: "09:00", address: "x" }).html).not.toContain("<script>"));
});

describe("progress", () => {
  it("needs at least one value", () => expect(progressSchema.safeParse({ day: "2026-12-01", weight_kg: null, waist_cm: null, hip_cm: null, note: null }).success).toBe(false));
  it("accepts a weight", () => expect(progressSchema.safeParse({ day: "2026-12-01", weight_kg: 72.5, waist_cm: null, hip_cm: null, note: null }).success).toBe(true));
  it("rejects an absurd weight", () => expect(progressSchema.safeParse({ day: "2026-12-01", weight_kg: 5, waist_cm: null, hip_cm: null, note: null }).success).toBe(false));
  it("parses decimals with a comma", () => expect(parseMeasure("72,5")).toBe(72.5));
  it("treats blank as empty", () => expect(parseMeasure("  ")).toBeNull());
});

describe("contacto", () => {
  it("usa el teléfono de Kike", () => {
    expect(WHATSAPP_NUMBER).toBe("34625982854");
    expect(WHATSAPP_DISPLAY).toBe("625 98 28 54");
    expect(WA_GENERAL.startsWith("https://wa.me/34625982854?text=")).toBe(true);
  });
});
