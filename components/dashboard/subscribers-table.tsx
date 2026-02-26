"use client";

import { useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

type SubscriberRow = {
  id: string;
  email: string;
  status: "pending" | "confirmed";
  createdAt: string | null;
};

type SubscribersTableProps = {
  projectSlug: string;
  rows: SubscriberRow[];
};

function formatDate(value: string | null) {
  if (!value) {
    return "-";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return format(date, "MMM d, yyyy");
}

export function SubscribersTable({ projectSlug, rows }: SubscribersTableProps) {
  const router = useRouter();

  const removeMutation = useMutation({
    mutationFn: async (subscriberId: string) => {
      const response = await fetch(
        `/api/projects/${projectSlug}/subscribers/${subscriberId}`,
        {
          method: "DELETE",
        },
      );

      const payload = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        throw new Error(payload?.error ?? "Could not remove subscriber.");
      }
    },
    onSuccess: () => {
      toast.success("Subscriber removed.");
      router.refresh();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-6 text-sm text-muted-foreground">
        No subscribers yet.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
      <table className="w-full min-w-[560px]">
        <thead className="border-b border-border bg-background">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
              Email
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
              Status
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
              Subscribed
            </th>
            <th className="px-4 py-3 text-right text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const isPendingDelete =
              removeMutation.isPending && removeMutation.variables === row.id;

            return (
              <tr
                key={row.id}
                className="border-b border-border last:border-none"
              >
                <td className="px-4 py-3 text-sm text-foreground">
                  {row.email}
                </td>
                <td className="px-4 py-3 text-sm capitalize text-muted-foreground">
                  {row.status}
                </td>
                <td className="px-4 py-3 text-sm text-muted-foreground">
                  {formatDate(row.createdAt)}
                </td>
                <td className="px-4 py-3 text-right">
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="rounded-full"
                    disabled={isPendingDelete}
                    onClick={() => removeMutation.mutate(row.id)}
                  >
                    {isPendingDelete ? "Removing..." : "Remove"}
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
