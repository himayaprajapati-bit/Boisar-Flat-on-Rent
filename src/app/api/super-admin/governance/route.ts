import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireStaffRolesApi } from "@/lib/auth/staff-api";
import { getLocalDb, persistLocalDb } from "@/lib/local-db/store";
import { PERMISSION_ACTIONS } from "@/lib/crm/enterprise-types";

const governanceSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("update_governance"),
    patch: z.record(z.string(), z.unknown()),
  }),
  z.object({
    action: z.literal("update_permission"),
    role: z.string().min(2),
    module: z.string().min(2),
    permAction: z.enum(PERMISSION_ACTIONS as [string, ...string[]]),
    allowed: z.boolean(),
  }),
  z.object({
    action: z.literal("assign_regional_admin"),
    userId: z.string().min(1),
    regionSlugs: z.array(z.string()).min(1),
    userLimit: z.number().int().positive().default(500),
    canApproveAds: z.boolean().default(false),
    canApproveListings: z.boolean().default(true),
  }),
  z.object({
    action: z.literal("toggle_regional_admin"),
    assignmentId: z.string().min(1),
    isActive: z.boolean(),
  }),
  z.object({
    action: z.literal("account_recovery"),
    userId: z.string().min(1),
    recoveryAction: z.enum([
      "trigger_reset",
      "resend_verification",
      "unlock_account",
      "lock_account",
      "force_logout",
      "verify_mobile",
    ]),
  }),
  z.object({
    action: z.literal("broadcast_notification"),
    targetAudience: z.enum(["all", "tenant", "owner", "broker", "regional_admin"]),
    channel: z.enum(["in_app", "email", "sms", "whatsapp"]),
    title: z.string().min(2).max(120),
    body: z.string().min(2).max(500),
  }),
  z.object({
    action: z.literal("record_backup"),
  }),
]);

