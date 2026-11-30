import Link from "next/link";

import { AuthForm } from "@/components/auth/auth-form";

export default function SignInPage() {
  return (
    <section className="w-full max-w-md space-y-6">
      <div className="space-y-2 text-center">
        <p className="text-sm font-medium text-primary">Welcome back</p>
        <h1 className="text-3xl font-semibold tracking-tight">Sign in to DevFlow</h1>
        <p className="text-sm text-muted-foreground">Continue managing your projects and tasks.</p>
      </div>
      <AuthForm mode="sign-in" />
      <p className="text-center text-sm text-muted-foreground">
        Need an account?{" "}
        <Link className="font-medium text-foreground underline underline-offset-4" href="/sign-up">
          Sign up
        </Link>
      </p>
    </section>
  );
}
