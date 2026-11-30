import Link from "next/link";

import { AuthForm } from "@/components/auth/auth-form";

export default function SignUpPage() {
  return (
    <section className="w-full max-w-md space-y-6">
      <div className="space-y-2 text-center">
        <p className="text-sm font-medium text-primary">Start your workspace</p>
        <h1 className="text-3xl font-semibold tracking-tight">Create your DevFlow account</h1>
        <p className="text-sm text-muted-foreground">
          Bring your projects, tasks and team into one place.
        </p>
      </div>
      <AuthForm mode="sign-up" />
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link className="font-medium text-foreground underline underline-offset-4" href="/sign-in">
          Sign in
        </Link>
      </p>
    </section>
  );
}
