"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import {
  changeMemberRoleAction,
  type MemberActionState,
} from "@/modules/workspaces/member-actions";
import { editableMemberRoles, getMemberRoleLabel } from "@/modules/workspaces/member-validation";

const initialState: MemberActionState = { status: "idle" };

export function MemberRoleForm({
  workspaceId,
  memberId,
  role,
}: {
  workspaceId: string;
  memberId: string;
  role: (typeof editableMemberRoles)[number];
}) {
  const [state, formAction, isPending] = useActionState(
    changeMemberRoleAction.bind(null, workspaceId, memberId),
    initialState,
  );

  return (
    <form action={formAction} className="flex flex-wrap items-center justify-end gap-2">
      <label className="sr-only" htmlFor={`role-${memberId}`}>
        Role for this member
      </label>
      <select
        id={`role-${memberId}`}
        name="role"
        defaultValue={role}
        aria-describedby={state.status === "error" ? `role-${memberId}-message` : undefined}
        className="min-h-9 rounded-lg border bg-surface px-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
      >
        {editableMemberRoles.map((option) => (
          <option key={option} value={option}>
            {getMemberRoleLabel(option)}
          </option>
        ))}
      </select>
      <Button disabled={isPending} size="sm" type="submit" variant="secondary">
        {isPending ? "Saving…" : "Save"}
      </Button>
      {state.status === "error" ? (
        <p
          id={`role-${memberId}-message`}
          className="basis-full text-right text-xs text-danger"
          role="alert"
        >
          {state.message}
        </p>
      ) : state.status === "success" ? (
        <p className="basis-full text-right text-xs text-success" role="status" aria-live="polite">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
