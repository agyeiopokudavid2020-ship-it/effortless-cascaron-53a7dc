// src/app/api/admin/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

// Helper to enforce ADMIN authorization
async function checkAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || session.user?.role !== "ADMIN") {
    return false;
  }
  return true;
}

// 1. Approve / Toggle Supplier Verification
export async function PATCH(req: Request) {
  if (!(await checkAdmin())) {
    return NextResponse.json({ message: "Forbidden: Admin access required" }, { status: 403 });
  }

  try {
    const { supplierId, isVerified, isActive } = await req.json();

    const data: Record<string, boolean> = {};
    if (typeof isVerified === "boolean") data.isVerified = isVerified;
    if (typeof isActive === "boolean") data.isActive = isActive;

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ message: "No valid fields to update" }, { status: 400 });
    }

    const updatedSupplier = await db.supplierProfile.update({
      where: { id: supplierId },
      data,
    });

    return NextResponse.json({ message: "Supplier status updated", supplier: updatedSupplier });
  } catch (error) {
    return NextResponse.json({ message: "Failed to update supplier verification" }, { status: 500 });
  }
}

// 2. Create New Category
export async function POST(req: Request) {
  if (!(await checkAdmin())) {
    return NextResponse.json({ message: "Forbidden: Admin access required" }, { status: 403 });
  }

  try {
    const { name, description } = await req.json();

    if (!name) {
      return NextResponse.json({ message: "Category name is required" }, { status: 400 });
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");

    const existing = await db.category.findFirst({
      where: { OR: [{ name }, { slug }] },
    });
    if (existing) {
      return NextResponse.json({ message: "A category with this name already exists" }, { status: 409 });
    }

    const newCategory = await db.category.create({
      data: { name, slug, description: description || "" },
    });

    return NextResponse.json({ message: "Category created", category: newCategory }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: "Failed to create category or slug exists" }, { status: 500 });
  }
}

// 3. Delete Category
export async function DELETE(req: Request) {
  if (!(await checkAdmin())) {
    return NextResponse.json({ message: "Forbidden: Admin access required" }, { status: 403 });
  }

  try {
    const { categoryId } = await req.json();

    await db.category.delete({
      where: { id: categoryId },
    });

    return NextResponse.json({ message: "Category deleted" });
  } catch (error) {
    return NextResponse.json({ message: "Failed to delete category" }, { status: 500 });
  }
}