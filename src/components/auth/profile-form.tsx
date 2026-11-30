"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { updateProfileAction, type ProfileActionState } from "@/modules/auth/profile-actions";

const initialState: ProfileActionState = { status: "idle" };

export function ProfileForm({ name }: { name: string }) {
  const [state, formAction, isPending] = useActionState(updateProfileAction, initialState);

  return (
    <form action={formAction} className="space-y-5">
      <FormField
        id="name"
        label="Display name"
        name="name"
        defaultValue={name}
        maxLength={80}
        required
        description="This name is shown across your DevFlow workspace."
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
