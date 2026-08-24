// src/app/api/supplier/registration-fee/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

const REGISTRATION_FEE = 50; // GHS 50
const ADMIN_PHONE = "0542801117";
const ADMIN_NAME = "Dave's Inspired Minds Enterprise";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if user is a supplier
    const supplierProfile = await db.supplierProfile.findUnique({
      where: { userId: session.user.id },
    });

    if (!supplierProfile) {
      return NextResponse.json({ error: "Supplier profile not found" }, { status: 404 });
    }

    // Check if already paid
    if (supplierProfile.registrationFeePaid) {
      return NextResponse.json({ error: "Registration fee already paid" }, { status: 400 });
    }

    // Initialize Paystack payment for registration fee
    const paystackResponse = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: session.user.email,
        amount: REGISTRATION_FEE * 100, // Paystack uses pesewas
        currency: "GHS",
        metadata: {
          type: "REGISTRATION_FEE",
          userId: session.user.id,
          supplierId: supplierProfile.id,
          supplierName: supplierProfile.companyName,
          adminPhone: ADMIN_PHONE,
          adminName: ADMIN_NAME,
        },
        callback_url: `${process.env.NEXTAUTH_URL}/dashboard/supplier?registration=paid`,
      }),
    });

    const paystackData = await paystackResponse.json();

    if (!paystackData.status) {
      return NextResponse.json(
        { error: paystackData.message || "Payment initialization failed" },
        { status: 500 }
      );
    }

    // Record the earning attempt
    await db.adminEarning.create({
      data: {
        type: "REGISTRATION_FEE",
        amount: REGISTRATION_FEE,
        reference: paystackData.data.reference,
        description: `Registration fee from ${supplierProfile.companyName} (${session.user.email})`,
        userId: session.user.id,
      },
    });

    return NextResponse.json({
      authorizationUrl: paystackData.data.authorization_url,
      reference: paystackData.data.reference,
      amount: REGISTRATION_FEE,
      adminPhone: ADMIN_PHONE,
      adminName: ADMIN_NAME,
    });
  } catch (error: any) {
    console.error("Registration Fee API Error:", error);
    return NextResponse.json(
      { error: error.message || "Payment initialization failed" },
      { status: 500 }
    );
  }
}
