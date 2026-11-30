import { ProfileForm } from "@/components/auth/profile-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { requireSession } from "@/lib/session";

export default async function ProfilePage() {
  const session = await requireSession();

  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <p className="mb-2 text-sm font-medium text-primary">Your account</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Profile</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
          Keep your personal details current for your DevFlow workspace.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Personal details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <ProfileForm name={session.user.name} />
          <div className="border-t pt-5">
            <p className="text-sm font-medium">Email address</p>
            <p className="mt-1 text-sm text-muted-foreground">{session.user.email}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              Email changes and verification will be added with account security settings.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
