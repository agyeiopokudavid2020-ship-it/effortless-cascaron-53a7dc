"use client";

import { useState } from "react";

interface PayoutSettingsProps {
  initialMomoNumber?: string | null;
  initialMomoProvider?: string | null;
  initialSubaccount?: string | null;
}

export default function PayoutSettings({
  initialMomoNumber = "",
  initialMomoProvider = "MTN",
  initialSubaccount = "",
}: PayoutSettingsProps) {
  const [momoProvider, setMomoProvider] = useState<string>(
    initialMomoProvider || "MTN"
  );
  const [momoNumber, setMomoNumber] = useState<string>(
    initialMomoNumber || ""
  );
  const [subaccount, setSubaccount] = useState<string>(
    initialSubaccount || ""
  );
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    try {
      const res = await fetch("/api/supplier/subaccount", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ momoNumber, momoProvider }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to link payout account.");
      }

      setSubaccount(data.subaccount);
      setStatus({
        type: "success",
        text: "Payout account successfully linked to Paystack!",
      });
    } catch (err: any) {
      setStatus({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-slate-900 text-white rounded-xl border border-slate-800 space-y-5 max-w-xl">
      <div>
        <h3 className="text-lg font-bold">Automated Payout Settings</h3>
        <p className="text-xs text-gray-400 mt-1">
          Enter your Mobile Money details to receive instant automated sales settlements directly into your account.
        </p>
      </div>

      {subaccount && (
        <div className="px-3 py-2 bg-emerald-500/10 border border-emerald-500/30 rounded-lg flex items-center justify-between">
          <span className="text-xs text-emerald-400 font-medium">
            Paystack Subaccount Connected
          </span>
          <span className="text-xs font-mono bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded">
            {subaccount}
          </span>
        </div>
      )}

      {status && (
        <div
          className={`p-3 rounded-lg text-sm font-medium ${
            status.type === "success"
              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
              : "bg-red-500/20 text-red-300 border border-red-500/30"
          }`}
        >
          {status.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold mb-1 text-gray-300">
            Mobile Money Provider
          </label>
          <select
            value={momoProvider}
            onChange={(e) => setMomoProvider(e.target.value)}
            className="w-full p-3 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-blue-500"
          >
            <option value="MTN">MTN Mobile Money</option>
            <option value="VODAFONE">Telecel (Vodafone)</option>
            <option value="AIRTELTIGO">AT (AirtelTigo)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1 text-gray-300">
            MoMo Account Number
          </label>
          <input
            type="text"
            placeholder="024XXXXXXX"
            value={momoNumber}
            onChange={(e) => setMomoNumber(e.target.value)}
            required
            className="w-full p-3 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-blue-500"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 font-bold rounded-lg text-sm transition disabled:opacity-50"
        >
          {loading ? "Registering Subaccount..." : "Save & Activate Automated Payouts"}
        </button>
      </form>

      <div className="p-3 bg-slate-800/50 rounded-lg text-xs text-gray-400 border border-slate-800 space-y-1">
        <p className="font-semibold text-gray-300">How payment splitting works:</p>
        <p>
          Whenever a buyer completes a order on the platform, Paystack automatically deposits your share (95%) into this MoMo wallet and sends the remaining 5% commission to the admin platform.
        </p>
      </div>
    </div>
  );
}