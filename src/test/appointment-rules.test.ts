import { describe, expect, it } from "vitest";
import { appointmentSchema, canReviewAppointment } from "@/lib/appointment-schema";
import { weekDays, madridToday } from "@/lib/calendar";

const valid = { name: "Marta", surname: "García López", phone: "600123456", address: "Calle de Alcalá 25, Madrid", day: "2026-11-23" };

describe("appointment requests", () => {
  it("requires name", () => expect(appointmentSchema.safeParse({ ...valid, name: "" }).success).toBe(false));
  it("requires surnames", () => expect(appointmentSchema.safeParse({ ...valid, surname: "" }).success).toBe(false));
  it("requires phone", () => expect(appointmentSchema.safeParse({ ...valid, phone: "" }).success).toBe(false));
  it("requires address", () => expect(appointmentSchema.safeParse({ ...valid, address: "" }).success).toBe(false));
  it("requires a valid day", () => {
    expect(appointmentSchema.safeParse(valid).success).toBe(true);
    expect(appointmentSchema.safeParse({ ...valid, day: "2026-02-30" }).success).toBe(false);
  });
  it("only Quique can review pending requests", () => {
    expect(canReviewAppointment(true, "pending")).toBe(true);
    expect(canReviewAppointment(false, "pending")).toBe(false);
    expect(canReviewAppointment(true, "accepted")).toBe(false);
  });
  it("shows a Monday to Sunday week", () => expect(weekDays("2026-11-21")).toEqual(["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20", "2026-11-21", "2026-11-22"]));
  it("uses Madrid's calendar date", () => expect(madridToday(new Date("2026-11-21T23:30:00Z"))).toBe("2026-11-22"));
});
import { occursOn, canRespondToChange } from "@/lib/appointment-schema";
describe("weekly appointments and date changes", () => {
  const weekly = { day: "2026-11-23", weekly: true, status: "accepted" };
  it("weekly appointment repeats every 7 days", () => {
    expect(occursOn(weekly, "2026-11-30")).toBe(true);
    expect(occursOn(weekly, "2026-11-24")).toBe(false);
    expect(occursOn(weekly, "2026-11-16")).toBe(false);
  });
  it("one-off appointment only shows on its day", () => {
    expect(occursOn({ ...weekly, weekly: false }, "2026-11-30")).toBe(false);
  });
  it("only the other person can answer a date change", () => {
    expect(canRespondToChange("client", "client")).toBe(false);
    expect(canRespondToChange("owner", "client")).toBe(true);
    expect(canRespondToChange("owner", null)).toBe(false);
  });
});
