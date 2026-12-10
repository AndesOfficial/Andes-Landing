import React, { useMemo, useState, useEffect } from 'react';
import { useOrder } from '../context/OrderContext';
import { toast } from 'react-toastify';
import { FaMinus, FaPlus, FaTshirt, FaInfo, FaCheck, FaCrown } from 'react-icons/fa';
import { toCartItem } from '../utils/serviceCatalog';
import { getServicePassCoverage } from '../services/subscriptionService';

const GroupedServiceCard = ({ group, serviceMode = 'regular', onShowInfo, activeSubscription = null }) => {
  const { cart, addToCart, updateQuantity, removeFromCart, clearCart } = useOrder();

  const hasDims = group.dimensions && group.dimensions.length > 1;
  const [selectedDim, setSelectedDim] = useState(() => group.dimensions?.[0] || null);

  useEffect(() => {
    if (hasDims && (!selectedDim || !group.dimensions.includes(selectedDim))) {
      setSelectedDim(group.dimensions[0]);
    }
  }, [group.dimensions, hasDims, selectedDim]);

  const visibleVariants = useMemo(() => {
    if (!hasDims || !selectedDim) return group.variants;
    return group.variants.filter((v) => v.dim === selectedDim);
  }, [group.variants, hasDims, selectedDim]);

  const [selectedVariantId, setSelectedVariantId] = useState(
    () => visibleVariants[0]?.service?.id || group.variants[0]?.service?.id
  );

  // Keep selected variant in sync when switching dimension (e.g. Single -> Double)
  useEffect(() => {
    if (!visibleVariants.some((v) => v.service.id === selectedVariantId)) {
      const currentOption = group.variants.find((v) => v.service.id === selectedVariantId)?.optionLabel;
      const sameOption = visibleVariants.find((v) => v.optionLabel === currentOption);
      setSelectedVariantId(sameOption?.service?.id || visibleVariants[0]?.service?.id || null);
    }
  }, [visibleVariants, selectedVariantId, group.variants]);

  const activeVariant =
    visibleVariants.find((v) => v.service.id === selectedVariantId) ||
    visibleVariants[0] ||
    group.variants[0];
  const service = activeVariant?.service;

  const cartQtyById = useMemo(() => {
    const map = {};
    cart.forEach((item) => {
      map[item.id] = item.quantity;
    });
    return map;
  }, [cart]);

  const totalGroupInCart = useMemo(
    () => group.variants.reduce((sum, v) => sum + (cartQtyById[v.service.id] || 0), 0),
    [group.variants, cartQtyById]
  );

  if (!service) return null;

  const currentPrice = service.price;
  const originalPrice = service.original || currentPrice;
  const quantity = cartQtyById[service.id] || 0;
  const displayImage = service.image || group.image;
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
      className={`group bg-[#F7F8FA] sm:bg-white rounded-2xl border transition-all duration-200 p-3.5 sm:p-4 flex flex-col justify-between gap-3 ${
        totalGroupInCart > 0
          ? 'border-[#0A6FD8]/50 bg-[#F4F9FF] ring-1 ring-[#0A6FD8]/15'
          : 'border-slate-200/80 hover:border-[#0A6FD8]/35 hover:shadow-[0_8px_24px_rgba(8,27,51,0.06)]'
      }`}
    >
      {/* Header Row: Single Crisp Thumbnail + Title + Info */}
      <div className="flex items-start gap-3">
        <div className="w-[68px] h-[68px] sm:w-[74px] sm:h-[74px] shrink-0 rounded-xl relative bg-white border border-slate-100 flex items-center justify-center overflow-hidden">
          {displayImage ? (
            <img
              src={displayImage}
              alt={group.title}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <FaTshirt className="text-xl text-slate-300" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-display font-bold text-[15px] sm:text-base text-[#081B33] leading-snug">
                  {group.title}
                </h3>
                {totalGroupInCart > 0 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0A6FD8] text-white text-[10px] font-bold tabular-nums">
                    <FaCheck size={7} /> {totalGroupInCart} in bag
                  </span>
                )}
              </div>
              <p className="text-[11px] sm:text-xs text-[#64748B] mt-0.5">
                From ₹{group.minPrice}/{group.unit} · {group.variants.length} options
              </p>
            </div>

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

          {onShowInfo && (
            <button
              type="button"
              onClick={() => onShowInfo(service)}
              className="mt-1 text-[11px] font-semibold text-[#0A6FD8] hover:underline"
            >
              What&apos;s included
            </button>
          )}
        </div>
      </div>

      {/* Variant Controls: Size/Weight Segmented Toggle + Care/Option Pills */}
      <div className="space-y-2.5 pt-2 border-t border-slate-100">
        {hasDims && (
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
              {group.dimLabel}
            </span>
            <div className="inline-flex bg-[#F6F4EF] p-0.5 rounded-full border border-[#E5E1D8]">
              {group.dimensions.map((dim) => {
                const active = selectedDim === dim;
                const dimCount = group.variants
                  .filter((v) => v.dim === dim)
                  .reduce((sum, v) => sum + (cartQtyById[v.service.id] || 0), 0);
                return (
                  <button
                    key={dim}
                    type="button"
                    onClick={() => setSelectedDim(dim)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all inline-flex items-center gap-1 ${
                      active
                        ? 'bg-[#081B33] text-white shadow-2xs'
                        : 'text-[#526071] hover:text-[#081B33]'
                    }`}
                  >
                    <span>{dim}</span>
                    {dimCount > 0 && (
                      <span
                        className={`text-[9px] font-bold px-1 rounded-full tabular-nums ${
                          active ? 'bg-white/20 text-white' : 'bg-[#0A6FD8]/15 text-[#0A6FD8]'
                        }`}
                      >
                        {dimCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-1.5">
          {visibleVariants.map((variant) => {
            const active = variant.service.id === service.id;
            const vQty = cartQtyById[variant.service.id] || 0;
            return (
              <button
                key={variant.service.id}
                type="button"
                onClick={() => setSelectedVariantId(variant.service.id)}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition-all inline-flex items-center gap-1.5 ${
                  active
                    ? 'bg-[#EDF5FD] border-[#0A6FD8] text-[#081B33] shadow-2xs'
                    : 'bg-white border-[#E5E1D8] text-[#526071] hover:border-[#0A6FD8]/40 hover:text-[#081B33]'
                }`}
              >
                <span>{variant.optionLabel}</span>
                <span className={`tabular-nums font-bold ${active ? 'text-[#0A6FD8]' : 'text-[#081B33]'}`}>
                  ₹{variant.price}
                </span>
                {vQty > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-[#0A6FD8] text-white text-[9px] font-bold tabular-nums">
                    ×{vQty}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Price + Quantity Stepper for Selected Variant */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="min-w-0">
          <div className="flex items-baseline gap-1 flex-wrap">
            {coveredFreeNow ? (
              <>
                <span className="font-display font-extrabold text-base text-emerald-700 tabular-nums">
                  ₹0
                </span>
                <span className="text-[11px] text-slate-400 line-through tabular-nums">
                  ₹{currentPrice}/{service.unit}
                </span>
              </>
            ) : (
              <>
                <span className="font-display font-extrabold text-base text-[#081B33] tabular-nums">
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
          <p className="text-[10px] text-[#64748B] truncate">
            {passCover.eligible ? (
              <span className="text-emerald-700 font-semibold inline-flex items-center gap-1">
                <FaCrown size={8} />
                {coveredFreeNow
                  ? `Included in pass (${passCover.remainingAfterCart} left)`
                  : `Pass limit in bag · extra ₹${currentPrice}`}
              </span>
            ) : (
              <>
                {selectedDim ? `${selectedDim} · ` : ''}
                {activeVariant.optionLabel}
              </>
            )}
          </p>
        </div>

        {quantity > 0 ? (
          <div className="inline-flex items-center rounded-full bg-[#081B33] text-white h-8 sm:h-9 px-1 shadow-xs shrink-0">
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
            <span className="w-6 text-center font-bold text-xs tabular-nums">{quantity}</span>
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
            className="inline-flex items-center gap-1.5 px-3.5 h-8 sm:h-9 rounded-full bg-[#081B33] hover:bg-[#0A6FD8] text-white font-semibold text-xs transition-colors active:scale-[0.97] shrink-0"
          >
            <FaPlus size={9} />
            <span>Add</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default GroupedServiceCard;
