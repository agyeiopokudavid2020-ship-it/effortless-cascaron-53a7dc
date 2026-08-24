// src/app/api/orders/create/route.ts
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const body = await req.json();
    const { productId, quantity, totalAmount, guestName, guestEmail, guestPhone, shippingAddress } = body;

    // Get buyer identity — either from session or guest info
    let userId: string | undefined;
    let buyerEmail: string;

    if (session?.user?.email) {
      const user = await db.user.findUnique({ where: { email: session.user.email } });
      if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
      userId = user.id;
      buyerEmail = user.email;
    } else if (guestEmail && guestName) {
      buyerEmail = guestEmail.trim();
      let existingUser = await db.user.findUnique({ where: { email: buyerEmail } });
      if (!existingUser) {
        const bcrypt = await import("bcryptjs");
        const tempPassword = await bcrypt.hash(Math.random().toString(36).slice(-12), 10);
        existingUser = await db.user.create({
          data: { name: guestName.trim(), email: buyerEmail, password: tempPassword, role: "BUYER" },
        });
      }
      userId = existingUser.id;
    } else {
      return NextResponse.json({ error: "Please provide your name and email, or log in." }, { status: 401 });
    }

    const product = await db.product.findUnique({
      where: { id: productId },
      include: { supplier: { include: { user: true } } },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const order = await db.order.create({
      data: {
        userId: userId || null,
        totalAmount: Number(totalAmount),
        status: "PENDING",
        shippingAddress: shippingAddress || product.location || "Ghana (Default)",
        guestName: guestName?.trim() || null,
        guestEmail: guestEmail?.trim() || null,
        guestPhone: guestPhone?.trim() || null,
        adminCommission: parseFloat((Number(totalAmount) * 0.10).toFixed(2)),
      },
    });

    await db.orderItem.create({
      data: {
        orderId: order.id,
        productId: product.id,
        quantity: Number(quantity),
        price: Number(product.price),
      },
    });

    // Auto-create Paystack subaccount if supplier has MoMo but no subaccount yet
    let subaccountCode = product.supplier?.paystackSubaccount || null;

    if (!subaccountCode && product.supplier?.momoNumber && product.supplier?.momoProvider) {
      try {
        const providerCodes: Record<string, string> = {
          MTN: "MTN",
          VODAFONE: "VOD",
          TELECEL: "VOD",
          AIRTELTIGO: "ATL",
          AT: "ATL",
        };
        const bankCode = providerCodes[product.supplier.momoProvider.toUpperCase()] || "MTN";

        const paystackRes = await fetch("https://api.paystack.co/subaccount", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            business_name: product.supplier.companyName,
            settlement_bank: bankCode,
            account_number: product.supplier.momoNumber,
            percentage_charge: 90, // 90% to Supplier, 10% to Admin (platform)
            primary_contact_email: product.supplier.user?.email || undefined,
            description: `Subaccount for supplier: ${product.supplier.companyName}`,
          }),
        });
        const paystackData = await paystackRes.json();
        if (paystackRes.ok && paystackData.status) {
          subaccountCode = paystackData.data.subaccount_code;
          // Save to database for future use
          await db.supplierProfile.update({
            where: { id: product.supplier.id },
            data: { paystackSubaccount: subaccountCode },
          });
        }
      } catch (e) {
        console.error("Auto-subaccount creation failed:", e);
      }
    }

    // Return the supplier's subaccount code to the frontend for payment split
    return NextResponse.json({
      orderId: order.id,
      userEmail: buyerEmail,
      supplierSubaccountCode: subaccountCode,
    });
  } catch (error: any) {
    console.error("Order Creation Error:", error);
    return NextResponse.json(
      { error: error?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}