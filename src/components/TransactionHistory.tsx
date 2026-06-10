import React from 'react';
import { PaymentRecord } from '../types';
import { History, CheckCircle, XCircle, Clock, ShieldAlert, CreditCard, RotateCcw } from 'lucide-react';

interface TransactionHistoryProps {
  transactions: PaymentRecord[];
  onClear: () => void;
}

export const TransactionHistory: React.FC<TransactionHistoryProps> = ({ transactions, onClear }) => {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-md border border-slate-100 max-w-xl w-full" id="transaction-history-card">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
        <div className="flex items-center space-x-2">
          <History className="h-5 w-5 text-orange-600" />
          <h3 className="font-bold text-slate-800 text-lg leading-tight">Payment Logs</h3>
        </div>
        
        {transactions.length > 0 && (
          <button
            type="button"
            id="clear-logs-btn"
            onClick={onClear}
            className="text-xs hover:text-red-600 transition-colors flex items-center gap-1 bg-slate-50 hover:bg-red-50 text-slate-500 font-medium px-2.5 py-1.5 rounded-lg border border-slate-100 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            Clear logs
          </button>
        )}
      </div>

      {transactions.length === 0 ? (
        <div className="text-center py-8 px-4 flex flex-col items-center justify-center">
          <Clock className="h-10 w-10 text-slate-300 mb-2 animate-pulse" />
          <p className="text-sm font-semibold text-slate-600">No transactions recorded yet</p>
          <p className="text-xs text-slate-400 mt-1 max-w-[280px]">
            Ready payments will populate here. Launch a client checkout or simulator of Silver/Gold/Platinum plans above to log purchases.
          </p>
        </div>
      ) : (
        <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
          {transactions.slice().reverse().map((tx) => (
            <div
              key={tx.id}
              className="bg-slate-50 rounded-xl p-4 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm"
              id={`payment-row-${tx.id}`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-800">{tx.planName}</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] bg-orange-100 text-orange-850 font-bold">
                    ₹{tx.amount}
                  </span>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    tx.gatewayType === 'LIVE_RAZORPAY' 
                      ? 'bg-blue-50 text-blue-700 border border-blue-100'
                      : 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                  }`}>
                    {tx.gatewayType === 'LIVE_RAZORPAY' ? 'LIVE' : 'SIMULATOR'}
                  </span>
                </div>
                <div className="text-xs text-slate-500 font-mono tracking-tight">
                  ID: <span className="text-slate-700 font-semibold">{tx.paymentId}</span>
                </div>
                <div className="text-xs text-slate-400 flex flex-wrap gap-x-2 gap-y-0.5 pt-0.5">
                  <span>Name: <strong className="text-slate-600">{tx.customerName}</strong></span>
                  <span>•</span>
                  <span>Email: <strong className="text-slate-600">{tx.customerEmail}</strong></span>
                </div>
                <div className="text-[10px] text-slate-400 font-medium">
                  Processed on: {tx.date}
                </div>
              </div>

              <div className="flex sm:flex-col items-start sm:items-end justify-between sm:justify-center border-t sm:border-t-0 border-slate-200/60 pt-2 sm:pt-0">
                <span className="text-xs font-semibold text-slate-500 block sm:hidden">Status:</span>
                {tx.status === 'SUCCESS' ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 rounded-full px-2.5 py-1 border border-emerald-100">
                    <CheckCircle className="h-3 w-3" /> Successfully Paid
                  </span>
                ) : tx.status === 'FAILED' ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 bg-rose-50 rounded-full px-2.5 py-1 border border-rose-100">
                    <XCircle className="h-3 w-3" /> Payment Failed
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 rounded-full px-2.5 py-1 border border-amber-100">
                    <Clock className="h-3 w-3" /> Pending
                  </span>
                )}
                
                {tx.method && (
                  <span className="text-[11px] text-slate-500 mt-1 flex items-center gap-1 font-medium bg-white px-2 py-0.5 rounded border border-slate-100">
                    <CreditCard className="h-3 w-3 text-slate-400" /> {tx.method}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
