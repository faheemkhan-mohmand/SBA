/**
 * SBA Portal — Community Project
 * /admin/login — super-admin console sign-in page.
 */
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import AdminLoginForm from "@/components/admin/AdminLoginForm";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false },
};

// Reads the live admin count from the DB — render per-request, never prerender
export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  // First run with no admin yet → guide to setup
  const adminCount = await prisma.admin.count();
  if (adminCount === 0) {
    redirect("/setup");
  }
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  return (
    <div className="login-page">
      <link rel="stylesheet" href="/assets/plugins/bootstrap/css/bootstrap.min.css" />
      <link rel="stylesheet" href="/assets/plugins/fontawesome/css/all.min.css" />
      <link rel="stylesheet" href="/assets/css/style.css?v=2" />
      <link
        href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
        rel="stylesheet"
      />

      <div className="login-wrapper d-flex justify-content-center align-items-center py-5">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-md-7 col-lg-5">
              <div className="card login-card">
                <div className="card-body py-3 px-5">
                  <div className="text-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/assets/img/spa-logo.png"
                      alt="SBA Portal logo"
                      className="logo-img rounded-circle"
                      width={110}
                      height={110}
                    />
                  </div>
                  <div className="text-center my-2">
                    <h3 className="font-weight-bold text-dark mb-1">Admin Console</h3>
                    <p className="text-muted mb-0">Super-admin sign-in — manage all schools</p>
                  </div>

                  <AdminLoginForm />

                  <div className="text-center mt-4 footer-text">
                    SBA Portal — Community Project
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
