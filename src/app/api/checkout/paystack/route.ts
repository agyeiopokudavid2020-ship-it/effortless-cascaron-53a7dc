// src/app/api/checkout/paystack/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { message: "Unauthorized. Please log in to complete checkout." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { productId, quantity, shippingAddress } = body;

    if (!productId || !quantity || !shippingAddress) {
      return NextResponse.json(
        { message: "Missing required checkout parameters." },
        { status: 400 }
      );
    }

    // Fetch product details from DB
    const product = await db.product.findUnique({
      where: { id: productId },
      include: { supplier: true },
    });

    if (!product) {
      return NextResponse.json(
        { message: "Product not found." },
        { status: 404 }
      );
    }

    if (quantity < product.moq) {
      return NextResponse.json(
        { message: `Minimum order quantity for this item is ${product.moq}` },
        { status: 400 }
      );
    }

    const totalAmount = product.price * quantity;
    const adminCommission = parseFloat((totalAmount * 0.10).toFixed(2)); // 10% platform service charge

    // Create Order record in database (PENDING status)
    const order = await db.order.create({
      data: {
        userId: session.user.id,
        totalAmount,
        shippingAddress,
        status: "PENDING",
        adminCommission,
        items: {
          create: {
            productId: product.id,
            quantity,
            price: product.price,
          },
        },
      },
    });

    // Initialize Paystack transaction with 10% admin / 90% supplier split
    const paystackPayload: any = {
      email: session.user.email,
      amount: Math.round(totalAmount * 100),
      currency: "GHS",
      metadata: {
        orderId: order.id,
        userId: session.user.id,
        adminCommission,
      },
      callback_url: `${process.env.NEXTAUTH_URL}/orders/${order.id}?status=success`,
    };

    // If supplier has a Paystack subaccount, split the payment
    // If not but they have MoMo details, auto-create one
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

        const subRes = await fetch("https://api.paystack.co/subaccount", {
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
            description: `Subaccount for supplier: ${product.supplier.companyName}`,
          }),
        });
        const subData = await subRes.json();
        if (subRes.ok && subData.status) {
          subaccountCode = subData.data.subaccount_code;
          await db.supplierProfile.update({
            where: { id: product.supplier.id },
            data: { paystackSubaccount: subaccountCode },
          });
        }
      } catch (e) {
        console.error("Auto-subaccount creation failed:", e);
      }
    }

    if (subaccountCode) {
      paystackPayload.subaccount = subaccountCode;
    }

    const paystackResponse = await fetch(
      "https://api.paystack.co/transaction/initialize",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(paystackPayload),
      }
    );

    const paystackData = await paystackResponse.json();

    if (!paystackData.status) {
      return NextResponse.json(
        { message: paystackData.message || "Paystack initialization failed." },
        { status: 500 }
      );
    }

    // Save Paystack reference to Order
    await db.order.update({
      where: { id: order.id },
      data: { paystackRef: paystackData.data.reference },
    });

    return NextResponse.json({
      authorization_url: paystackData.data.authorization_url,
      reference: paystackData.data.reference,
      orderId: order.id,
    });
  } catch (error) {
    console.error("Paystack Checkout Error:", error);
    return NextResponse.json(
      { message: "Internal server error during checkout process." },
      { status: 500 }
    );
  }
}