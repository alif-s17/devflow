"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import {
  createWorkspaceAction,
  renameWorkspaceAction,
  type WorkspaceActionState,
} from "@/modules/workspaces/workspace-actions";
import { WORKSPACE_NAME_MAX_LENGTH } from "@/modules/workspaces/workspace-validation";
import {
  createInvitationAction,
  type InvitationActionState,
} from "@/modules/workspaces/invitation-actions";

const initialState: WorkspaceActionState = { status: "idle" };

export function CreateWorkspaceForm() {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(createWorkspaceAction, initialState);

  useEffect(() => {
    if (state.status === "success" && state.workspaceId) {
      router.push(`/workspaces/${state.workspaceId}/overview`);
    }
  }, [router, state.status, state.workspaceId]);

  return (
    <form action={formAction} className="space-y-5">
      <FormField
        id="name"
        label="Workspace name"
        name="name"
        maxLength={WORKSPACE_NAME_MAX_LENGTH}
        required
        autoFocus
        description="Use your team, company or project name."
        error={state.status === "error" ? state.message : undefined}
      />
      <Button disabled={isPending} type="submit">
        {isPending ? "Creating…" : "Create workspace"}
      </Button>
    </form>
  );
}

export function RenameWorkspaceForm({ workspaceId, name }: { workspaceId: string; name: string }) {
  const [state, formAction, isPending] = useActionState(
    renameWorkspaceAction.bind(null, workspaceId),
    initialState,
  );

  return (
    <form action={formAction} className="space-y-5">
      <FormField
        id="name"
        label="Workspace name"
        name="name"
        defaultValue={name}
        maxLength={WORKSPACE_NAME_MAX_LENGTH}
        required
        description="This name is shown in your workspace navigation."
        error={state.status === "error" ? state.message : undefined}
      />
      {state.status === "success" ? (
        <p className="text-sm text-success" role="status" aria-live="polite">
          {state.message}
        </p>
      ) : null}
      <Button disabled={isPending} type="submit">
        {isPending ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}

const invitationInitialState: InvitationActionState = { status: "idle" };

export function InvitationForm({ workspaceId }: { workspaceId: string }) {
  const [state, formAction, isPending] = useActionState(
    createInvitationAction.bind(null, workspaceId),
    invitationInitialState,
  );
  const invitationUrl = state.invitationPath
    ? typeof window === "undefined"
      ? state.invitationPath
      : `${window.location.origin}${state.invitationPath}`
    : undefined;

  return (
    <form action={formAction} className="space-y-5">
      <div className="space-y-2">
        <label htmlFor="role" className="block text-sm font-medium">
          Role
        </label>
        <select
          id="role"
          name="role"
          defaultValue="MEMBER"
          className="min-h-10 w-full rounded-lg border bg-surface px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
        >
          <option value="MEMBER">Member</option>
          <option value="VIEWER">Viewer</option>
          <option value="ADMIN">Admin</option>
        </select>
        <p className="text-xs text-muted-foreground">
          Anyone with the link can join with this role.
        </p>
      </div>
      {state.status === "error" ? (
        <p className="text-sm text-danger" role="alert">
          {state.message}
        </p>
      ) : null}
      {state.status === "success" && invitationUrl ? (
        <div className="space-y-2 rounded-lg border bg-surface-raised p-3">
          <p className="text-sm text-success" role="status" aria-live="polite">
            {state.message}
          </p>
          <a className="block break-all text-sm text-primary underline" href={invitationUrl}>
            {invitationUrl}
          </a>
        </div>
      ) : null}
      <Button disabled={isPending} type="submit">
        {isPending ? "Creating…" : "Create invitation link"}
      </Button>
    </form>
  );
}
