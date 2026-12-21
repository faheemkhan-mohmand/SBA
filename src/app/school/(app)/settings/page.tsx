/**
 * SBA Portal — Community Project
 * /school/settings — school self-service profile management: edit school
 * name, head teacher, phone, email, district and tehsil. Identity fields
 * (EMIS, level, zone, academic year) are read-only (admin-controlled).
 * Password changes live on the dashboard's Change Password card.
 */
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import SchoolProfileForm from "@/components/SchoolProfileForm";

export default async function SchoolSettingsPage() {
  const session = await getSession();
  if (!session) redirect("/school/login");

  const school = await prisma.school.findUnique({ where: { id: session.schoolId } });
  if (!school) redirect("/school/login");

  return (
    <section className="section">
      <div className="page-header p-2">
        <h4 className="page-title font-weight-bold">School Settings</h4>
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <a href="/school/dashboard" className="text-light-color">
              Home
            </a>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            School Settings
          </li>
        </ol>
      </div>

      <div className="row">
        <div className="col-lg-8">
          <div className="card mb-4">
            <div className="card-header border-bottom">
              <h5 className="mb-0 font-weight-bold">
                <i className="fas fa-school text-primary mr-2" />
                School Profile
              </h5>
            </div>
            <div className="card-body">
              <SchoolProfileForm
                school={{
                  emisCode: school.emisCode,
                  name: school.name,
                  level: school.level,
                  zone: school.zone,
                  district: school.district,
                  tehsil: school.tehsil,
                  headTeacher: school.headTeacher,
                  phone: school.phone,
                  email: school.email,
                  currentAcademicYear: school.currentAcademicYear,
                  isActive: school.isActive,
                }}
              />
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card">
            <div className="card-body">
              <h6 className="font-weight-bold">
                <i className="fas fa-info-circle text-primary mr-2" />
                What can I change?
              </h6>
              <ul className="small text-muted mb-0 pl-3">
                <li>School name, head teacher, phone &amp; email</li>
                <li>District and tehsil (if your school moved)</li>
                <li>Password — from the Dashboard page</li>
                <li>
                  EMIS code, level, zone, academic year and account suspension are
                  managed by the platform admin
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
