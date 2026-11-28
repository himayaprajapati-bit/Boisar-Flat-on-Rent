import { NextResponse } from "next/server";
import { LOCAL_SESSION_COOKIE } from "@/lib/local-db/server";

export async function POST(request: Request) {
  const { origin } = new URL(request.url);
  const res = NextResponse.redirect(`${origin}/login`, { status: 303 });
  res.cookies.delete(LOCAL_SESSION_COOKIE);
  return res;
}
