import { betterAuth } from "better-auth/minimal";
import { prismaAdapter } from "better-auth/adapters/prisma";

import { db } from "@/lib/db";

const baseURL = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";

export const auth = betterAuth({
  appName: "DevFlow",
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  // Dynamic trustedOrigins function resolves the origin from the actual
  // request headers, so it works on any port (3001, 3002, etc.)
  trustedOrigins: (request) => {
    const origin = request?.headers?.get("origin");
    return origin ? [origin] : [baseURL];
  },
  database: prismaAdapter(db, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
});

export type Auth = typeof auth;
