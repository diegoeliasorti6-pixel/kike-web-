import { beforeEach, describe, expect, it, vi } from "vitest";
import { isModuleLoadError, recoverModuleLoad } from "@/lib/module-recovery";

describe("failed module recovery", () => {
  beforeEach(() => { window.sessionStorage.clear(); vi.restoreAllMocks(); });
  it("recognizes Safari's module failure and Chrome's stale import", () => {
    expect(isModuleLoadError(new TypeError("Importing a module script failed."))).toBe(true);
    expect(isModuleLoadError(new TypeError("Failed to fetch dynamically imported module: /assets/auth-old.js"))).toBe(true);
    expect(isModuleLoadError(new Error("Invalid login credentials"))).toBe(false);
  });
  it("does not reload repeatedly after a persistent import failure", () => {
    window.sessionStorage.setItem("quique:module-recovery", String(Date.now()));
    expect(recoverModuleLoad(new TypeError("Importing a module script failed."))).toBe(false);
  });
  it("does not reload unrelated errors", () => {
    expect(recoverModuleLoad(new Error("Unauthorized"))).toBe(false);
    expect(window.sessionStorage.getItem("quique:module-recovery")).toBeNull();
  });
  it("does not risk a loop when storage is blocked", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("Storage blocked"); });
    expect(recoverModuleLoad(new TypeError("Importing a module script failed."))).toBe(false);
  });
});