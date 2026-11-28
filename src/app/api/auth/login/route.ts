import { NextResponse } from "next/server";
import { z } from "zod";
import { getDashboardPathForRole } from "@/lib/auth/roles";
import { verifyPassword } from "@/lib/local-db/crypto";
import {
  LOCAL_SESSION_COOKIE,
  createSessionCookieValue,
} from "@/lib/local-db/server";
import { getLocalDb } from "@/lib/local-db/store";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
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

  const email = parsed.data.email.trim().toLowerCase();
  const db = getLocalDb();
  const userRow = db.auth_users.find(
    (u) => String(u.email).toLowerCase() === email
  );

  if (
    !userRow ||
    !verifyPassword(parsed.data.password, String(userRow.password_hash || ""))
  ) {
    return NextResponse.json(
      { error: "Invalid email or password." },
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

  const roleRows = db.user_roles.filter((r) => r.user_id === userId);
  const role = String(
    roleRows.find((r) => r.is_primary)?.role ||
      roleRows[0]?.role ||
      (userRow.user_metadata as { requested_role?: string } | undefined)
        ?.requested_role ||
      "tenant"
  );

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
