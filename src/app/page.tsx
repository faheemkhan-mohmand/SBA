/**
 * SBA Portal — Community Project
 * The site root serves the School Login screen directly (exactly like
 * the deployed portal) — canonical URL stays /school/login for SEO.
 */
import type { Metadata } from "next";
import SchoolLoginScreen from "@/components/SchoolLoginScreen";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  title: { absolute: "SBA Portal: School & Admin Login" },
  description:
    "Sign in to the School Based Assessment (SBA) Portal with your EMIS code and password to generate assessment papers, manage students and record results.",
  keywords: [
    "SBA Portal",
    "School Login",
    "School Based Assessment",
    "EMIS code login",
    "SBA paper generation",
  ],
  robots: { index: true, follow: true },
  alternates: { canonical: `${SITE_URL}/school/login` },
  openGraph: {
    type: "website",
    siteName: "SBA Portal",
    title: "SBA Portal: School Login",
    description: "Access your School Based Assessment portal.",
    url: `${SITE_URL}/school/login`,
    images: [{ url: `${SITE_URL}/assets/img/spa-logo.png`, width: 512, height: 512, alt: "SBA Portal" }],
  },
};

// The banner reads live paper controls — render per-request
export const dynamic = "force-dynamic";

export default async function RootPage({
  searchParams,
}: {
  searchParams: Promise<{ suspended?: string; setup?: string }>;
}) {
  const sp = await searchParams;
  return <SchoolLoginScreen suspended={sp.suspended} setup={sp.setup} />;
}
