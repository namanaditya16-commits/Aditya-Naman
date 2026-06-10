import React, { useState, useEffect } from 'react';
import { Plan, CustomerInfo, PaymentRecord } from './types';
import { PlanCard } from './components/PlanCard';
import { CheckoutSettings } from './components/CheckoutSettings';
import { TransactionHistory } from './components/TransactionHistory';
import { MockGateway } from './components/MockGateway';
import { Sparkles, Star, Download, HelpCircle, ShieldCheck, Mail, ArrowRight, UserCheck, AlertCircle, RefreshCw, Smartphone, Monitor } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const DEFAULT_PLANS: Plan[] = [
  {
    id: 'silver',
    name: 'Silver Plan',
    price: 199,
    currency: 'INR',
    billing: 'month',
    features: ['Premium Content', 'Ad Free', 'Email Support'],
  },
  {
    id: 'gold',
    name: 'Gold Plan',
    price: 499,
    currency: 'INR',
    billing: 'month',
    recommended: true,
    features: ['Everything in Silver', 'Priority Support', 'Premium Downloads'],
  },
  {
    id: 'platinum',
    name: 'Platinum Plan',
    price: 999,
    currency: 'INR',
    billing: 'month',
    features: ['All Features', 'VIP Support', 'Exclusive Access'],
  },
];

const STORAGE_KEYS = {
  CUSTOMER: 'premium_membership_customer_v1',
  TRANSACTIONS: 'premium_membership_tx_v1',
  ACTIVE_PLAN: 'premium_membership_active_plan_v1',
};

