import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import BuyerDashboardClient from '@/components/buyer/BuyerDashboardClient';

export default async function BuyerDashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    redirect('/login?callbackUrl=/dashboard/buyer');
  }

  // Initial server-side query for orders
  const orders = await db.order.findMany({
    where: { userId: session.user.id },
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
    },
    orderBy: { createdAt: 'desc' },
  });

  // Initial server-side query for saved suppliers
  const savedSuppliersRaw = await db.savedSupplier.findMany({
    where: { userId: session.user.id },
    include: {
      supplier: {
        include: {
          products: {
            take: 4,
            select: { id: true, title: true, images: true, price: true, moq: true },
          },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const savedSuppliers = savedSuppliersRaw.map((s) => s.supplier);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <main className="max-w-7xl mx-auto px-4 py-8">
        <BuyerDashboardClient
          user={session.user}
          initialOrders={orders}
          initialSavedSuppliers={savedSuppliers}
        />
      </main>
    </div>
  );
}