import { db } from "@/lib/db";

import { validateProfileName } from "./profile-validation";

export async function updateProfileName(userId: string, value: unknown) {
  const result = validateProfileName(value);

  if (!result.ok) return result;

  await db.user.update({
    where: { id: userId },
    data: { name: result.name },
  });

  return result;
}
