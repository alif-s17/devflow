import { Button, Card, CardContent, CardHeader, CardTitle, EmptyState } from "@/components/ui";

export default function WorkspaceOverviewPage() {
  return (
    <div className="mx-auto max-w-6xl p-6 sm:p-8">
      <div className="mb-8">
        <p className="mb-2 text-sm font-medium text-primary">Workspace overview</p>
        <h1 className="text-3xl font-semibold tracking-tight">Good morning, Alex</h1>
        <p className="mt-2 text-muted-foreground">
          Your workspace shell is ready. Projects and tasks will appear here next.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Getting started</CardTitle>
        </CardHeader>
        <CardContent>
          <EmptyState
            title="No projects yet"
            description="Create your first project to bring progress, overdue work and upcoming tasks into this overview."
            action={<Button>New project</Button>}
          />
        </CardContent>
      </Card>
    </div>
  );
}
