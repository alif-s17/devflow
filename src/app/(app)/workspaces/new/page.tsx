import { CreateWorkspaceForm } from "@/components/workspaces/workspace-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";

export default function NewWorkspacePage() {
  return (
    <div className="mx-auto max-w-2xl p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <p className="mb-2 text-sm font-medium text-primary">Workspace setup</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Create a workspace</h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
          Give your team a focused home for projects, tasks and collaboration.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Workspace details</CardTitle>
        </CardHeader>
        <CardContent>
          <CreateWorkspaceForm />
        </CardContent>
      </Card>
    </div>
  );
}
