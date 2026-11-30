"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  acceptInvitationAction,
  type InvitationActionState,
} from "@/modules/workspaces/invitation-actions";

const initialState: InvitationActionState = { status: "idle" };

export function AcceptInvitationForm({ token }: { token: string }) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(
    acceptInvitationAction.bind(null, token),
    initialState,
  );

  useEffect(() => {
    if (state.status === "success" && state.workspaceId) {
      router.push(`/workspaces/${state.workspaceId}/overview`);
    }
  }, [router, state.status, state.workspaceId]);

  return (
    <form action={formAction} className="space-y-4">
      {state.status === "error" ? (
        <p className="text-sm text-danger" role="alert">
          {state.message}
        </p>
      ) : null}
      <Button disabled={isPending} type="submit">
        {isPending ? "Joining…" : "Join workspace"}
      </Button>
    </form>
  );
}
