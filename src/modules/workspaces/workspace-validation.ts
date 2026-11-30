const MIN_WORKSPACE_NAME_LENGTH = 2;
const MAX_WORKSPACE_NAME_LENGTH = 80;

export function validateWorkspaceName(
  value: unknown,
): { ok: true; name: string } | { ok: false; message: string } {
  if (typeof value !== "string") {
    return { ok: false, message: "Enter a workspace name." };
  }

  const name = value.trim();

  if (name.length < MIN_WORKSPACE_NAME_LENGTH) {
    return { ok: false, message: "Your workspace name must be at least 2 characters." };
  }

  if (name.length > MAX_WORKSPACE_NAME_LENGTH) {
    return { ok: false, message: "Your workspace name must be 80 characters or fewer." };
  }

  return { ok: true, name };
}

export const WORKSPACE_NAME_MAX_LENGTH = MAX_WORKSPACE_NAME_LENGTH;
