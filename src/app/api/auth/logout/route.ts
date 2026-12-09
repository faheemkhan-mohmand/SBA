/**
 * SBA Portal — Community Project
 * POST /api/auth/logout — destroys the session cookie.
 */
import { NextResponse } from "next/server";
import { destroySession } from "@/lib/auth";

export async function POST() {
  await destroySession();
  return NextResponse.json({ success: true, redirect: "/school/login" });
}
