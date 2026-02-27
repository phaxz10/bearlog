"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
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

const createProjectSchema = z.object({
  projectName: z
    .string()
    .trim()
    .min(2, "Project name must be at least 2 characters.")
    .max(80, "Project name must be 80 characters or less."),
  projectSlug: z
    .string()
    .trim()
    .min(1, "Project slug is required.")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers, and dashes only.",
    ),
});

type CreateProjectValues = z.infer<typeof createProjectSchema>;

const CREATE_PROJECT_VALUE = "__create_project__";

export function ProjectSwitcher({
  projects,
  activeSlug,
}: ProjectSwitcherProps) {
  const router = useRouter();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isSlugCustom, setIsSlugCustom] = useState(false);
  const {
    register,
    watch,
    setValue,
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<CreateProjectValues>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: {
      projectName: "",
      projectSlug: "",
    },
  });

  const projectName = watch("projectName");
  const projectSlug = watch("projectSlug");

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
      setValue("projectSlug", toProjectSlug(projectName), {
        shouldDirty: true,
      });
    }
  }, [projectName, isSlugCustom, setValue]);

  const resetDialogState = () => {
    reset();
    setIsSlugCustom(false);
  };

  const handleCreateProject = handleSubmit((values) => {
    createProjectMutation.mutate({
      name: values.projectName,
      slug: values.projectSlug,
    });
  });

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
                {...register("projectName", { required: true })}
                placeholder="My App"
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="new-project-slug">Project slug</Label>
              <Input
                id="new-project-slug"
                {...register("projectSlug", { required: true })}
                value={projectSlug}
                onChange={(event) => {
                  setValue("projectSlug", toProjectSlug(event.target.value), {
                    shouldDirty: true,
                  });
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
              <Button
                type="submit"
                disabled={createProjectMutation.isPending || isSubmitting}
              >
                {createProjectMutation.isPending || isSubmitting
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
