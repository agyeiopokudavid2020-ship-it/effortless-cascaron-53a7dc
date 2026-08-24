// src/app/actions/adminActions.ts
"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function toggleSupplierVerification(supplierId: string, currentStatus: boolean) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized access");
  }

  await db.supplierProfile.update({
    where: { id: supplierId },
    data: { isVerified: !currentStatus },
  });

  revalidatePath("/admin/suppliers");
  revalidatePath("/supplier");
}

export async function toggleSupplierActive(supplierId: string, currentStatus: boolean) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized access");
  }

  await db.supplierProfile.update({
    where: { id: supplierId },
    data: { isActive: !currentStatus },
  });

  revalidatePath("/admin/suppliers");
  revalidatePath("/admin");
}

export async function deleteSupplier(supplierId: string) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "ADMIN") {
      throw new Error("Unauthorized access");
    }

    if (!supplierId || typeof supplierId !== "string") {
      throw new Error("Invalid supplier ID provided");
    }

    const supplier = await db.supplierProfile.findUnique({
      where: { id: supplierId },
      select: { userId: true },
    });

    if (!supplier) throw new Error("Supplier not found");

    // Use a transaction to safely remove all dependent records
    await db.$transaction(async (tx) => {
      // 1. Delete OrderItems for this supplier's products (Product→OrderItem has no cascade)
      await tx.orderItem.deleteMany({
        where: { product: { supplierId } },
      });
      // 2. Delete supplier profile (cascades to products & saved suppliers)
      await tx.supplierProfile.delete({ where: { id: supplierId } });
      // 3. Detach orders from this user (Order→User has no cascade)
      await tx.order.updateMany({
        where: { userId: supplier.userId },
        data: { userId: null },
      });
      // 4. Delete the user account
      await tx.user.delete({ where: { id: supplier.userId } });
    });

    revalidatePath("/admin/suppliers");
    revalidatePath("/admin");
    revalidatePath("/supplier");
  } catch (error: any) {
    console.error("[deleteSupplier] Error:", error);

    // Prisma error codes: https://www.prisma.io/docs/reference/api-reference/error-reference
    if (error.code === "P2025") {
      throw new Error("Supplier or associated user not found — it may have already been deleted.");
    }
    if (error.code === "P2003") {
      throw new Error("Cannot delete supplier: it is referenced by other records. Remove dependent records first.");
    }

    throw new Error(error.message || "Failed to delete supplier. Please try again.");
  }
}