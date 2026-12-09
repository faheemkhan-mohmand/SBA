/**
 * SBA Portal — Community Project
 * Root layout: global fonts (Poppins + Urdu Nastaliq), base metadata, JSON-LD.
 */
import type { Metadata, Viewport } from "next";
import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "SBA Portal — School Based Assessment Portal (Community Project)",
    template: "%s | SBA Portal",
  },
  description:
    "SBA Portal community edition — a modern, fast and secure School Based Assessment portal for generating assessment papers, managing students and recording results. Open community project built with Next.js.",
  keywords: [
    "SBA Portal",
    "School Based Assessment",
    "paper generator",
    "item bank",
    "school management",
    "students results",
    "EMIS",
    "community project",
    "Next.js",
  ],
  authors: [{ name: "SBA Portal Community" }],
  applicationName: "SBA Portal",
  category: "education",
  openGraph: {
    type: "website",
    siteName: "SBA Portal",
    title: "SBA Portal — School Based Assessment (Community Project)",
    description:
      "Generate assessment papers, manage students and record results. A fast, secure community rebuild of the SBA portal.",
    url: SITE_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: "SBA Portal — Community Project",
    description:
      "Modern School Based Assessment portal: paper generator, students, results.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  alternates: { canonical: SITE_URL },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#1e7e4e",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/assets/img/spa-logo.png" type="image/png" />
      </head>
      <body className="app">
        {children}
        {/* EducationalOrganization structured data for search engines */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "EducationalOrganization",
              name: "SBA Portal — School Based Assessment",
              url: SITE_URL,
              logo: `${SITE_URL}/assets/img/spa-logo.png`,
              description:
                "Community edition of the School Based Assessment portal: EMIS school login, paper generator with answer keys, student management and results.",
            }),
          }}
        />
      </body>
    </html>
  );
}
