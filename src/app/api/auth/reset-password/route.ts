import { NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword } from "@/lib/local-db/crypto";
import { createClient } from "@/lib/local-db/server";
import { getLocalDb, persistLocalDb } from "@/lib/local-db/store";

const resetSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function POST(request: Request) {
  const dbClient = await createClient();
  const {
    data: { user },
  } = await dbClient.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Sign in first to update your password." },
      { status: 401 }
    );
  }

  const body = await request.json().catch(() => ({}));
  const parsed = resetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid password." },
      { status: 400 }
    );
  }

  const db = getLocalDb();
  const row = db.auth_users.find((u) => u.id === user.id);
  if (!row) {
    return NextResponse.json({ error: "Account not found." }, { status: 404 });
  }

  row.password_hash = hashPassword(parsed.data.password);
  persistLocalDb();

  return NextResponse.json({ ok: true });
}
