"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { usePathname } from "next/navigation";
import { ProjectsPageError, ProjectsPageSkeleton } from "@/components/app-shell/placeholder-page";
import { ProjectSummary } from "@/modules/projects/project-service";
import { getProjectsAction } from "@/modules/projects/project-actions";
import { ProjectForm } from "@/components/projects/project-form";

export default function ProjectsPage() {
  const pathname = usePathname();
  const workspaceId = pathname.split("/").at(3);

  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [mode, setMode] = useState<"list" | "create" | "edit" | "archive">("list");
  const [formData, setFormData] = useState<{
    name: string;
    description?: string;
    dueDate?: string;
    status?: "ACTIVE" | "ARCHIVED";
    projectId?: string;
  }>({ name: "" });

  const [editingProject, setEditingProject] = useState<ProjectSummary | null>(null);

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!workspaceId) return;

    let isMounted = true;

    // Use a promise or microtask to avoid synchronous setState inside effect body
    Promise.resolve().then(() => {
      if (isMounted) {
        setLoading(true);
        setError(null);
      }
    });

    getProjectsAction(workspaceId)
      .then((result) => {
        if (!isMounted) return;
        if (result.error) {
          setError(result.error);
          setProjects([]);
        } else {
          setProjects(result.projects);
        }
      })
      .catch(() => {
        if (!isMounted) return;
        setError("Failed to load projects");
        setProjects([]);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [workspaceId, refreshKey]);

  if (!workspaceId) {
    return (
      <ProjectsPageError
        eyebrow="Workspace projects"
        title="Projects"
        description="Workspace ID not found."
        nextStep="Project creation and project-level progress will be added in the projects unit."
      />
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Projects</CardTitle>
        </CardHeader>
        <CardContent>
          {loading && <ProjectsPageSkeleton rows={4} />}

          {error && <p className="text-destructive">{error}</p>}

          {!loading && projects.length === 0 && (
            <p className="text-muted-foreground">No projects found. Create one to get started.</p>
          )}

          {!loading && projects.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onEdit={(p) => setEditingProject(p)}
                  onArchive={(id, name) => {
                    setMode("archive");
                    setFormData({ ...formData, projectId: id, name });
                  }}
                />
              ))}
            </div>
          )}

          {/* Create/Edit/Form Section */}
          {mode === "list" && (
            <div className="mt-4">
              <Button onClick={() => setMode("create")} variant="primary">
                Create Project
              </Button>
            </div>
          )}

          {mode === "create" && (
            <ProjectForm
              workspaceId={workspaceId}
              mode="create"
              initialValues={{
                name: formData.name,
                description: formData.description ?? undefined,
                dueDate: formData.dueDate,
                status: formData.status,
              }}
              onSuccess={() => {
                setMode("list");
                setRefreshKey((k) => k + 1);
              }}
            />
          )}

          {editingProject && (
            <div className="mt-4">
              <ProjectForm
                workspaceId={workspaceId}
                mode="edit"
                initialValues={{
                  name: editingProject.name,
                  description: editingProject.description ?? undefined,
                  dueDate: editingProject.dueDate?.toISOString().split("T")[0] || "",
                  status: editingProject.status,
                  projectId: editingProject.id,
                }}
                onSuccess={() => {
                  setEditingProject(null);
                  setMode("list");
                  setRefreshKey((k) => k + 1);
                }}
              />
            </div>
          )}

          {mode === "archive" && formData.projectId && (
            <ProjectForm
              workspaceId={workspaceId}
              mode="archive"
              initialValues={{
                name: formData.name,
                description: formData.description,
                dueDate: formData.dueDate,
                status: formData.status,
                projectId: formData.projectId,
              }}
              onSuccess={() => {
                setMode("list");
                setRefreshKey((k) => k + 1);
              }}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ProjectCard({
  project,
  onEdit,
  onArchive,
}: {
  project: ProjectSummary;
  onEdit: (project: ProjectSummary) => void;
  onArchive: (projectId: string, name: string) => void;
}) {
  return (
    <Card className="p-4">
      <CardHeader className="pb-2">
        <CardTitle className="line-clamp-1">{project.name}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-1">
        {project.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">{project.description}</p>
        )}
        {project.dueDate && (
          <p className="text-xs text-muted-foreground">
            Due: {new Date(project.dueDate).toLocaleDateString()}
          </p>
        )}
        <div className="flex items-center gap-2">
          <span className="text-xs capitalize">
            {project.status === "ACTIVE" ? "Active" : "Archived"}
          </span>
        </div>
      </CardContent>
      <div className="flex gap-2 mt-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onEdit(project)}
          aria-label={`Edit project ${project.name}`}
        >
          ✏️
        </Button>
        {project.status === "ACTIVE" && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onArchive(project.id, project.name)}
            aria-label={`Archive project ${project.name}`}
          >
            📦
          </Button>
        )}
      </div>
    </Card>
  );
}
