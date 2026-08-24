// src/app/actions/productActions.ts
"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";

export async function createProduct(formData: FormData) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    throw new Error("Unauthorized access");
  }

  // Get current user's supplier profile
  const supplier = await db.supplierProfile.findUnique({
    where: { userId: session.user.id },
  });

  if (!supplier) {
    throw new Error("Supplier profile required to add products.");
  }

  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const price = parseFloat(formData.get("price") as string);
  const moq = parseInt(formData.get("moq") as string, 10);
  const categoryId = formData.get("categoryId") as string;
  const imageUrl = (formData.get("imageUrl") as string) || "https://placehold.co/600x400";

  if (!title || !price || !moq || !categoryId) {
    throw new Error("Missing required fields.");
  }

  const newProduct: Prisma.ProductUncheckedCreateInput = {
    title,
    description: description || "",
    price,
    moq,
    location: supplier.location,
    images: [imageUrl],
    categoryId,
    supplierId: supplier.id,
  };

  await db.product.create({
    data: newProduct,
  });

  revalidatePath("/supplier");
  revalidatePath("/products");
}