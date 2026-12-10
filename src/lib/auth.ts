/**
 * SBA Portal — Community Project
 * Auth: two session surfaces, both signed httpOnly JWT cookies (jose).
 *  - School session (sba_session): EMIS code + password login
 *  - Admin session  (sba_admin):   platform super-admin (email + password)
 */
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import path from "node:path";

export interface SessionPayload {
  schoolId: number;
  emisCode: string;
  schoolName: string;
  district: string;
}

export interface AdminSessionPayload {
  adminId: number;
  email: string;
  name: string;
}

const COOKIE_NAME = "sba_session";
const ADMIN_COOKIE_NAME = "sba_admin";
const SESSION_HOURS = 8;

let cachedSecret: Uint8Array | null = null;

/**
 * Resolve the JWT signing key.
 *
 * Priority:
 *  1. AUTH_SECRET from the environment (recommended in production).
 *  2. An auto-generated secret persisted to `<project>/.auth-secret`
 *     (git-ignored). This keeps the app fully working out of the box —
 *     first run generates it, restarts reuse it, so sessions survive.
 */
function getSecretKey(): Uint8Array {
  if (cachedSecret) return cachedSecret;

  const envSecret = process.env.AUTH_SECRET;
  if (envSecret && envSecret.length >= 16) {
    cachedSecret = new TextEncoder().encode(envSecret);
    return cachedSecret;
  }

  const file = path.join(process.cwd(), ".auth-secret");
  try {
    if (existsSync(file)) {
      const stored = readFileSync(file, "utf8").trim();
      if (stored.length >= 16) {
        cachedSecret = new TextEncoder().encode(stored);
        return cachedSecret;
      }
    }
    const generated = randomBytes(36).toString("base64url");
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, generated + "\n", { mode: 0o600 });
    if (process.env.NODE_ENV === "production") {
      console.warn(
        "[SBA] AUTH_SECRET not set — generated a local secret in .auth-secret. " +
          "Set AUTH_SECRET in .env (or your host's environment) for shared deployments."
      );
    }
    cachedSecret = new TextEncoder().encode(generated);
    return cachedSecret;
  } catch {
    // Filesystem not writable (e.g. read-only deploy): fall back to a
    // per-process random secret so the app still boots.
    const generated = randomBytes(36).toString("base64url");
    if (process.env.NODE_ENV === "production") {
      console.warn(
        "[SBA] AUTH_SECRET not set and .auth-secret could not be written — " +
          "sessions will not survive restarts. Set AUTH_SECRET in .env."
      );
    }
    cachedSecret = new TextEncoder().encode(generated);
    return cachedSecret;
  }
}

async function sign(payload: Record<string, unknown>): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_HOURS}h`)
    .sign(getSecretKey());
}

async function setCookie(name: string, token: string): Promise<void> {
  const jar = await cookies();
  jar.set(name, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_HOURS * 60 * 60,
  });
}

// ── School session ─────────────────────────────────────────────

export async function createSession(payload: SessionPayload): Promise<void> {
  await setCookie(COOKIE_NAME, await sign({ ...payload }));
}

export async function getSession(): Promise<SessionPayload | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (typeof payload.schoolId !== "number") return null;
    return {
      schoolId: payload.schoolId,
      emisCode: String(payload.emisCode),
      schoolName: String(payload.schoolName),
      district: String(payload.district),
    };
  } catch {
    return null;
  }
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  jar.delete(COOKIE_NAME);
}

// ── Admin (super-admin) session ──────────────────────────────

export async function createAdminSession(payload: AdminSessionPayload): Promise<void> {
  await setCookie(ADMIN_COOKIE_NAME, await sign({ ...payload }));
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const jar = await cookies();
  const token = jar.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (typeof payload.adminId !== "number") return null;
    return {
      adminId: payload.adminId,
      email: String(payload.email),
      name: String(payload.name),
    };
  } catch {
    return null;
  }
}

export async function destroyAdminSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(ADMIN_COOKIE_NAME);
}
