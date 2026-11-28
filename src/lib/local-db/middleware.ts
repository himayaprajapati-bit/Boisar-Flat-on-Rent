import { NextResponse, type NextRequest } from "next/server";
import {
  AppRole,
  canAccessDashboardSegment,
  getDashboardPathForRole,
} from "@/lib/auth/roles";
import { verifyEdgeSessionToken } from "./edge-token";

export const LOCAL_SESSION_COOKIE = "for_local_session";

export async function updateSession(request: NextRequest) {
  const response = NextResponse.next({ request });
  const pathname = request.nextUrl.pathname;
  const isProtectedDashboard = pathname.startsWith("/dashboard");

  if (!isProtectedDashboard) {
    return response;
  }

  const token = request.cookies.get(LOCAL_SESSION_COOKIE)?.value;
  const session = await verifyEdgeSessionToken(token);

  if (!session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const primaryRole = (session.role || "tenant") as AppRole;

  if (
    primaryRole === "broker" &&
    pathname.startsWith("/dashboard/broker") &&
    !session.brokerApproved
  ) {
    return NextResponse.redirect(
      new URL("/dashboard/pending-approval", request.url)
    );
  }

  if (pathname === "/dashboard") {
    return NextResponse.redirect(
      new URL(getDashboardPathForRole(primaryRole), request.url)
    );
  }

  if (!canAccessDashboardSegment(primaryRole, pathname)) {
    return NextResponse.redirect(
      new URL(getDashboardPathForRole(primaryRole), request.url)
    );
  }

  return response;
}
