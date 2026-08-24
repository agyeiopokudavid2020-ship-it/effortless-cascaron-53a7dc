// src/app/admin/suppliers/page.tsx
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { toggleSupplierVerification, toggleSupplierActive, deleteSupplier } from "@/app/actions/adminActions";
import { CheckCircle2, XCircle, Building, ShieldCheck, Mail, Phone, Store, PersonStanding } from "lucide-react";

export default async function AdminSuppliersPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "ADMIN") {
    redirect("/admin/login");
  }

  const suppliers = await db.supplierProfile.findMany({
    include: {
      user: {
        select: { email: true, name: true },
      },
      products: {
        select: { id: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-6 dark:bg-slate-950 min-h-screen">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">Supplier Verification Directory</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Review and approve suppliers — companies, small businesses, and individual sellers.
          </p>
        </div>
        <span className="bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 text-xs font-bold px-3.5 py-1.5 rounded-full border border-blue-200 dark:border-blue-800">
          Total Suppliers: {suppliers.length}
        </span>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
              <th className="py-4 px-6">Business & User</th>
              <th className="py-4 px-6">Contact Info</th>
              <th className="py-4 px-6">Products Listed</th>
              <th className="py-4 px-6">Verification Status</th>
              <th className="py-4 px-6">Active</th>
              <th className="py-4 px-6 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {suppliers.map((supplier) => (
              <tr key={supplier.id} className="hover:bg-slate-50/50 transition">
                {/* Company Name */}
                <td className="py-4 px-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold shrink-0">
                      {(supplier as any).businessType === 'INDIVIDUAL' ? (
                        <PersonStanding className="w-5 h-5" />
                      ) : (supplier as any).businessType === 'SMALL_BUSINESS' ? (
                        <Store className="w-5 h-5" />
                      ) : (
                        <Building className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 dark:text-slate-100">{supplier.companyName}</p>
                      <div className="flex items-center gap-2">
                        <p className="text-xs text-slate-500 dark:text-slate-400">{supplier.user.name || "N/A"}</p>
                        {(supplier as any).businessType && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                            {(supplier as any).businessType === 'SMALL_BUSINESS' ? 'Small Business' : (supplier as any).businessType === 'INDIVIDUAL' ? 'Individual' : 'Company'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </td>

                {/* Contact */}
                <td className="py-4 px-6 text-xs text-slate-600 dark:text-slate-400 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span>{supplier.user.email}</span>
                  </div>
                </td>

                {/* Products Count */}
                <td className="py-4 px-6 font-semibold text-slate-800 dark:text-slate-200">
                  {supplier.products.length} Items
                </td>

                {/* Status Badge */}
                <td className="py-4 px-6">
                  {supplier.isVerified ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs font-bold rounded-full border border-emerald-200 dark:border-emerald-800">
                      <ShieldCheck className="w-3.5 h-3.5" /> Verified
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs font-bold rounded-full border border-amber-200 dark:border-amber-800">
                      Pending Review
                    </span>
                  )}
                </td>

                {/* Active Toggle */}
                <td className="py-4 px-6">
                  <form
                    action={async () => {
                      "use server";
                      await toggleSupplierActive(supplier.id, supplier.isActive ?? true);
                    }}
                  >
                    <button
                      type="submit"
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        (supplier.isActive ?? true)
                          ? "bg-emerald-500"
                          : "bg-slate-300 dark:bg-slate-600"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          (supplier.isActive ?? true) ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </form>
                </td>

                {/* Actions */}
                <td className="py-4 px-6 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <form
                      action={async () => {
                        "use server";
                        await toggleSupplierVerification(supplier.id, supplier.isVerified);
                      }}
                    >
                      <button
                        type="submit"
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                          supplier.isVerified
                            ? "bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200"
                            : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                        }`}
                      >
                        {supplier.isVerified ? (
                          <>
                            <XCircle className="w-4 h-4" /> Revoke
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4" /> Approve
                          </>
                        )}
                      </button>
                    </form>
                    <form
                      action={async () => {
                        "use server";
                        await deleteSupplier(supplier.id);
                      }}
                    >
                      <button
                        type="submit"
                        onClick={(e) => {
                          if (!confirm("Are you sure you want to permanently delete this supplier and all their products? This cannot be undone.")) {
                            e.preventDefault();
                          }
                        }}
                        className="px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40 dark:border-red-800"
                      >
                        <XCircle className="w-4 h-4" /> Delete
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}