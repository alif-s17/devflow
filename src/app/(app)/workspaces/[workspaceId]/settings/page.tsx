import { notFound } from "next/navigation";

import { InvitationForm, RenameWorkspaceForm } from "@/components/workspaces/workspace-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { requireSession } from "@/lib/session";
import { getWorkspaceForUser } from "@/modules/workspaces/workspace-service";

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ workspaceId: string }>;
}) {
  const session = await requireSession();
  const { workspaceId } = await params;
  const workspace = await getWorkspaceForUser(session.user.id, workspaceId);

  if (!workspace) notFound();

  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <p className="mb-2 text-sm font-medium text-primary">Workspace settings</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Settings</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
          Keep your workspace identity current as your team grows.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Workspace details</CardTitle>
        </CardHeader>
        <CardContent>
          <RenameWorkspaceForm workspaceId={workspace.id} name={workspace.name} />
        </CardContent>
      </Card>
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Invite a teammate</CardTitle>
        </CardHeader>
        <CardContent>
          <InvitationForm workspaceId={workspace.id} />
        </CardContent>
      </Card>
    </div>
  );
}
