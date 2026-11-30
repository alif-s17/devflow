"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  deleteWorkspaceAction,
  type WorkspaceActionState,
} from "@/modules/workspaces/workspace-actions";

const initialState: WorkspaceActionState = { status: "idle" };

export function WorkspaceDangerZone({ workspaceId }: { workspaceId: string }) {
  const [state, action, isPending] = useActionState(
    deleteWorkspaceAction.bind(null, workspaceId),
    initialState,
  );
  const router = useRouter();

  useEffect(() => {
    if (state.status === "success") router.push("/workspaces");
  }, [router, state.status]);

  return (
    <form
      action={action}
      className="space-y-3"
      onSubmit={() =>
        window.confirm("Delete this workspace? Its data will be hidden from all members.")
      }
    >
      <p className="text-sm leading-6 text-muted-foreground">
        This hides the workspace and its content from all members while preserving the data for
        recovery.
      </p>
      <Button disabled={isPending} type="submit" variant="danger">
        {isPending ? "Deleting…" : "Delete workspace"}
      </Button>
      {state.status === "error" ? (
        <p className="text-sm text-danger" role="alert">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
