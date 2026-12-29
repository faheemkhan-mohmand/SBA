/**
 * SBA Portal — Community Project
 * /admin/settings — super-admin account settings (change own password).
 */
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import AdminSettingsForm from "@/components/admin/AdminSettingsForm";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  return (
    <>
      <div className="mb-4">
        <h4 className="mb-1 font-weight-bold">Settings</h4>
        <p className="text-muted small mb-0">
          Your super-admin account and password. Password changes apply immediately to new
          sign-ins.
        </p>
      </div>

      <div className="row">
        <div className="col-lg-8">
          <AdminSettingsForm adminName={session.name} adminEmail={session.email} />
        </div>
        <div className="col-lg-4">
          <div className="admin-card p-3">
            <h6 className="font-weight-bold mb-2">
              <i className="fas fa-shield-alt mr-2 text-success" /> Security Notes
            </h6>
            <ul className="small text-muted mb-0 pl-3">
              <li>Sessions expire after 8 hours.</li>
              <li>Login attempts are rate-limited per IP and per account.</li>
              <li>All passwords are stored with bcrypt (cost 12).</li>
              <li>Never share your super-admin credentials.</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
