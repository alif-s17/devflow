const MIN_PROFILE_NAME_LENGTH = 2;
const MAX_PROFILE_NAME_LENGTH = 80;

export function validateProfileName(
  value: unknown,
): { ok: true; name: string } | { ok: false; message: string } {
  if (typeof value !== "string") {
    return { ok: false, message: "Enter a display name." };
  }

  const name = value.trim();

  if (name.length < MIN_PROFILE_NAME_LENGTH) {
    return { ok: false, message: "Your display name must be at least 2 characters." };
  }

  if (name.length > MAX_PROFILE_NAME_LENGTH) {
    return { ok: false, message: "Your display name must be 80 characters or fewer." };
  }

  return { ok: true, name };
}
