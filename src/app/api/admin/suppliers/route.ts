import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const suppliers = await db.supplierProfile.findMany({
      include: {
        user: {
          select: { id: true, name: true, email: true, createdAt: true },
        },
        products: {
          select: { id: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(suppliers);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error fetching suppliers' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { supplierId, isVerified } = await req.json();

    if (!supplierId || typeof isVerified !== 'boolean') {
      return NextResponse.json({ error: 'Invalid payload parameters' }, { status: 400 });
    }

    const updatedSupplier = await db.supplierProfile.update({
      where: { id: supplierId },
      data: { isVerified },
    });

    return NextResponse.json({
      message: `Supplier verification status updated to ${isVerified}`,
      supplier: updatedSupplier,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error updating supplier' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { supplierId } = await req.json();

    if (!supplierId) {
      return NextResponse.json({ error: 'Supplier ID is required' }, { status: 400 });
    }

    // Find the supplier to get the user ID
    const supplier = await db.supplierProfile.findUnique({
      where: { id: supplierId },
      include: { user: { select: { id: true } } },
    });

    if (!supplier) {
      return NextResponse.json({ error: 'Supplier not found' }, { status: 404 });
    }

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

    return NextResponse.json({ message: 'Supplier and associated account deleted successfully' });
  } catch (error: any) {
    console.error('[DELETE /api/admin/suppliers] Error:', error);

    // Prisma error codes: https://www.prisma.io/docs/reference/api-reference/error-reference
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Supplier or associated user not found — it may have already been deleted.' },
        { status: 404 }
      );
    }
    if (error.code === 'P2003') {
      return NextResponse.json(
        { error: 'Cannot delete supplier: it is referenced by other records (e.g. orders). Remove dependent records first.' },
        { status: 409 }
      );
    }

    return NextResponse.json({ error: error.message || 'Error deleting supplier' }, { status: 500 });
  }
}