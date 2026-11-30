import { describe, expect, it } from "vitest";

import { validateProfileName } from "@/modules/auth/profile-validation";

describe("validateProfileName", () => {
  it("trims and accepts a valid display name", () => {
    expect(validateProfileName("  Ada Lovelace  ")).toEqual({ ok: true, name: "Ada Lovelace" });
  });

  it("rejects short, long, and non-string values", () => {
    expect(validateProfileName("A")).toEqual({
      ok: false,
      message: "Your display name must be at least 2 characters.",
    });
    expect(validateProfileName("a".repeat(81))).toEqual({
      ok: false,
      message: "Your display name must be 80 characters or fewer.",
    });
    expect(validateProfileName(null)).toEqual({ ok: false, message: "Enter a display name." });
  });
});
