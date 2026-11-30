import { Suspense } from "react";

import { AppShell } from "@/components/app-shell/app-shell";
import { requireSession } from "@/lib/session";

async function ProtectedApp({ children }: { children: React.ReactNode }) {
  await requireSession();

  return <AppShell>{children}</AppShell>;
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={null}>
      <ProtectedApp>{children}</ProtectedApp>
    </Suspense>
  );
}
