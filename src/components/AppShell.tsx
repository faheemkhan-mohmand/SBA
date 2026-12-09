/**
 * SBA Portal — Community Project
 * App shell fragment: navbar + sidebar + content + footer + back-to-top.
 * Rendered inside the authenticated /school/(app) layout.
 */
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import BackToTop from "@/components/BackToTop";

export default function AppShell({
  children,
  schoolName,
}: {
  children: React.ReactNode;
  schoolName: string;
}) {
  return (
    <>
      <div className="wave -three" />
      <div id="spinner" style={{ display: "none" }} />
      <div id="app" className="page">
        <div className="main-wrapper">
          <Navbar schoolName={schoolName} />
          <Sidebar schoolName={schoolName} />
          <div className="app-content">{children}</div>
          <footer className="main-footer">
            <div className="text-center">@ 2026 All rights reserved.</div>
          </footer>
        </div>
      </div>
      <BackToTop />
    </>
  );
}
