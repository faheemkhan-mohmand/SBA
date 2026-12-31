/**
 * SBA Portal
 * Admin console shell v4: live-parity navigation (Dashboard, Setup,
 * Schools, Roles, Reports, Papers, Items, Logs) with grouped collapsible
 * sections, topbar with admin identity + logout and an off-canvas mobile
 * drawer. Menus scroll independently so large consoles stay usable on phones.
 */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface MenuItem {
  href: string;
  icon: string;
  label: string;
  exact?: boolean;
}
interface MenuGroup {
  key: string;
  icon: string;
  label: string;
  items: MenuItem[];
}
type Entry = MenuItem | MenuGroup;

const MENU: Entry[] = [
  { href: "/admin/dashboard", icon: "fas fa-gauge-high", label: "Dashboard", exact: true },
  {
    key: "setup",
    icon: "fas fa-gear",
    label: "Setup",
    items: [
      { href: "/admin/districts", icon: "fas fa-map", label: "Manage Districts" },
      { href: "/admin/tehsils", icon: "fas fa-location-dot", label: "Manage Tehsils" },
      { href: "/admin/grades", icon: "fas fa-layer-group", label: "Manage Grades" },
      { href: "/admin/subjects", icon: "fas fa-book-open", label: "Manage Subjects" },
      { href: "/admin/zones", icon: "fas fa-calendar-days", label: "Academic Years & Zones" },
      { href: "/admin/login-alerts", icon: "fas fa-bullhorn", label: "Login Alerts" },
    ],
  },
  {
    key: "schools",
    icon: "fas fa-school",
    label: "Manage Schools",
    items: [
      { href: "/admin/schools/create", icon: "fas fa-plus", label: "Add School", exact: true },
      { href: "/admin/schools", icon: "fas fa-list", label: "Manage Schools", exact: true },
    ],
  },
  { href: "/admin/district-managers", icon: "fas fa-user-shield", label: "Manage Roles" },
  { href: "/admin/enrollment-reports", icon: "fas fa-file-csv", label: "Enrollment Report" },
  { href: "/admin/promotion-progress", icon: "fas fa-arrow-trend-up", label: "Promotion Progress" },
  {
    key: "papers",
    icon: "fas fa-file-lines",
    label: "Manage Papers",
    items: [
      { href: "/admin/paper-control", icon: "fas fa-lock", label: "Paper Permissions" },
      { href: "/admin/paper-formats", icon: "fas fa-table-list", label: "Paper Formats" },
      { href: "/admin/generated-papers", icon: "fas fa-file-pdf", label: "Generated Papers" },
      { href: "/admin/blueprints", icon: "fas fa-sitemap", label: "Paper Blueprints" },
      { href: "/admin/results", icon: "fas fa-chart-simple", label: "Results Overview" },
    ],
  },
  {
    key: "items",
    icon: "fas fa-book",
    label: "Manage Items",
    items: [
      { href: "/admin/item-bank/create", icon: "fas fa-plus", label: "Add New Items", exact: true },
      { href: "/admin/item-bank", icon: "fas fa-list", label: "View Items", exact: true },
    ],
  },
  { href: "/admin/admin-paper-generator", icon: "fas fa-wand-magic-sparkles", label: "Create Paper" },
  { href: "/admin/system-logs", icon: "fas fa-clipboard-list", label: "System Reports" },
  { href: "/admin/admin/results", icon: "fas fa-file-export", label: "Export Student Results" },
  { href: "/admin/settings", icon: "fas fa-user-gear", label: "Settings" },
];

function isGroup(e: Entry): e is MenuGroup {
  return (e as MenuGroup).items !== undefined;
}

function itemActive(item: MenuItem, pathname: string): boolean {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(item.href + "/");
}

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
  const [navOpen, setNavOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  // Close the mobile sidebar on route change
  useEffect(() => {
    setNavOpen(false);
  }, [pathname]);

  // Lock body scroll while the mobile drawer is open
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.classList.toggle("admin-nav-open", navOpen);
    return () => document.body.classList.remove("admin-nav-open");
  }, [navOpen]);

  // Auto-open the group that contains the active page
  useEffect(() => {
    const next: Record<string, boolean> = {};
    for (const e of MENU) {
      if (isGroup(e) && e.items.some((it) => itemActive(it, pathname))) next[e.key] = true;
    }
    if (Object.keys(next).length > 0) setOpenGroups((prev) => ({ ...prev, ...next }));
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
      <aside className="admin-sidebar" aria-label="Admin navigation">
        <Link className="admin-brand" href="/admin/dashboard">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/img/spa-logo.png" alt="SBA Portal logo" />
          <span>
            <strong>SBA Portal</strong>
            <small>Admin Console</small>
          </span>
        </Link>

        <ul className="admin-menu">
          {MENU.map((entry) => {
            if (!isGroup(entry)) {
              const active = itemActive(entry, pathname);
              return (
                <li key={entry.href}>
                  <Link className={"admin-menu__item" + (active ? " active" : "")} href={entry.href}>
                    <i className={entry.icon} />
                    <span>{entry.label}</span>
                  </Link>
                </li>
              );
            }
            const groupActive = entry.items.some((it) => itemActive(it, pathname));
            const open = openGroups[entry.key] ?? groupActive;
            return (
              <li key={entry.key} className="admin-menu__group">
                <button
                  type="button"
                  className={"admin-menu__item admin-menu__toggle" + (groupActive ? " parent-active" : "")}
                  aria-expanded={open}
                  onClick={() => setOpenGroups((prev) => ({ ...prev, [entry.key]: !open }))}
                >
                  <i className={entry.icon} />
                  <span>{entry.label}</span>
                  <i className={"admin-menu__caret fas " + (open ? "fa-chevron-up" : "fa-chevron-down")} />
                </button>
                {open ? (
                  <ul className="admin-submenu">
                    {entry.items.map((it) => {
                      const active = itemActive(it, pathname);
                      return (
                        <li key={it.href}>
                          <Link className={"admin-menu__item admin-menu__subitem" + (active ? " active" : "")} href={it.href}>
                            <i className={it.icon} />
                            <span>{it.label}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ul>

        <div className="admin-foot">
          <i className="fas fa-code-branch mr-1" /> SBA Portal
        </div>
      </aside>

      {/* Mobile backdrop: tap to close the sidebar */}
      {navOpen ? (
        <button type="button" className="admin-backdrop" aria-label="Close menu" onClick={() => setNavOpen(false)} />
      ) : null}

      <div className="admin-main">
        <header className="admin-topbar">
          <button
            type="button"
            className="admin-burger"
            aria-label="Toggle menu"
            aria-expanded={navOpen}
            onClick={() => setNavOpen((v) => !v)}
          >
            <i className="fas fa-bars" />
          </button>
          <h1 className="admin-title h6 mb-0">SBA Platform Administration</h1>
          <span className="admin-who">
            <i className="fas fa-user-shield mr-1" />
            <span className="admin-who__name">{adminName}</span>
            <span className="admin-who__email"> · {adminEmail}</span>
          </span>
          <button className="btn btn-sm btn-outline-danger" onClick={logout} disabled={busy} title="Sign out" aria-label="Sign out">
            <i className="fas fa-sign-out-alt" />
          </button>
        </header>

        <main className="admin-content">{children}</main>

        <footer className="admin-footer">SBA Portal · Multi-school SaaS</footer>
      </div>
    </div>
  );
}