export default function App() {
  const [customer, setCustomer] = useState<CustomerInfo>({
    name: 'Jane Doe',
    email: 'jane.doe@example.com',
    phone: '9876543210',
    razorpayKey: '',
    isSimulated: true, // Default to true so it works flawlessly in iframe sandbox environment
  });

  const [transactions, setTransactions] = useState<PaymentRecord[]>([]);
  const [activePlanId, setActivePlanId] = useState<string | null>(null);
  const [showGateway, setShowGateway] = useState<Plan | null>(null);
  const [tab, setTab] = useState<'checkout' | 'portal'>('checkout');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'refused' | 'info' | 'error' } | null>(null);

  const triggerToast = (message: string, type: 'success' | 'refused' | 'info' | 'error' = 'info') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4000);
  };

  // Load from local storage
  useEffect(() => {
    try {
      const savedCustomer = localStorage.getItem(STORAGE_KEYS.CUSTOMER);
      if (savedCustomer) {
        setCustomer(JSON.parse(savedCustomer));
      }

      const savedTransactions = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
      if (savedTransactions) {
        setTransactions(JSON.parse(savedTransactions));
      }

      const savedActivePlan = localStorage.getItem(STORAGE_KEYS.ACTIVE_PLAN);
      if (savedActivePlan) {
        setActivePlanId(savedActivePlan);
      }
    } catch (e) {
      console.error('Error loading state from localStorage:', e);
    }
  }, []);

  // Save changes to local storage
  const handleUpdateCustomer = (updated: CustomerInfo) => {
    setCustomer(updated);
    localStorage.setItem(STORAGE_KEYS.CUSTOMER, JSON.stringify(updated));
  };

  const updateTransactions = (newTx: PaymentRecord) => {
    const updated = [...transactions, newTx];
    setTransactions(updated);
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(updated));
  };

  const handleClearTransactions = () => {
    setTransactions([]);
    localStorage.removeItem(STORAGE_KEYS.TRANSACTIONS);
  };

  const handleCancelSubscription = () => {
    if (window.confirm('Are you sure you want to cancel your premium membership plan?')) {
      setActivePlanId(null);
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_PLAN);
    }
  };

  const handlePurchase = (plan: Plan) => {
    if (customer.isSimulated) {
      setShowGateway(plan);
    } else {
      // Live Razorpay setup
      if (!customer.razorpayKey) {
        triggerToast('Please map your custom Razorpay Key ID in the checkout settings panel first.', 'error');
        return;
      }

      try {
        if (!(window as any).Razorpay) {
          triggerToast('Razorpay Checkout SDK is still loading or blocked by proxy. Please verify internet access or switch to Sandbox mode.', 'info');
          return;
        }

        const options = {
          key: customer.razorpayKey,
          amount: plan.price * 100, // paise
          currency: plan.currency,
          name: 'Premium India',
          description: `${plan.name} Membership`,
          handler: function (response: any) {
            const newTx: PaymentRecord = {
              id: 'tx_' + Math.random().toString(36).substr(2, 9),
              planId: plan.id,
              planName: plan.name,
              amount: plan.price,
              customerName: customer.name,
              customerEmail: customer.email,
              customerPhone: customer.phone,
              status: 'SUCCESS',
              method: 'Razorpay Checkout',
              date: new Date().toLocaleString(),
              paymentId: response.razorpay_payment_id || 'pay_unknown_ref',
              gatewayType: 'LIVE_RAZORPAY',
            };

            updateTransactions(newTx);
            setActivePlanId(plan.id);
            localStorage.setItem(STORAGE_KEYS.ACTIVE_PLAN, plan.id);
            triggerToast(`Payment Successful! Registered with Ref ID: ${response.razorpay_payment_id}`, 'success');
          },
          theme: {
            color: '#ff6b00',
          },
          prefill: {
            name: customer.name,
            email: customer.email,
            contact: customer.phone,
          },
          modal: {
            ondismiss: function () {
              console.log('Razorpay modal closed by user');
            },
          },
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      } catch (err: any) {
        console.error(err);
        triggerToast(`Razorpay checkout initialization error: ${err.message}. Try Sandbox mode.`, 'error');
      }
    }
  };

  const handleSimulatedPaymentComplete = (success: boolean, details: { paymentId: string; method: string }) => {
    setShowGateway(null);
    if (!showGateway) return;

    const newTx: PaymentRecord = {
      id: 'tx_sim_' + Math.random().toString(36).substr(2, 9).toUpperCase(),
      planId: showGateway.id,
      planName: showGateway.name,
      amount: showGateway.price,
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      status: success ? 'SUCCESS' : 'FAILED',
      method: details.method,
      date: new Date().toLocaleString(),
      paymentId: details.paymentId,
      gatewayType: 'SIMULATION',
    };

    updateTransactions(newTx);

    if (success) {
      setActivePlanId(showGateway.id);
      localStorage.setItem(STORAGE_KEYS.ACTIVE_PLAN, showGateway.id);
      setTab('portal'); // Auto open portal so they see unlocked benefits immediately!
    }
  };

  const activePlan = DEFAULT_PLANS.find((p) => p.id === activePlanId);

  return (
    <div className="min-h-screen bg-[#f5f7fa] flex flex-col font-sans relative pb-16" id="app-root-container">
      {/* Toast Alert Banner */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-5 left-1/2 -translate-x-1/2 z-[100] max-w-sm w-full px-4"
          >
            <div className={`rounded-2xl p-4 shadow-xl border flex items-center space-x-3 ${
              toast.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
              toast.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' :
              toast.type === 'refused' ? 'bg-amber-50 border-amber-200 text-amber-800' :
              'bg-blue-50 border-blue-200 text-blue-800'
            }`}>
              <span className="shrink-0 font-bold text-lg">
                {toast.type === 'success' ? '✓' : '⚠'}
              </span>
              <p className="text-xs font-bold leading-snug">{toast.message}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Orange Premium Header directly matching specification prompt */}
      <header className="bg-[#ff6b00] text-white py-6 px-4 text-center shadow-md relative" id="main-app-header">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight select-none">
          Premium Membership India 🇮🇳
        </h1>
        <p className="text-sm text-orange-100 font-medium mt-1">
          Secure Payments Portals • High-fidelity Sandbox Gateway
        </p>

        {activePlan && (
          <div className="absolute right-4 bottom-4 hidden md:flex items-center space-x-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full py-1.5 px-3.5 border border-white/20 text-xs font-bold transition-all">
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            <span>Active Tier: {activePlan.name}</span>
          </div>
        )}
      </header>

      {/* Action Navigation Tabs */}
      <div className="max-w-7xl mx-auto w-full px-4 pt-8">
        <div className="flex space-x-2 border-b border-slate-200/60 pb-3" id="navigation-tabs-container">
          <button
            type="button"
            onClick={() => setTab('checkout')}
            className={`px-4 py-2 text-sm font-bold rounded-lg transition-all cursor-pointer flex items-center space-x-2 ${
              tab === 'checkout'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-700 bg-slate-100/50 hover:bg-slate-100'
            }`}
          >
            <span>Pricing Plans & Checkout</span>
          </button>
          
          <button
            type="button"
            onClick={() => setTab('portal')}
            className={`px-4 py-2 text-sm font-bold rounded-lg transition-all cursor-pointer flex items-center space-x-2 relative ${
              tab === 'portal'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-700 bg-slate-100/50 hover:bg-slate-100'
            }`}
          >
            <span>Unlocked Member Area</span>
            {activePlan && (
              <span className="absolute -top-1.5 -right-1.5 bg-emerald-500 text-[9px] text-white rounded-full px-1.5 h-4 inline-flex items-center font-bold animate-bounce">
                Active
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Main Panel Content */}
      <main className="max-w-7xl mx-auto w-full px-4 py-4 flex-grow">
        <AnimatePresence mode="wait">
          {tab === 'checkout' ? (
            <motion.div
              key="checkout-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-10"
            >
              {/* Displaying Current Active Membership Status if subscribed */}
              {activePlan && (
                <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-3xl p-6 md:p-8 text-white shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden" id="active-subscription-banner">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full pointer-events-none transform translate-x-12 -translate-y-12" />
                  <div className="space-y-2">
                    <span className="bg-white/20 text-white uppercase font-extrabold text-[10px] tracking-wider px-2.5 py-1 rounded-full border border-white/20 inline-flex items-center gap-1.5">
                      <UserCheck className="h-3 w-3" />
                      MEMBERSHIP ENABLED
                    </span>
                    <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                      You are a premium <strong className="underline decoration-teal-300">{activePlan.name}</strong> subscriber!
                    </h2>
                    <p className="text-teal-50 text-xs">
                      All privileges unlocked securely. Test checkout settings panel to clear active premium state.
                    </p>
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setTab('portal')}
                      className="bg-white text-emerald-800 font-extrabold text-xs px-5 py-3 rounded-2xl hover:bg-teal-50 transition-all cursor-pointer shadow-sm active:scale-95"
                    >
                      Enter Member Portal
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelSubscription}
                      className="bg-emerald-700/60 hover:bg-emerald-700/80 text-teal-100 font-bold text-xs px-4 py-3 rounded-2xl transition-all cursor-pointer active:scale-95 border border-emerald-500/10"
                    >
                      Cancel Membership
                    </button>
                  </div>
                </div>
              )}

              {/* Plans Grid Section matching user screenshot closely */}
              <div className="space-y-4">
                <div className="text-center max-w-2xl mx-auto">
                  <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">Select Premium Subscription</h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Choose the perfect tier that covers download capacity, special priorities, and core member portals.
                  </p>
                </div>

                <div className="flex flex-wrap gap-8 justify-center items-stretch" id="pricing-plans-grid">
                  {DEFAULT_PLANS.map((plan) => (
                    <PlanCard
                      key={plan.id}
                      plan={plan}
                      onBuyNow={handlePurchase}
                      isActive={activePlanId === plan.id}
                    />
                  ))}
                </div>
              </div>

              {/* Settings & Logs Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-6 border-t border-slate-200/50">
                <div className="flex justify-center">
                  <CheckoutSettings customer={customer} onUpdate={handleUpdateCustomer} />
                </div>
                <div className="flex justify-center">
                  <TransactionHistory transactions={transactions} onClear={handleClearTransactions} />
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="portal-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-8"
            >
              {activePlan ? (
                <div className="max-w-4xl mx-auto space-y-6">
                  {/* Dashboard header for active subscribers */}
                  <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                          PRO GATEWAY APPROVED
                        </span>
                        <span className="text-xs text-slate-400 font-semibold">• Active account</span>
                      </div>
                      <h2 className="text-2xl font-extrabold text-slate-800">Welcome, {customer.name || 'Member'}</h2>
                      <p className="text-xs text-slate-400">Registered with {customer.email || 'customer@example.com'}</p>
                    </div>

                    <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100/80 flex items-center gap-3">
                      <div className="h-10 w-10 bg-orange-100 text-[#ff6b00] rounded-xl flex items-center justify-center font-extrabold text-sm shadow-sm shrink-0">
                        IN
                      </div>
                      <div>
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Plan Class</div>
                        <div className="text-sm font-bold text-slate-800">{activePlan.name}</div>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Dynamic Benefits Dashboard */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Feature 1 - Premium Download Content */}
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="h-10 w-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                          <Download className="h-5 w-5" />
                        </div>
                        <h3 className="font-extrabold text-slate-800">Media Downloads</h3>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          Premium source kits, vectors, code blocks, templates and interactive high-res templates can be pulled down instantly.
                        </p>
                      </div>

                      <div className="mt-4 pt-4 border-t border-slate-50">
                        {activePlanId === 'silver' ? (
                          <div className="text-xs text-slate-400 flex items-center gap-1.5">
                            <AlertCircle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                            <span>Upgrade to Gold to download resources.</span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => triggerToast(`Initiating download zip container for ${activePlan.name} templates!`, 'success')}
                            className="w-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs py-2 px-3 rounded-xl transition-colors cursor-pointer text-center"
                          >
                            Download Asset Pack v2.1
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Feature 2 - VIP Direct Priority Support */}
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="h-10 w-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                          <Mail className="h-5 w-5" />
                        </div>
                        <h3 className="font-extrabold text-slate-800">Priority Help Desk</h3>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          Your active tokens entitle you to priority processing with turnaround times of less than 2 hours. High tier VIP tickets prioritised first.
                        </p>
                      </div>

                      <div className="mt-4 pt-4 border-t border-slate-50">
                        <a
                          href={`mailto:support@premiummembership.in?subject=VIP%20Priority%20Client%20-${customer.name}`}
                          className="w-full bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs py-2 px-3 rounded-xl transition-colors cursor-pointer text-center block"
                        >
                          Email VIP Support Desk
                        </a>
                      </div>
                    </div>

                    {/* Feature 3 - Interactive Premium Content Area */}
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="h-10 w-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
                          <Sparkles className="h-5 w-5" />
                        </div>
                        <h3 className="font-extrabold text-slate-800">Secret Token Key</h3>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          Secure workspace token generation corresponding to your purchase plan details, valid for custom integrations.
                        </p>
                      </div>

                      <div className="mt-4 pt-4 border-t border-slate-50 flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold bg-slate-100 px-2.5 py-1.5 rounded text-slate-600">
                          TOK_SEC_{activePlanId?.toUpperCase()}_928X
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(`TOK_SEC_${activePlanId?.toUpperCase()}_928X`);
                            triggerToast('Copied secure token to your clipboard!', 'success');
                          }}
                          className="hover:text-amber-700 text-amber-600 font-bold text-xs py-1 px-2 cursor-pointer transition-colors"
                        >
                          Copy
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Active content block */}
                  <div className="bg-[#ff6b00]/5 rounded-3xl p-6 md:p-8 border border-orange-500/10 space-y-4">
                    <h3 className="text-lg font-extrabold text-slate-800 flex items-center gap-1.5">
                      <Star className="h-5 w-5 text-orange-600 fill-orange-100" />
                      Exclusive Premium Resource Hub
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      You currently hold full permissions to access premium member databases, server instances and media dashboards associated with the Indian Regional Gateway. Below are dynamic client portals configured for your level.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      <div className="bg-white p-4 rounded-2xl border border-slate-100/80 space-y-2 hover:shadow-sm transition-shadow">
                        <div className="text-xs font-extrabold text-slate-400">MODULE PRE-RELEASE</div>
                        <h4 className="text-sm font-bold text-slate-800">Web Dashboard API v3-BETA</h4>
                        <p className="text-[11px] text-slate-500">Includes direct webhook channels to capture Razorpay checkout triggers instantly.</p>
                        <button
                          onClick={() => triggerToast("Redirecting to API documentation sandbox link!", "info")}
                          className="text-xs text-orange-600 font-bold flex items-center gap-1 pt-1.5 cursor-pointer"
                        >
                          Access docs <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>

                      <div className="bg-white p-4 rounded-2xl border border-slate-100/80 space-y-2 hover:shadow-sm transition-shadow">
                        <div className="text-xs font-extrabold text-slate-400">COMPILER CORE</div>
                        <h4 className="text-sm font-bold text-slate-800">Premium Assets Storage Node</h4>
                        <p className="text-[11px] text-slate-500">Access point parameters for highly available storage nodes with global replication.</p>
                        <button
                          onClick={() => triggerToast("Connecting to secure Cloud storage bucket files dynamic node!", "info")}
                          className="text-xs text-orange-600 font-bold flex items-center gap-1 pt-1.5 cursor-pointer"
                        >
                          Connect node <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="max-w-md mx-auto text-center py-16 px-4 bg-white rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center justify-center space-y-4">
                  <div className="h-16 w-16 bg-orange-100 rounded-full flex items-center justify-center text-[#ff6b00] animate-bounce">
                    <Star className="h-8 w-8" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-extrabold text-slate-800 text-lg">Premium Membership Inactive</h3>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                      You must purchase one of the pricing plans (Silver, Gold, or Platinum) to check content on the exclusive dashboards area.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab('checkout')}
                    className="bg-[#ff6b00] hover:bg-orange-650 text-white font-extrabold text-xs px-6 py-3 rounded-2xl shadow-sm hover:shadow-md transition-shadow active:scale-95 cursor-pointer"
                  >
                    View Pricing Plans & Get Started
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Render the high fidelity Mock Payment Gateway checkout simulator */}
      <AnimatePresence>
        {showGateway && (
          <MockGateway
            plan={showGateway}
            customer={customer}
            onClose={() => setShowGateway(null)}
            onPaymentComplete={handleSimulatedPaymentComplete}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
