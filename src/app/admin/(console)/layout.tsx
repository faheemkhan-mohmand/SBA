/**
 * SBA Portal — Community Project
 * Authenticated layout for the super-admin console (/admin/*).
 */
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import AdminShell from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: "Admin Console",
  robots: { index: false, follow: false },
};

export default async function AdminConsoleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  return (
    <>
      <link rel="stylesheet" href="/assets/plugins/bootstrap/css/bootstrap.min.css" />
      <link rel="stylesheet" href="/assets/plugins/fontawesome/css/all.min.css" />
      <link
        href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600&display=swap"
        rel="stylesheet"
      />
      <link rel="stylesheet" href="/assets/css/admin.css?v=2" />
      <AdminShell adminName={session.name} adminEmail={session.email}>
        {children}
      </AdminShell>
    </>
  );
}
