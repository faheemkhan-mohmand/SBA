/**
 * SBA Portal — Community Project
 * /setup — first-run bootstrap. Only accessible while no super-admin
 * exists; afterwards it always redirects to the school login.
 */
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import SetupForm from "@/components/SetupForm";

export const metadata: Metadata = {
  title: "First-Run Setup",
  robots: { index: false, follow: false },
};

// Reads the live admin count from the DB — render per-request, never prerender
export const dynamic = "force-dynamic";

export default async function SetupPage() {
  const adminCount = await prisma.admin.count();
  if (adminCount > 0) {
    redirect("/school/login?setup=done");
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

      <div className="py-5">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-10">
              <div className="card login-card">
                <div className="card-body p-4 p-md-5">
                  <div className="text-center mb-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/assets/img/spa-logo.png"
                      alt="SBA Portal logo"
                      className="logo-img rounded-circle mb-3"
                      width={110}
                      height={110}
                    />
                    <h3 className="font-weight-bold text-dark mb-1">Welcome — First-Run Setup</h3>
                    <p className="text-muted mb-0">
                      Create your platform super-admin and register the first school. More schools
                      can be added any time from the admin console.
                    </p>
                  </div>

                  <SetupForm />

                  <hr className="my-4" />
                  <p className="text-muted small text-center mb-0">
                    SBA Portal — Community Project · the platform starts with zero data; grades,
                    subjects and paper windows are created automatically as reference data.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
