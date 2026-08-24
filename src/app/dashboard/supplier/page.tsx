// src/app/dashboard/supplier/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import SupplierDashboardClient from "@/components/supplier/SupplierDashboardClient";

export default async function SupplierDashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    redirect("/login");
  }

  const supplierProfile = await db.supplierProfile.findUnique({
    where: { userId: session.user.id },
    include: { products: { include: { category: true } } },
  });

  if (!supplierProfile) {
    return (
      <div className="max-w-4xl mx-auto py-12 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Supplier Account Required</h1>
        <p className="text-slate-600 mt-2">
          You need a registered supplier profile to access inventory management.
        </p>
      </div>
    );
  }

  const products = supplierProfile.products;

  const orderItems = await db.orderItem.findMany({
    where: { product: { supplierId: supplierProfile.id } },
    select: { orderId: true, quantity: true, price: true, order: { select: { status: true } } },
  });

  const paidItems = orderItems.filter((oi) => oi.order.status === "PAID");

  return (
    <SupplierDashboardClient
      supplierProfile={supplierProfile}
      products={products}
      metrics={{
        totalRevenue: paidItems.reduce((acc, oi) => acc + oi.quantity * oi.price, 0),
        totalOrders: new Set(orderItems.map((oi) => oi.orderId)).size,
        activeProducts: products.length,
      }}
    />
  );
}