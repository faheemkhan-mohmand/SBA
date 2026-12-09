/**
 * SBA Portal — Community Project
 * Authenticated layout for all /school/* app pages (except login/forgot).
 * Loads the portal assets (Bootstrap 4.5.2 + shell styles) and mounts the
 * app shell. Redirects to the login page when there is no session or the
 * school has been suspended by the platform admin.
 */
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import { getSession, destroySession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "SBA",
  robots: { index: false, follow: false }, // app pages are private
};

export default async function SchoolAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) {
    redirect("/school/login");
  }

  // Live suspension check: a school disabled by the admin is signed out
  const school = await prisma.school.findUnique({
    where: { id: session.schoolId },
    select: { isActive: true, name: true },
  });
  if (!school) {
    await destroySession();
    redirect("/school/login");
  }
  if (!school.isActive) {
    await destroySession();
    redirect("/school/login?suspended=1");
  }

  return (
    <>
      {/* Portal assets (same load order as the original app pages) */}
      <link rel="stylesheet" href="/assets/plugins/bootstrap/css/bootstrap.min.css" />
      <link rel="stylesheet" href="/assets/css/style.css?v=2" />
      <link rel="stylesheet" href="/assets/plugins/fontawesome/css/all.min.css" />
      <link rel="stylesheet" href="/assets/css/sidemenu.css?v=2" />
      <link rel="stylesheet" href="/assets/plugins/select2/select2.css" />
      <link
        href="https://fonts.googleapis.com/css2?family=Muli:wght@400;500;600&family=Poppins:wght@400;500;600&display=swap"
        rel="stylesheet"
      />
      <link rel="stylesheet" href="/assets/css/urdu.css?v=3" />
      <AppShell schoolName={school.name}>{children}</AppShell>
    </>
  );
}
