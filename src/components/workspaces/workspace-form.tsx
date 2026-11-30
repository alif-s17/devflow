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
