import { NextResponse } from "next/server";
import { z } from "zod";
import { requireStaffRolesApi } from "@/lib/auth/staff-api";

const settingsSchema = z.object({
  key: z.string().min(2).max(80),
  value: z.record(z.string(), z.unknown()),
  description: z.string().max(300).optional(),
  confirmedAction: z.literal(true),
});

export async function POST(request: Request) {
  const auth = await requireStaffRolesApi(["super_admin"]);
  if (auth.error || !auth.supabase || !auth.user) return auth.error!;

  const body = await request.json();
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid setting payload." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const { error } = await auth.supabase.from("system_settings").upsert(
    {
      key: d.key,
      value: d.value,
      description: d.description || null,
      updated_by: auth.user.id,
    },
    { onConflict: "key" }
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await auth.supabase.from("audit_logs").insert({
    actor_id: auth.user.id,
    actor_role: auth.role,
    action: "system_setting_updated",
    resource_type: "system_setting",
    resource_id: d.key,
    details: d.value,
  });

  return NextResponse.json({ ok: true });
}
