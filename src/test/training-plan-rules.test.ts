import { describe, expect, it } from "vitest";
import { mayEditWorkout, mayReviewPlan, planRequestSchema, workoutSchema } from "@/lib/training-plan-schema";
import { weekDays } from "@/lib/calendar";

describe("remote training plans", () => {
  it("lets a client request a remote plan without an address or appointment day", () => {
    expect(planRequestSchema.safeParse({ name: "Marta", surname: "García", goal: "Ganar fuerza", equipment: "Gomas" }).success).toBe(true);
  });
  it("only Kike can approve a pending plan", () => {
    expect(mayReviewPlan(true, "pending")).toBe(true);
    expect(mayReviewPlan(false, "pending")).toBe(false);
    expect(mayReviewPlan(true, "active")).toBe(false);
  });
  it("only Kike can edit daily workouts on an active plan", () => {
    expect(mayEditWorkout(true, "active")).toBe(true);
    expect(mayEditWorkout(false, "active")).toBe(false);
    expect(mayEditWorkout(true, "pending")).toBe(false);
  });
  it("gives each workout an exact date in a Monday to Sunday agenda", () => {
    expect(weekDays("2026-11-25")).toEqual(["2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27", "2026-11-28", "2026-11-29"]);
    const workout = { planId: "f3d84245-bff1-498f-b933-75be11c67581", day: "2026-11-23", title: "Fuerza", instructions: "Sentadillas: 3 × 12" };
    expect(workoutSchema.safeParse(workout).success).toBe(true);
    expect(workoutSchema.safeParse({ ...workout, day: "2026-02-30" }).success).toBe(false);
  });
});