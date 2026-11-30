import { describe, expect, it } from "vitest";

import {
  validateInvitationRole,
  validateInvitationToken,
} from "@/modules/workspaces/invitation-validation";

describe("invitation validation", () => {
  it("accepts member, viewer and admin roles but not owner", () => {
    expect(validateInvitationRole("MEMBER")).toEqual({ ok: true, role: "MEMBER" });
    expect(validateInvitationRole("VIEWER")).toEqual({ ok: true, role: "VIEWER" });
    expect(validateInvitationRole("OWNER").ok).toBe(false);
  });

  it("requires an opaque base64url token", () => {
    expect(validateInvitationToken("a".repeat(43))).toEqual({ ok: true, token: "a".repeat(43) });
    expect(validateInvitationToken("short").ok).toBe(false);
  });
});
