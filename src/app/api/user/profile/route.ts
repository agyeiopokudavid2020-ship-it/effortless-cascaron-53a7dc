// src/app/api/user/profile/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await db.user.findUnique({
      where: { id: session.user.id },
      include: {
        supplier: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      role: user.role,
      supplier: user.supplier,
    });
  } catch (error: any) {
    console.error("Fetch Profile Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { name, image, phone, location, companyName, description, momoNumber, momoProvider, bankName, bankAccountNumber, bankAccountName, altPhone } = body;

    // Validate image format if provided
    let cleanedImage = image;
    if (cleanedImage && typeof cleanedImage === "string") {
      cleanedImage = cleanedImage.trim();
      // Basic URL sanity check
      if (cleanedImage && !cleanedImage.startsWith("http://") && !cleanedImage.startsWith("https://") && !cleanedImage.startsWith("data:image/")) {
        return NextResponse.json(
          { error: "Image must be a valid HTTP(S) URL or data URI." },
          { status: 400 }
        );
      }
    }

    // 1. Update User basic info and avatar
    const updatedUser = await db.user.update({
      where: { id: session.user.id },
      data: {
        ...(name !== undefined ? { name: name.trim() } : {}),
        ...(cleanedImage !== undefined ? { image: cleanedImage || null } : {}),
      },
      include: {
        supplier: true,
      },
    });

    // 2. If user is a supplier and supplier fields are sent, update SupplierProfile
    if (session.user.role === "SUPPLIER") {
      if (updatedUser.supplier) {
        const supplierUpdate: Record<string, any> = {};
        if (companyName !== undefined) supplierUpdate.companyName = companyName.trim();
        if (phone !== undefined) supplierUpdate.phone = phone.trim();
        if (location !== undefined) supplierUpdate.location = location.trim();
        if (description !== undefined) supplierUpdate.description = description?.trim() || null;
        if (momoNumber !== undefined) supplierUpdate.momoNumber = momoNumber?.trim() || null;
        if (momoProvider !== undefined) supplierUpdate.momoProvider = momoProvider?.trim() || null;
        if (bankName !== undefined) supplierUpdate.bankName = bankName?.trim() || null;
        if (bankAccountNumber !== undefined) supplierUpdate.bankAccountNumber = bankAccountNumber?.trim() || null;
        if (bankAccountName !== undefined) supplierUpdate.bankAccountName = bankAccountName?.trim() || null;
        if (altPhone !== undefined) supplierUpdate.altPhone = altPhone?.trim() || null;

        if (Object.keys(supplierUpdate).length > 0) {
          await db.supplierProfile.update({
            where: { userId: session.user.id },
            data: supplierUpdate,
          });
        }
      }
    }

    return NextResponse.json({
      message: "Profile and image details updated successfully!",
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        image: updatedUser.image,
        role: updatedUser.role,
      },
    });
  } catch (error: any) {
    console.error("Update Profile Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update profile." },
      { status: 500 }
    );
  }
}
