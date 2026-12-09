/**
 * SBA Portal — Community Project
 * Main navbar (exact replica of the portal chrome): hamburger toggle,
 * SBA brand, School Admin label + gear dropdown with logout.
 */
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

interface NavbarProps {
  schoolName: string;
}

export default function Navbar({ schoolName }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const rootRef = useRef<HTMLLIElement>(null);
  const router = useRouter();

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  async function logout() {
    setBusy(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/school/login");
    } finally {
      setBusy(false);
    }
  }

  return (
    <nav className="navbar navbar-expand-lg main-navbar">
      <li style={{ listStyle: "none" }}>
        <a
          href="#"
          data-toggle="sidebar"
          className="nav-link nav-link toggle app-sidebar__toggle"
          id="sidebarToggle"
          aria-label="Toggle sidebar"
          aria-expanded={typeof document !== "undefined" && document.body.classList.contains("sidenav-toggled")}
          onClick={(e) => {
            e.preventDefault();
            // Exact live-portal mechanism: toggle .sidenav-toggled on body.app
            // and show/hide the .app-sidebar__overlay backdrop (mobile drawer).
            document.body.classList.toggle("sidenav-toggled");
            const overlay = document.querySelector<HTMLElement>(".app-sidebar__overlay");
            if (overlay) {
              overlay.style.display = document.body.classList.contains("sidenav-toggled")
                ? "block"
                : "none";
            }
          }}
        />
      </li>
      <a className="header-brand d-flex align-items-center" href="/school/dashboard">
        <span className="text-white font-weight-bold ml-2" style={{ fontSize: "2rem" }}>
          SBA
        </span>
      </a>
      <form className="form-inline mr-auto" />
      <ul className="navbar-nav navbar-right">
        <li className="custom-dropdown" ref={rootRef}>
          <a
            href="#"
            className="nav-link nav-link-lg"
            id="profileToggle"
            style={{ display: "flex", alignItems: "center" }}
            onClick={(e) => {
              e.preventDefault();
              setOpen((v) => !v);
            }}
          >
            <span className="mr-2 d-none d-lg-block text-white" style={{ fontSize: "20px" }}>
              School Admin
            </span>
            <i className="fa fa-cog bg-none" />
          </a>
          <div className={`custom-dropdown-menu${open ? " show" : ""}`} id="customDropdown">
            <div className="custom-dropdown-header">
              <h5 className="text-capitalize text-dark mb-1">{schoolName}</h5>
            </div>
            <a
              className="text-center"
              href="/school/login"
              onClick={(e) => {
                e.preventDefault();
                logout();
              }}
            >
              {busy ? "Logging out…" : "Logout"}
            </a>
          </div>
        </li>
      </ul>
    </nav>
  );
}
