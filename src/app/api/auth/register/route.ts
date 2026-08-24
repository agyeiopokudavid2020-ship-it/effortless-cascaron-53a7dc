// src/app/api/auth/register/route.ts
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { name, email, password, role, companyName, businessRegistration, businessType, phone, location } = await req.json();

    if (!name || !email || !password || !role) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json({ error: "Email is already registered" }, { status: 400 });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create User & optional Supplier Profile
    const newUser = await db.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: role === "SUPPLIER" ? "SUPPLIER" : "BUYER",
        ...(role === "SUPPLIER" && companyName
          ? {
              supplier: {
                create: {
                  companyName,
                  businessType: businessType || "COMPANY",
                  phone: phone || "+233000000000",
                  location: location || "Accra, Ghana",
                  description: businessRegistration ? `Business Reg/TIN: ${businessRegistration}` : undefined,
                  isVerified: false,
                },
              },
            }
          : {}),
      },
    });

    return NextResponse.json(
      { message: "Account created successfully", userId: newUser.id },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Registration Error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}