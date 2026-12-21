/**
 * SBA Portal — Community Project
 * Sidebar (exact replica of the portal menu): logo, school name and the
 * seven navigation items with Font Awesome icons.
 */
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface SidebarProps {
  schoolName: string;
}

const MENU = [
  { href: "/school/dashboard", icon: "fa fa-laptop", label: "Dashboard" },
  { href: "/school/students/create", icon: "fa fa-plus-square", label: "Add Students" },
  { href: "/school/students", icon: "fa fa-users", label: "Manage Students" },
  { href: "/school/promotions", icon: "fa fa-arrow-up", label: "Promote Students" },
  { href: "/school/paper-generator", icon: "fa fa-edit", label: "Generate Papers" },
  { href: "/school/results", icon: "fa fa-chart-line", label: "Add Result" },
  { href: "/school/results/manual/create", icon: "fa fa-pen", label: "Add Manual Result" },
  { href: "/school/view-results", icon: "fa fa-eye", label: "View Result" },
  { href: "/school/settings", icon: "fa fa-cog", label: "School Settings" },
];

export default function Sidebar({ schoolName }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Exact live-portal sidebar structure: aside + click-to-close overlay */}
      <aside className="app-sidebar">
        <div className="app-sidebar__user">
          <div className="dropdown user-pro-body text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/img/spa-logo.png" className="avatar-xl rounded-circle mb-1" alt="SBA Portal logo" />
            <h6 className="text-dark text-capitalize">{schoolName}</h6>
          </div>
        </div>

        <ul className="side-menu">
          {MENU.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/school/students/create" &&
                pathname.startsWith(item.href) &&
                item.href !== "/school/results");
            return (
              <li key={item.href} className={active ? "active" : ""}>
                <Link
                  className={`side-menu__item${active ? " active" : ""}`}
                  href={item.href}
                  onClick={() => {
                    // Close the mobile drawer on navigation (live mechanism)
                    document.body.classList.remove("sidenav-toggled");
                    const overlay = document.querySelector<HTMLElement>(".app-sidebar__overlay");
                    if (overlay) overlay.style.display = "none";
                  }}
                >
                  <i className={`side-menu__icon ${item.icon}`} />
                  <span className="side-menu__label">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </aside>
      {/* Backdrop shown when the mobile drawer is open (see scripts.js) */}
      <div
        className="app-sidebar__overlay"
        style={{ display: "none" }}
        onClick={(e) => {
          document.body.classList.remove("sidenav-toggled");
          (e.currentTarget as HTMLElement).style.display = "none";
        }}
      />
    </>
  );
}
