import React from 'react';
import { Plan } from '../types';
import { Check, Star, Zap, Flame } from 'lucide-react';
import { motion } from 'motion/react';

interface PlanCardProps {
  plan: Plan;
  onBuyNow: (plan: Plan) => void;
  isActive: boolean;
}

export const PlanCard: React.FC<PlanCardProps> = ({ plan, onBuyNow, isActive }) => {
  // Select distinct header icons and secondary themes for extra visual delight
  const getBadgeIcon = () => {
    switch (plan.id) {
      case 'silver':
        return <Star className="h-5 w-5 text-slate-400 fill-slate-100" />;
      case 'gold':
        return <Zap className="h-5 w-5 text-amber-500 fill-amber-100" />;
      case 'platinum':
        return <Flame className="h-5 w-5 text-orange-500 fill-orange-100 animate-pulse" />;
      default:
        return null;
    }
  };

  const getThemeClasses = () => {
    switch (plan.id) {
      case 'gold':
        return {
          border: 'border-orange-500/30 shadow-orange-500/5 ring-4 ring-orange-500/5',
          priceColor: 'text-[#ff6b00]',
          badgeText: 'bg-orange-100 text-orange-850 font-extrabold text-xs px-2.5 py-1 rounded-full',
          badgeLabel: 'POPULAR'
        };
      case 'platinum':
        return {
          border: 'border-indigo-500/35 shadow-indigo-500/5 ring-4 ring-indigo-500/5',
          priceColor: 'text-[#ff6b00]',
          badgeText: 'bg-indigo-100 text-indigo-850 font-extrabold text-xs px-2.5 py-1 rounded-full',
          badgeLabel: 'BEST VALUE'
        };
      default:
        return {
          border: 'border-slate-200/80 shadow-slate-200/20',
          priceColor: 'text-[#ff6b00]',
          badgeText: 'bg-slate-100 text-slate-700 font-extrabold text-xs px-2.5 py-1 rounded-full',
          badgeLabel: 'BASIC'
        };
    }
  };

  const { border, priceColor, badgeText, badgeLabel } = getThemeClasses();

  return (
    <motion.div
      whileHover={{ y: -8, scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className={`bg-white rounded-3xl p-8 border ${border} transition-colors flex flex-col justify-between w-full max-w-[340px] relative overflow-hidden`}
      id={`plan-card-${plan.id}`}
      style={{ boxShadow: '0 10px 30px -10px rgba(0,0,0,0.06)' }}
    >
      {/* Decorative gradient overlay */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-orange-500/5 to-transparent rounded-full pointer-events-none" />

      <div>
        <div className="flex justify-between items-center mb-5">
          <div className="flex items-center space-x-2">
            {getBadgeIcon()}
            <h2 className="text-xl font-bold text-slate-800 tracking-tight">{plan.name}</h2>
          </div>
          <span className={badgeText}>{badgeLabel}</span>
        </div>

        {/* Price Tag with orange text */}
        <div className="mb-6 pb-6 border-b border-slate-100/80">
          <div className={`text-4xl font-extrabold tracking-tight ${priceColor}`} id={`price-tag-${plan.id}`}>
            ₹{plan.price}
            <span className="text-sm font-medium text-slate-400">/month</span>
          </div>
        </div>

        {/* Custom checkmark bullets modeled directly off the screen shot */}
        <ul className="space-y-4 mb-8 text-slate-600 font-medium text-sm" id={`features-list-${plan.id}`}>
          {plan.features.map((feature, idx) => (
            <li key={idx} className="flex items-start space-x-3 text-slate-700">
              <span className="shrink-0 h-5 w-5 text-slate-400 inline-flex items-center justify-center font-bold">✔</span>
              <span className="leading-normal">{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-3">
        <button
          type="button"
          id={`buy-button-${plan.id}`}
          onClick={() => onBuyNow(plan)}
          className={`w-full py-3 px-6 rounded-2xl font-bold transition-all transform cursor-pointer flex items-center justify-center space-x-2 shadow-sm ${
            isActive
              ? 'bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed'
              : 'bg-[#28a745] text-white hover:bg-[#218838] hover:shadow-emerald-500/10 hover:shadow-lg active:scale-[0.98]'
          }`}
          disabled={isActive}
        >
          <span>{isActive ? 'Current Plan' : 'Buy Now'}</span>
        </button>
      </div>
    </motion.div>
  );
};
