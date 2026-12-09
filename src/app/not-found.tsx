/**
 * SBA Portal — Community Project
 * 404 not-found page (portal-styled).
 */
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="login-page">
      <link rel="stylesheet" href="/assets/plugins/bootstrap/css/bootstrap.min.css" />
      <link rel="stylesheet" href="/assets/plugins/fontawesome/css/all.min.css" />
      <link rel="stylesheet" href="/assets/css/style.css?v=2" />
      <div className="login-wrapper d-flex justify-content-center align-items-center py-5">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-md-7 col-lg-6">
              <div className="card login-card">
                <div className="card-body py-4 px-5 text-center">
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
                  <h3 className="font-weight-bold text-dark mb-2">404 — Page Not Found</h3>
                  <p className="text-muted mb-4">
                    The page you are looking for does not exist or has been moved.
                  </p>
                  <Link
                    href="/school/login"
                    className="btn btn-login text-white px-4"
                  >
                    Back to School Login
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
