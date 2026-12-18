import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDashboardPathForRole } from "@/lib/auth/roles";
import { verifyPassword } from "@/lib/local-db/crypto";
import {
  LOCAL_SESSION_COOKIE,
  createSessionCookieValue,
} from "@/lib/local-db/server";
import { getLocalDb, persistLocalDb } from "@/lib/local-db/store";

const LOCAL_ACCOUNT_ALIASES: Record<string, string> = {
  owner: "owner@flatonrent.local",
  tenant: "tenant@flatonrent.local",
  broker: "broker@flatonrent.local",
  agent: "agent@flatonrent.local",
  field_agent: "agent@flatonrent.local",
  "field agent": "agent@flatonrent.local",
  ops: "ops@flatonrent.local",
  operations: "ops@flatonrent.local",
  operations_admin: "ops@flatonrent.local",
  "operations admin": "ops@flatonrent.local",
  regional: "regional.palghar@flatonrent.local",
  regional_admin: "regional.palghar@flatonrent.local",
  "regional palghar": "regional.palghar@flatonrent.local",
  "regional surat": "regional.surat@flatonrent.local",
  palghar: "regional.palghar@flatonrent.local",
  surat: "regional.surat@flatonrent.local",
  admin: "admin@flatonrent.local",
  superadmin: "superadmin@flatonrent.local",
  super_admin: "superadmin@flatonrent.local",
  "super admin": "superadmin@flatonrent.local",
};

function normalizeLoginIdentifier(raw: string): string {
  let cleaned = raw.trim().toLowerCase();
  const colonIdx = cleaned.indexOf(":");
  if (colonIdx > -1 && cleaned.includes("@")) {
    cleaned = cleaned.slice(colonIdx + 1).trim();
  }
  return LOCAL_ACCOUNT_ALIASES[cleaned] || cleaned;
}

const loginSchema = z.object({
  email: z.string().trim().min(2, "Enter your email address or account ID"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid credentials." },
      { status: 400 }
    );
  }

  const email = normalizeLoginIdentifier(parsed.data.email);
  const db = getLocalDb();
  const now = new Date().toISOString();
  const userRow = db.auth_users.find(
    (u) => String(u.email).toLowerCase() === email
  );

  if (
    !userRow ||
    !verifyPassword(parsed.data.password, String(userRow.password_hash || ""))
  ) {
    return NextResponse.json(
      { error: "Invalid email/ID or password." },
      { status: 401 }
    );
  }

  const userId = String(userRow.id);
  const profile = db.profiles.find((p) => p.id === userId);
  if (profile && profile.is_active === false) {
    return NextResponse.json(
      { error: "This account has been deactivated by an administrator." },
      { status: 403 }
    );
  }
  if (profile && profile.is_locked === true) {
    return NextResponse.json(
      { error: "This account is temporarily locked. Contact Super Admin recovery desk." },
      { status: 423 }
    );
  }

  const roleRows = db.user_roles.filter((r) => r.user_id === userId);
  const role = String(
    roleRows.find((r) => r.is_primary)?.role ||
      roleRows[0]?.role ||
      (userRow.user_metadata as { requested_role?: string } | undefined)
        ?.requested_role ||
      "tenant"
  );

  const governanceRow = db.system_settings.find(
    (s) => s.key === "platform_governance"
  );
  const maintenanceMode = Boolean(
    (governanceRow?.value as { maintenanceMode?: boolean } | undefined)
      ?.maintenanceMode
  );
  if (maintenanceMode && role !== "super_admin") {
    return NextResponse.json(
      {
        error:
          "Platform is in Maintenance Mode enabled by Super Admin. Only Super Admin access is currently active.",
      },
      { status: 503 }
    );
  }

  if (profile) {
    profile.last_login_at = now;
    profile.updated_at = now;
  }
  if (Array.isArray(db.login_history)) {
    db.login_history.unshift({
      id: crypto.randomUUID(),
      user_id: userId,
      email,
      role,
      status: "success",
      channel: "localhost-web",
      created_at: now,
    });
    if (db.login_history.length > 200) {
      db.login_history.length = 200;
    }
  }
  persistLocalDb();

  const token = await createSessionCookieValue(userId, email);
  const res = NextResponse.json({
    ok: true,
    user: { id: userId, email },
    role,
    redirectTo: getDashboardPathForRole(role),
  });

  res.cookies.set(LOCAL_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });

  return res;
}
