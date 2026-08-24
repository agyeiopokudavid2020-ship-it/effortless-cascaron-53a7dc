// src/app/admin/page.tsx
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import AdminClient from "./AdminClient";

export default async function AdminPage() {
  const session = await getServerSession(authOptions);

  // Security Check: Enforce ADMIN Role
  if (!session || !session.user || session.user.role !== "ADMIN") {
    redirect("/admin/login");
  }

  // Aggregate Dashboard Metrics
  const [suppliers, categories, totalUsers, totalOrders, totalProducts, earnings] = await Promise.all([
    db.supplierProfile.findMany({
      include: { user: true },
      orderBy: { createdAt: "desc" },
    }),
    db.category.findMany({
      orderBy: { name: "asc" },
    }),
    db.user.count(),
    db.order.count(),
    db.product.count(),
    db.adminEarning.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);

  const totalEarnings = earnings.reduce((sum, e) => sum + e.amount, 0);
  const registrationFees = earnings.filter(e => e.type === 'REGISTRATION_FEE').reduce((sum, e) => sum + e.amount, 0);
  const saleCommissions = earnings.filter(e => e.type === 'SALE_COMMISSION').reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 dark:bg-slate-950 min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-gray-100">Admin Control Center</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Manage platform verification, product categories, and system metrics</p>
      </div>

      <AdminClient
        initialSuppliers={suppliers}
        initialCategories={categories}
        stats={{
          totalUsers,
          totalOrders,
          totalProducts,
        }}
        earnings={{
          total: totalEarnings,
          registrationFees,
          saleCommissions,
          recentTransactions: earnings,
        }}
      />
    </div>
  );
}