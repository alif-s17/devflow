import { Suspense } from "react";

import { redirectAuthenticatedUser } from "@/lib/session";

async function PublicAuth({ children }: { children: React.ReactNode }) {
  await redirectAuthenticatedUser();

  return <main className="flex min-h-full flex-1 items-center justify-center p-6">{children}</main>;
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={null}>
      <PublicAuth>{children}</PublicAuth>
    </Suspense>
  );
}
