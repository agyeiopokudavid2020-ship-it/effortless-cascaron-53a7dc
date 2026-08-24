// src/app/checkout/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ShieldCheck, CreditCard, MapPin, Phone, Truck, Lock, User, Mail } from "lucide-react";

export default function CheckoutPage() {
  const { data: session } = useSession();
  const router = useRouter();

  // Temporary sample items (replace with global cart context/state when ready)
  const [cartItems] = useState([
    { id: "1", title: "Unrefined Grade-A Shea Butter (50kg)", price: 450.0, qty: 2 },
  ]);

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    shippingAddress: "",
    city: "Accra",
    region: "Greater Accra",
    phone: "",
    guestName: "",
    guestEmail: "",
  });

  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
  const deliveryFee = 50.0; // Standard local GHS logistics rate
  const totalAmount = subtotal + deliveryFee;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate guest info if not logged in
    if (!session) {
      if (!formData.guestName.trim() || !formData.guestEmail.trim() || !formData.phone.trim()) {
        alert("Please fill in your name, email, and phone number.");
        setLoading(false);
        return;
      }
    }

    setLoading(true);

    try {
      const response = await fetch("/api/checkout/paystack", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: cartItems[0]?.id,
          quantity: cartItems[0]?.qty || 1,
          totalAmount,
          shippingAddress: `${formData.shippingAddress}, ${formData.city}, ${formData.region}`,
          guestName: !session ? formData.guestName.trim() : undefined,
          guestEmail: !session ? formData.guestEmail.trim() : undefined,
          guestPhone: !session ? formData.phone.trim() : undefined,
        }),
      });

      const data = await response.json();

      if (data.authorization_url) {
        // Redirect buyer to Paystack payment gateway
        window.location.href = data.authorization_url;
      } else {
        alert(data.error || "Failed to initialize Paystack checkout session.");
      }
    } catch (err) {
      console.error(err);
      alert("An unexpected error occurred during checkout initialization.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 mb-8">Secure B2B Order Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Shipping & Payment Form */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-6">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue-600" /> Delivery & Logistics Details
          </h2>

          <form onSubmit={handleCheckout} id="checkout-form" className="space-y-4">
            {/* Guest buyer fields */}
            {!session && (
              <>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-2">
                    Your Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      placeholder="Kwame Mensah"
                      value={formData.guestName}
                      onChange={(e) => setFormData({ ...formData, guestName: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg text-sm dark:bg-slate-800 dark:text-slate-200 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-blue-600 focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-2">
                    Email Address (for receipt)
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="email"
                      required
                      placeholder="kwame@example.com"
                      value={formData.guestEmail}
                      onChange={(e) => setFormData({ ...formData, guestEmail: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg text-sm dark:bg-slate-800 dark:text-slate-200 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-blue-600 focus:outline-none"
                    />
                  </div>
                </div>
              </>
            )}
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-2">
                Delivery / Warehouse Address
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Plot 14, Industrial Area, North Ridge"
                value={formData.shippingAddress}
                onChange={(e) => setFormData({ ...formData, shippingAddress: e.target.value })}
                className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg text-sm dark:bg-slate-800 dark:text-slate-200 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-blue-600 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-2">
                  City / Town
                </label>
                <input
                  type="text"
                  required
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-2">
                  Region
                </label>
                <select
                  value={formData.region}
                  onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg text-sm dark:bg-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-blue-600 focus:outline-none bg-white dark:bg-slate-800"
                >
                  <option value="Greater Accra">Greater Accra</option>
                  <option value="Ashanti">Ashanti</option>
                  <option value="Western">Western</option>
                  <option value="Eastern">Eastern</option>
                  <option value="Northern">Northern</option>
                  <option value="Central">Central</option>
                  <option value="Volta">Volta</option>
                  <option value="Bono">Bono</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-2">
                Mobile Money / Contact Phone Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="tel"
                  required
                  placeholder="e.g. 0244123456"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>
            </div>
          </form>

          <div className="border-t pt-4 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-blue-600" /> Supported Payment Methods (GHS)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Transactions are securely processed through Paystack. Supports MTN Mobile Money,
              Telecel Cash, AT Money, and Visa/Mastercard.
            </p>
            <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg p-3">
              <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">Product Payment Number</p>
              <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">0591339486</p>
            </div>
          </div>
        </div>

        {/* Summary Card */}
        <div className="lg:col-span-5 bg-slate-900 text-white p-6 rounded-2xl flex flex-col justify-between shadow-xl">
          <div>
            <h2 className="text-xl font-bold mb-6 border-b border-slate-800 pb-3">Order Summary</h2>

            <div className="space-y-4 mb-6">
              {cartItems.map((item) => (
                <div key={item.id} className="flex justify-between items-center text-sm">
                  <div>
                    <p className="font-semibold">{item.title}</p>
                    <p className="text-xs text-slate-400">Quantity: {item.qty}</p>
                  </div>
                  <p className="font-bold">GHS {(item.price * item.qty).toFixed(2)}</p>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-800 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal</span>
                <span>GHS {subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Estimated Freight & Handling</span>
                <span>GHS {deliveryFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-lg font-black text-white pt-3 border-t border-slate-800">
                <span>Total Payable</span>
                <span className="text-yellow-400">GHS {totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-4">
            <button
              type="submit"
              form="checkout-form"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 rounded-xl transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Lock className="w-4 h-4" />
              {loading ? "Initializing Paystack..." : "Pay Now via Paystack"}
            </button>

            <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> Trade Assurance Protected
            </div>

            <div className="text-center text-[10px] text-slate-500 space-y-1 pt-2 border-t border-slate-800">
              <p>Product Payments: <strong className="text-slate-300">0591339486</strong></p>
              <p>Registration / Commission: <strong className="text-slate-300">0542801117</strong></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}