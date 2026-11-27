import { describe, expect, it } from "vitest";

import { bookingSchema } from "@/lib/booking-schema";

const valid = {
  name: "Marta",
  phone: "600123456",
  zone: "Madrid centro",
  goal: "Perder peso",
  schedule: "Tardes (16:00 - 20:00)",
  message: "Quiero entrenar dos días por semana",
};

describe("booking form validation", () => {
  it("accepts a complete request", () => {
    expect(bookingSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects a name shorter than 2 characters", () => {
    const result = bookingSchema.safeParse({ ...valid, name: "M" });
    expect(result.success).toBe(false);
  });

  it("rejects a phone with fewer than 6 digits", () => {
    expect(bookingSchema.safeParse({ ...valid, phone: "60012" }).success).toBe(false);
    expect(bookingSchema.safeParse({ ...valid, phone: "+34 600 123 456" }).success).toBe(true);
  });

  it("rejects a message over 1000 characters", () => {
    expect(bookingSchema.safeParse({ ...valid, message: "a".repeat(1001) }).success).toBe(false);
  });

  it("requires a goal but allows zone, schedule and message to be empty", () => {
    expect(bookingSchema.safeParse({ ...valid, goal: "" }).success).toBe(false);
    expect(
      bookingSchema.safeParse({ ...valid, zone: "", schedule: "", message: "" }).success,
    ).toBe(true);
  });
});
