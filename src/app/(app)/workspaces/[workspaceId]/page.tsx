"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectContent, SelectItem } from "@/components/ui/select";
import { usePathname, useSearchParams } from "next/navigation";
import { ProjectsPageError, ProjectsPageSkeleton } from "@/components/app-shell/placeholder-page";
import { ProjectSummary } from "@/modules/projects/project-service";
import { getProjectsAction, getProjectAction } from "@/modules/projects/project-actions";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ProjectFormValues } from "@/modules/projects/project-actions";
import { ProjectForm } from "@/components/projects/project-form";

export function ProjectsPage() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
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

  useEffect(() => {
    if (!workspaceId) {
      setError("Workspace ID not found");
      setLoading(false);
      return;
    }
    loadProjects();
  }, [workspaceId]);

  const loadProjects = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getProjectsAction(workspaceId);
      if (result.error) {
        setError(result.error);
        setProjects([]);
      } else {
        setProjects(result.projects);
      }
    } catch (err) {
      setError("Failed to load projects");
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data: ProjectFormValues) => {
    setLoading(true);
    setError(null);

    try {
      switch (mode) {
        case "create": {
          const result = await createProjectAction(workspaceId, data);
          if (result.status === "error") {
            setError(result.message);
          } else {
            setFormData({ name: "", description: undefined, dueDate: undefined, status: "ACTIVE" });
            setMode("list");
            loadProjects();
          }
          break;
        }
        case "edit": {
          if (!formData.projectId) break;
          const result = await updateProjectAction(
            workspaceId,
            formData.projectId,
            formData
          );
          if (result.status === "error") {
            setError(result.message);
          } else {
            setFormData({ name: "", description: undefined, dueDate: undefined, status: "ACTIVE" });
            setMode("list");
            loadProjects();
          }
          break;
        }
        case "archive": {
          if (!formData.projectId) break;
          const result = await archiveProjectAction(workspaceId, formData.projectId);
          if (result.status === "error") {
            setError(result.message);
          } else {
            setFormData({ name: "", description: undefined, dueDate: undefined, status: "ACTIVE" });
            setMode("list");
            loadProjects();
          }
          break;
        }
      }
    } catch (err) {
      setError("Operation failed");
    } finally {
      setLoading(false);
    }
  };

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

          {error && (
            <p className="text-destructive">{error}</p>
          )}

          {!loading && projects.length === 0 && (
            <p className="text-muted-foreground">
              No projects found. Create one to get started.
            </p>
          )}

          {!loading && projects.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}

          {/* Create/Edit/Form Section */}
          {mode === "list" && (
            <div className="mt-4">
              <Button onClick={() => setMode("create")} className="primary">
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
                description: formData.description,
                dueDate: formData.dueDate,
                status: formData.status,
              }}
              onSuccess={() => {
                setMode("list");
                loadProjects();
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
                  description: editingProject.description,
                  dueDate: editingProject.dueDate?.toISOString().split("T")[0] || "",
                  status: editingProject.status,
                  projectId: editingProject.id,
                }}
                onSuccess={() => {
                  setEditingProject(null);
                  setMode("list");
                  loadProjects();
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
                loadProjects();
              }}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ProjectCard({ project }: { project: ProjectSummary }) {
  return (
    <Card className="p-4">
      <CardHeader className="pb-2">
        <CardTitle className="line-clamp-1">{project.name}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-1">
        {project.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {project.description}
          </p>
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
          variant="outline"
          size="icon"
          onClick={() => setEditingProject(project)}
          aria-label={`Edit project ${project.name}`}
        >
          ✏️
        </Button>
        {project.status === "ACTIVE" && (
          <Button
            variant="outline"
            size="icon"
            onClick={() => {
              setMode("archive");
              setFormData({
                ...formData,
                projectId: project.id,
                name: project.name,
              });
            }}
            aria-label={`Archive project ${project.name}`}
          >
            📦
          </Button>
        )}
      </div>
    </Card>
  );
}