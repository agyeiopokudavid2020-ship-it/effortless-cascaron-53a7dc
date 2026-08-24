// src/app/orders/page.tsx
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { Package, Clock, CheckCircle2, AlertCircle, MapPin } from "lucide-react";

export default async function BuyerOrdersPage() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    redirect("/login?callbackUrl=/orders");
  }

  // Fetch orders created by the current buyer
  const orders = await db.order.findMany({
    where: { userId: session.user.id },
    include: {
      items: {
        include: {
          product: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-6 dark:bg-slate-950 min-h-screen">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">Your Bulk Purchase Orders</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Track transaction histories, Paystack payment validations, and delivery statuses.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-12 text-center space-y-4">
          <Package className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">No orders recorded yet</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Browse our catalog to place your first wholesale order.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-sm space-y-4"
            >
              {/* Order Header */}
              <div className="flex flex-wrap justify-between items-center gap-4 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-xs font-mono text-slate-400 uppercase">Order ID</span>
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100">#{order.id.slice(-8)}</p>
                </div>

                <div>
                  <span className="text-xs font-mono text-slate-400 uppercase">Date Placed</span>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {new Date(order.createdAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>

                <div>
                  <span className="text-xs font-mono text-slate-400 uppercase">Total Paid</span>
                  <p className="text-sm font-extrabold text-blue-700 dark:text-blue-400">
                    GHS {order.totalAmount.toFixed(2)}
                  </p>
                </div>

                {/* Status Pills */}
                <div>
                  {order.status === "PAID" || order.status === "DELIVERED" ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {order.status}
                    </span>
                  ) : order.status === "PENDING" ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-amber-50 text-amber-700 text-xs font-bold rounded-full border border-amber-200">
                      <Clock className="w-3.5 h-3.5" /> PAYMENT PENDING
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-rose-50 text-rose-700 text-xs font-bold rounded-full border border-rose-200">
                      <AlertCircle className="w-3.5 h-3.5" /> {order.status}
                    </span>
                  )}
                </div>
              </div>

              {/* Order Items */}
              <div className="divide-y divide-slate-100">
                {order.items.map((item) => (
                  <div key={item.id} className="py-3 flex justify-between items-center text-sm">
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-slate-200">{item.product.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Quantity: {item.quantity} • Unit Price: GHS {item.price.toFixed(2)}
                      </p>
                    </div>
                    <p className="font-bold text-slate-900 dark:text-slate-100">
                      GHS {(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>

              {/* Delivery Address */}
              {order.shippingAddress && (
                <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3 text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Delivery Address:</strong> {order.shippingAddress}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
