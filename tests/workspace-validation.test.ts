import { describe, expect, it } from "vitest";

import { validateWorkspaceName } from "@/modules/workspaces/workspace-validation";

describe("validateWorkspaceName", () => {
  it("trims and accepts a workspace name", () => {
    expect(validateWorkspaceName("  Product team  ")).toEqual({
      ok: true,
      name: "Product team",
    });
  });

  it("rejects missing and overly long names", () => {
    expect(validateWorkspaceName(" ")).toEqual({
      ok: false,
      message: "Your workspace name must be at least 2 characters.",
    });
    expect(validateWorkspaceName("x".repeat(81))).toEqual({
      ok: false,
      message: "Your workspace name must be 80 characters or fewer.",
    });
  });
});
