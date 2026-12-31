/**
 * SBA Portal
 * /admin/login-alerts — notices shown on the school login page
 * (live Setup → Login Alerts).
 */
import { prisma } from "@/lib/db";
import LoginAlertsManager from "@/components/admin/LoginAlertsManager";
import { formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminLoginAlertsPage() {
  const alerts = await prisma.loginAlert.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] });

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h4>Login Alerts</h4>
          <p className="admin-page-sub">Active alerts appear on the school login page, ordered by their sort order.</p>
        </div>
      </div>
      <LoginAlertsManager
        alerts={alerts.map((a) => ({
          id: a.id,
          title: a.title,
          message: a.message,
          type: a.type,
          status: a.status,
          sortOrder: a.sortOrder,
          updatedAt: formatDateTime(a.updatedAt),
        }))}
      />
    </>
  );
}
