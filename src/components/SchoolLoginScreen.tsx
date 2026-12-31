/**
 * SBA Portal
 * Shared dual login screen (server component) — rendered at /school/login
 * (canonical) and at the site root / exactly like the deployed portal.
 * Green gradient, white card, logo, live info banner (admin-managed paper
 * windows AND admin login alerts), DUAL login tabs (School EMIS + Admin
 * email), footer.
 */
import DualLoginTabs from "@/components/DualLoginTabs";
import { prisma } from "@/lib/db";
import { MONTHS } from "@/lib/constants";

/** Join a list the way the portal banner does: "6, 7 and 8". */
function bannerJoin(items: string[]): string {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  return items.slice(0, -1).join(", ") + " and " + items[items.length - 1];
}

/** One announcement line per active generation window (exact live format). */
function bannerLines(
  controls: {
    paperType: string;
    semester: number | null;
    gradeIds: string;
    subjectIds: string;
    zone: string | null;
    academicYear: string;
    allowedMonths: string;
    allowedSemesters: string;
  }[],
  gradeOrderById: Map<number, number>,
  subjectNameById: Map<number, string>
): string[] {
  return controls.map((c) => {
    const typeLabel = c.paperType === "formative" ? "Formative" : "Semester";
    const grades = (JSON.parse(c.gradeIds) as number[])
      .map((id) => gradeOrderById.get(id))
      .filter((n): n is number => typeof n === "number")
      .sort((a, b) => a - b)
      .map(String);
    const subjects = (JSON.parse(c.subjectIds) as number[])
      .map((id) => subjectNameById.get(id))
      .filter((n): n is string => Boolean(n));
    const subjectLabel = bannerJoin(subjects) + " Subject" + (subjects.length > 1 ? "s" : "");
    const months = c.allowedMonths.split(",").map((s) => s.trim()).filter(Boolean);
    const semesters = c.allowedSemesters.split(",").map((s) => s.trim()).filter(Boolean);
    let period = "";
    if (c.paperType === "formative") {
      period = months.length ? " for " + bannerJoin(months) : "";
    } else if (semesters.length) {
      period = " for " + bannerJoin(semesters) + " Semester";
    } else if (c.semester === 1 || c.semester === 2) {
      period = " for Semester-" + c.semester;
    }
    return "Paper Generation Enabled for " + typeLabel + period + ", Grade " + bannerJoin(grades) + " for " + subjectLabel +
      (c.zone ? " for " + c.zone + " (Only)" : "") + " (" + c.academicYear + ")";
  });
}

const ALERT_BADGE: Record<string, string> = { success: "Success", info: "Information", warning: "Warning", danger: "Danger" };

export default async function SchoolLoginScreen({
  suspended,
  setup,
}: {
  suspended?: string;
  setup?: string;
}) {
  // Live availability banner + admin-configured login alerts
  const [controls, grades, subjects, alerts] = await Promise.all([
    prisma.paperControl.findMany({ where: { isActive: true } }),
    prisma.grade.findMany(),
    prisma.subject.findMany(),
    prisma.loginAlert.findMany({ where: { status: "active" }, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], take: 6 }),
  ]);

  // Expose the month list for future banner tweaks (keeps the shared constant referenced)
  void MONTHS;

  let alert: { type: string; title: string; lines: string[] } | null = null;
  if (controls.length > 0) {
    alert = {
      type: "info",
      title: "Paper Enabled",
      lines: bannerLines(
        controls,
        new Map(grades.map((g) => [g.id, g.order])),
        new Map(subjects.map((s) => [s.id, s.name]))
      ),
    };
  } else if (alerts.length === 0) {
    alert = {
      type: "warning",
      title: "Paper Generation Paused",
      lines: ["No paper generation windows are enabled right now. Please check back later."],
    };
  }

  return (
    <div className="login-page">
      {/* Portal login assets (same as the original) */}
      <link rel="stylesheet" href="/assets/plugins/bootstrap/css/bootstrap.min.css" />
      <link rel="stylesheet" href="/assets/plugins/fontawesome/css/all.min.css" />
      <link rel="stylesheet" href="/assets/css/style.css?v=2" />
      <link
        href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
        rel="stylesheet"
      />

      <div className="login-wrapper d-flex justify-content-center align-items-center py-2">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-md-7 col-lg-6">
              <div className="card login-card">
                <div className="card-body py-3 px-5">
                  {/* Logo */}
                  <div className="text-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/assets/img/spa-logo.png"
                      alt="SBA Portal Logo"
                      className="logo-img rounded-circle"
                      width={130}
                      height={130}
                    />
                  </div>

                  {/* Header */}
                  <div className="text-center my-2">
                    <h3 className="font-weight-bold text-dark mb-1">Portal Login</h3>
                    <p className="text-muted mb-0">
                      Sign in as a School (EMIS code) or as Platform Admin (email)
                    </p>
                  </div>

                  {suspended ? (
                    <div className="alert alert-warning py-2 small" role="alert">
                      Your school account has been suspended by the platform administrator.
                    </div>
                  ) : null}
                  {setup ? (
                    <div className="alert alert-info py-2 small" role="alert">
                      Setup is already complete — sign in below.
                    </div>
                  ) : null}

                  {/* Admin-managed login alerts (live "Login Alerts") */}
                  {alerts.length > 0 ? (
                    <div className="login-alerts mb-3" aria-live="polite">
                      {alerts.map((a) => (
                        <div key={a.id} className={"alert alert-" + a.type + " py-2 px-3 mb-2"} role="status">
                          <div className="small font-weight-bold">
                            {a.title || ALERT_BADGE[a.type] || "Notice"}
                            <span className="badge badge-light border text-dark ml-2">{ALERT_BADGE[a.type] || a.type}</span>
                          </div>
                          <div className="small" style={{ whiteSpace: "pre-line" }}>{a.message}</div>
                        </div>
                      ))}
                    </div>
                  ) : null}

                  {/* Live info alert (paper windows) */}
                  {alert ? (
                    <div className="login-alerts" aria-live="polite">
                      <div className={"login-alert login-alert--" + alert.type} role="status">
                        <div className="login-alert__icon" aria-hidden="true">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10" />
                            <path d="M12 16v-4" />
                            <path d="M12 8h.01" />
                          </svg>
                        </div>
                        <div className="login-alert__body">
                          <div className="login-alert__top">
                            <span className="login-alert__title">{alert.title}</span>
                            <span className="login-alert__badge">Information</span>
                          </div>
                          {alert.lines.map((line, i) => (
                            <p key={i} className="login-alert__message">{line}</p>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : null}

                  <DualLoginTabs />

                  {/* Footer */}
                  <div className="text-center mt-4">
                    <div className="footer-text">
                      © 2026 School Based Assessment Portal. All rights reserved.
                      <br />
                    </div>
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
