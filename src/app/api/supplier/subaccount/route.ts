import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const { momoNumber, momoProvider } = await req.json();

    if (!momoNumber || !momoProvider) {
      return NextResponse.json(
        { error: "Mobile Money number and provider are required." },
        { status: 400 }
      );
    }

    const user = await db.user.findUnique({
      where: { email: session.user.email },
      include: { supplier: true },
    });

    if (!user || !user.supplier) {
      return NextResponse.json(
        { error: "Supplier profile not found." },
        { status: 404 }
      );
    }

    // Paystack Ghana Mobile Money Settlement Bank Slugs
    const providerCodes: Record<string, string> = {
      MTN: "MTN",
      VODAFONE: "VOD",
      TELECEL: "VOD",
      AIRTELTIGO: "ATL",
      AT: "ATL",
    };

    const bankCode = providerCodes[momoProvider.toUpperCase()] || "MTN";
    const existingSubaccountCode = user.supplier.paystackSubaccount;

    let subaccountCode = "";

    if (existingSubaccountCode) {
      // 1. Update Existing Subaccount
      const updateRes = await fetch(
        `https://api.paystack.co/subaccount/${existingSubaccountCode}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            business_name: user.supplier.companyName,
            settlement_bank: bankCode,
            account_number: momoNumber,
            percentage_charge: 90, // 90% goes to Supplier, 10% retained by Admin (platform)
          }),
        }
      );

      const updateData = await updateRes.json();

      if (updateRes.ok && updateData.status) {
        subaccountCode = existingSubaccountCode;
      }
    }

    // 2. If no existing subaccount or update failed, create a new subaccount
    if (!subaccountCode) {
      const paystackRes = await fetch("https://api.paystack.co/subaccount", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          business_name: user.supplier.companyName,
          settlement_bank: bankCode,
          account_number: momoNumber,
          percentage_charge: 90, // 90% goes to Supplier, 10% retained by Admin (platform)
          primary_contact_email: user.email,
          description: `Subaccount for supplier: ${user.supplier.companyName}`,
        }),
      });

      const paystackData = await paystackRes.json();

      if (!paystackRes.ok || !paystackData.status) {
        throw new Error(
          paystackData.message || "Failed to create Paystack subaccount."
        );
      }

      subaccountCode = paystackData.data.subaccount_code;
    }

    // 3. Save / Sync Subaccount in Database
    await db.supplierProfile.update({
      where: { id: user.supplier.id },
      data: {
        momoNumber,
        momoProvider: momoProvider.toUpperCase(),
        paystackSubaccount: subaccountCode,
      },
    });

    return NextResponse.json({
      message: "Payout account updated successfully!",
      subaccount: subaccountCode,
    });
  } catch (error: any) {
    console.error("Subaccount Creation Error:", error);
    return NextResponse.json(
      { error: error?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}