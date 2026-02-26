"use client";

import { useMutation } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { createProjectAction } from "@/app/dashboard/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { DashboardProject } from "@/lib/dashboard/projects";
import { toProjectSlug } from "@/lib/projects/slug";

type ProjectSwitcherProps = {
  projects: DashboardProject[];
  activeSlug: string;
};

const CREATE_PROJECT_VALUE = "__create_project__";

export function ProjectSwitcher({
  projects,
  activeSlug,
}: ProjectSwitcherProps) {
  const router = useRouter();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [projectSlug, setProjectSlug] = useState("");
  const [isSlugCustom, setIsSlugCustom] = useState(false);

  const createProjectMutation = useMutation({
    mutationFn: createProjectAction,
    onSuccess: (result) => {
      if (result.error) {
        toast.error(result.error);
        return;
      }

      if (result.slug) {
        toast.success("Project created.");
        resetDialogState();
        setIsCreateDialogOpen(false);
        router.push(`/dashboard/${result.slug}`);
      }
    },
  });

  useEffect(() => {
    if (!isSlugCustom) {
      setProjectSlug(toProjectSlug(projectName));
    }
  }, [projectName, isSlugCustom]);

  const resetDialogState = () => {
    setProjectName("");
    setProjectSlug("");
    setIsSlugCustom(false);
  };

  const handleCreateProject = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    createProjectMutation.mutate({
      name: projectName,
      slug: projectSlug,
    });
  };

  return (
    <>
      <Dialog
        open={isCreateDialogOpen}
        onOpenChange={(nextOpen) => {
          setIsCreateDialogOpen(nextOpen);
          if (!nextOpen) {
            resetDialogState();
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create a new project</DialogTitle>
            <DialogDescription>
              Set a project name and URL slug. You can edit these later in
              settings.
            </DialogDescription>
          </DialogHeader>

          <form className="space-y-4" onSubmit={handleCreateProject}>
            <div className="space-y-2">
              <Label htmlFor="new-project-name">Project name</Label>
              <Input
                id="new-project-name"
                value={projectName}
                onChange={(event) => setProjectName(event.target.value)}
                placeholder="My App"
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="new-project-slug">Project slug</Label>
              <Input
                id="new-project-slug"
                value={projectSlug}
                onChange={(event) => {
                  setProjectSlug(toProjectSlug(event.target.value));
                  setIsSlugCustom(true);
                }}
                placeholder="my-app"
              />
              <p className="text-xs text-muted-foreground">
                Public URL: /u/{projectSlug || "my-app"}
              </p>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsCreateDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createProjectMutation.isPending}>
                {createProjectMutation.isPending
                  ? "Creating..."
                  : "Create project"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground sm:text-sm">
        <span className="hidden shrink-0 sm:inline">Project</span>
        <Select
          value={activeSlug}
          disabled={createProjectMutation.isPending}
          onValueChange={(nextSlug) => {
            if (nextSlug === CREATE_PROJECT_VALUE) {
              setIsCreateDialogOpen(true);
              return;
            }

            router.push(`/dashboard/${nextSlug}`);
          }}
        >
          <SelectTrigger
            className="w-[180px] max-w-[54vw] rounded-full bg-background font-semibold"
            size="sm"
            aria-label="Select project"
          >
            <SelectValue placeholder="Select project" />
          </SelectTrigger>
          <SelectContent>
            {projects.map((project) => (
              <SelectItem key={project.id} value={project.slug}>
                {project.name}
              </SelectItem>
            ))}
            <SelectSeparator />
            <SelectItem value={CREATE_PROJECT_VALUE}>
              <span className="inline-flex items-center gap-2">
                <Plus className="size-4" />
                Create project
              </span>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
    </>
  );
}
