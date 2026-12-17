import { Card, CardContent, CardHeader, CardTitle, EmptyState } from "@/components/ui";

export function PlaceholderPage({
  eyebrow,
  title,
  description,
  nextStep,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  nextStep: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <p className="mb-2 text-sm font-medium text-primary">{eyebrow}</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
          {description}
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Coming next</CardTitle>
        </CardHeader>
        <CardContent>
          <EmptyState title="This workspace view is ready for content" description={nextStep} />
        </CardContent>
      </Card>
      {children}
    </div>
  );
}

export function ProjectsPageError({
  eyebrow,
  title,
  description,
  nextStep,
}: {
  eyebrow: string;
  title: string;
  description: string;
  nextStep: string;
}) {
  return (
    <PlaceholderPage
      eyebrow={eyebrow}
      title={title}
      description={description}
      nextStep={nextStep}
    />
  );
}

export function ProjectsPageSkeleton({ rows }: { rows: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-24 w-full animate-pulse rounded-xl bg-surface-raised" />
      ))}
    </div>
  );
}
