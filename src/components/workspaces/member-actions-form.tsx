"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  removeMemberAction,
  transferOwnershipAction,
  type MemberActionState,
} from "@/modules/workspaces/member-actions";

const initialState: MemberActionState = { status: "idle" };

export function MemberActionsForm({
  workspaceId,
  memberId,
  canTransfer,
}: {
  workspaceId: string;
  memberId: string;
  canTransfer: boolean;
}) {
  const [removeState, removeAction, isRemoving] = useActionState(
    removeMemberAction.bind(null, workspaceId, memberId),
    initialState,
  );
  const [transferState, transferAction, isTransferring] = useActionState(
    transferOwnershipAction.bind(null, workspaceId, memberId),
    initialState,
  );
  const state = transferState.status !== "idle" ? transferState : removeState;
  const router = useRouter();
  const refreshed = useRef(false);

  useEffect(() => {
    if (state.status === "success" && state.message === "Member removed." && !refreshed.current) {
      refreshed.current = true;
      router.refresh();
    }
  }, [router, state.message, state.status]);

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {canTransfer ? (
        <form
          action={transferAction}
          onSubmit={() => window.confirm("Transfer workspace ownership to this member?")}
        >
          <Button disabled={isTransferring || isRemoving} size="sm" type="submit" variant="ghost">
            {isTransferring ? "Transferring…" : "Make owner"}
          </Button>
        </form>
      ) : null}
      <form
        action={removeAction}
        onSubmit={() => window.confirm("Remove this member from the workspace?")}
      >
        <Button disabled={isRemoving || isTransferring} size="sm" type="submit" variant="secondary">
          {isRemoving ? "Removing…" : "Remove"}
        </Button>
      </form>
      {state.status === "error" ? (
        <p className="basis-full text-right text-xs text-danger" role="alert">
          {state.message}
        </p>
      ) : state.status === "success" ? (
        <p className="basis-full text-right text-xs text-success" role="status" aria-live="polite">
          {state.message}
        </p>
      ) : null}
    </div>
  );
}
