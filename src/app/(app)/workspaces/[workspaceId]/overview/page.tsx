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
      <section
        className="rounded-xl border bg-surface p-6 shadow-card"
        aria-labelledby="getting-started-heading"
      >
        <h2 id="getting-started-heading" className="text-lg font-semibold">
          Getting started
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
          The workspace switcher is a placeholder for now. Once workspaces and projects are
          connected, this overview will become your home for progress, overdue work and upcoming
          tasks.
        </p>
      </section>
    </div>
  );
}
