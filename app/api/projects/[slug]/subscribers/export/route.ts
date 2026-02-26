import { NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase/server";

function escapeCsv(value: string) {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replaceAll('"', '""')}"`;
  }

  return value;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const supabase = await getSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("id")
    .eq("slug", slug)
    .eq("user_id", user.id)
    .maybeSingle();

  if (projectError) {
    return NextResponse.json({ error: projectError.message }, { status: 500 });
  }

  if (!project) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  const { data: subscribers, error } = await supabase
    .from("subscribers")
    .select("email, status, created_at")
    .eq("project_id", project.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const lines = ["email,status,subscribed_at"];

  for (const subscriber of subscribers ?? []) {
    const createdAt = subscriber.created_at ?? "";
    const status = subscriber.status ?? "pending";

    lines.push(
      `${escapeCsv(subscriber.email)},${escapeCsv(status)},${escapeCsv(createdAt)}`,
    );
  }

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${slug}-subscribers.csv"`,
    },
  });
}
