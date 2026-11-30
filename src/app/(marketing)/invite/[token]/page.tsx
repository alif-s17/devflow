import Link from "next/link";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { AcceptInvitationForm } from "@/components/workspaces/accept-invitation-form";
import { getSession } from "@/lib/session";

export const instant = false;

export default async function InvitationPage({ params }: { params: Promise<{ token: string }> }) {
  const session = await getSession();
  const { token } = await params;

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Join a DevFlow workspace</CardTitle>
          <p className="text-sm text-muted-foreground">
            {session
              ? "Accept the invitation to join this workspace."
              : "Sign in or create an account, then reopen this invitation link."}
          </p>
        </CardHeader>
        <CardContent>
          {session ? (
            <AcceptInvitationForm token={token} />
          ) : (
            <div className="flex gap-3">
              <Link className="text-sm font-medium text-primary underline" href="/sign-in">
                Sign in
              </Link>
              <Link className="text-sm font-medium text-primary underline" href="/sign-up">
                Create account
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
