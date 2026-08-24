'use client';

import { useState } from 'react';
import { CreditCard, Smartphone, Building2, Save, Loader2, CheckCircle2, Phone } from 'lucide-react';

interface PaymentCredentialsProps {
  supplierProfile: any;
  onUpdate?: (updated: any) => void;
}

const MOMO_PROVIDERS = [
  { value: 'MTN', label: 'MTN Mobile Money' },
  { value: 'VODAFONE', label: 'Vodafone Cash' },
  { value: 'AIRTELTIGO', label: 'AirtelTigo Money' },
];

const GHANA_BANKS = [
  'GCB Bank',
  'Ecobank Ghana',
  'Standard Chartered Bank',
  'Stanbic Bank Ghana',
  'Absa Bank Ghana',
  'Fidelity Bank Ghana',
  'Zenith Bank Ghana',
  'United Bank for Africa (UBA)',
  'Republic Bank Ghana',
  'CalBank',
  'Prudential Bank Ghana',
  'Consolidated Bank Ghana (CBG)',
  'Agricultural Development Bank (ADB)',
  'National Investment Bank (NIB)',
  'First Atlantic Bank',
  'Société Générale Ghana',
  'Best Point Savings & Loans',
  'Osu Savings & Loans',
  'FirsTech Bank',
  'Other',
];

export default function PaymentCredentials({ supplierProfile, onUpdate }: PaymentCredentialsProps) {
  const [formData, setFormData] = useState({
    momoNumber: supplierProfile?.momoNumber || '',
    momoProvider: supplierProfile?.momoProvider || 'MTN',
    bankName: supplierProfile?.bankName || '',
    bankAccountNumber: supplierProfile?.bankAccountNumber || '',
    bankAccountName: supplierProfile?.bankAccountName || '',
    altPhone: supplierProfile?.altPhone || '',
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'momo' | 'bank'>(
    supplierProfile?.momoNumber ? 'momo' : supplierProfile?.bankAccountNumber ? 'bank' : 'momo'
  );

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setSuccess('');
    setError('');
  };

  const handleSave = async () => {
    setLoading(true);
    setSuccess('');
    setError('');

    try {
      // 1. Save payment credentials to profile
      const res = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to save payment details.');
        return;
      }

      // 2. If MoMo tab, also create/update the Paystack subaccount for payment splits
      if (activeTab === 'momo' && formData.momoNumber && formData.momoProvider) {
        const subRes = await fetch('/api/supplier/subaccount', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            momoNumber: formData.momoNumber,
            momoProvider: formData.momoProvider,
          }),
        });

        const subData = await subRes.json();
        if (subRes.ok && subData.subaccount) {
          setSuccess('Payment credentials and Paystack split account created successfully! Your payments will now be automatically split (90% to you, 10% platform fee).');
        } else {
          setSuccess('Payment details saved. Note: Automatic payment splitting could not be set up. ' + (subData.error || ''));
        }
      } else {
        setSuccess('Payment credentials saved successfully!');
      }

      onUpdate?.({ ...formData, ...(data.supplier || {}) });
      setTimeout(() => setSuccess(''), 6000);
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 shadow-sm">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-emerald-100 dark:bg-emerald-900/30 p-2.5 rounded-xl">
          <CreditCard className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Payment Credentials</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Set how buyers can pay you directly for orders
          </p>
        </div>
      </div>

      {success && (
        <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl p-3 mb-4 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">{success}</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-3 mb-4">
          <p className="text-sm font-semibold text-red-800 dark:text-red-300">{error}</p>
        </div>
      )}

      {/* Tab Switcher */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setActiveTab('momo')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition ${
            activeTab === 'momo'
              ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-transparent hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <Smartphone className="w-4 h-4" /> Mobile Money
        </button>
        <button
          onClick={() => setActiveTab('bank')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition ${
            activeTab === 'bank'
              ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-300 dark:border-blue-700'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-transparent hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <Building2 className="w-4 h-4" /> Bank Account
        </button>
      </div>

      {/* MoMo Section */}
      {activeTab === 'momo' && (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              MoMo Provider
            </label>
            <select
              value={formData.momoProvider}
              onChange={(e) => handleChange('momoProvider', e.target.value)}
              className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-xl text-sm dark:bg-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              {MOMO_PROVIDERS.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              MoMo Phone Number
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="tel"
                placeholder="e.g. 0244123456"
                value={formData.momoNumber}
                onChange={(e) => handleChange('momoNumber', e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-xl text-sm dark:bg-slate-800 dark:text-slate-200 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
              Buyers will send payments to this number via MoMo
            </p>
          </div>

          <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4">
            <p className="text-xs text-emerald-700 dark:text-emerald-400">
              <strong>How it works:</strong> When a buyer places an order, they&apos;ll see your MoMo number and can pay you directly via Mobile Money. You then confirm the order once payment is received.
            </p>
          </div>
        </div>
      )}

      {/* Bank Section */}
      {activeTab === 'bank' && (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Bank Name
            </label>
            <select
              value={formData.bankName}
              onChange={(e) => handleChange('bankName', e.target.value)}
              className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-xl text-sm dark:bg-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <option value="">Select your bank</option>
              {GHANA_BANKS.map((bank) => (
                <option key={bank} value={bank}>{bank}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Account Number
            </label>
            <input
              type="text"
              placeholder="e.g. 1234567890"
              value={formData.bankAccountNumber}
              onChange={(e) => handleChange('bankAccountNumber', e.target.value)}
              className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-xl text-sm dark:bg-slate-800 dark:text-slate-200 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Account Holder Name
            </label>
            <input
              type="text"
              placeholder="e.g. Kwame Enterprises Ltd"
              value={formData.bankAccountName}
              onChange={(e) => handleChange('bankAccountName', e.target.value)}
              className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-xl text-sm dark:bg-slate-800 dark:text-slate-200 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Alternative Contact Phone <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <input
              type="tel"
              placeholder="e.g. 0551234567"
              value={formData.altPhone}
              onChange={(e) => handleChange('altPhone', e.target.value)}
              className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-xl text-sm dark:bg-slate-800 dark:text-slate-200 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
            <p className="text-xs text-blue-700 dark:text-blue-400">
              <strong>Bank Transfer:</strong> Buyers can also pay via bank transfer. Your bank details will be shown on the product page after they place an order.
            </p>
          </div>
        </div>
      )}

      {/* Save Button */}
      <div className="mt-6 flex justify-end">
        <button
          onClick={handleSave}
          disabled={loading}
          className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold text-sm rounded-xl hover:bg-slate-800 dark:hover:bg-slate-200 transition disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {loading ? 'Saving...' : 'Save Payment Details'}
        </button>
      </div>
    </div>
  );
}
