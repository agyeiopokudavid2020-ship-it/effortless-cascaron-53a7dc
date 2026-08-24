'use client';

import { useState } from 'react';
// Using native img for base64 data URI support
import { Plus, Package, DollarSign, ShoppingBag, CheckCircle2, Building2, CreditCard, Loader2, AlertTriangle } from 'lucide-react';
import AddProductModal from './AddProductModal';
import VerifiedBadge from '@/components/ui/VerifiedBadge';
import PaymentCredentials from './PaymentCredentials';

interface SupplierDashboardClientProps {
  supplierProfile: any;
  products: any[];
  metrics: {
    totalRevenue: number;
    totalOrders: number;
    activeProducts: number;
  };
}

export default function SupplierDashboardClient({
  supplierProfile,
  products: initialProducts,
  metrics,
}: SupplierDashboardClientProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [products, setProducts] = useState(initialProducts);
  const [feeLoading, setFeeLoading] = useState(false);

  const handlePayRegistrationFee = async () => {
    setFeeLoading(true);
    try {
      const res = await fetch('/api/supplier/registration-fee', { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.authorizationUrl) {
        window.location.href = data.authorizationUrl;
      } else {
        alert(data.error || 'Payment initialization failed');
      }
    } catch (err) {
      alert('Network error. Please try again.');
    } finally {
      setFeeLoading(false);
    }
  };

  const refreshProducts = async () => {
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      if (Array.isArray(data)) {
        setProducts(data.filter((p) => p.supplierId === supplierProfile?.id));
      }
    } catch (e) {
      console.error('Failed refreshing products:', e);
    }
  };

  return (
    <div>
      {/* Top Welcome Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 dark:bg-slate-800 text-white p-6 rounded-2xl mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold">
              {supplierProfile?.companyName || 'Supplier Control Center'}
            </h1>
            {supplierProfile?.isVerified && <VerifiedBadge />}
          </div>
          <p className="text-xs text-slate-400">
            Manage your bulk product listings, order requests, and commercial terms.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-2.5 px-5 rounded-lg flex items-center gap-2 text-sm transition-colors shadow-md"
        >
          <Plus className="w-4 h-4" /> Add Wholesale Product
        </button>
      </div>

      {/* Registration Fee Banner */}
      {!supplierProfile?.registrationFeePaid && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-5 mb-8 flex flex-col md:flex-row items-start md:items-center gap-4">
          <div className="bg-amber-100 dark:bg-amber-800/50 p-3 rounded-full">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-bold text-amber-900 dark:text-amber-300">Registration Fee Due — GHS 50.00</h3>
            <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">
              A one-time GHS 50 registration fee is required to activate your supplier account. Payment goes to <strong>Dave's Inspired Minds Enterprise</strong> (0542801117).
            </p>
          </div>
          <button
            onClick={handlePayRegistrationFee}
            disabled={feeLoading}
            className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm py-2.5 px-5 rounded-lg flex items-center gap-2 transition disabled:opacity-50 whitespace-nowrap"
          >
            {feeLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
            Pay GHS 50.00
          </button>
        </div>
      )}

      {supplierProfile?.registrationFeePaid && (
        <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4 mb-8 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">Registration fee paid — your account is fully active.</p>
        </div>
      )}

      {/* Payment Credentials Section */}
      <div className="mb-8">
        <PaymentCredentials
          supplierProfile={supplierProfile}
          onUpdate={(updated) => {
            Object.assign(supplierProfile, updated);
          }}
        />
      </div>

      {/* Overview Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Total Revenue</div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 mt-1">
              GHS {metrics.totalRevenue.toFixed(2)}
            </div>
          </div>
          <div className="bg-emerald-50 dark:bg-emerald-900/30 p-3 rounded-full text-emerald-600 dark:text-emerald-400">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Total Orders</div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 mt-1">
              {metrics.totalOrders}
            </div>
          </div>
          <div className="bg-blue-50 dark:bg-blue-900/30 p-3 rounded-full text-blue-600 dark:text-blue-400">
            <ShoppingBag className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Active Listings</div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 mt-1">
              {products.length}
            </div>
          </div>
          <div className="bg-orange-50 dark:bg-orange-900/30 p-3 rounded-full text-orange-600 dark:text-orange-400">
            <Package className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Product Listings Management Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm">
        <div className="p-6 border-b border-slate-200 flex justify-between items-center">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Your Catalog Items</h2>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Showing {products.length} listed products
          </span>
        </div>

        {products.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <Building2 className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <p className="font-semibold text-slate-700">No products listed yet.</p>
            <p className="text-xs mt-1 mb-4">
              Start publishing wholesale products to reach buyers across West Africa.
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-orange-500 text-white font-bold py-2 px-4 rounded text-xs inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add First Product
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-400">
                  <th className="p-4">Product Details</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Unit Price</th>
                  <th className="p-4">MOQ</th>
                  <th className="p-4">Location</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4 flex items-center gap-3">
                      <div className="relative w-12 h-12 rounded bg-slate-100 dark:bg-slate-800 overflow-hidden border border-slate-200 dark:border-slate-700 flex-shrink-0">
                        <img
                          src={product.images[0] || 'https://images.unsplash.com/photo-1509391365360-2e959784a276?w=200'}
                          alt={product.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="font-semibold text-slate-900 dark:text-slate-100 line-clamp-1">
                        {product.title}
                      </span>
                    </td>
                    <td className="p-4 text-slate-600 dark:text-slate-400 text-xs">
                      {product.category?.name || 'General'}
                    </td>
                    <td className="p-4 font-bold text-slate-900 dark:text-slate-100">
                      GHS {product.price.toFixed(2)}
                    </td>
                    <td className="p-4 font-medium text-orange-600 text-xs">
                      {product.moq} units
                    </td>
                    <td className="p-4 text-slate-500 dark:text-slate-400 text-xs">{product.location}</td>
                    <td className="p-4 text-right space-x-2">
                      <button className="text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-orange-500">
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Product Modal Component */}
      <AddProductModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={refreshProducts}
      />
    </div>
  );
}