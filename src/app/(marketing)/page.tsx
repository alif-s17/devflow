import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

const FEATURES = [
  {
    title: "Plan with clarity",
    description:
      "Break work into projects, tasks and subtasks so nothing slips through the cracks.",
    icon: (
      <svg
        className="size-6 text-primary"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M22 12h-4l-3 3 L9 7l-3 3H2" />
      </svg>
    ),
  },
  {
    title: "Drag and drop board",
    description: "Move tasks across five status columns with keyboard and pointer drag-and-drop.",
    icon: (
      <svg
        className="size-6 text-primary"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M13 2V6H2M17 2V6H6M13 10V14H2M17 10V14H6M2 18h16" />
      </svg>
    ),
  },
  {
    title: "AI task breakdown",
    description: "Turn a goal into an editable task proposal you approve before anything is saved.",
    icon: (
      <svg
        className="size-6 text-ai"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
      </svg>
    ),
  },
  {
    title: "Team workspaces",
    description: "Invite members, set roles, and keep every workspace's data isolated.",
    icon: (
      <svg
        className="size-6 text-primary"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
] as const;

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Link href="/" className="flex items-center gap-2" aria-label="DevFlow home">
              <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center text-primary-foreground text-sm font-semibold">
                D
              </div>
              <span className="text-xl font-bold tracking-tight">DevFlow</span>
            </Link>
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
              <Link
                href="/sign-in"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                Sign in
              </Link>
            </nav>
            <div className="flex items-center gap-3">
              <Link
                href="/sign-in"
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors md:hidden"
              >
                Sign in
              </Link>
              <Link href="/sign-up">
                <Button variant="outline" size="sm">
                  Get started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <section className="relative isolate overflow-hidden px-4 pt-16 pb-32 sm:px-6 sm:pt-24 sm:pb-40 lg:px-8 lg:pt-36 lg:pb-48 xl:pt-48 xl:pb-64">
        {/* Gradient glow accents (Expressive level). Never place small text directly on them. */}
        <div
          className="absolute -top-[40%] -left-[20%] w-[700px] h-[700px] rounded-full bg-primary/10 blur-[140px] -z-10"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-[30%] -right-[15%] w-[600px] h-[600px] rounded-full bg-primary-glow/10 blur-[120px] -z-10"
          aria-hidden="true"
        />

        {/* Subtle grain texture, Expressive screens only */}
        <div
          className="absolute inset-0 opacity-[0.02] pointer-events-none -z-10"
          style={{
            backgroundImage:
              'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22n%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22/%3E%3C/svg%3E")',
          }}
          aria-hidden="true"
        />

        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-5xl sm:text-6xl tracking-tight font-bold text-foreground sm:leading-tight">
            Plan, track, ship. Together.
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mt-6 sm:mt-8">
            Focused project and task management for software teams. Workspaces, boards, lists and
            AI-powered task breakdowns — built to ship.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10 sm:mt-12">
            <Link href="/sign-up">
              <Button size="lg" className="w-full sm:w-auto">
                Get started free
              </Button>
            </Link>
            <Link href="/sign-in">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                Sign in
              </Button>
            </Link>
          </div>

          {/* Hand-drawn arrow accent beneath the hero, one per landing section */}
          <div className="mt-14 sm:mt-20 flex justify-center">
            <svg
              className="w-48 sm:w-64 text-primary drop-shadow-sm"
              viewBox="0 0 200 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              role="img"
              aria-label="Getting started"
            >
              <path
                d="M 5 28 Q 30 22 55 28 Q 80 34 105 26 Q 130 18 155 26 Q 180 34 195 26"
                stroke="currentColor"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M 188 24 L 195 26 L 188 30"
                stroke="currentColor"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-surface py-24 sm:py-32 lg:py-40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 sm:mb-20">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground mb-4">
              Everything a team needs to ship
            </h2>
            <p className="text-muted-foreground">Features built for focused work.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature) => (
              <Card
                key={feature.title}
                className="hover:shadow-raised transition-shadow duration-200 motion-safe:group"
              >
                <CardHeader className="p-6">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    {feature.icon}
                  </div>
                  <CardTitle className="text-lg font-semibold">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent className="p-6 pt-0">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
