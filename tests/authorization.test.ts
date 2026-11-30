import type { Role } from "@prisma/client";
import { describe, expect, it } from "vitest";

import { getRolePermissions, hasPermission, permissions } from "@/modules/auth/policy";

const roles: Role[] = ["OWNER", "ADMIN", "MEMBER", "VIEWER"];

describe("authorization policy", () => {
  it("keeps every declared permission mapped to each role", () => {
    for (const role of roles) {
      const rolePermissions = getRolePermissions(role);

      expect(rolePermissions.size).toBeGreaterThan(0);
      for (const permission of rolePermissions) {
        expect(permissions).toContain(permission);
      }
    }
  });

  it.each([
    ["OWNER", permissions, []],
    [
      "ADMIN",
      [
        "workspace:view",
        "workspace:settings",
        "member:manage",
        "project:create",
        "project:update",
        "project:delete",
        "task:create",
        "task:update",
        "task:delete",
        "comment:create",
        "ai:generate",
        "ai:approve",
      ],
      ["workspace:delete", "workspace:transfer"],
    ],
    [
      "MEMBER",
      [
        "workspace:view",
        "project:create",
        "project:update",
        "task:create",
        "task:update",
        "comment:create",
        "ai:generate",
        "ai:approve",
      ],
      [
        "workspace:settings",
        "member:manage",
        "project:delete",
        "task:delete",
        "workspace:delete",
        "workspace:transfer",
      ],
    ],
    [
      "VIEWER",
      ["workspace:view"],
      permissions.filter((permission) => permission !== "workspace:view"),
    ],
  ] as const)("matches the %s role matrix", (role, allowed, denied) => {
    for (const permission of allowed) {
      expect(hasPermission(role, permission)).toBe(true);
    }

    for (const permission of denied) {
      expect(hasPermission(role, permission)).toBe(false);
    }
  });
});
