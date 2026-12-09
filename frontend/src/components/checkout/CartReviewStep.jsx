import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FaTshirt,
  FaMinus,
  FaPlus,
  FaTrash,
  FaExclamationCircle,
  FaShoppingBag,
  FaArrowRight,
  FaBolt,
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { useServiceCatalog, toCartItem } from '../../utils/serviceCatalog';
import ConfirmModal from '../common/ConfirmModal';

const CartReviewStep = ({
  cart,
  cartMode,
  updateQuantity,
  removeFromCart,
  clearCart,
  totalPrice,
  isBelowMOV,
  minOrderValue,
  onNext,
  addToCart,
}) => {
  const { services } = useServiceCatalog();
  const [confirmClear, setConfirmClear] = useState(false);

  const quickServices = services
    .filter((s) => s.mainCategory === 'general' && !s.instantOnly)
    .slice(0, 4);

  if (cart.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-6 sm:p-10 text-center">
        <div className="w-16 h-16 rounded-2xl bg-brand-light text-brand flex items-center justify-center mx-auto mb-4">
          <FaShoppingBag size={24} />
        </div>
        <h2 className="font-display text-2xl font-bold text-[#0F172A]">Your cart is empty</h2>
        <p className="text-sm text-[#475569] mt-1 mb-8">
          Quick-add a popular laundry service or browse our full Pune rate card.
        </p>

        {quickServices.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8 text-left">
            {quickServices.map((service) => (
              <button
                key={service.id}
                type="button"
                onClick={() => {
                  if (window.fbq) {
                    window.fbq('track', 'AddToCart', { currency: 'INR', value: service.price });
                  }
                  addToCart(toCartItem(service), 1, 'regular');
                  toast.success(`${service.displayName} added to cart`);
                }}
                className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-brand/40 hover:bg-white transition-all flex items-center justify-between gap-3 text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-white border border-[#E2E8F0] text-brand flex items-center justify-center shrink-0">
                    <FaTshirt />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-[#0F172A] truncate">
                      {service.displayName}
                    </p>
                    <p className="text-xs text-[#475569]">
                      ₹{service.price}/{service.unit}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-brand shrink-0">+ Add</span>
              </button>
            ))}
          </div>
        )}

        <Link to="/services" className="btn-primary px-6 py-3">
          <span>Browse all services</span>
          <FaArrowRight size={12} />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-28 lg:pb-0">
      {isBelowMOV && (
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <FaExclamationCircle className="text-amber-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-amber-950">
                Minimum order value is ₹{minOrderValue}
              </p>
              <p className="text-xs text-amber-800 mt-0.5">
                Add ₹{(minOrderValue - totalPrice).toFixed(0)} more to schedule a pickup.
              </p>
            </div>
          </div>
          <Link
            to="/services"
            className="text-xs font-semibold text-brand hover:underline shrink-0"
          >
            Add items
          </Link>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-lg font-bold text-[#0F172A]">Items in cart</h2>
            <span className="text-xs font-semibold bg-slate-100 text-[#475569] px-2.5 py-0.5 rounded-full">
              {cart.length}
            </span>
            {cartMode === 'instant' && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-0.5 rounded-full">
                <FaBolt size={10} /> 4h Instant
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="text-xs font-semibold text-[#475569] hover:text-red-600 transition-colors px-2.5 py-1.5 rounded-lg hover:bg-red-50"
          >
            Clear cart
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {cart.map((item) => (
            <div key={item.id} className="p-4 sm:px-5 flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-50 border border-[#E2E8F0] shrink-0 flex items-center justify-center">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.displayName || item.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <FaTshirt className="text-slate-300 text-xl" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-sm text-[#0F172A] truncate">
                  {item.displayName || item.name}
                </h3>
                <p className="text-xs text-[#475569] mt-0.5">
                  ₹{item.price}/{item.unit}
                </p>
              </div>

              <div className="inline-flex items-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] h-9">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() =>
                    item.quantity > 1
                      ? updateQuantity(item.id, item.quantity - 1)
                      : removeFromCart(item.id)
                  }
                  className="w-8 h-full flex items-center justify-center text-[#475569] hover:text-brand"
                >
                  <FaMinus size={10} />
                </button>
                <span className="w-7 text-center text-xs font-bold text-[#0F172A] tabular-nums">
                  {item.quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  className="w-8 h-full flex items-center justify-center text-brand"
                >
                  <FaPlus size={10} />
                </button>
              </div>

              <div className="text-right min-w-[64px]">
                <p className="font-bold text-sm text-[#0F172A]">
                  ₹{(item.price * item.quantity).toFixed(0)}
                </p>
                <button
                  type="button"
                  onClick={() => removeFromCart(item.id)}
                  className="text-xs text-slate-400 hover:text-red-600 mt-0.5 inline-flex items-center gap-1"
                >
                  <FaTrash size={10} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="px-5 py-3.5 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between">
          <Link to="/services" className="text-xs font-semibold text-brand hover:underline">
            + Add more services
          </Link>
          <p className="text-sm font-bold text-[#0F172A]">
            Subtotal: ₹{totalPrice.toFixed(0)}
          </p>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="fixed bottom-0 inset-x-0 lg:static bg-white lg:bg-transparent border-t lg:border-0 border-[#E2E8F0] p-4 lg:p-0 z-40">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
          <div className="lg:hidden">
            <p className="text-xs text-[#475569]">Item subtotal</p>
            <p className="font-display text-lg font-bold text-[#0F172A]">
              ₹{totalPrice.toFixed(0)}
            </p>
          </div>
          <button
            type="button"
            onClick={onNext}
            disabled={isBelowMOV}
            className="btn-primary flex-1 lg:w-full py-3.5 text-base"
          >
            <span>Continue to pickup & payment</span>
            <FaArrowRight size={13} />
          </button>
        </div>
      </div>

      <ConfirmModal
        open={confirmClear}
        title="Clear your cart?"
        description="All selected items will be removed from your cart."
        confirmLabel="Clear cart"
        onConfirm={() => {
          clearCart();
          setConfirmClear(false);
        }}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  );
};

export default CartReviewStep;
