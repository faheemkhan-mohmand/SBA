/**
 * SBA Portal — Community Project
 * Admin console shell: dark sidebar (Overview, Schools, Item Bank,
 * Paper Controls), topbar with admin identity + logout, responsive.
 */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const MENU = [
  { href: "/admin", icon: "fas fa-gauge-high", label: "Overview", exact: true },
  { href: "/admin/schools", icon: "fas fa-school", label: "Schools" },
  { href: "/admin/item-bank", icon: "fas fa-book", label: "Item Bank" },
  { href: "/admin/blueprints", icon: "fas fa-layer-group", label: "Paper Blueprints" },
  { href: "/admin/paper-controls", icon: "fas fa-sliders", label: "Paper Controls" },
  { href: "/admin/results", icon: "fas fa-chart-bar", label: "Results Overview" },
];

export default function AdminShell({
  children,
  adminName,
  adminEmail,
}: {
  children: React.ReactNode;
  adminName: string;
  adminEmail: string;
}) {
  const pathname = usePathname();
  const [busy, setBusy] = useState(false);

  // Close the mobile sidebar on route change
  useEffect(() => {
    document.body.classList.remove("admin-nav-open");
  }, [pathname]);

  async function logout() {
    setBusy(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      window.location.href = "/admin/login";
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-body">
      <aside className="admin-sidebar">
        <Link className="admin-brand" href="/admin">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/img/spa-logo.png" alt="SBA Portal logo" />
          <span>
            <strong>SBA Portal</strong>
            <small>Admin Console</small>
          </span>
        </Link>

        <ul className="admin-menu">
          {MENU.map((m) => {
            const active = m.exact ? pathname === m.href : pathname.startsWith(m.href);
            return (
              <li key={m.href}>
                <Link className={`admin-menu__item${active ? " active" : ""}`} href={m.href}>
                  <i className={m.icon} />
                  <span>{m.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="admin-foot">
          <i className="fas fa-code-branch mr-1" /> Community Project — v3.1
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <button
            type="button"
            className="admin-burger"
            aria-label="Toggle menu"
            onClick={() => document.body.classList.toggle("admin-nav-open")}
          >
            <i className="fas fa-bars" />
          </button>
          <h1 className="admin-title h6 mb-0">SBA Platform Administration</h1>
          <span className="admin-who">
            <i className="fas fa-user-shield mr-1" />
            {adminName} · {adminEmail}
          </span>
          <button
            className="btn btn-sm btn-outline-danger"
            onClick={logout}
            disabled={busy}
            title="Sign out"
          >
            <i className="fas fa-sign-out-alt" />
          </button>
        </header>

        <main className="admin-content">{children}</main>

        <footer className="admin-footer">
          SBA Portal — Community Project · Multi-school SaaS
        </footer>
      </div>
    </div>
  );
}
