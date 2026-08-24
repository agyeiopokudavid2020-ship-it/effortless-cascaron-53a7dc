import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import ProfilePageClient from "@/components/profile/ProfilePageClient";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    redirect("/login?callbackUrl=/profile");
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    include: {
      supplier: true,
    },
  });

  if (!user) {
    redirect("/login");
  }

  // Fetch saved suppliers (for buyers)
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
    orderBy: { createdAt: "desc" },
  });

  const savedSuppliers = savedSuppliersRaw.map((s) => s.supplier);

  // Count orders
  const orderCount = await db.order.count({
    where: { userId: session.user.id },
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">My Profile</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage your profile, avatar, and saved suppliers.
          </p>
        </div>

        <ProfilePageClient
          initialUser={{
            id: user.id,
            name: user.name,
            email: user.email,
            image: user.image,
            role: user.role,
            createdAt: user.createdAt.toISOString(),
            supplier: user.supplier
              ? {
                  companyName: user.supplier.companyName,
                  description: user.supplier.description,
                  location: user.supplier.location,
                  phone: user.supplier.phone,
                  isVerified: user.supplier.isVerified,
                  businessType: user.supplier.businessType,
                }
              : null,
          }}
          initialSavedSuppliers={savedSuppliers}
          initialOrderCount={orderCount}
        />
      </main>
    </div>
  );
}
