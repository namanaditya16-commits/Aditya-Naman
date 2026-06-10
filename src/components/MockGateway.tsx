import React, { useState, useEffect } from 'react';
import { Plan, CustomerInfo } from '../types';
import { X, ShieldAlert, CreditCard, Landmark, Smartphone, QrCode, ClipboardCheck, ArrowRight, ShieldCheck, RefreshCw, BadgeAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface MockGatewayProps {
  plan: Plan;
  customer: CustomerInfo;
  onClose: () => void;
  onPaymentComplete: (success: boolean, details: { paymentId: string; method: string }) => void;
}

type PaymentMethod = 'CARD' | 'UPI_ID' | 'UPI_QR' | 'NET_BANKING';

export const MockGateway: React.FC<MockGatewayProps> = ({ plan, customer, onClose, onPaymentComplete }) => {
  const [method, setMethod] = useState<PaymentMethod>('CARD');
  // State transitions: 'SELECTION' | 'OTP' | 'PROCESSING' | 'SUCCESS' | 'FAILED'
  const [state, setState] = useState<'SELECTION' | 'OTP' | 'PROCESSING' | 'SUCCESS' | 'FAILED'>('SELECTION');
  
  // Card forms
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVV, setCardCVV] = useState('');
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [seconds, setSeconds] = useState(45);

  // UPI forms
  const [upiId, setUpiId] = useState('');

  // Selected Bank
  const [selectedBank, setSelectedBank] = useState('State Bank of India');

  // Trigger countdown timer on OTP screen
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (state === 'OTP' && seconds > 0) {
      timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [state, seconds]);

  const handleCardNumberChange = (value: string) => {
    // Basic auto-formatting: 0000 0000 0000 0000
    const numbersOnly = value.replace(/\D/g, '');
    const formatted = numbersOnly.replace(/(\d{4})/g, '$1 ').trim();
    if (formatted.length <= 19) setCardNumber(formatted);
  };

  const handleExpiryChange = (value: string) => {
    // Auto format: MM/YY
    const numbersOnly = value.replace(/\D/g, '');
    if (numbersOnly.length <= 4) {
      if (numbersOnly.length > 2) {
        setCardExpiry(`${numbersOnly.slice(0, 2)}/${numbersOnly.slice(2)}`);
      } else {
        setCardExpiry(numbersOnly);
      }
    }
  };

  const processPayment = (forceSuccess: boolean | null = null) => {
    setState('PROCESSING');
    setTimeout(() => {
      // If forceSuccess is specified, respect it; otherwise random but default to success
      const isSuccessful = forceSuccess === null ? true : forceSuccess;
      if (isSuccessful) {
        setState('SUCCESS');
        setTimeout(() => {
          const simId = 'pay_sim_' + Math.random().toString(36).substr(2, 10).toUpperCase();
          const methodName = method === 'CARD' ? 'Visa/Mastercard' : method === 'UPI_ID' ? 'UPI (ID)' : method === 'UPI_QR' ? 'UPI (QR Code)' : `NetBanking (${selectedBank})`;
          onPaymentComplete(true, { paymentId: simId, method: methodName });
        }, 1500);
      } else {
        setState('FAILED');
        setTimeout(() => {
          onPaymentComplete(false, { paymentId: 'fail_simulation_auth', method: 'Simulation Fail' });
        }, 1500);
      }
    }, 2000);
  };

  const handleSubmitDetails = (e: React.FormEvent) => {
    e.preventDefault();
    if (method === 'CARD') {
      if (!cardNumber || !cardExpiry || !cardCVV) return;
      setState('OTP');
      setSeconds(45);
    } else if (method === 'UPI_ID') {
      if (!upiId) return;
      processPayment(true);
    } else if (method === 'NET_BANKING') {
      processPayment(true);
    }
  };

  const verifyOTP = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp === '1234' || otp.length === 4) {
      processPayment(true);
    } else {
      setOtpError('Invalid OTP. Use demo OTP code "1234" to pass.');
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" id="mock-gateway-backdrop">
      <div className="bg-white rounded-2xl w-full max-w-[420px] shadow-2xl overflow-hidden border border-slate-100 flex flex-col" id="mock-gateway-modal">
        
        {/* Header matching Razorpay top bar */}
        <div className="bg-[#ff6b00] text-white p-5 flex justify-between items-center relative">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-orange-200">Payment Gateway</span>
            <h3 className="text-lg font-bold leading-tight">Premium Membership India</h3>
            <p className="text-xs text-orange-100 font-medium">Plan: {plan.name} • ₹{plan.price}</p>
          </div>
          
          <button
            type="button"
            onClick={onClose}
            className="text-white hover:bg-white/20 p-1.5 rounded-full transition-transform cursor-pointer absolute top-4 right-4 focus:outline-none"
            aria-label="Close Payment Modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Customer Mini Bar */}
        <div className="bg-slate-50 border-b border-slate-100 px-5 py-2.5 flex justify-between items-center text-[11px] text-slate-500">
          <span>{customer.email}</span>
          <span>{customer.phone}</span>
        </div>

        <div className="p-5 flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            {state === 'SELECTION' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                {/* Method selector tabs */}
                <div className="grid grid-cols-4 gap-1.5 bg-slate-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setMethod('CARD')}
                    className={`flex flex-col items-center justify-center py-2.5 rounded-lg text-center transition-all cursor-pointer ${
                      method === 'CARD' ? 'bg-white shadow-sm text-orange-600' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <CreditCard className="h-4 w-4 mb-1" />
                    <span className="text-[10px] font-bold">Card</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMethod('UPI_QR')}
                    className={`flex flex-col items-center justify-center py-2.5 rounded-lg text-center transition-all cursor-pointer ${
                      method === 'UPI_QR' ? 'bg-white shadow-sm text-orange-600' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <QrCode className="h-4 w-4 mb-1" />
                    <span className="text-[10px] font-bold">UPI QR</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMethod('UPI_ID')}
                    className={`flex flex-col items-center justify-center py-2.5 rounded-lg text-center transition-all cursor-pointer ${
                      method === 'UPI_ID' ? 'bg-white shadow-sm text-orange-600' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Smartphone className="h-4 w-4 mb-1" />
                    <span className="text-[10px] font-bold">UPI ID</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMethod('NET_BANKING')}
                    className={`flex flex-col items-center justify-center py-2.5 rounded-lg text-center transition-all cursor-pointer ${
                      method === 'NET_BANKING' ? 'bg-white shadow-sm text-orange-600' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Landmark className="h-4 w-4 mb-1" />
                    <span className="text-[10px] font-bold">NetBank</span>
                  </button>
                </div>

                {/* Form fields depending on selected method */}
                <form onSubmit={handleSubmitDetails} className="space-y-4 mt-2">
                  {method === 'CARD' && (
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-600">Card Number</label>
                        <div className="relative">
                          <input
                            type="text"
                            value={cardNumber}
                            onChange={(e) => handleCardNumberChange(e.target.value)}
                            placeholder="4111 2222 3333 4444"
                            required
                            className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-orange-500/20 focus:border-orange-500 font-mono"
                          />
                          <CreditCard className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-slate-600">Expiry (MM/YY)</label>
                          <input
                            type="text"
                            value={cardExpiry}
                            onChange={(e) => handleExpiryChange(e.target.value)}
                            placeholder="12/28"
                            required
                            className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-orange-500/20 focus:border-orange-500 font-mono text-center"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-slate-600">CVV</label>
                          <input
                            type="password"
                            value={cardCVV}
                            onChange={(e) => setCardCVV(e.target.value.replace(/\D/g, '').slice(0, 3))}
                            placeholder="•••"
                            required
                            className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-orange-500/20 focus:border-orange-500 font-mono text-center"
                          />
                        </div>
                      </div>

                      <div className="bg-orange-50/50 rounded-lg p-2.5 border border-orange-100 flex items-start gap-2">
                        <ClipboardCheck className="h-4 w-4 text-orange-600 shrink-0 mt-0.5" />
                        <span className="text-[10px] text-orange-850 leading-normal">
                          Demo card details: Feel free to use mock numbers. Press <strong>Pay Now</strong> to initiate OTP verification.
                        </span>
                      </div>
                    </div>
                  )}

                  {method === 'UPI_QR' && (
                    <div className="flex flex-col items-center justify-center p-3 text-center space-y-3">
                      <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-col items-center">
                        {/* Interactive dynamic QR pattern */}
                        <img
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=upi://pay?pa=premiumindia@okicici%26pn=Premium%20Membership%26am=${plan.price}%26cu=INR`}
                          alt="UPI Payment QR Code"
                          className="h-[120px] w-[120px]"
                          referrerPolicy="no-referrer"
                        />
                        <span className="text-[10px] font-mono font-semibold text-slate-400 mt-2">premiumindia@okicici</span>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-700">Scan QR to pay instantly</p>
                        <p className="text-[10px] text-slate-500">Scan with any BHIM, GooglePay, PhonePe, or Paytm app</p>
                      </div>

                      <div className="flex gap-2 w-full pt-1">
                        <button
                          type="button"
                          onClick={() => processPayment(true)}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-3 rounded-lg text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Simulate Success
                        </button>
                        <button
                          type="button"
                          onClick={() => processPayment(false)}
                          className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold py-2 px-3 rounded-lg text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <BadgeAlert className="h-3.5 w-3.5" />
                          Simulate Fail
                        </button>
                      </div>
                    </div>
                  )}

                  {method === 'UPI_ID' && (
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-600">UPI Address (VPA)</label>
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="username@upi"
                          required
                          className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-orange-500/20 focus:border-orange-500 font-mono"
                        />
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Entering a UPI ID triggers a simulated payment link notification on your client device.
                      </div>
                    </div>
                  )}

                  {method === 'NET_BANKING' && (
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-600">Select popular Indian Bank</label>
                        <select
                          value={selectedBank}
                          onChange={(e) => setSelectedBank(e.target.value)}
                          className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-orange-500/20 focus:border-orange-500 font-semibold text-slate-700 cursor-pointer"
                        >
                          <option>State Bank of India</option>
                          <option>HDFC Bank</option>
                          <option>ICICI Bank</option>
                          <option>Axis Bank</option>
                          <option>Kotak Mahindra Bank</option>
                          <option>Punjab National Bank</option>
                        </select>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Redirects to secure simulated NetBanking login portal for bank validation check.
                      </div>
                    </div>
                  )}

                  {method !== 'UPI_QR' && (
                    <div className="pt-2 flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 bg-[#28a745] hover:bg-[#218838] text-white font-extrabold text-sm py-3 transition-colors rounded-xl shadow-sm text-center flex items-center justify-center gap-1.5 cursor-pointer hover:shadow-md active:scale-[0.98]"
                      >
                        Buy and Pay Now
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </form>
              </motion.div>
            )}

            {state === 'OTP' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4 text-center py-4"
              >
                <div className="bg-orange-50 text-orange-800 inline-block px-3 py-1 rounded-full text-xs font-bold font-mono">
                  SECURE BANK AUTHENTICATION
                </div>
                <div className="space-y-1.5">
                  <h4 className="font-bold text-slate-800">Verification Code Required</h4>
                  <p className="text-xs text-slate-500 max-w-[280px] mx-auto leading-relaxed">
                    A simulated SMS code was dispatched to phone ending in <strong>{customer.phone.slice(-4) || '9999'}</strong> for verification.
                  </p>
                </div>

                <form onSubmit={verifyOTP} className="space-y-3 max-w-[280px] mx-auto">
                  <div className="space-y-1 text-left">
                    <input
                      type="text"
                      maxLength={4}
                      value={otp}
                      onChange={(e) => {
                        setOtp(e.target.value.replace(/\D/g, ''));
                        setOtpError('');
                      }}
                      placeholder="Enter 4-Digit Demo Code"
                      className="w-full text-center tracking-widest text-lg font-extrabold bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-orange-500/20 focus:border-orange-500 font-mono"
                    />
                    {otpError && (
                      <p className="text-[10px] text-rose-600 font-bold mt-1 text-center">{otpError}</p>
                    )}
                  </div>

                  <div className="flex gap-2 justify-center">
                    <button
                      type="submit"
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2 px-3 rounded-lg transition-colors cursor-pointer"
                    >
                      Verify (Demo Code: 1234)
                    </button>
                  </div>
                </form>

                <div className="text-xs text-slate-400">
                  Resend OTP in <span className="font-mono font-bold text-slate-600">{seconds}s</span>
                </div>

                {/* Direct simulation tools */}
                <div className="border-t border-slate-100 pt-4 mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => processPayment(true)}
                    className="flex-1 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-lg py-1.5 text-[10px] font-extrabold hover:bg-emerald-100 cursor-pointer"
                  >
                    Force Success
                  </button>
                  <button
                    type="button"
                    onClick={() => processPayment(false)}
                    className="flex-1 bg-rose-50 text-rose-700 border border-rose-100 rounded-lg py-1.5 text-[10px] font-extrabold hover:bg-rose-100 cursor-pointer"
                  >
                    Force Failure
                  </button>
                </div>
              </motion.div>
            )}

            {state === 'PROCESSING' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-10 space-y-4"
              >
                <RefreshCw className="h-10 w-10 text-orange-600 animate-spin" />
                <div className="space-y-1 text-center">
                  <h4 className="font-bold text-slate-800">Processing Transaction...</h4>
                  <p className="text-xs text-slate-500">Contacting secure credit gateway. Please do not refresh.</p>
                </div>
              </motion.div>
            )}

            {state === 'SUCCESS' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-10 space-y-4 text-center"
              >
                <div className="h-12 w-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 shadow-sm">
                  <ShieldCheck className="h-8 w-8 animate-bounce" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-extrabold text-emerald-600 text-lg">Transaction Authorised</h4>
                  <p className="text-xs text-slate-500">Authentication token match found. Finalising details...</p>
                </div>
              </motion.div>
            )}

            {state === 'FAILED' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-10 space-y-4 text-center"
              >
                <div className="h-12 w-12 bg-rose-100 rounded-full flex items-center justify-center text-rose-600 shadow-sm">
                  <ShieldAlert className="h-8 w-8 text-rose-600" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-extrabold text-rose-600 text-lg">Authentication Failed</h4>
                  <p className="text-xs text-slate-500">Check card credentials or OTP and try again.</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Secure badge footer matching Razorpay brand standard */}
        <div className="bg-slate-100/80 px-5 py-3 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 font-medium">
          <div className="flex items-center gap-1">
            <span className="inline-block w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
            <span>PCI-DSS Secured Connection</span>
          </div>
          <span className="font-bold tracking-tight text-slate-600 uppercase font-mono">RZP SIMULATOR v1.0</span>
        </div>

      </div>
    </div>
  );
};
