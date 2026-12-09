/**
 * SBA Portal — Community Project
 * Auth: two session surfaces, both signed httpOnly JWT cookies (jose).
 *  - School session (sba_session): EMIS code + password login
 *  - Admin session  (sba_admin):   platform super-admin (email + password)
 */
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";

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

function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "AUTH_SECRET is missing or too short. Copy .env.example to .env and set a strong secret."
    );
  }
  return new TextEncoder().encode(secret);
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
