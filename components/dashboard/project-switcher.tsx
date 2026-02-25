"use client";

import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useEffect, useState, useTransition } from "react";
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
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!isSlugCustom) {
      setProjectSlug(toProjectSlug(projectName));
    }
  }, [projectName, isSlugCustom]);

  const resetDialogState = () => {
    setProjectName("");
    setProjectSlug("");
    setIsSlugCustom(false);
    setMessage(null);
  };

  const handleCreateProject = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(null);

    startTransition(async () => {
      const result = await createProjectAction({
        name: projectName,
        slug: projectSlug,
      });

      if (result.error) {
        setMessage(result.error);
        return;
      }

      if (result.slug) {
        resetDialogState();
        setIsCreateDialogOpen(false);
        router.push(`/dashboard/${result.slug}`);
      }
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

            {message ? (
              <p className="rounded-md border border-destructive/30 bg-danger-bg px-3 py-2 text-sm text-destructive">
                {message}
              </p>
            ) : null}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsCreateDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Creating..." : "Create project"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground sm:text-sm">
        <span className="hidden shrink-0 sm:inline">Project</span>
        <Select
          value={activeSlug}
          disabled={isPending}
          onValueChange={(nextSlug) => {
            if (nextSlug === CREATE_PROJECT_VALUE) {
              setIsCreateDialogOpen(true);
              return;
            }

            startTransition(() => {
              router.push(`/dashboard/${nextSlug}`);
            });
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