export async function GET(request: Request) {
  const auth = await requireStaffRolesApi(["super_admin"]);
  if (auth.error || !auth.user) return auth.error!;

  const { searchParams } = new URL(request.url);
  const db = getLocalDb();

  if (searchParams.get("export") === "backup") {
    const safeSnapshot = {
      exportedAt: new Date().toISOString(),
      locations: db.locations,
      property_categories: db.property_categories,
      advertisements: db.advertisements,
      subscription_plans: db.subscription_plans,
      user_subscriptions: db.user_subscriptions,
      crm_leads: db.crm_leads,
      regional_admin_assignments: db.regional_admin_assignments,
      role_permissions: db.role_permissions,
      system_settings: db.system_settings,
    };
    return new NextResponse(JSON.stringify(safeSnapshot, null, 2), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="flatonrent-crm-backup-${Date.now()}.json"`,
      },
    });
  }

  return NextResponse.json({
    rolePermissions: db.role_permissions,
    regionalAssignments: db.regional_admin_assignments,
    loginHistory: db.login_history,
  });
}

export async function POST(request: Request) {
  const auth = await requireStaffRolesApi(["super_admin"]);
  if (auth.error || !auth.user) return auth.error!;

  try {
    const body = governanceSchema.parse(await request.json());
    const db = getLocalDb();
    const now = new Date().toISOString();

    if (body.action === "update_governance") {
      const idx = db.system_settings.findIndex((s) => s.key === "platform_governance");
      const currentVal =
        idx >= 0 && typeof db.system_settings[idx].value === "object"
          ? (db.system_settings[idx].value as Record<string, unknown>)
          : {};
      const merged = { ...currentVal, ...body.patch };
      if (idx >= 0) {
        db.system_settings[idx].value = merged;
        db.system_settings[idx].updated_at = now;
      } else {
        db.system_settings.push({
          key: "platform_governance",
          value: merged,
          description: "Enterprise CRM global feature controls.",
          updated_at: now,
        });
      }
    } else if (body.action === "update_permission") {
      const row = db.role_permissions.find(
        (p) => p.role === body.role && p.module === body.module
      );
      if (!row) {
        db.role_permissions.push({
          id: crypto.randomUUID(),
          role: body.role,
          module: body.module,
          actions: { [body.permAction]: body.allowed },
          updated_at: now,
        });
      } else {
        const actions = (row.actions as Record<string, boolean>) || {};
        actions[body.permAction] = body.allowed;
        row.actions = actions;
        row.updated_at = now;
      }
    } else if (body.action === "assign_regional_admin") {
      const profile = db.profiles.find((p) => String(p.id) === body.userId);
      if (!profile) {
        return NextResponse.json({ error: "User profile not found." }, { status: 404 });
      }
      const existing = db.regional_admin_assignments.find(
        (a) => String(a.user_id) === body.userId
      );
      if (existing) {
        existing.region_slugs = body.regionSlugs;
        existing.user_limit = body.userLimit;
        existing.can_approve_ads = body.canApproveAds;
        existing.can_approve_listings = body.canApproveListings;
        existing.is_active = true;
        existing.updated_at = now;
      } else {
        db.regional_admin_assignments.unshift({
          id: crypto.randomUUID(),
          user_id: profile.id,
          admin_name: profile.full_name,
          admin_email: profile.email,
          region_slugs: body.regionSlugs,
          user_limit: body.userLimit,
          can_approve_ads: body.canApproveAds,
          can_approve_listings: body.canApproveListings,
          is_active: true,
          created_at: now,
          updated_at: now,
        });
      }
    } else if (body.action === "toggle_regional_admin") {
      const row = db.regional_admin_assignments.find(
        (a) => String(a.id) === body.assignmentId
      );
      if (row) {
        row.is_active = body.isActive;
        row.updated_at = now;
      }
    } else if (body.action === "account_recovery") {
      const profile = db.profiles.find((p) => String(p.id) === body.userId);
      if (!profile) {
        return NextResponse.json({ error: "Account not found." }, { status: 404 });
      }
      if (body.recoveryAction === "unlock_account") {
        profile.is_locked = false;
        profile.is_active = true;
      } else if (body.recoveryAction === "lock_account") {
        if (profile.id === auth.user.id) {
          return NextResponse.json(
            { error: "Cannot lock your own active Super Admin account." },
            { status: 400 }
          );
        }
        profile.is_locked = true;
      } else if (body.recoveryAction === "force_logout") {
        profile.session_epoch = Number(profile.session_epoch ?? 1) + 1;
      } else if (body.recoveryAction === "verify_mobile") {
        profile.mobile_verified = true;
      } else if (body.recoveryAction === "resend_verification") {
        profile.email_verified = true;
      } else if (body.recoveryAction === "trigger_reset") {
        db.notifications.unshift({
          id: crypto.randomUUID(),
          user_id: profile.id,
          title: "Password Reset Link Queued",
          body: `Super Admin queued a secure password reset instruction for ${profile.email} (no password exposed).`,
          created_at: now,
          read_at: null,
        });
      }
      profile.updated_at = now;
    } else if (body.action === "broadcast_notification") {
      const targets = db.user_roles
        .filter(
          (r) =>
            body.targetAudience === "all" || r.role === body.targetAudience
        )
        .map((r) => String(r.user_id));
      const uniqueTargets = [...new Set(targets)];
      for (const uid of uniqueTargets) {
        db.notifications.unshift({
          id: crypto.randomUUID(),
          user_id: uid,
          target_audience: body.targetAudience,
          channel: body.channel,
          title: body.title,
          body: body.body,
          delivery_status: "delivered",
          created_at: now,
          read_at: null,
        });
      }
    } else if (body.action === "record_backup") {
      const idx = db.system_settings.findIndex((s) => s.key === "platform_governance");
      if (idx >= 0 && typeof db.system_settings[idx].value === "object") {
        (db.system_settings[idx].value as Record<string, unknown>).backupLastExportedAt =
          now;
        db.system_settings[idx].updated_at = now;
      }
    }

    db.audit_logs.unshift({
      id: crypto.randomUUID(),
      actor_user_id: auth.user.id,
      actor_role: auth.role,
      action: `governance_${body.action}`,
      resource_type: "governance",
      resource_id: "control_centre",
      metadata: body,
      created_at: now,
    });
    persistLocalDb();

    return NextResponse.json({
      ok: true,
      rolePermissions: db.role_permissions,
      regionalAssignments: db.regional_admin_assignments,
      governance:
        db.system_settings.find((s) => s.key === "platform_governance")?.value || {},
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || "Invalid governance payload." },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: "Governance operation failed." }, { status: 500 });
  }
}
