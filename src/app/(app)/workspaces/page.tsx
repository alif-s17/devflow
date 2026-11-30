import { redirect } from "next/navigation";

import { getFirstWorkspaceForUser } from "@/modules/workspaces/workspace-service";
import { requireSession } from "@/lib/session";

export default async function WorkspacesPage() {
  const session = await requireSession();
  const workspace = await getFirstWorkspaceForUser(session.user.id);

  redirect(workspace ? `/workspaces/${workspace.id}/overview` : "/workspaces/new");
}
