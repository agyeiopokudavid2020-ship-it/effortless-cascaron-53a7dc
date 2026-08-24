import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const bodyText = await req.text();
    const paystackSignature = req.headers.get("x-paystack-signature");
    const secretKey = process.env.PAYSTACK_SECRET_KEY;

    // 1. Verify HMAC SHA512 signature to ensure request comes from Paystack
    if (!secretKey || !paystackSignature) {
      return NextResponse.json(
        { error: "Missing secret key or signature." },
        { status: 400 }
      );
    }

    const hash = crypto
      .createHmac("sha512", secretKey)
      .update(bodyText)
      .digest("hex");

    if (hash !== paystackSignature) {
      return NextResponse.json(
        { error: "Invalid signature verification." },
        { status: 401 }
      );
    }

    const event = JSON.parse(bodyText);

    // 2. Handle successful payment event
    if (event.event === "charge.success") {
      const { metadata, reference, amount } = event.data;
      const orderId = metadata?.orderId;

      if (orderId) {
        // Fetch order to verify amount matches
        const existingOrder = await db.order.findUnique({
          where: { id: orderId },
        });

        if (existingOrder) {
          const expectedAmountInPesewas = Math.round(existingOrder.totalAmount * 100);

          // Verify paid amount matches expected order total
          if (amount >= expectedAmountInPesewas) {
            // Update order status to PAID
            await db.order.update({
              where: { id: orderId },
              data: {
                status: "PAID",
              },
            });

            // Record 10% admin commission earning
            const commission = existingOrder.adminCommission || parseFloat((existingOrder.totalAmount * 0.10).toFixed(2));
            await db.adminEarning.create({
              data: {
                type: "SALE_COMMISSION",
                amount: commission,
                reference: reference || existingOrder.paystackRef || "",
                description: `10% service charge on order #${orderId.slice(-8).toUpperCase()} (GHS ${existingOrder.totalAmount.toFixed(2)})`,
                userId: existingOrder.userId,
              },
            });
          } else {
            console.warn(
              `Payment amount mismatch for order ${orderId}: expected ${expectedAmountInPesewas}, got ${amount}`
            );
          }
        }
      }
    }

    // Always acknowledge receipt to Paystack with a 200 OK
    return NextResponse.json({ status: "success" }, { status: 200 });
  } catch (error) {
    console.error("Paystack Webhook Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}