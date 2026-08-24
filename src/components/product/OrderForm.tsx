"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { User, Mail, Phone, Loader2 } from "lucide-react";

interface OrderFormProps {
  productId: string;
  productTitle: string;
  unitPrice: number;
  moq: number;
}

export default function OrderForm({
  productId,
  productTitle,
  unitPrice,
  moq,
}: OrderFormProps) {
  const { data: session } = useSession();
  const [quantity, setQuantity] = useState<number>(moq);
  const [loading, setLoading] = useState<boolean>(false);
  const router = useRouter();

  const [guestInfo, setGuestInfo] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const totalAmount = unitPrice * quantity;

  const handleCheckout = async () => {
    setLoading(true);

    try {
      const publicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY;
      if (!publicKey) {
        throw new Error("Paystack Public Key is missing in environment variables.");
      }

      // Validate guest info if not logged in
      if (!session) {
        if (!guestInfo.name.trim() || !guestInfo.email.trim() || !guestInfo.phone.trim()) {
          throw new Error("Please fill in your name, email, and phone number to continue.");
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestInfo.email)) {
          throw new Error("Please enter a valid email address.");
        }
      }

      // 1. Create order in database
      const response = await fetch("/api/orders/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          quantity,
          totalAmount,
          // Guest buyer info
          guestName: !session ? guestInfo.name.trim() : undefined,
          guestEmail: !session ? guestInfo.email.trim() : undefined,
          guestPhone: !session ? guestInfo.phone.trim() : undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create order session.");
      }

      // 2. Dynamically import PaystackPop
      const PaystackPop = (await import("@paystack/inline-js")).default;
      const paystack = new PaystackPop();

      const buyerEmail = session?.user?.email || guestInfo.email.trim();

      // 3. Prepare payload
      const paystackPayload: any = {
        key: publicKey,
        email: buyerEmail,
        amount: Math.round(Number(totalAmount) * 100),
        currency: "GHS",
        reference: `order_${data.orderId}_${Date.now()}`,
        metadata: {
          orderId: data.orderId,
          custom_fields: [
            {
              display_name: "Product Title",
              variable_name: "product_title",
              value: productTitle,
            },
          ],
        },
        onSuccess: (transaction: { reference: string }) => {
          router.push(`/orders/${data.orderId}?success=true`);
        },
        onCancel: () => {
          setLoading(false);
        },
      };

      if (data.supplierSubaccountCode) {
        paystackPayload.subaccount = data.supplierSubaccountCode;
      }

      paystack.newTransaction(paystackPayload);
    } catch (err: any) {
      alert(err.message || "Something went wrong during checkout.");
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 p-5 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700">
      {/* Guest buyer info — only shown when not logged in */}
      {!session && (
        <div className="space-y-3 pb-4 border-b border-gray-100 dark:border-gray-700">
          <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Your Details (no account needed)
          </p>
          <div className="relative">
            <User className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              required
              placeholder="Full Name"
              value={guestInfo.name}
              onChange={(e) => setGuestInfo({ ...guestInfo, name: e.target.value })}
              className="w-full pl-9 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm dark:bg-gray-700 dark:text-gray-200 dark:placeholder:text-gray-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
          <div className="relative">
            <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="email"
              required
              placeholder="Email Address"
              value={guestInfo.email}
              onChange={(e) => setGuestInfo({ ...guestInfo, email: e.target.value })}
              className="w-full pl-9 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm dark:bg-gray-700 dark:text-gray-200 dark:placeholder:text-gray-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
          <div className="relative">
            <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="tel"
              required
              placeholder="Phone Number (e.g. 0244123456)"
              value={guestInfo.phone}
              onChange={(e) => setGuestInfo({ ...guestInfo, phone: e.target.value })}
              className="w-full pl-9 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm dark:bg-gray-700 dark:text-gray-200 dark:placeholder:text-gray-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
          Order Quantity:
        </label>
        <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden">
          <button
            type="button"
            onClick={() => setQuantity((prev) => Math.max(moq, prev - 1))}
            className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-bold hover:bg-gray-200 dark:hover:bg-gray-600 transition"
          >
            -
          </button>
          <span className="px-4 py-1 text-sm font-semibold text-gray-900 dark:text-gray-100">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((prev) => prev + 1)}
            className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-bold hover:bg-gray-200 dark:hover:bg-gray-600 transition"
          >
            +
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-700">
        <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Total Cost:</span>
        <span className="text-xl font-extrabold text-blue-600 dark:text-blue-400">
          GHS {totalAmount.toFixed(2)}
        </span>
      </div>

      <button
        type="button"
        onClick={handleCheckout}
        disabled={loading}
        className="w-full py-3.5 px-6 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition shadow-sm disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" /> Processing...
          </>
        ) : (
          `Pay Now with Paystack (GHS ${totalAmount.toFixed(2)})`
        )}
      </button>

      {!session && (
        <p className="text-[10px] text-center text-gray-400 dark:text-gray-500">
          No account needed — pay as a guest. Your receipt will be sent to your email.
        </p>
      )}

      <div className="text-center pt-2 border-t border-gray-100 dark:border-gray-700">
        <p className="text-[10px] text-gray-400 dark:text-gray-500">Or send payment directly to: <strong className="text-gray-600 dark:text-gray-300">0591339486</strong> (MoMo / Telecel Cash)</p>
      </div>
    </div>
  );
}
