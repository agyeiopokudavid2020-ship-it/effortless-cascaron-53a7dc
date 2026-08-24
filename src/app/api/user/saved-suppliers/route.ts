import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const savedSuppliers = await db.savedSupplier.findMany({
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

    return NextResponse.json({
      savedSuppliers: savedSuppliers.map((s) => s.supplier),
    });
  } catch (error: any) {
    console.error("Fetch Saved Suppliers Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { supplierId } = await req.json();
    if (!supplierId) {
      return NextResponse.json({ error: "supplierId is required" }, { status: 400 });
    }

    await db.savedSupplier.deleteMany({
      where: {
        userId: session.user.id,
        supplierId,
      },
    });

    return NextResponse.json({ message: "Supplier removed from saved list" });
  } catch (error: any) {
    console.error("Remove Saved Supplier Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
