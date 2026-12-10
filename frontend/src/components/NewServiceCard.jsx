import React from 'react';
import { useOrder } from '../context/OrderContext';
import { toast } from 'react-toastify';
import { FaMinus, FaPlus, FaTshirt, FaBolt, FaInfo, FaCrown } from 'react-icons/fa';
import { toCartItem } from '../utils/serviceCatalog';
import { getServicePassCoverage } from '../services/subscriptionService';

const NewServiceCard = ({ service, serviceMode = 'regular', onShowInfo, activeSubscription = null }) => {
  const { cart, addToCart, updateQuantity, removeFromCart, clearCart } = useOrder();

  const currentPrice = service.price;
  const originalPrice = service.original || currentPrice;
  const discount =
    originalPrice && originalPrice > currentPrice
      ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
      : 0;

  const cartItem = cart.find((item) => item.id === service.id);
  const quantity = cartItem ? cartItem.quantity : 0;
  const isInstant = serviceMode === 'instant';
  const passCover = getServicePassCoverage(service, activeSubscription, cart, serviceMode);
  const coveredFreeNow = passCover.eligible && passCover.remainingAfterCart > 0;

  const handleAddToCart = () => {
    if (window.fbq) {
      window.fbq('track', 'AddToCart', { currency: 'INR', value: currentPrice });
    }

    const result = addToCart(toCartItem(service), 1, serviceMode);

    if (result?.conflict) {
      const lockedLabel = result.currentMode === 'instant' ? 'Andes Instant' : 'Regular Service';
      toast.warn(
        ({ closeToast }) => (
          <div className="space-y-2">
            <p className="font-semibold text-sm text-[#0B2545]">Switch service mode?</p>
            <p className="text-xs text-slate-600">
              Your cart currently has <strong>{lockedLabel}</strong> items. Clear it to add this item.
            </p>
            <button
              type="button"
              onClick={() => {
                clearCart();
                closeToast();
                toast.success('Cart cleared. You can now add items in the new mode.');
              }}
              className="w-full bg-brand text-white text-xs font-semibold py-2 rounded-lg"
            >
              Clear cart &amp; switch
            </button>
          </div>
        ),
        { autoClose: 6000, closeOnClick: false }
      );
      return;
    }

    toast.success(`${service.displayName} added to cart`, { autoClose: 1200 });
  };

  return (
    <div
      className={`group bg-[#F7F8FA] sm:bg-white rounded-2xl border transition-all duration-200 p-3 sm:p-3.5 flex items-center gap-3 sm:gap-3.5 ${
        quantity > 0
          ? 'border-[#0A6FD8]/50 bg-[#F4F9FF] ring-1 ring-[#0A6FD8]/15'
          : 'border-slate-200/80 hover:border-[#0A6FD8]/35 hover:shadow-[0_8px_24px_rgba(8,27,51,0.06)]'
      }`}
    >
      {/* Crisp Square Thumbnail */}
      <div className="w-[72px] h-[72px] sm:w-20 sm:h-20 shrink-0 rounded-xl relative bg-white border border-slate-100 flex items-center justify-center overflow-hidden">
        {service.image ? (
          <img
            src={service.image}
            alt={service.displayName}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <FaTshirt className="text-xl text-slate-300" />
        )}

        {discount > 0 && (
          <span className="absolute top-1 left-1 bg-emerald-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md shadow-xs">
            -{discount}%
          </span>
        )}
      </div>

      {/* Content + Price + Action */}
      <div className="flex-1 min-w-0 flex flex-col justify-between gap-1.5 sm:gap-2">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display font-bold text-[14px] sm:text-[15px] text-[#081B33] leading-snug line-clamp-2">
              {service.displayName}
            </h3>
            <div className="flex items-center gap-1.5 shrink-0">
              {isInstant && (
                <span className="bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                  <FaBolt size={8} /> 4h
                </span>
              )}
              {onShowInfo && (
                <button
                  type="button"
                  onClick={() => onShowInfo(service)}
                  title="What to expect & what's not included"
                  aria-label={`What's included in ${service.displayName}`}
                  className="w-6 h-6 rounded-full bg-[#EDF5FD] hover:bg-[#0A6FD8] text-[#0A6FD8] hover:text-white flex items-center justify-center transition-colors shrink-0"
                >
                  <FaInfo size={9} />
                </button>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <p className="text-[11px] sm:text-xs text-[#64748B] truncate">
              {service.isSpecialKgService
                ? 'Weighed at doorstep · min 1 kg'
                : `Per ${service.unit}`}
            </p>
            {onShowInfo && (
              <button
                type="button"
                onClick={() => onShowInfo(service)}
                className="text-[11px] font-semibold text-[#0A6FD8] hover:underline shrink-0"
              >
                What&apos;s included
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="min-w-0">
            <div className="flex items-baseline gap-1 flex-wrap">
              {coveredFreeNow ? (
                <>
                  <span className="font-display font-extrabold text-[15px] sm:text-base text-emerald-700 tabular-nums">
                    ₹0
                  </span>
                  <span className="text-[11px] text-slate-400 line-through tabular-nums">
                    ₹{currentPrice}/{service.unit}
                  </span>
                </>
              ) : (
                <>
                  <span className="font-display font-extrabold text-[15px] sm:text-base text-[#081B33] tabular-nums">
                    ₹{currentPrice}
                  </span>
                  <span className="text-[11px] font-medium text-[#64748B]">/{service.unit}</span>
                  {originalPrice > currentPrice && (
                    <span className="text-[11px] text-slate-400 line-through tabular-nums">
                      ₹{originalPrice}
                    </span>
                  )}
                </>
              )}
            </div>
            {passCover.eligible && (
              <p className="text-[10px] font-semibold text-emerald-700 inline-flex items-center gap-1 mt-0.5">
                <FaCrown size={8} />
                <span>
                  {coveredFreeNow
                    ? `Included in pass (${passCover.remainingAfterCart} left)`
                    : `Pass limit in bag · extra at ₹${currentPrice}`}
                </span>
              </p>
            )}
          </div>

          {quantity > 0 ? (
            <div className="inline-flex items-center rounded-full bg-[#081B33] text-white h-8 sm:h-9 px-1 shadow-xs">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() =>
                  quantity > 1
                    ? updateQuantity(service.id, quantity - 1)
                    : removeFromCart(service.id)
                }
                className="w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center hover:bg-white/15 transition-colors"
              >
                <FaMinus size={9} />
              </button>
              <span className="w-6 text-center font-bold text-xs tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => updateQuantity(service.id, quantity + 1)}
                className="w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center hover:bg-white/15 transition-colors"
              >
                <FaPlus size={9} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAddToCart}
              className="inline-flex items-center gap-1.5 px-3.5 h-8 sm:h-9 rounded-full bg-[#081B33] hover:bg-[#0A6FD8] text-white font-semibold text-xs transition-colors active:scale-[0.97]"
            >
              <FaPlus size={9} />
              <span>Add</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default NewServiceCard;
