import { beforeEach, describe, expect, it, vi } from "vitest";

const { getSession } = vi.hoisted(() => ({ getSession: vi.fn() }));

vi.mock("next/headers", () => ({
  headers: vi.fn(async () => new Headers()),
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn((path: string) => {
    throw new Error(`REDIRECT:${path}`);
  }),
}));

vi.mock("@/lib/auth", () => ({
  auth: { api: { getSession } },
}));

import { redirectAuthenticatedUser, requireSession } from "@/lib/session";

describe("session guards", () => {
  beforeEach(() => {
    getSession.mockReset();
  });

  it("redirects anonymous users away from protected routes", async () => {
    getSession.mockResolvedValue(null);

    await expect(requireSession()).rejects.toThrow("REDIRECT:/sign-in");
  });

  it("returns the authenticated session for protected routes", async () => {
    const session = { user: { id: "user-1", name: "User", email: "user@example.com" } };
    getSession.mockResolvedValue(session);

    await expect(requireSession()).resolves.toEqual(session);
  });

  it("redirects authenticated users away from public auth routes", async () => {
    getSession.mockResolvedValue({ user: { id: "user-1" } });

    await expect(redirectAuthenticatedUser()).rejects.toThrow("REDIRECT:/workspaces/demo/overview");
  });

  it("leaves anonymous users on public auth routes", async () => {
    getSession.mockResolvedValue(null);

    await expect(redirectAuthenticatedUser()).resolves.toBeUndefined();
  });
});
