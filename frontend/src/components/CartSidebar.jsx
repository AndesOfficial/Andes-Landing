import React from 'react';
import { useOrder } from '../context/OrderContext';
import { Link } from 'react-router-dom';
import {
  FaShoppingBag,
  FaTrash,
  FaArrowRight,
  FaMinus,
  FaPlus,
  FaBolt,
  FaCheckCircle,
  FaTruck,
  FaCrown,
} from 'react-icons/fa';

const CartSidebar = ({
  freeDeliveryThreshold = 149,
  activeSubscription = null,
  planCover = null,
  passUpsell = null,
}) => {
  const { cart, cartMode, totalItems, totalPrice, removeFromCart, updateQuantity } = useOrder();

  const freeDeliveryMin = Math.max(0, Number(freeDeliveryThreshold || 149));
  const passDiscount = Number(planCover?.estimatedCoverAmount || 0);
  const netSubtotal = Math.max(0, totalPrice - passDiscount);
  const freeDeliveryUnlocked = Boolean(planCover?.usesPlan) || totalPrice >= freeDeliveryMin;
  const remainingForFree = freeDeliveryUnlocked ? 0 : Math.max(0, freeDeliveryMin - totalPrice);
  const progressPct = freeDeliveryUnlocked
    ? 100
    : freeDeliveryMin > 0
    ? Math.min(100, (totalPrice / freeDeliveryMin) * 100)
    : 100;

  if (totalItems === 0) {
    return (
      <div className="bg-white rounded-3xl border border-[#E5E1D8] shadow-[0_8px_30px_rgba(8,27,51,0.04)] p-6 sticky top-[148px]">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-base font-extrabold text-[#0B2545]">Your bag</h3>
          <span className="text-xs font-semibold text-slate-400">0 items</span>
        </div>
        <div className="text-center py-8 px-2">
          <div className="bg-[#F4F8FD] rounded-2xl w-14 h-14 mx-auto mb-3.5 flex items-center justify-center text-brand/40">
            <FaShoppingBag size={20} />
          </div>
          <p className="text-sm font-bold text-[#0B2545]">Start building your bag</p>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Add per-kg wash loads or per-piece garments. Free pickup &amp; delivery on orders ₹{freeDeliveryMin}+.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-[#E5E1D8] shadow-[0_12px_32px_rgba(8,27,51,0.07)] p-5 sticky top-[148px]">
      <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <h3 className="font-display text-base font-extrabold text-[#0B2545]">Your bag</h3>
          <span className="text-xs font-bold bg-[#EEF7FF] text-brand px-2 py-0.5 rounded-full">
            {totalItems}
          </span>
        </div>
        {cartMode === 'instant' ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
            <FaBolt size={9} /> 4h Instant
          </span>
        ) : (
          <span className="text-[11px] font-semibold text-slate-500">24h Standard</span>
        )}
      </div>

      {/* Free Delivery Progress Bar */}
      <div className="mt-3.5 p-3 rounded-xl bg-[#F8FBFF] border border-slate-100 space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold">
          {remainingForFree === 0 ? (
            <>
              <FaCheckCircle className="text-emerald-600 shrink-0" size={12} />
              <span className="text-emerald-800">Free doorstep pickup &amp; delivery unlocked!</span>
            </>
          ) : (
            <>
              <FaTruck className="text-brand shrink-0" size={12} />
              <span className="text-slate-700">
                Add <strong className="text-[#0B2545]">₹{Math.ceil(remainingForFree)}</strong> more for free pickup
              </span>
            </>
          )}
        </div>
        <div className="h-1.5 w-full bg-slate-200/80 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              remainingForFree === 0 ? 'bg-emerald-500' : 'bg-brand'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Cart Items */}
      <div className="mt-4 space-y-3 max-h-[340px] overflow-y-auto pr-1">
        {cart.map((item) => {
          const breakdown = planCover?.lineBreakdown?.[item.id];
          const lineNet = breakdown ? breakdown.extraAmount : item.price * item.quantity;
          return (
            <div
              key={item.id}
              className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100 last:border-0 last:pb-0"
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[#0B2545] truncate">
                  {item.displayName || item.name}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  ₹{item.price}/{item.unit}
                  {breakdown?.coveredQty > 0 && (
                    <span className="ml-1.5 text-[11px] font-semibold text-emerald-700">
                      · {breakdown.coveredQty} covered
                      {breakdown.extraQty > 0 ? `, ${breakdown.extraQty} extra` : ''}
                    </span>
                  )}
                </p>
                <div className="inline-flex items-center gap-2 mt-2 bg-slate-50 border border-slate-200 rounded-lg px-1.5 py-0.5">
                  <button
                    type="button"
                    aria-label="Decrease"
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="p-1 text-slate-500 hover:text-brand"
                  >
                    <FaMinus size={9} />
                  </button>
                  <span className="text-xs font-bold text-[#0B2545] w-4 text-center tabular-nums">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase"
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="p-1 text-slate-500 hover:text-brand"
                  >
                    <FaPlus size={9} />
                  </button>
                </div>
              </div>

              <div className="flex flex-col items-end gap-2 shrink-0">
                <div className="text-right">
                  <span
                    className={`text-sm font-extrabold tabular-nums ${
                      lineNet === 0 ? 'text-emerald-700' : 'text-[#0B2545]'
                    }`}
                  >
                    ₹{lineNet.toFixed(0)}
                  </span>
                  {breakdown?.coveredAmount > 0 && (
                    <span className="block text-[10px] text-slate-400 line-through tabular-nums">
                      ₹{(item.price * item.quantity).toFixed(0)}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => removeFromCart(item.id)}
                  className="text-slate-300 hover:text-red-500 transition-colors p-1"
                  aria-label="Remove item"
                >
                  <FaTrash size={11} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Smart Pass Savings Upsell for non-subscribers */}
      {!activeSubscription?.active && passUpsell && (
        <div className="mt-4 p-3 rounded-xl bg-[#07172C] text-white space-y-1.5">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#7CC4FF]">
            <FaCrown size={9} />
            <span>Save with {passUpsell.plan.label}</span>
          </div>
          <p className="text-xs font-semibold leading-snug">
            {passUpsell.immediateSavings > 0
              ? `Save ₹${Math.round(passUpsell.immediateSavings)} right away with ${passUpsell.plan.label} (₹${passUpsell.plan.price}/mo)`
              : `₹${Math.round(passUpsell.coveredNow)} of this bag is covered under ${passUpsell.plan.label} (₹${passUpsell.plan.price}/mo)`}
          </p>
          <Link
            to="/dashboard/subscriptions"
            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#7CC4FF] hover:text-white transition-colors"
          >
            <span>Explore passes</span>
            <FaArrowRight size={9} />
          </Link>
        </div>
      )}

      {/* Subtotal + Checkout */}
      <div className="border-t border-slate-100 mt-4 pt-4 space-y-3">
        {passDiscount > 0 && (
          <div className="flex justify-between items-center text-xs font-semibold text-emerald-700">
            <span className="inline-flex items-center gap-1">
              <FaCrown size={10} />
              <span>{activeSubscription?.label || 'Pass'} cover</span>
            </span>
            <span className="tabular-nums">-₹{passDiscount.toFixed(0)}</span>
          </div>
        )}
        <div className="flex justify-between items-baseline">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Estimated subtotal
          </span>
          <span className="font-display text-xl font-extrabold text-[#0B2545] tabular-nums">
            ₹{netSubtotal.toFixed(0)}
          </span>
        </div>

        <Link
          to="/order"
          className="inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-full bg-[#0A6FD8] hover:bg-[#0859B0] text-white font-semibold text-sm transition-colors shadow-[0_6px_18px_rgba(10,111,216,0.22)]"
        >
          <span>Schedule pickup</span>
          <FaArrowRight size={11} />
        </Link>
      </div>
    </div>
  );
};

export default CartSidebar;
