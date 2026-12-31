/**
 * SBA Portal
 * /admin/item-bank/create — "SBA – Item / Question Entry" (live Manage
 * Items → Add New Items): manual entry form + Import / Export Items card.
 */
import Link from "next/link";
import { prisma } from "@/lib/db";
import ItemForm from "@/components/admin/ItemForm";
import ItemImportExport from "@/components/admin/ItemImportExport";

export const dynamic = "force-dynamic";

export default async function AdminItemCreatePage() {
  const [subjects, grades] = await Promise.all([
    prisma.subject.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.grade.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true } }),
  ]);

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h4>SBA – Item / Question Entry</h4>
          <p className="admin-page-sub">Add Item / Question Manually — MCQ, RRQ or ERQ with English or Urdu content.</p>
        </div>
        <Link href="/admin/item-bank" className="btn btn-sm btn-outline-secondary"><i className="fas fa-list mr-1" /> View Items</Link>
      </div>

      <ItemForm subjects={subjects} grades={grades} />

      <div className="mt-4">
        <ItemImportExport />
      </div>
    </>
  );
}
