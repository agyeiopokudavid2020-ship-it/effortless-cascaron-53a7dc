'use client';

import { useState } from 'react';
import {
  ShieldCheck,
  Building2,
  FolderTree,
  ShoppingBag,
  CheckCircle2,
  XCircle,
  Plus,
  Trash2,
  DollarSign,
  Clock,
  Loader2,
} from 'lucide-react';

interface AdminDashboardClientProps {
  initialSuppliers: any[];
  initialCategories: any[];
  initialOrders: any[];
  metrics: {
    totalRevenue: number;
    pendingSuppliers: number;
    totalOrders: number;
    totalEarnings: number;
    registrationFees: number;
    saleCommissions: number;
  };
  recentEarnings?: any[];
}

export default function AdminDashboardClient({
  initialSuppliers,
  initialCategories,
  initialOrders,
  metrics,
}: AdminDashboardClientProps) {
  const [activeTab, setActiveTab] = useState<'suppliers' | 'categories' | 'orders'>('suppliers');
  const [suppliers, setSuppliers] = useState(initialSuppliers);
  const [categories, setCategories] = useState(initialCategories);
  const [orders] = useState(initialOrders);

  // New Category Form State
  const [newCatName, setNewCatName] = useState('');
  const [newCatSlug, setNewCatSlug] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [isSubmittingCat, setIsSubmittingCat] = useState(false);
  const [catSuccess, setCatSuccess] = useState('');
  const [catError, setCatError] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const handleToggleVerification = async (supplierId: string, currentStatus: boolean) => {
    setActionLoading(supplierId);
    try {
      const res = await fetch('/api/admin/suppliers', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ supplierId, isVerified: !currentStatus }),
      });

      if (res.ok) {
        setSuppliers(
          suppliers.map((s) => (s.id === supplierId ? { ...s, isVerified: !currentStatus } : s))
        );
      }
    } catch (error) {
      console.error('Error toggling verification:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName || !newCatSlug) return;

    setIsSubmittingCat(true);
    setCatSuccess('');
    setCatError('');
    try {
      const res = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newCatName, slug: newCatSlug, description: newCatDesc }),
      });

      const data = await res.json();
      if (res.ok) {
        setCategories((prev) => [...prev, { ...data, _count: { products: 0 } }].sort((a, b) => a.name.localeCompare(b.name)));
        setNewCatName('');
        setNewCatSlug('');
        setNewCatDesc('');
        setCatSuccess(`Category "${data.name}" created successfully.`);
        setTimeout(() => setCatSuccess(''), 3000);
      } else {
        setCatError(data.error || 'Failed to create category');
      }
    } catch (err) {
      console.error(err);
      setCatError('Network error. Please try again.');
    } finally {
      setIsSubmittingCat(false);
    }
  };

  const handleDeleteCategory = async (categoryId: string) => {
    if (!confirm('Are you sure you want to delete this category?')) return;

    try {
      const res = await fetch(`/api/admin/categories?id=${categoryId}`, { method: 'DELETE' });
      if (res.ok) {
        setCategories((prev) => prev.filter((c) => c.id !== categoryId));
      } else {
        alert('Failed to delete category');
      }
    } catch (err) {
      console.error(err);
      alert('Network error while deleting category');
    }
  };

  return (
    <div>
      {/* Banner */}
      <div className="bg-slate-900 dark:bg-slate-800 text-white p-6 rounded-2xl mb-8 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-orange-500" />
            <h1 className="text-2xl font-bold">Platform Admin Command Center</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Review supplier applications, manage catalog categories, and inspect platform transactions.
          </p>
        </div>
      </div>

      {/* Earnings Banner */}
      <div className="bg-gradient-to-r from-emerald-600 to-blue-600 text-white p-5 rounded-2xl mb-8 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-emerald-100 uppercase tracking-wider">Total Admin Earnings</p>
          <p className="text-3xl font-black mt-1">GHS {metrics.totalEarnings?.toFixed(2) || '0.00'}</p>
        </div>
        <div className="text-right text-sm text-emerald-100">
          <p>Registration Fees: <strong>GHS {metrics.registrationFees?.toFixed(2) || '0.00'}</strong></p>
          <p>10% Commissions: <strong>GHS {metrics.saleCommissions?.toFixed(2) || '0.00'}</strong></p>
          <p className="text-xs mt-1 opacity-80">Registration/Commission: 0542801117 | Product Payments: 0591339486</p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Settled Gross Volume</span>
            <div className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-1">
              GHS {metrics.totalRevenue.toFixed(2)}
            </div>
          </div>
          <div className="bg-emerald-50 p-3 rounded-full text-emerald-600">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Pending Supplier Audits</span>
            <div className="text-2xl font-black text-orange-600 dark:text-orange-400 mt-1">
              {metrics.pendingSuppliers}
            </div>
          </div>
          <div className="bg-orange-50 p-3 rounded-full text-orange-600">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Platform Orders</span>
            <div className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-1">{metrics.totalOrders}</div>
          </div>
          <div className="bg-blue-50 p-3 rounded-full text-blue-600">
            <ShoppingBag className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-700 mb-6">
        <button
          onClick={() => setActiveTab('suppliers')}
          className={`pb-3 px-4 text-sm font-bold border-b-2 flex items-center gap-2 ${
            activeTab === 'suppliers'
              ? 'border-orange-500 text-orange-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Building2 className="w-4 h-4" /> Suppliers ({suppliers.length})
        </button>

        <button
          onClick={() => setActiveTab('categories')}
          className={`pb-3 px-4 text-sm font-bold border-b-2 flex items-center gap-2 ${
            activeTab === 'categories'
              ? 'border-orange-500 text-orange-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <FolderTree className="w-4 h-4" /> Categories ({categories.length})
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-3 px-4 text-sm font-bold border-b-2 flex items-center gap-2 ${
            activeTab === 'orders'
              ? 'border-orange-500 text-orange-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <ShoppingBag className="w-4 h-4" /> All Orders ({orders.length})
        </button>
      </div>

      {/* Supplier Approvals Tab */}
      {activeTab === 'suppliers' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-400">
                  <th className="p-4">Company Name</th>
                  <th className="p-4">Account Owner</th>
                  <th className="p-4">Location</th>
                  <th className="p-4">Listings</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {suppliers.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/50">
                    <td className="p-4 font-bold text-slate-900 dark:text-slate-100">{s.companyName}</td>
                    <td className="p-4 text-xs text-slate-600 dark:text-slate-400">
                      <div>{s.user?.name || 'N/A'}</div>
                      <div className="text-slate-400">{s.user?.email}</div>
                    </td>
                    <td className="p-4 text-xs text-slate-500">{s.location}</td>
                    <td className="p-4 text-xs font-semibold dark:text-slate-300">{s.products?.length || 0} items</td>
                    <td className="p-4">
                      {s.isVerified ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                          <CheckCircle2 className="w-3 h-3" /> Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 px-2 py-0.5 rounded-full border border-amber-200 dark:border-amber-800">
                          <Clock className="w-3 h-3" /> Unverified
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleToggleVerification(s.id, s.isVerified)}
                        disabled={actionLoading === s.id}
                        className={`text-xs font-bold px-3 py-1.5 rounded transition-colors ${
                          s.isVerified
                            ? 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                            : 'bg-emerald-600 text-white hover:bg-emerald-700'
                        }`}
                      >
                        {actionLoading === s.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : s.isVerified ? (
                          'Revoke Verification'
                        ) : (
                          'Approve Supplier'
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Category Management Tab */}
      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-700 rounded-xl h-fit">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-4">Add New Category</h3>
            {catSuccess && (
              <div className="bg-emerald-50 text-emerald-700 text-xs font-semibold px-3 py-2 rounded border border-emerald-200">
                {catSuccess}
              </div>
            )}
            {catError && (
              <div className="bg-red-50 text-red-700 text-xs font-semibold px-3 py-2 rounded border border-red-200">
                {catError}
              </div>
            )}
            <form onSubmit={handleCreateCategory} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Category Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Solar & Renewable"
                  value={newCatName}
                  onChange={(e) => {
                    setNewCatName(e.target.value);
                    setNewCatSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''));
                  }}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded text-xs dark:bg-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Slug</label>
                <input
                  type="text"
                  required
                  placeholder="solar-renewable"
                  value={newCatSlug}
                  onChange={(e) => setNewCatSlug(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded text-xs dark:bg-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-orange-500 focus:outline-none bg-slate-50 dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  placeholder="Brief description of category items..."
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded text-xs dark:bg-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmittingCat}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2 rounded text-xs flex items-center justify-center gap-1"
              >
                {isSubmittingCat ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                Add Category
              </button>
            </form>
          </div>

          <div className="md:col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-400">
                  <th className="p-4">Name</th>
                  <th className="p-4">Slug</th>
                  <th className="p-4">Products</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {categories.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/50">
                    <td className="p-4 font-bold text-slate-900 dark:text-slate-100">{c.name}</td>
                    <td className="p-4 text-xs font-mono text-slate-500">{c.slug}</td>
                    <td className="p-4 text-xs font-semibold dark:text-slate-300">{c._count?.products || 0}</td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleDeleteCategory(c.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Orders Inspection Tab */}
      {activeTab === 'orders' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-400">
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Buyer</th>
                  <th className="p-4">Total Amount</th>
                  <th className="p-4">Paystack Ref</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50/50">
                    <td className="p-4 font-mono font-bold text-xs text-slate-900 dark:text-slate-100">
                      #{o.id.slice(-8).toUpperCase()}
                    </td>
                    <td className="p-4 text-xs">
                      <div className="font-semibold text-slate-900">{o.user?.name}</div>
                      <div className="text-slate-400">{o.user?.email}</div>
                    </td>
                    <td className="p-4 font-extrabold text-slate-900 dark:text-slate-100">GHS {o.totalAmount.toFixed(2)}</td>
                    <td className="p-4 font-mono text-xs text-slate-500 dark:text-slate-400">{o.paystackRef || 'N/A'}</td>
                    <td className="p-4">
                      {o.status === 'PAID' ? (
                        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          PAID
                        </span>
                      ) : (
                        <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                          {o.status}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}