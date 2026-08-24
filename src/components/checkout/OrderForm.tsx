"use client";

import { useState } from "react";

// Declare PaystackPop for TypeScript window object
declare const PaystackPop: any;

interface CheckoutProps {
  productId: string;
  totalAmount: number;
}

export default function CheckoutButton({ productId, totalAmount }: CheckoutProps) {
  const [loading, setLoading] = useState(false);

  // Example form state (adjust fields to match your form UI)
  const [formData, setFormData] = useState({
    guestName: "",
    guestEmail: "",
    guestPhone: "",
    shippingAddress: "",
  });

  const handlePaystackCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1. Send order creation request
      const res = await fetch("/api/orders/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          quantity: 1,
          totalAmount,
          ...formData,
        }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed to initialize order.");

      console.log("Returned Supplier Subaccount:", data.supplierSubaccountCode);

      // 2. Build the Paystack config object
      const paystackConfig: any = {
        key: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY,
        email: data.userEmail,
        amount: Math.round(Number(totalAmount) * 100), // Amount in Pesewas
        currency: "GHS",
        ref: `order_${data.orderId}_${Date.now()}`,
        metadata: {
          orderId: data.orderId,
        },
        onSuccess: (transaction: any) => {
          window.location.href = `/orders/${data.orderId}?success=true`;
        },
        onClose: () => {
          setLoading(false);
        },
      };

      // 3. Attach Subaccount Code
      if (data.supplierSubaccountCode) {
        paystackConfig.subaccount = data.supplierSubaccountCode;
        paystackConfig.bearer = "subaccount"; // Ensures subaccount covers or handles fee routing
      } else {
        alert("Error: This supplier has not configured an automated payout account yet. Please notify the admin or supplier.");
        setLoading(false);
        return; // Stop transaction so funds aren't incorrectly sent to admin 100%
      }

      // 4. Trigger Paystack Pop-up
      const handler = PaystackPop.setup(paystackConfig);
      handler.openIframe();

    } catch (err: any) {
      alert(err.message || "An error occurred during checkout.");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handlePaystackCheckout} className="space-y-3">
      {/* Your input fields here */}
      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition disabled:opacity-50"
      >
        {loading ? "Processing Order..." : `Pay GHS ${totalAmount}`}
      </button>
    </form>
  );
}