import type { Role } from "@prisma/client";

export const permissions = [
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
  "workspace:delete",
  "workspace:transfer",
] as const;

export type Permission = (typeof permissions)[number];

const rolePermissions: Record<Role, ReadonlySet<Permission>> = {
  OWNER: new Set(permissions),
  ADMIN: new Set([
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
  ]),
  MEMBER: new Set([
    "workspace:view",
    "project:create",
    "project:update",
    "task:create",
    "task:update",
    "comment:create",
    "ai:generate",
    "ai:approve",
  ]),
  VIEWER: new Set(["workspace:view"]),
};

export function hasPermission(role: Role, permission: Permission): boolean {
  return rolePermissions[role].has(permission);
}

export function getRolePermissions(role: Role): ReadonlySet<Permission> {
  return rolePermissions[role];
}
