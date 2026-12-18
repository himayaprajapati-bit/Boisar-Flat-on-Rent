import { NextResponse } from "next/server";
import { z } from "zod";
import { requireStaffRolesApi } from "@/lib/auth/staff-api";
import { createAdminClient } from "@/lib/local-db/server";

const provisionStaffSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  mobile: z.string().regex(/^[6-9]\d{9}$/),
  role: z.enum(["field_agent", "operations_admin", "regional_admin", "admin", "super_admin"]),
  tempPassword: z.string().min(10, "Temporary password must be at least 10 characters"),
  confirmedAction: z.literal(true),
});

const patchUserSchema = z.object({
  userId: z.string().uuid(),
  isActive: z.boolean().optional(),
  role: z
    .enum([
      "owner",
      "tenant",
      "broker",
      "field_agent",
      "operations_admin",
      "regional_admin",
      "admin",
      "super_admin",
    ])
    .optional(),
  confirmedAction: z.literal(true),
});

export async function POST(request: Request) {
  const auth = await requireStaffRolesApi(["super_admin"]);
  if (auth.error || !auth.supabase || !auth.user) return auth.error!;

  const body = await request.json();
  const parsed = provisionStaffSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid staff provisioning data." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const adminClient = createAdminClient();

  const { data: created, error: createErr } =
    await adminClient.auth.admin.createUser({
      email: d.email,
      password: d.tempPassword,
      email_confirm: true,
      user_metadata: {
        full_name: d.fullName,
        mobile: d.mobile,
        requested_role: "tenant",
      },
    });

  if (createErr || !created.user) {
    return NextResponse.json(
      { error: createErr?.message || "Could not create user." },
      { status: 400 }
    );
  }

  const newUserId = created.user.id;

  await adminClient.from("user_roles").delete().eq("user_id", newUserId);
  await adminClient.from("user_roles").insert({
    user_id: newUserId,
    role: d.role,
    is_primary: true,
    granted_by: auth.user.id,
  });

  if (d.role === "field_agent") {
    await adminClient.from("agent_profiles").upsert(
      {
        user_id: newUserId,
        employee_code: `AGT-${Date.now().toString().slice(-5)}`,
        is_available: true,
        created_by: auth.user.id,
      },
      { onConflict: "user_id" }
    );
  }

  await auth.supabase.from("audit_logs").insert({
    actor_id: auth.user.id,
    actor_role: auth.role,
    action: "privileged_user_provisioned",
    resource_type: "user",
    resource_id: newUserId,
    details: { email: d.email, role: d.role },
  });

  return NextResponse.json({
    ok: true,
    userId: newUserId,
    email: d.email,
    role: d.role,
  });
}

export async function PATCH(request: Request) {
  const auth = await requireStaffRolesApi(["super_admin"]);
  if (auth.error || !auth.supabase || !auth.user) return auth.error!;

  const body = await request.json();
  const parsed = patchUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid user governance update." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  if (d.userId === auth.user.id && d.isActive === false) {
    return NextResponse.json(
      { error: "Super Admin cannot deactivate their own active account." },
      { status: 400 }
    );
  }

  if (d.isActive !== undefined) {
    const { error } = await auth.supabase
      .from("profiles")
      .update({ is_active: d.isActive })
      .eq("id", d.userId);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
  }

  if (d.role) {
    await auth.supabase.from("user_roles").delete().eq("user_id", d.userId);
    const { error: roleErr } = await auth.supabase.from("user_roles").insert({
      user_id: d.userId,
      role: d.role,
      is_primary: true,
      granted_by: auth.user.id,
    });
    if (roleErr) {
      return NextResponse.json({ error: roleErr.message }, { status: 400 });
    }
    if (d.role === "field_agent") {
      await auth.supabase.from("agent_profiles").upsert(
        {
          user_id: d.userId,
          employee_code: `AGT-${Date.now().toString().slice(-5)}`,
          is_available: true,
          created_by: auth.user.id,
        },
        { onConflict: "user_id" }
      );
    }
  }

  await auth.supabase.from("audit_logs").insert({
    actor_id: auth.user.id,
    actor_role: auth.role,
    action: "user_role_or_status_updated",
    resource_type: "user",
    resource_id: d.userId,
    details: { is_active: d.isActive, role: d.role },
  });

  return NextResponse.json({ ok: true });
}
