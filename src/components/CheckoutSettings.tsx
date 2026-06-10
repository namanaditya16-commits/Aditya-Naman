import React from 'react';
import { CustomerInfo } from '../types';
import { User, Mail, Phone, Key, ShieldCheck, ToggleLeft, ToggleRight, Sparkles } from 'lucide-react';

interface CheckoutSettingsProps {
  customer: CustomerInfo;
  onUpdate: (updated: CustomerInfo) => void;
}

export const CheckoutSettings: React.FC<CheckoutSettingsProps> = ({ customer, onUpdate }) => {
  const handleChange = (field: keyof CustomerInfo, value: string | boolean) => {
    onUpdate({
      ...customer,
      [field]: value,
    });
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-md border border-slate-100 max-w-md w-full" id="checkout-settings-card">
      <div className="flex items-center space-x-2 border-b border-slate-100 pb-4 mb-4">
        <Sparkles className="h-5 w-5 text-orange-600 animate-pulse" />
        <h3 className="font-bold text-slate-800 text-lg leading-tight">Checkout Settings</h3>
      </div>

      <div className="space-y-4">
        {/* Simulation Toggle */}
        <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Sandbox Simulation
            </span>
            <span className="text-xs text-slate-500">Enable high-fidelity test payment UI inside iframe</span>
          </div>
          <button
            type="button"
            id="toggle-simulation"
            onClick={() => handleChange('isSimulated', !customer.isSimulated)}
            className="focus:outline-none transition-transform active:scale-95 cursor-pointer"
          >
            {customer.isSimulated ? (
              <ToggleRight className="h-10 w-10 text-emerald-600" />
            ) : (
              <ToggleLeft className="h-10 w-10 text-slate-400" />
            )}
          </button>
        </div>

        {/* Razorpay Key */}
        {!customer.isSimulated && (
          <div className="flex flex-col space-y-1">
            <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
              <Key className="h-3 w-3 text-slate-400" /> Razorpay Key ID <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="razorpay-key-input"
              value={customer.razorpayKey}
              onChange={(e) => handleChange('razorpayKey', e.target.value)}
              placeholder="rzp_test_..."
              className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all font-mono"
            />
            <p className="text-[10px] text-slate-500 italic">
              Live Razorpay requires a valid Razorpay Key. Set sandbox mode to simulate without keys.
            </p>
          </div>
        )}

        {/* Prefill section */}
        <div className="border-t border-slate-100 pt-4 mt-2">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Pre-fill Customer Info</h4>
          
          <div className="space-y-3">
            {/* Name */}
            <div className="flex flex-col space-y-1">
              <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                <User className="h-3 w-3 text-slate-400" /> Full Name
              </label>
              <input
                type="text"
                id="prefill-name-input"
                value={customer.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="customer name"
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
              />
            </div>

            {/* Email */}
            <div className="flex flex-col space-y-1">
              <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                <Mail className="h-3 w-3 text-slate-400" /> Email Address
              </label>
              <input
                type="email"
                id="prefill-email-input"
                value={customer.email}
                onChange={(e) => handleChange('email', e.target.value)}
                placeholder="email@example.com"
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
              />
            </div>

            {/* Contact */}
            <div className="flex flex-col space-y-1">
              <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                <Phone className="h-3 w-3 text-slate-400" /> Phone Number
              </label>
              <input
                type="text"
                id="prefill-phone-input"
                value={customer.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                placeholder="9999999999"
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
