import { NextResponse } from "next/server";
import { LOCAL_SESSION_COOKIE } from "@/lib/local-db/server";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(LOCAL_SESSION_COOKIE);
  return res;
}
