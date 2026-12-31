/**
 * Legacy route: /admin/paper-controls now lives at the live URL
 * /admin/paper-control (Paper Permissions).
 */
import { redirect } from "next/navigation";

export default function AdminPaperControlsLegacyPage() {
  redirect("/admin/paper-control");
}
