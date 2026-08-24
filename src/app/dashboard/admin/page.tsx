import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import AdminDashboardClient from '@/components/admin/AdminDashboardClient';

export default async function AdminDashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== 'ADMIN') {
    redirect('/login?callbackUrl=/dashboard/admin');
  }

  const [suppliers, categories, orders, allEarnings] = await Promise.all([
    db.supplierProfile.findMany({
      include: {
        user: { select: { id: true, name: true, email: true, createdAt: true } },
        products: { select: { id: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    db.category.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { name: 'asc' },
    }),
    db.order.findMany({
      include: {
        user: { select: { name: true, email: true } },
        items: {
          include: {
            product: {
              select: { title: true, price: true, supplier: { select: { companyName: true } } },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    db.adminEarning.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
    }),
  ]);

  const platformVolume = orders
    .filter((o) => o.status === 'PAID')
    .reduce((acc, o) => acc + o.totalAmount, 0);

  const totalEarnings = allEarnings.reduce((sum, e) => sum + e.amount, 0);
  const regFees = allEarnings.filter(e => e.type === 'REGISTRATION_FEE').reduce((sum, e) => sum + e.amount, 0);
  const commissions = allEarnings.filter(e => e.type === 'SALE_COMMISSION').reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <main className="max-w-7xl mx-auto px-4 py-8">
        <AdminDashboardClient
          initialSuppliers={suppliers}
          initialCategories={categories}
          initialOrders={orders}
          metrics={{
            totalRevenue: platformVolume,
            pendingSuppliers: suppliers.filter((s) => !s.isVerified).length,
            totalOrders: orders.length,
            totalEarnings,
            registrationFees: regFees,
            saleCommissions: commissions,
          }}
          recentEarnings={allEarnings}
        />
      </main>
    </div>
  );
}