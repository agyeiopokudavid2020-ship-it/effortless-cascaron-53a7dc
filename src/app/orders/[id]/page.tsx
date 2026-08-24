import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { CheckCircle2, Clock, AlertCircle, ArrowLeft, Package, MapPin, Building2, Phone } from "lucide-react";

interface OrderPageProps {
  params: { id: string };
  searchParams: { success?: string };
}

export default async function OrderConfirmationPage({ params, searchParams }: OrderPageProps) {
  const session = await getServerSession();

  if (!session?.user?.email) {
    redirect("/login");
  }

  const order = await db.order.findUnique({
    where: { id: params.id },
    include: {
      items: {
        include: {
          product: {
            include: {
              supplier: true,
            },
          },
        },
      },
      user: true,
    },
  });

  if (!order) {
    notFound();
  }

  const isSuccessRedirect = searchParams.success === "true";

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Top Navigation */}
      <Link
        href="/products"
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 dark:hover:text-gray-100 transition mb-6"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Marketplace
      </Link>

      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm overflow-hidden">
        
        {/* Banner Header based on Status */}
        <div className="p-6 sm:p-8 border-b border-gray-200 dark:border-gray-700 text-center">
          {order.status === "PAID" || isSuccessRedirect ? (
            <div className="space-y-3">
              <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-100">
                Order Received!
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400 max-w-md mx-auto">
                Thank you for your order. We are processing your request and notifying the supplier.
              </p>
            </div>
          ) : order.status === "PENDING" ? (
            <div className="space-y-3">
              <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400">
                <Clock className="h-8 w-8" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-100">
                Payment Pending
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400 max-w-md mx-auto">
                We are waiting for transaction verification from Paystack.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400">
                <AlertCircle className="h-8 w-8" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-100">
                Order {order.status}
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400 max-w-md mx-auto">
                There was an issue processing this transaction.
              </p>
            </div>
          )}
        </div>

        {/* Order Meta Header */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-6 bg-gray-50/50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700 text-sm">
          <div>
            <span className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Order ID</span>
            <span className="font-mono text-xs font-semibold text-gray-900 dark:text-gray-100 truncate block mt-0.5">{order.id}</span>
          </div>
          <div>
            <span className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Date</span>
            <span className="font-medium text-gray-900 dark:text-gray-100 mt-0.5 block">
              {new Date(order.createdAt).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </span>
          </div>
          <div>
            <span className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Payment Status</span>
            <span className="inline-flex items-center font-bold text-xs uppercase px-2 py-0.5 rounded-md mt-0.5 bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-400">
              {order.status}
            </span>
          </div>
          <div>
            <span className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Total Amount</span>
            <span className="font-extrabold text-blue-600 dark:text-blue-400 text-base mt-0.5 block">
              GHS {order.totalAmount.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Order Items & Supplier Info */}
        <div className="p-6 sm:p-8 space-y-8">
          <div>
            <h2 className="text-base font-bold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
              <Package className="h-5 w-5 text-blue-600" /> Purchased Items
            </h2>
            <div className="divide-y divide-gray-200 dark:divide-gray-700 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
              {order.items.map((item) => (
                <div key={item.id} className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-slate-900">
                  <div className="space-y-1">
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100">{item.product.title}</h3>
                    <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                      <span>Quantity: <strong className="text-gray-700 dark:text-gray-300">{item.quantity}</strong></span>
                      <span>•</span>
                      <span>Unit Price: <strong className="text-gray-700 dark:text-gray-300">GHS {item.price.toFixed(2)}</strong></span>
                    </div>
                  </div>
                  <div className="text-right font-bold text-gray-900 dark:text-gray-100">
                    GHS {(item.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Supplier Info Block */}
          {order.items[0]?.product.supplier && (
            <div className="p-5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50/50 dark:bg-gray-800/40 space-y-3">
              <h3 className="text-xs uppercase tracking-wide font-bold text-gray-500 dark:text-gray-400 flex items-center gap-2">
                <Building2 className="h-4 w-4" /> Fulfilled By
              </h3>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-gray-900 dark:text-gray-100">
                    {order.items[0].product.supplier.companyName}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {order.items[0].product.supplier.location}
                  </p>
                </div>
                {order.items[0].product.supplier.phone && (
                  <a
                    href={`https://wa.me/${order.items[0].product.supplier.phone.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-semibold px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 transition"
                  >
                    <Phone className="h-3.5 w-3.5 text-emerald-600" /> Contact Supplier
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Action Footer */}
        <div className="p-6 bg-gray-50 dark:bg-gray-800/80 border-t border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link
            href="/products"
            className="w-full sm:w-auto text-center px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl transition"
          >
            Continue Shopping
          </Link>
        </div>

      </div>
    </div>
  );
}