import crypto from "node:crypto";
import { cookies } from "next/headers";
import { createTableQueryBuilder } from "./query";
import { createLocalStorageClient } from "./storage";
import { getLocalDb, persistLocalDb } from "./store";
import { hashPassword } from "./crypto";
import {
  signEdgeSessionToken,
  verifyEdgeSessionToken,
} from "./edge-token";

export const LOCAL_SESSION_COOKIE = "for_local_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export interface LocalAuthUser {
  id: string;
  email: string;
  user_metadata: {
    full_name?: string;
    mobile?: string;
    requested_role?: string;
  };
}

export async function createSessionCookieValue(userId: string, email: string): Promise<string> {
  const db = getLocalDb();
  const roleRows = db.user_roles.filter((r) => r.user_id === userId);
  const role = String(
    roleRows.find((r) => r.is_primary)?.role ||
      roleRows[0]?.role ||
      "tenant"
  );
  const brokerRow =
    role === "broker"
      ? db.broker_profiles.find((b) => b.user_id === userId)
      : undefined;
  const profileRow = db.profiles.find((p) => p.id === userId);
  const sessionEpoch = Number(profileRow?.session_epoch ?? 1);

  return signEdgeSessionToken({
    userId,
    email,
    role,
    brokerApproved: brokerRow?.approval_status === "approved",
    sessionEpoch,
    exp: Date.now() + SESSION_TTL_MS,
  });
}

export async function resolveLocalUserFromCookieToken(
  token?: string | null
): Promise<LocalAuthUser | null> {
  const payload = await verifyEdgeSessionToken(token);
  if (!payload) return null;

  const db = getLocalDb();
  const userRow = db.auth_users.find((u) => u.id === payload.userId);
  if (!userRow) return null;

  const profileRow = db.profiles.find((p) => p.id === payload.userId);
  if (profileRow && (profileRow.is_active === false || profileRow.is_locked === true)) {
    return null;
  }
  if (
    payload.sessionEpoch !== undefined &&
    profileRow?.session_epoch !== undefined &&
    payload.sessionEpoch < Number(profileRow.session_epoch)
  ) {
    return null;
  }

  return {
    id: String(userRow.id),
    email: String(userRow.email),
    user_metadata: (userRow.user_metadata as LocalAuthUser["user_metadata"]) || {},
  };
}

export type LocalDbClient =
  | Awaited<ReturnType<typeof createClient>>
  | ReturnType<typeof createAdminClient>;

export function createPublicClient() {
  return {
    from: createTableQueryBuilder,
    storage: createLocalStorageClient(),
  };
}

export async function createClient() {
  const cookieStore = await cookies();

  return {
    from: createTableQueryBuilder,
    storage: createLocalStorageClient(),
    auth: {
      async getUser(): Promise<{
        data: { user: LocalAuthUser | null };
        error: null;
      }> {
        const token = cookieStore.get(LOCAL_SESSION_COOKIE)?.value;
        const user = await resolveLocalUserFromCookieToken(token);
        return { data: { user }, error: null };
      },
      async signOut(): Promise<{ error: null }> {
        try {
          cookieStore.delete(LOCAL_SESSION_COOKIE);
        } catch {
          // Server Component contexts cannot mutate cookies; route handlers can
        }
        return { error: null };
      },
    },
  };
}

export function createAdminClient() {
  return {
    from: createTableQueryBuilder,
    storage: createLocalStorageClient(),
    auth: {
      admin: {
        async createUser(params: {
          email: string;
          password: string;
          email_confirm?: boolean;
          user_metadata?: Record<string, unknown>;
        }): Promise<{
          data: { user: LocalAuthUser | null };
          error: { message: string } | null;
        }> {
          const db = getLocalDb();
          const normalizedEmail = params.email.trim().toLowerCase();
          if (
            db.auth_users.some(
              (u) => String(u.email).toLowerCase() === normalizedEmail
            )
          ) {
            return {
              data: { user: null },
              error: { message: "An account with this email already exists." },
            };
          }

          const now = new Date().toISOString();
          const userId = crypto.randomUUID();
          const meta = (params.user_metadata || {}) as LocalAuthUser["user_metadata"];

          db.auth_users.push({
            id: userId,
            email: normalizedEmail,
            password_hash: hashPassword(params.password),
            email_confirmed_at: params.email_confirm ? now : null,
            user_metadata: meta,
            created_at: now,
          });

          db.profiles.push({
            id: userId,
            full_name: meta.full_name || normalizedEmail.split("@")[0],
            email: normalizedEmail,
            mobile: meta.mobile || null,
            preferred_contact_method: "phone",
            avatar_path: null,
            email_verified: Boolean(params.email_confirm),
            mobile_verified: false,
            is_active: true,
            created_at: now,
            updated_at: now,
          });

          const requestedRole = meta.requested_role || "tenant";
          db.user_roles.push({
            id: crypto.randomUUID(),
            user_id: userId,
            role: requestedRole,
            is_primary: true,
            granted_by: null,
            created_at: now,
          });

          persistLocalDb();

          return {
            data: {
              user: {
                id: userId,
                email: normalizedEmail,
                user_metadata: meta,
              },
            },
            error: null,
          };
        },
      },
    },
  };
}
