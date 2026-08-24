// src/app/register/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";
import {
  User,
  Store,
  Lock,
  Mail,
  Phone,
  MapPin,
  ArrowRight,
  Building2,
  ShoppingBag,
  PersonStanding,
} from "lucide-react";

type BusinessType = "COMPANY" | "SMALL_BUSINESS" | "INDIVIDUAL";

const businessTypes: { value: BusinessType; label: string; description: string; icon: React.ReactNode }[] = [
  {
    value: "COMPANY",
    label: "Registered Company",
    description: "Formal business entity with registration documents",
    icon: <Building2 className="w-5 h-5" />,
  },
  {
    value: "SMALL_BUSINESS",
    label: "Small Business / Trader",
    description: "Market trader, shop owner, or small-scale supplier with stock",
    icon: <Store className="w-5 h-5" />,
  },
  {
    value: "INDIVIDUAL",
    label: "Individual Seller",
    description: "Selling personal stock, farm produce, or craft goods",
    icon: <PersonStanding className="w-5 h-5" />,
  },
];

export default function RegisterPage() {
  const router = useRouter();

  const [role, setRole] = useState<"BUYER" | "SUPPLIER">("BUYER");
  const [businessType, setBusinessType] = useState<BusinessType>("COMPANY");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    companyName: "",
    phone: "",
    location: "",
    businessRegistration: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const payload: any = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role,
      };

      if (role === "SUPPLIER") {
        payload.companyName = formData.companyName || formData.name;
        payload.phone = formData.phone;
        payload.location = formData.location || "Accra, Ghana";
        payload.businessType = businessType;
        payload.businessRegistration = formData.businessRegistration;
      }

      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Registration failed.");
      }

      // Auto-login and redirect suppliers to dashboard with fee prompt
      if (role === "SUPPLIER") {
        const loginRes = await signIn("credentials", {
          email: formData.email,
          password: formData.password,
          redirect: false,
        });
        if (!loginRes?.error) {
          window.location.href = "/dashboard/supplier";
          return;
        }
      }
      router.push("/login?registered=true");
    } catch (err: any) {
      setError(err.message || "An error occurred during registration.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-md w-full bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-1">            <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
            Join TradeConnect<span className="text-yellow-500">GH</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {role === "BUYER"
              ? "Browse and order wholesale products from verified Ghanaian suppliers"
              : "Sell your products to buyers across Ghana and beyond"}
          </p>
        </div>

        {/* Account Role Selector */}
        <div className="grid grid-cols-2 gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setRole("BUYER")}
            className={`py-2 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5 ${
              role === "BUYER"
                ? "bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-400 shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            <User className="w-3.5 h-3.5" /> Buyer Account
          </button>
          <button
            type="button"
            onClick={() => setRole("SUPPLIER")}
            className={`py-2 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5 ${
              role === "SUPPLIER"
                ? "bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-400 shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Sell on TradeConnect
          </button>
        </div>

        {error && (
          <div className="bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800 text-xs p-3 rounded-xl font-semibold">
            {error}
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                required
                placeholder="Kwame Mensah"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg text-sm dark:bg-slate-800 dark:text-slate-200 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                required
                placeholder="kwame@enterprise.gh"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg text-sm dark:bg-slate-800 dark:text-slate-200 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-blue-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Supplier Specific Fields */}              {role === "SUPPLIER" && (
            <>
              {/* Business Type Selector */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-2">
                  What best describes you?
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {businessTypes.map((bt) => (
                    <button
                      key={bt.value}
                      type="button"
                      onClick={() => setBusinessType(bt.value)}
                      className={`flex items-start gap-3 p-3 rounded-xl border text-left transition ${
                        businessType === bt.value
                          ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 ring-1 ring-blue-500"
                          : "border-slate-200 dark:border-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                      }`}
                    >
                      <div
                        className={`mt-0.5 ${
                          businessType === bt.value ? "text-blue-600" : "text-slate-400"
                        }`}
                      >
                        {bt.icon}
                      </div>
                      <div>
                        <p
                          className={`text-sm font-bold ${
                            businessType === bt.value ? "text-blue-700 dark:text-blue-400" : "text-slate-900 dark:text-slate-100"
                          }`}
                        >
                          {bt.label}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">{bt.description}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Business / Brand Name */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                  {businessType === "COMPANY"
                    ? "Registered Company Name"
                    : businessType === "SMALL_BUSINESS"
                    ? "Business / Shop Name"
                    : "Display Name (your name or brand)"}
                </label>
                <div className="relative">
                  <Store className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    placeholder={
                      businessType === "COMPANY"
                        ? "e.g. Volta Valley Organics Ltd"
                        : businessType === "SMALL_BUSINESS"
                        ? "e.g. Mama Akua's provisions"
                        : "e.g. Kojo's Farm Produce"
                    }
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Phone Number (WhatsApp preferred)
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="tel"
                    required
                    placeholder="+233 24 000 0000"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Market / Location
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Kejetia Market, Kumasi"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* Business Registration (only for companies) */}
              {businessType === "COMPANY" && (
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                    Ghana Card No. / Tax ID (TIN)
                    <span className="text-slate-400 normal-case font-normal ml-1">(optional, for verified badge)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="GHA-123456789-0"
                    value={formData.businessRegistration}
                    onChange={(e) => setFormData({ ...formData, businessRegistration: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg text-sm dark:bg-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
              )}

              {businessType !== "COMPANY" && (
                <p className="text-xs text-slate-400 dark:text-slate-500 -mt-2">
                  No registration documents needed — we verify by phone before approval.
                </p>
              )}
            </>
          )}

          <div>
            <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
              Account Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg text-sm dark:bg-slate-800 dark:text-slate-200 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition flex items-center justify-center gap-2 shadow-md disabled:opacity-50 mt-2"
          >
            {loading ? "Creating Account..." : "Create Account"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Footer */}
        <p className="text-center text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
          Already have an account?{" "}
          <Link href="/login" className="text-blue-600 font-bold hover:underline">
            Sign In Here
          </Link>
        </p>

      </div>
    </div>
  );
}