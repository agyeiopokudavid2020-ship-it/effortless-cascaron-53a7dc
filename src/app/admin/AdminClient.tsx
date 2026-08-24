// src/app/admin/AdminClient.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ChangePasswordSection from "@/components/ui/ChangePasswordSection";

interface AdminClientProps {
  initialSuppliers: any[];
  initialCategories: any[];
  stats: {
    totalUsers: number;
    totalOrders: number;
    totalProducts: number;
  };
  earnings: {
    total: number;
    registrationFees: number;
    saleCommissions: number;
    recentTransactions: any[];
  };
}

export default function AdminClient({
  initialSuppliers,
  initialCategories,
  stats,
  earnings,
}: AdminClientProps) {
  const router = useRouter();
  const [suppliers, setSuppliers] = useState(initialSuppliers);
  const [categories, setCategories] = useState(initialCategories);
  const [newCatName, setNewCatName] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");
  const [loading, setLoading] = useState(false);

  // Toggle Supplier Verification Status
  const toggleSupplierVerification = async (supplierId: string, currentStatus: boolean) => {
    try {
      const res = await fetch("/api/admin", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ supplierId, isVerified: !currentStatus }),
      });

      if (res.ok) {
        setSuppliers(
          suppliers.map((s) =>
            s.id === supplierId ? { ...s, isVerified: !currentStatus } : s
          )
        );
        router.refresh();
      }
    } catch (err) {
      alert("Failed to update status");
    }
  };

  // Toggle Supplier Active Status
  const toggleSupplierActive = async (supplierId: string, currentStatus: boolean) => {
    try {
      const res = await fetch("/api/admin", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ supplierId, isActive: !currentStatus }),
      });

      if (res.ok) {
        setSuppliers(
          suppliers.map((s) =>
            s.id === supplierId ? { ...s, isActive: !currentStatus } : s
          )
        );
        router.refresh();
      }
    } catch (err) {
      alert("Failed to update active status");
    }
  };

  // Add Category
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName) return;
    setLoading(true);

    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newCatName.trim(),
          slug: newCatName.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
          description: newCatDesc.trim(),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const createdCategory = data.category;
        if (!createdCategory) throw new Error("Invalid response");
        setCategories((current) => [...current, createdCategory].sort((a, b) => a.name.localeCompare(b.name)));
        setNewCatName("");
        setNewCatDesc("");
        router.refresh();
      } else {
        const data = await res.json().catch(() => null);
        alert(data?.message || data?.error || "Failed to add category");
      }
    } catch (err) {
      alert("Error adding category");
    } finally {
      setLoading(false);
    }
  };

  // Delete Category
  const handleDeleteCategory = async (categoryId: string) => {
    if (!confirm("Are you sure you want to delete this category?")) return;

    try {
      const res = await fetch(`/api/admin/categories?id=${encodeURIComponent(categoryId)}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setCategories(categories.filter((c) => c.id !== categoryId));
        router.refresh();
      }
    } catch (err) {
      alert("Failed to delete category");
    }
  };

  // Delete Supplier
  const handleDeleteSupplier = async (supplierId: string, companyName: string) => {
    if (!confirm(`Are you sure you want to permanently delete "${companyName}" and all their products? This cannot be undone.`)) return;

    try {
      const res = await fetch("/api/admin/suppliers", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ supplierId }),
      });

      if (res.ok) {
        setSuppliers(suppliers.filter((s) => s.id !== supplierId));
        router.refresh();
      } else {
        const data = await res.json().catch(() => null);
        alert(data?.error || "Failed to delete supplier");
      }
    } catch (err) {
      alert("Failed to delete supplier");
    }
  };

  return (
    <div className="space-y-10">
      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <p className="text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400 font-semibold">Total Users</p>
          <p className="text-2xl font-extrabold text-gray-900 dark:text-gray-100 mt-1">{stats.totalUsers}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <p className="text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400 font-semibold">Products</p>
          <p className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 mt-1">{stats.totalProducts}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <p className="text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400 font-semibold">Orders</p>
          <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">{stats.totalOrders}</p>
        </div>
        <div className="bg-emerald-50 dark:bg-emerald-900/20 p-5 rounded-2xl border border-emerald-200 dark:border-emerald-800 shadow-sm">
          <p className="text-xs uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-semibold">Registration Fees</p>
          <p className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-300 mt-1">GHS {earnings.registrationFees.toFixed(2)}</p>
        </div>
        <div className="bg-blue-50 dark:bg-blue-900/20 p-5 rounded-2xl border border-blue-200 dark:border-blue-800 shadow-sm">
          <p className="text-xs uppercase tracking-wider text-blue-600 dark:text-blue-400 font-semibold">10% Sale Commissions</p>
          <p className="text-2xl font-extrabold text-blue-700 dark:text-blue-300 mt-1">GHS {earnings.saleCommissions.toFixed(2)}</p>
        </div>
      </div>

      {/* Total Earnings Banner */}
      <div className="bg-gradient-to-r from-emerald-600 to-blue-600 text-white p-6 rounded-2xl flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-emerald-100 uppercase tracking-wider">Total Admin Earnings</p>
          <p className="text-4xl font-black mt-1">GHS {earnings.total.toFixed(2)}</p>
        </div>
        <div className="text-right text-sm text-emerald-100">
          <p>Payment to: <strong>Dave's Inspired Minds Enterprise</strong></p>
          <p>Registration / Commission: <strong>0542801117</strong></p>
          <p>Product Payments: <strong>0591339486</strong></p>
          <p className="text-xs mt-1">10% commission on all sales + GHS 50 per supplier registration</p>
        </div>
      </div>

      {/* Supplier Approvals Section */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm space-y-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Supplier Approvals & Verification</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">Verify trusted suppliers to grant marketplace badges</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider bg-gray-50/50 dark:bg-gray-800/50">
                <th className="p-3">Company Name</th>
                <th className="p-3">Location</th>
                <th className="p-3">Phone</th>
                <th className="p-3">Status</th>
                <th className="p-3">Active</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {suppliers.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50/50">
                  <td className="p-3 font-semibold text-gray-900">{s.companyName}</td>
                  <td className="p-3 text-gray-600">{s.location}</td>
                  <td className="p-3 text-gray-600">{s.phone || "N/A"}</td>
                  <td className="p-3">
                    <span
                      className={`px-2.5 py-1 text-xs font-bold rounded-full ${
                        s.isVerified
                          ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-400"
                          : "bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-400"
                      }`}
                    >
                      {s.isVerified ? "Verified ✓" : "Pending Verification"}
                    </span>
                  </td>
                  <td className="p-3">
                    <button
                      onClick={() => toggleSupplierActive(s.id, s.isActive ?? true)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        (s.isActive ?? true)
                          ? "bg-emerald-500"
                          : "bg-gray-300 dark:bg-gray-600"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          (s.isActive ?? true) ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </td>
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => toggleSupplierVerification(s.id, s.isVerified)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                          s.isVerified
                            ? "bg-red-50 text-red-600 hover:bg-red-100"
                            : "bg-emerald-600 text-white hover:bg-emerald-700"
                        }`}
                      >
                        {s.isVerified ? "Revoke Approval" : "Approve Supplier"}
                      </button>
                      <button
                        onClick={() => handleDeleteSupplier(s.id, s.companyName)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold transition bg-red-50 text-red-700 hover:bg-red-100 border border-red-200"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Category Management Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Create Category Form */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm space-y-4 h-fit">
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">Add New Category</h2>
          <form onSubmit={handleAddCategory} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">Category Name</label>
              <input
                type="text"
                required
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="e.g. Industrial Machinery"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm dark:bg-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">Description</label>
              <textarea
                rows={3}
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
                placeholder="Brief description of category items..."
                className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm dark:bg-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow transition disabled:opacity-50"
            >
              {loading ? "Adding..." : "Create Category"}
            </button>
          </form>
        </div>

        {/* Existing Categories Table */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">Existing Categories</h2>
          <div className="divide-y divide-gray-100">
            {categories.map((c) => (
              <div key={c.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm">{c.name}</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{c.description || "No description provided"}</p>
                </div>
                <button
                  onClick={() => handleDeleteCategory(c.id)}
                  className="px-3 py-1 bg-red-50 text-red-600 hover:bg-red-100 text-xs font-semibold rounded-lg transition"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Earnings Table */}
      {earnings.recentTransactions.length > 0 && (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm space-y-4">
          <h2 className="text-xl font-bold text-gray-900">Recent Earnings</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider bg-gray-50/50 dark:bg-gray-800/50">
                  <th className="p-3">Type</th>
                  <th className="p-3">Description</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {earnings.recentTransactions.map((e: any) => (
                  <tr key={e.id} className="hover:bg-gray-50/50">
                    <td className="p-3">
                      <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${
                        e.type === 'REGISTRATION_FEE'
                          ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                          : 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                      }`}>
                        {e.type === 'REGISTRATION_FEE' ? 'Registration' : 'Commission'}
                      </span>
                    </td>
                    <td className="p-3 text-gray-600 dark:text-gray-400 text-xs max-w-xs truncate">{e.description}</td>
                    <td className="p-3 font-bold text-gray-900 dark:text-gray-100">GHS {e.amount.toFixed(2)}</td>
                    <td className="p-3 text-gray-500 dark:text-gray-400 text-xs">{new Date(e.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Admin Password & Credentials Security Section */}
      <ChangePasswordSection
        title="Admin Passcode & Credentials Security"
        description="Update your administrator passcode to secure TradeConnect Ghana control center operations."
      />
    </div>
  );
}
