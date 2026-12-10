import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaArrowRight, FaCheckCircle, FaCrown, FaGift } from 'react-icons/fa';
import { fetchSubscriptionPlans } from '../services/subscriptionService';

const MonthlyPassesSpotlight = ({ compact = false }) => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    fetchSubscriptionPlans()
      .then((res) => {
        if (alive) setPlans((res.regular || []).slice(0, 3));
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  if (!loading && plans.length === 0) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider font-bold text-[#0A6FD8]">
            <FaCrown size={10} />
            <span>Andes Monthly Passes</span>
          </div>
          <h2
            className={`font-display font-extrabold text-[#081B33] tracking-[-0.035em] leading-[1.08] ${
              compact ? 'text-xl sm:text-2xl' : 'text-3xl sm:text-4xl'
            }`}
          >
            Pay less every month. Ironing comes as a bonus.
          </h2>
          <p className="text-sm text-[#526071] leading-relaxed">
            Prepaid 30-day passes auto-apply ₹0 at checkout across web and app, with free doorstep pickup and zero surprises.
          </p>
        </div>

        <Link
          to="/dashboard/subscriptions"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#081B33] hover:bg-[#0A6FD8] text-white text-xs sm:text-sm font-semibold transition-colors self-start sm:self-auto shrink-0"
        >
          <span>Compare all passes</span>
          <FaArrowRight size={11} />
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-pulse">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-56 rounded-3xl bg-white border border-[#E5E1D8]" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {plans.map((plan, idx) => {
            const featured = idx === 1 || String(plan.badge || '').toLowerCase().includes('favourite');
            const savePct =
              plan.originalPrice > plan.price
                ? Math.round(((plan.originalPrice - plan.price) / plan.originalPrice) * 100)
                : 0;
            return (
              <div
                key={plan.id}
                className={`rounded-3xl border p-5 sm:p-6 flex flex-col justify-between gap-5 transition-all ${
                  featured
                    ? 'bg-[#07172C] text-white border-[#07172C] shadow-[0_18px_40px_-14px_rgba(8,27,51,0.3)]'
                    : 'bg-white text-[#081B33] border-[#E5E1D8] hover:border-[#0A6FD8]/40'
                }`}
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                        featured
                          ? 'bg-white/10 text-[#7CC4FF]'
                          : 'bg-[#EDF5FD] text-[#0A6FD8]'
                      }`}
                    >
                      {plan.validityDays} days
                    </span>
                    {savePct > 0 && (
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                          featured
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        Save {savePct}%
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-display text-lg sm:text-xl font-extrabold tracking-[-0.02em]">
                      {plan.label}
                    </h3>
                    <p
                      className={`text-xs mt-0.5 leading-relaxed ${
                        featured ? 'text-slate-300' : 'text-[#526071]'
                      }`}
                    >
                      {plan.subtitle}
                    </p>
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-3xl font-extrabold tabular-nums">
                      ₹{plan.price}
                    </span>
                    {plan.originalPrice > plan.price && (
                      <span
                        className={`text-sm line-through tabular-nums ${
                          featured ? 'text-slate-400' : 'text-slate-400'
                        }`}
                      >
                        ₹{plan.originalPrice}
                      </span>
                    )}
                    <span className={`text-xs ${featured ? 'text-slate-300' : 'text-[#64748B]'}`}>
                      / {plan.validityDays}d
                    </span>
                  </div>

                  <ul
                    className={`space-y-2 pt-3 border-t text-xs ${
                      featured ? 'border-white/10 text-slate-200' : 'border-slate-100 text-[#475569]'
                    }`}
                  >
                    {plan.kg > 0 && (
                      <li className="flex items-center gap-2">
                        <FaCheckCircle
                          size={11}
                          className={featured ? 'text-[#7CC4FF] shrink-0' : 'text-emerald-600 shrink-0'}
                        />
                        <span>
                          {plan.kg} kg {plan.kgService === 'wash_fold' ? 'Wash & Fold' : 'Wash & Iron'}
                        </span>
                      </li>
                    )}
                    {plan.pieces?.dry_cleaning > 0 && (
                      <li className="flex items-center gap-2">
                        <FaCheckCircle
                          size={11}
                          className={featured ? 'text-[#7CC4FF] shrink-0' : 'text-emerald-600 shrink-0'}
                        />
                        <span>{plan.pieces.dry_cleaning} dry cleaning pieces</span>
                      </li>
                    )}
                    <li className="flex items-center gap-2">
                      <FaCheckCircle
                        size={11}
                        className={featured ? 'text-[#7CC4FF] shrink-0' : 'text-emerald-600 shrink-0'}
                      />
                      <span>Free doorstep pickup &amp; drop</span>
                    </li>
                  </ul>

                  {plan.pieces?.iron > 0 && (
                    <div
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold ${
                        featured
                          ? 'bg-amber-400/15 border border-amber-300/30 text-amber-200'
                          : 'bg-amber-50 border border-amber-200/80 text-amber-950'
                      }`}
                    >
                      <FaGift size={11} className="shrink-0" />
                      <span>Bonus: {plan.pieces.iron} ironing pieces included</span>
                    </div>
                  )}
                </div>

                <Link
                  to="/dashboard/subscriptions"
                  className={`inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-full text-xs font-bold transition-colors ${
                    featured
                      ? 'bg-white text-[#081B33] hover:bg-[#EAF4FF]'
                      : 'bg-[#F6F4EF] hover:bg-[#081B33] text-[#081B33] hover:text-white'
                  }`}
                >
                  <span>Choose {plan.label}</span>
                  <FaArrowRight size={10} />
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MonthlyPassesSpotlight;
