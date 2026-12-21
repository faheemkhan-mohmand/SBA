/**
 * SBA Portal — Community Project
 * /school/login — the portal's canonical entry (dual role login):
 * green gradient, white card with logo, header, live info banner that
 * announces the admin-configured paper windows exactly like the deployed
 * portal, e.g. "Paper generation is enabled for Semester-2, Grade 6,7 and 8
 * for G-Science Subject for Winter Zone (Only) (2025-26)".
 */
import type { Metadata } from "next";
import SchoolLoginScreen from "@/components/SchoolLoginScreen";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  title: "School & Admin Login",
  description:
    "Sign in to the School Based Assessment (SBA) Portal — schools with their EMIS code and password, platform admins with email and password.",
  keywords: [
    "School Login",
    "Admin Login",
    "SBA Portal",
    "School Based Assessment",
    "EMIS code login",
    "SBA paper generation",
    "assessment portal",
  ],
  robots: { index: true, follow: true },
  alternates: { canonical: `${SITE_URL}/school/login` },
  openGraph: {
    type: "website",
    siteName: "SBA Portal",
    title: "School Login | SBA Portal",
    description:
      "Sign in with your EMIS code and password to access your School Based Assessment portal.",
    url: `${SITE_URL}/school/login`,
    images: [{ url: `${SITE_URL}/assets/img/spa-logo.png`, width: 512, height: 512, alt: "SBA Portal" }],
  },
  twitter: {
    card: "summary",
    title: "School Login | SBA Portal",
    description: "Access your School Based Assessment portal.",
  },
};

// The banner reads live paper controls — render per-request
export const dynamic = "force-dynamic";

export default async function SchoolLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ suspended?: string; setup?: string }>;
}) {
  const sp = await searchParams;
  return <SchoolLoginScreen suspended={sp.suspended} setup={sp.setup} />;
}
