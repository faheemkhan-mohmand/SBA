/**
 * SBA Portal — Community Project
 * Logout form (exact replica of the dashboard "Logout" button).
 */
"use client";

export default function LogoutButton({ className = "btn btn-outline-danger w-50" }: { className?: string }) {
  return (
    <form
      className="mt-4"
      onSubmit={async (e) => {
        e.preventDefault();
        await fetch("/api/auth/logout", { method: "POST" });
        window.location.href = "/school/login";
      }}
    >
      <div className="d-flex justify-content-center">
        <button type="submit" className={className}>
          <i className="fas fa-sign-out-alt mr-2" />
          Logout
        </button>
      </div>
    </form>
  );
}
