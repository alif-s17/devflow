import { notFound } from "next/navigation";

import { MemberRoleForm } from "@/components/workspaces/member-role-form";
import { InvitationForm, RenameWorkspaceForm } from "@/components/workspaces/workspace-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { requireSession } from "@/lib/session";
import { requirePermission } from "@/modules/auth/require-permission";
import { getMemberRoleLabel } from "@/modules/workspaces/member-validation";
import { getWorkspaceMembers } from "@/modules/workspaces/member-service";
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

  const members = await getWorkspaceMembers(session.user.id, workspaceId);
  let canManageMembers = false;
  try {
    await requirePermission(session.user.id, workspaceId, "member:manage");
    canManageMembers = true;
  } catch {
    // The member list is visible to every workspace member; role controls are not.
  }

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
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Members</CardTitle>
          <p className="text-sm text-muted-foreground">
            {members.length} {members.length === 1 ? "person" : "people"} in this workspace.
          </p>
        </CardHeader>
        <CardContent>
          <div className="divide-y rounded-lg border">
            {members.map((member) => (
              <div
                key={member.userId}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{member.name}</p>
                  <p className="truncate text-sm text-muted-foreground">{member.email}</p>
                </div>
                {member.role === "OWNER" ? (
                  <span className="text-sm font-medium text-muted-foreground">
                    {getMemberRoleLabel(member.role)}
                  </span>
                ) : canManageMembers ? (
                  <MemberRoleForm
                    workspaceId={workspaceId}
                    memberId={member.userId}
                    role={member.role}
                  />
                ) : (
                  <span className="text-sm text-muted-foreground">
                    {getMemberRoleLabel(member.role)}
                  </span>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
