import { Card, CardContent, CardHeader, CardTitle, EmptyState } from "@/components/ui";

export function PlaceholderPage({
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
    </div>
  );
}
