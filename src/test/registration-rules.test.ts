import { describe, expect, it } from "vitest";
import { registrationOptions, registrationSchema, mayEnterAccount } from "@/lib/registration-schema";

const valid = { name: "Diego Elías", email: "diego@example.com", password: "Training2026" };

describe("email-only registration", () => {
  it("requires a name", () => {
    expect(registrationSchema.safeParse(valid).success).toBe(true);
    expect(registrationSchema.safeParse({ ...valid, name: "   " }).success).toBe(false);
    expect(registrationOptions(" Diego Elías ", "https://quique-home-fitness.lovable.app").data.name).toBe("Diego Elías");
  });
  it("requires a real email rather than a username", () => {
    expect(registrationSchema.safeParse({ ...valid, email: "Diego" }).success).toBe(false);
  });
  it("requires a password", () => {
    expect(registrationSchema.safeParse({ ...valid, password: "" }).success).toBe(false);
  });
  it("does not grant entry before email confirmation", () => {
    expect(mayEnterAccount(null)).toBe(false);
    expect(mayEnterAccount(undefined)).toBe(false);
    expect(mayEnterAccount("2026-11-21T12:11:00Z")).toBe(true);
    expect(registrationOptions(valid.name, "https://quique-home-fitness.lovable.app").emailRedirectTo).toBe("https://quique-home-fitness.lovable.app");
  });
});