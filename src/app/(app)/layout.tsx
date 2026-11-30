import { Suspense } from "react";

import { AppShell } from "@/components/app-shell/app-shell";
import { requireSession } from "@/lib/session";
import { getWorkspacesForUser } from "@/modules/workspaces/workspace-service";

async function ProtectedApp({ children }: { children: React.ReactNode }) {
  const session = await requireSession();
  const workspaces = await getWorkspacesForUser(session.user.id);

  return <AppShell workspaces={workspaces}>{children}</AppShell>;
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={null}>
      <ProtectedApp>{children}</ProtectedApp>
    </Suspense>
  );
}
