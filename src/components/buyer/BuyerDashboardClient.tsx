'use client';

import { useState } from 'react';
// Using native img for base64 data URI support
import Link from 'next/link';
import {
  ShoppingBag,
  Heart,
  Clock,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Building2,
  MapPin,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Package,
} from 'lucide-react';

interface BuyerDashboardClientProps {
  user: any;
  initialOrders: any[];
  initialSavedSuppliers: any[];
}

export default function BuyerDashboardClient({
  user,
  initialOrders,
  initialSavedSuppliers,
}: BuyerDashboardClientProps) {
  const [activeTab, setActiveTab] = useState<'orders' | 'suppliers'>('orders');
  const [orders, setOrders] = useState(initialOrders);
  const [savedSuppliers, setSavedSuppliers] = useState(initialSavedSuppliers);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  const toggleOrderExpand = (orderId: string) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  const handleRemoveSavedSupplier = async (supplierId: string) => {
    try {
      const res = await fetch(`/api/suppliers/save`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ supplierId }),
      });

      if (res.ok) {
        setSavedSuppliers(savedSuppliers.filter((s) => s.id !== supplierId));
      }
    } catch (err) {
      console.error('Failed to remove saved supplier:', err);
    }
  };

  const getPaystackStatusBadge = (status: string) => {
    switch (status.toUpperCase()) {
      case 'PAID':
      case 'SUCCESS':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Paystack Paid
          </span>
        );
      case 'PENDING':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
            <Clock className="w-3.5 h-3.5 text-amber-600" /> Payment Pending
          </span>
        );
      case 'FAILED':
      case 'CANCELLED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200">
            <XCircle className="w-3.5 h-3.5 text-rose-600" /> Payment Failed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
            {status}
          </span>
        );
    }
  };

  return (
    <div>
      {/* Header Banner */}
      <div className="bg-slate-900 dark:bg-slate-800 text-white rounded-2xl p-6 md:p-8 mb-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Welcome back, {user?.name || 'Buyer'}</h1>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
              Track your bulk orders, verify Paystack transaction statuses, and manage saved suppliers.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/products"
              className="bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs px-4 py-2.5 rounded-lg transition-colors flex items-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" /> Browse Catalog
            </Link>
          </div>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Total Orders</span>
            <div className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-0.5">{orders.length}</div>
          </div>
          <div className="bg-blue-50 p-3 rounded-full text-blue-600">
            <Package className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Paid Transactions</span>
            <div className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-0.5">
              {orders.filter((o) => o.status === 'PAID').length}
            </div>
          </div>
          <div className="bg-emerald-50 p-3 rounded-full text-emerald-600">
            <CreditCard className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Saved Suppliers</span>
            <div className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-0.5">{savedSuppliers.length}</div>
          </div>
          <div className="bg-rose-50 p-3 rounded-full text-rose-600">
            <Heart className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-700 mb-6">
        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-3 px-4 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'orders'
              ? 'border-orange-500 text-orange-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <ShoppingBag className="w-4 h-4" /> Past Orders & Payments ({orders.length})
        </button>

        <button
          onClick={() => setActiveTab('suppliers')}
          className={`pb-3 px-4 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'suppliers'
              ? 'border-orange-500 text-orange-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Heart className="w-4 h-4" /> Saved Suppliers ({savedSuppliers.length})
        </button>
      </div>

      {/* Tab 1: Orders Content */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-12 text-center">
              <ShoppingBag className="w-12 h-12 mx-auto text-slate-300 mb-3" />
              <h3 className="font-bold text-slate-800 dark:text-slate-200">No Orders Placed Yet</h3>
              <p className="text-xs text-slate-500 mt-1 mb-4">
                Explore wholesale products and submit order requests directly to verified suppliers.
              </p>
              <Link
                href="/products"
                className="bg-orange-500 text-white font-bold text-xs px-4 py-2 rounded inline-block"
              >
                Browse Wholesale Products
              </Link>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm hover:border-slate-300 transition-colors"
              >
                {/* Order Summary Row */}
                <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                        Order #{order.id.slice(-8).toUpperCase()}
                      </span>
                      {getPaystackStatusBadge(order.status)}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Placed on {new Date(order.createdAt).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div>
                      <span className="block text-[10px] font-semibold text-slate-400 uppercase">
                        Paystack Ref
                      </span>
                      <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
                        {order.paystackRef || 'N/A'}
                      </span>
                    </div>

                    <div>
                      <span className="block text-[10px] font-semibold text-slate-400 uppercase">
                        Total Amount
                      </span>
                      <span className="font-extrabold text-slate-900 dark:text-slate-100 text-base">
                        GHS {order.totalAmount.toFixed(2)}
                      </span>
                    </div>

                    <button
                      onClick={() => toggleOrderExpand(order.id)}
                      className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-500 dark:text-slate-400 transition-colors"
                    >
                      {expandedOrder === order.id ? (
                        <ChevronUp className="w-5 h-5" />
                      ) : (
                        <ChevronDown className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Expanded Item Details */}
                {expandedOrder === order.id && (
                  <div className="bg-slate-50 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 p-5 space-y-3">
                    <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                      Purchased Items ({order.items.length})
                    </h4>
                    {order.items.map((item: any) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-700"
                      >
                        <div className="flex items-center gap-3">
                          <div className="relative w-12 h-12 rounded bg-slate-100 dark:bg-slate-800 border dark:border-slate-700 overflow-hidden flex-shrink-0">
                            <img
                              src={
                                item.product?.images?.[0] ||
                                'https://images.unsplash.com/photo-1509391365360-2e959784a276?w=200'
                              }
                              alt={item.product?.title || 'Product'}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <div className="font-bold text-xs text-slate-900 dark:text-slate-100">
                              {item.product?.title || 'Wholesale Item'}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                              <Building2 className="w-3 h-3" />
                              {item.product?.supplier?.companyName || 'Verified Supplier'}
                            </div>
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                            {item.quantity} units × GHS {item.price.toFixed(2)}
                          </div>
                          <div className="text-xs font-extrabold text-orange-600 mt-0.5">
                            GHS {(item.quantity * item.price).toFixed(2)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 2: Saved Suppliers Content */}
      {activeTab === 'suppliers' && (
        <div>
          {savedSuppliers.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-12 text-center">
              <Heart className="w-12 h-12 mx-auto text-slate-300 mb-3" />
              <h3 className="font-bold text-slate-800">No Saved Suppliers</h3>
              <p className="text-xs text-slate-500 mt-1 mb-4">
                Bookmark trustworthy verified manufacturers and distributors for quick reordering.
              </p>
              <Link
                href="/suppliers"
                className="bg-orange-500 text-white font-bold text-xs px-4 py-2 rounded inline-block"
              >
                Find Suppliers
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {savedSuppliers.map((supplier) => (
                <div
                  key={supplier.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 hover:border-slate-300 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base flex items-center gap-1.5">
                          {supplier.companyName}
                        </h3>
                        <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 mt-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {supplier.location || 'Accra, Ghana'}
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemoveSavedSupplier(supplier.id)}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-full transition-colors"
                        title="Remove Saved Supplier"
                      >
                        <Heart className="w-5 h-5 fill-rose-500" />
                      </button>
                    </div>

                    {/* Preview catalog products from this supplier */}
                    {supplier.products && supplier.products.length > 0 && (
                      <div className="my-4 pt-3 border-t border-slate-100">
                        <span className="text-[10px] font-bold text-slate-400 uppercase block mb-2">
                          Featured Products ({supplier.products.length})
                        </span>
                        <div className="grid grid-cols-3 gap-2">
                          {supplier.products.slice(0, 3).map((prod: any) => (
                            <div
                              key={prod.id}
                              className="bg-slate-50 dark:bg-slate-800 p-2 rounded border border-slate-100 dark:border-slate-700 text-center"
                            >
                              <div className="relative w-full h-12 mb-1 rounded overflow-hidden">
                                <img
                                  src={
                                    prod.images?.[0] ||
                                    'https://images.unsplash.com/photo-1509391365360-2e959784a276?w=200'
                                  }
                                  alt={prod.title}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="text-[10px] font-semibold text-slate-800 dark:text-slate-200 line-clamp-1">
                                {prod.title}
                              </div>
                              <div className="text-[10px] font-bold text-orange-600">
                                GHS {prod.price}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between mt-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Tel: {supplier.phone || 'Available'}
                    </span>
                    <Link
                      href={`/suppliers/${supplier.id}`}
                      className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1"
                    >
                      View Supplier Profile <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}