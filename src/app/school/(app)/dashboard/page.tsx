/**
 * SBA Portal — Community Project
 * /school/dashboard — exact replica of the original dashboard:
 * welcome header, stat cards, school information, head teacher,
 * account settings + change password.
 */
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import Toast from "@/components/Toast";
import ChangePasswordCard from "@/components/ChangePasswordCard";
import LogoutButton from "@/components/LogoutButton";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/school/login");

  const { welcome } = await searchParams;

  const [school, studentCount] = await Promise.all([
    prisma.school.findUnique({ where: { id: session.schoolId } }),
    prisma.student.count({
      where: { schoolId: session.schoolId, status: "active" },
    }),
  ]);

  if (!school) redirect("/school/login");
  const academicYear = school.currentAcademicYear;

  return (
    <>
      {welcome ? <Toast message="Welcome back!" /> : null}
      <section className="section">
        {/* Welcome Header */}
        <div className="dashboard-header mb-4">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center">
            <div>
              <h3 className="fw-bold text-primary mb-2">Welcome back, {school.name}</h3>
              <p className="text-muted mb-0">
                EMIS Code: <strong className="text-dark">{school.emisCode}</strong>
              </p>
            </div>
            <div className="mt-3 mt-md-0 d-flex flex-wrap align-items-center" style={{ gap: ".5rem" }}>
              <span className="badge bg-primary-light text-primary border border-primary px-3 py-2">
                <i className="fas fa-calendar-alt mr-1" />
                Academic Year: {academicYear}
              </span>
              <span className="badge bg-light text-primary border border-primary px-3 py-2">
                <i className="fas fa-school mr-1" /> School Account
              </span>
            </div>
          </div>
        </div>

        {/* Quick Stats Row */}
        <div className="row mb-4">
          <div className="col-lg-3 col-md-6 mb-2">
            <div className="stat-card d-flex align-items-center p-3 h-100">
              <div className="icon-wrapper bg-primary-light rounded-circle d-flex align-items-center justify-content-center mr-3">
                <i className="fas fa-users text-primary" />
              </div>
              <div>
                <h3 className="fw-bold mb-0">{studentCount}</h3>
                <p className="text-muted small mb-0">Total Students</p>
              </div>
            </div>
          </div>

          <div className="col-lg-3 col-md-6 mb-2">
            <div className="stat-card d-flex align-items-center p-3 h-100">
              <div className="icon-wrapper bg-warning-light rounded-circle d-flex align-items-center justify-content-center mr-3">
                <i className="fas fa-user text-warning" />
              </div>
              <div>
                <h3 className="fw-bold mb-0">0</h3>
                <p className="text-muted small mb-0">Total Teachers</p>
              </div>
            </div>
          </div>

          <div className="col-lg-3 col-md-6 mb-2">
            <div className="stat-card d-flex align-items-center p-3 h-100">
              <div className="icon-wrapper bg-danger-light rounded-circle d-flex align-items-center justify-content-center mr-3">
                <i className="fas fa-map-marker-alt text-danger" />
              </div>
              <div>
                <h3 className="fw-bold mb-0">{school.district}</h3>
                <p className="text-muted small mb-0">District</p>
              </div>
            </div>
          </div>
          <div className="col-lg-3 col-md-6">
            <div className="stat-card d-flex align-items-center p-3 h-100">
              <div className="icon-wrapper bg-info-light rounded-circle d-flex align-items-center justify-content-center mr-3">
                <i className="fas fa-school text-info" />
              </div>
              <div>
                <h3 className="fw-bold mb-0">{school.isActive ? "Active" : "Inactive"}</h3>
                <p className="text-muted small mb-0">School Information</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="row g-4">
          {/* School Information */}
          <div className="col-lg-6 mb-2 mb-md-4">
            <div className="dashboard-card h-100">
              <div className="card-header d-flex align-items-center justify-content-between border-bottom pb-3 mb-3">
                <h5 className="fw-bold mb-0">
                  <i className="fas fa-school text-primary mr-2" />
                  School Information
                </h5>
                <span className={`badge ${school.isActive ? "bg-primary" : "bg-secondary"}`}>
                  {school.isActive ? "Active" : "Inactive"}
                </span>
              </div>
              <div className="card-body">
                <div className="row g-3">
                  <div className="col-md-6">
                    <div className="info-item">
                      <span className="info-label">School Name</span>
                      <p className="info-value fw-medium">{school.name}</p>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="info-item">
                      <span className="info-label">School Level</span>
                      <p className="info-value fw-medium">{school.level}</p>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="info-item">
                      <span className="info-label">Zone</span>
                      <p className="info-value fw-medium">{school.zone}</p>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="info-item">
                      <span className="info-label">District</span>
                      <p className="info-value fw-medium">{school.district}</p>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="info-item">
                      <span className="info-label">Tehsil</span>
                      <p className="info-value fw-medium">{school.tehsil}</p>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="info-item">
                      <span className="info-label">Total Students</span>
                      <p className="info-value fw-medium text-primary">{studentCount}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Head Teacher Information */}
          <div className="col-lg-6 mb-2 mb-md-4">
            <div className="dashboard-card h-100">
              <div className="card-header border-bottom pb-3 mb-3">
                <h5 className="fw-bold mb-0">
                  <i className="fas fa-user-tie text-primary mr-2" />
                  Head Teacher
                </h5>
              </div>
              <div className="card-body">
                <div className="d-flex align-items-start mb-4">
                  <div className="avatar-wrapper mr-3">
                    <div className="avatar bg-primary-light text-primary rounded-circle d-flex align-items-center justify-content-center">
                      <i className="fas fa-user" />
                    </div>
                  </div>
                  <div>
                    <h6 className="fw-bold mb-1">{school.headTeacher}</h6>
                    <p className="text-muted small mb-0">Head Teacher</p>
                  </div>
                </div>

                <div className="row g-3">
                  <div className="col-md-6">
                    <div className="info-item">
                      <span className="info-label">Phone</span>
                      <p className="info-value fw-medium">
                        <i className="fas fa-phone text-muted mr-1" />
                        {school.phone || "Not Provided"}
                      </p>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="info-item">
                      <span className="info-label">Email</span>
                      <p className="info-value fw-medium text-break">
                        <i className="fas fa-envelope text-muted mr-1" />
                        {school.email || "Not Provided"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Account Settings */}
          <div className="col-lg-6 mb-2 mb-md-4">
            <div className="dashboard-card h-100">
              <div className="card-header border-bottom pb-3 mb-3">
                <h5 className="fw-bold mb-0">
                  <i className="fas fa-user-circle text-primary mr-2" />
                  Account Settings
                </h5>
              </div>
              <div className="card-body d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex align-items-center mb-4">
                    <div className="avatar-wrapper mr-3">
                      <div className="avatar bg-primary text-white rounded-circle d-flex align-items-center justify-content-center">
                        <i className="fas fa-shield-alt" />
                      </div>
                    </div>
                    <div>
                      <h6 className="fw-bold mb-1">School Account</h6>
                      <p className="text-muted small mb-0">Administrative access</p>
                    </div>
                  </div>

                  <div className="alert alert-light border mb-0">
                    <p className="small mb-0">
                      <i className="fas fa-info-circle text-primary mr-1" />
                      You are currently logged in with school administrative privileges.
                    </p>
                  </div>
                </div>

                <LogoutButton />
              </div>
            </div>
          </div>

          {/* Change Password */}
          <ChangePasswordCard />
        </div>
      </section>
    </>
  );
}
