import React from 'react';
import { useOrder } from '../context/OrderContext';
import { toast } from 'react-toastify';
import { FaMinus, FaPlus, FaTshirt, FaBolt } from 'react-icons/fa';
import { toCartItem } from '../utils/serviceCatalog';

const NewServiceCard = ({ service, serviceMode = 'regular' }) => {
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
      className={`group bg-white rounded-2xl border transition-all duration-200 p-3.5 sm:p-4 flex items-center gap-4 ${
        quantity > 0
          ? 'border-brand/50 ring-1 ring-brand/15 shadow-[0_6px_20px_rgba(10,111,216,0.08)]'
          : 'border-slate-200/90 hover:border-slate-300 hover:shadow-[0_8px_24px_rgba(15,23,42,0.06)]'
      }`}
    >
      {/* Crisp Square Thumbnail */}
      <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-xl relative bg-[#F4F8FD] border border-slate-100 flex items-center justify-center overflow-hidden">
        {service.image ? (
          <img
            src={service.image}
            alt={service.displayName}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <FaTshirt className="text-2xl text-slate-300" />
        )}

        {discount > 0 && (
          <span className="absolute top-1.5 left-1.5 bg-emerald-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md shadow-xs">
            -{discount}%
          </span>
        )}
      </div>

      {/* Content + Price + Action */}
      <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display font-bold text-sm sm:text-[15px] text-[#0B2545] leading-snug line-clamp-2">
              {service.displayName}
            </h3>
            {isInstant && (
              <span className="shrink-0 bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                <FaBolt size={8} /> 4h
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            {service.isSpecialKgService
              ? 'Weighed at doorstep · min 1 kg'
              : `Priced per ${service.unit}`}
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="font-display font-extrabold text-base sm:text-lg text-[#0B2545] tabular-nums">
              ₹{currentPrice}
            </span>
            <span className="text-xs font-medium text-slate-500">/{service.unit}</span>
            {originalPrice > currentPrice && (
              <span className="text-xs text-slate-400 line-through tabular-nums">
                ₹{originalPrice}
              </span>
            )}
          </div>

          {quantity > 0 ? (
            <div className="inline-flex items-center rounded-xl bg-brand text-white h-9 px-1 shadow-xs">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() =>
                  quantity > 1
                    ? updateQuantity(service.id, quantity - 1)
                    : removeFromCart(service.id)
                }
                className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-brand-dark transition-colors"
              >
                <FaMinus size={9} />
              </button>
              <span className="w-7 text-center font-bold text-xs tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => updateQuantity(service.id, quantity + 1)}
                className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-brand-dark transition-colors"
              >
                <FaPlus size={9} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAddToCart}
              className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl bg-[#EEF7FF] text-brand hover:bg-brand hover:text-white font-bold text-xs transition-colors"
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
