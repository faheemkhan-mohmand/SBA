/**
 * SBA Portal — Community Project
 * /school/forgot-password — exact replica of the original: green
 * gradient card with email field and "Send Reset Link".
 */
import type { Metadata } from "next";
import ForgotPasswordForm from "@/components/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot Password",
  description: "Reset your SBA Portal school account password.",
  robots: { index: true, follow: true },
};

export default function ForgotPasswordPage() {
  return (
    <div className="login-page">
      <link rel="stylesheet" href="/assets/plugins/bootstrap/css/bootstrap.min.css" />
      <link rel="stylesheet" href="/assets/plugins/fontawesome/css/all.min.css" />
      <link rel="stylesheet" href="/assets/css/style.css?v=2" />
      <link
        href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
        rel="stylesheet"
      />

      <div className="login-wrapper d-flex justify-content-center align-items-center py-5">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-md-7 col-lg-5">
              <div className="card login-card">
                <div className="card-body py-3 px-5">
                  <div className="text-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/assets/img/spa-logo.png"
                      alt="SBA Portal Logo"
                      className="logo-img rounded-circle"
                      width={110}
                      height={110}
                    />
                  </div>

                  <div className="text-center my-2">
                    <h3 className="font-weight-bold text-dark mb-1">Forgot Password</h3>
                    <p className="text-muted mb-0">
                      Enter your school's registered email address to receive a reset link.
                    </p>
                  </div>

                  <ForgotPasswordForm />

                  <div className="text-center mt-4">
                    <div className="footer-text">
                      © 2026 School Based Assessment Portal. All rights reserved.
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
