import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  PUBLIC_SIGNUP_ROLES,
  getDashboardPathForRole,
  sanitizePublicSignupRole,
} from "@/lib/auth/roles";
import { hashPassword } from "@/lib/local-db/crypto";
import {
  LOCAL_SESSION_COOKIE,
  createSessionCookieValue,
} from "@/lib/local-db/server";
import { getLocalDb, persistLocalDb } from "@/lib/local-db/store";

const signupSchema = z.object({
  role: z.enum(PUBLIC_SIGNUP_ROLES),
  fullName: z.string().min(2, "Enter your full name"),
  email: z.string().email("Enter a valid email address"),
  mobile: z
    .string()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  password: z.string().min(8, "Use at least 8 characters"),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid signup details." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const safeRole = sanitizePublicSignupRole(d.role);
  const email = d.email.trim().toLowerCase();
  const db = getLocalDb();

  const govRow = db.system_settings.find((s) => s.key === "platform_governance");
  const govVal = (govRow?.value || {}) as {
    maintenanceMode?: boolean;
    registrationOpen?: boolean;
  };
  if (govVal.maintenanceMode) {
    return NextResponse.json(
      { error: "Platform is temporarily under maintenance. Registration paused." },
      { status: 503 }
    );
  }
  if (govVal.registrationOpen === false) {
    return NextResponse.json(
      { error: "Public registration is currently closed by Super Admin." },
      { status: 403 }
    );
  }

  if (db.auth_users.some((u) => String(u.email).toLowerCase() === email)) {
    return NextResponse.json(
      { error: "An account with this email already exists." },
      { status: 409 }
    );
  }

  const now = new Date().toISOString();
  const userId = crypto.randomUUID();

  db.auth_users.push({
    id: userId,
    email,
    password_hash: hashPassword(d.password),
    email_confirmed_at: now,
    user_metadata: {
      full_name: d.fullName.trim(),
      mobile: d.mobile,
      requested_role: safeRole,
    },
    created_at: now,
  });

  db.profiles.push({
    id: userId,
    full_name: d.fullName.trim(),
    email,
    mobile: d.mobile,
    preferred_contact_method: "phone",
    avatar_path: null,
    email_verified: true,
    mobile_verified: false,
    is_active: true,
    created_at: now,
    updated_at: now,
  });

  db.user_roles.push({
    id: crypto.randomUUID(),
    user_id: userId,
    role: safeRole,
    is_primary: true,
    granted_by: null,
    created_at: now,
  });

  if (safeRole === "broker") {
    db.broker_profiles.push({
      id: crypto.randomUUID(),
      user_id: userId,
      business_name: null,
      approval_status: "pending",
      service_area_ids: [],
      created_at: now,
      updated_at: now,
    });
  }

  persistLocalDb();

  const token = await createSessionCookieValue(userId, email);
  const res = NextResponse.json({
    ok: true,
    user: { id: userId, email },
    role: safeRole,
    redirectTo:
      safeRole === "broker"
        ? "/dashboard/pending-approval"
        : getDashboardPathForRole(safeRole),
  });

  res.cookies.set(LOCAL_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });

  return res;
}
