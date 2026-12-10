import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaClock,
  FaShoppingBag,
  FaTags,
  FaWallet,
  FaFileInvoice,
  FaChevronDown,
  FaChevronUp,
  FaShieldAlt,
  FaPlus,
  FaCheck,
  FaBolt,
  FaMoneyBillWave,
  FaMobileAlt,
  FaCrown,
  FaTimes,
} from 'react-icons/fa';
import AddressList from '../AddressList';

const PaymentSummaryStep = ({
  totalPrice,
  cartMode,
  addPaperBag,
  setAddPaperBag,
  paperBagCost,
  convenienceFee,
  deliveryFee,
  // Slot state
  dateOptions,
  selectedDateIso,
  setSelectedDateIso,
  selectedWindow,
  setSelectedWindow,
  dropSlotPreview,
  // Address, name & phone
  selectedAddress,
  setSelectedAddress,
  customerName,
  setCustomerName,
  contactPhone,
  setContactPhone,
  // Coupons
  availableCoupons = [],
  appliedCoupon = null,
  couponDiscount = 0,
  onApplyCouponCode,
  onRemoveCoupon,
  couponLoading = false,
  couponError = '',
  // Wallet
  walletSpendable = 0,
  useWallet = false,
  setUseWallet,
  walletApplied = 0,
  // Subscription cover
  activeSubscription = null,
  subscriptionCoveredEstimate = 0,
  planCover = null,
  passUpsell = null,
  // Payment method
  paymentMethod = 'cod',
  setPaymentMethod,
  phonePeWebEnabled = false,
  // Ironing disclaimer, instructions, serviceability & cashback (mobile 2.5.9+ parity)
  hasIroningItems = false,
  proceedWithIroningAnyway = false,
  setProceedWithIroningAnyway,
  specialInstructions = '',
  setSpecialInstructions,
  serviceability = { ok: true, highDemandHit: false },
  cashbackConfig = null,
  estimatedCashback = 0,
  // Totals & submit
  finalTotal,
  onPlaceOrder,
  loading,
}) => {
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [showCouponsList, setShowCouponsList] = useState(false);
  const [showBillDetails, setShowBillDetails] = useState(true);

  const selectedDay = dateOptions.find((d) => d.iso === selectedDateIso) || dateOptions[0];

  const handleCouponSubmit = (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    onApplyCouponCode?.(couponInput.trim().toUpperCase());
  };

  return (
    <div className="space-y-5 pb-32 lg:pb-8">
      {/* 1. PICKUP & DELIVERY ADDRESS */}
      <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-brand-light text-brand flex items-center justify-center">
              <FaMapMarkerAlt size={15} />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-[#0F172A]">
                Pickup & delivery address
              </h3>
              <p className="text-xs text-[#475569]">Pune serviceable locations (411xxx)</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowAddressModal(true)}
            className="text-xs font-semibold text-brand bg-brand-light px-3.5 py-2 rounded-xl hover:bg-brand hover:text-white transition-colors"
          >
            {selectedAddress ? 'Change' : 'Select'}
          </button>
        </div>

        {selectedAddress ? (
          <div className="bg-[#F8FAFC] rounded-xl p-4 border border-[#E2E8F0]">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm text-[#0F172A]">
                {selectedAddress.addressType || selectedAddress.scTitle || 'Saved address'}
              </span>
              {selectedAddress.pincode && (
                <span className="text-[11px] font-medium text-[#475569] bg-white border border-[#E2E8F0] px-2 py-0.5 rounded-full">
                  {selectedAddress.pincode}
                </span>
              )}
            </div>
            <p className="text-sm text-[#475569] mt-1">
              {selectedAddress.address || selectedAddress.scAddress}
            </p>
            {(selectedAddress.landmark || selectedAddress.area) && (
              <p className="text-xs text-slate-500 mt-1">
                {[
                  selectedAddress.landmark ? `Near ${selectedAddress.landmark}` : '',
                  selectedAddress.area || selectedAddress.scCity,
                  'Pune',
                ]
                  .filter(Boolean)
                  .join(' • ')}
              </p>
            )}
            {!serviceability.ok && (
              <p className="mt-2.5 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                {serviceability.message}
              </p>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowAddressModal(true)}
            className="w-full py-7 rounded-xl border border-dashed border-slate-300 flex flex-col items-center justify-center gap-2 text-[#475569] hover:border-brand hover:text-brand hover:bg-brand-light/30 transition-colors"
          >
            <FaPlus size={14} />
            <span className="text-xs font-semibold">Select or add a Pune address</span>
          </button>
        )}
      </section>

      {/* 2. CONTACT DETAILS (NAME + MOBILE) */}
      <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-brand-light text-brand flex items-center justify-center">
            <FaPhoneAlt size={14} />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-[#0F172A]">Contact details</h3>
            <p className="text-xs text-[#475569]">Used for rider coordination and OTP handovers</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="checkout-customer-name" className="block text-xs font-semibold text-[#475569] mb-1.5">
              Full name <span className="text-red-500">*</span>
            </label>
            <input
              id="checkout-customer-name"
              type="text"
              required
              value={customerName || ''}
              onChange={(e) => setCustomerName?.(e.target.value)}
              placeholder="Enter your full name"
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="checkout-contact-phone" className="block text-xs font-semibold text-[#475569] mb-1.5">
              Mobile number <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-2">
              <span className="px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-sm font-semibold text-[#475569]">
                +91
              </span>
              <input
                id="checkout-contact-phone"
                type="tel"
                inputMode="numeric"
                value={String(contactPhone || '').replace(/^\+91/, '').slice(-10)}
                onChange={(e) => setContactPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="10-digit mobile number"
                className="input-field flex-1"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. PICKUP & DROP SCHEDULE */}
      <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-brand-light text-brand flex items-center justify-center">
              <FaClock size={14} />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-[#0F172A]">
                Pickup & drop slot
              </h3>
              <p className="text-xs text-[#475569]">
                {cartMode === 'instant'
                  ? 'Express 4-hour turnaround on the same day'
                  : 'Standard 24-hour doorstep return'}
              </p>
            </div>
          </div>
          {cartMode === 'instant' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
              <FaBolt size={10} /> Instant
            </span>
          )}
        </div>

        {/* Date pills */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {dateOptions.map((day) => {
            const active = day.iso === selectedDay?.iso;
            return (
              <button
                key={day.iso}
                type="button"
                onClick={() => {
                  setSelectedDateIso(day.iso);
                  if (!day.windows.some((w) => w.label === selectedWindow)) {
                    setSelectedWindow(day.windows[0]?.label || '');
                  }
                }}
                className={`shrink-0 px-4 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-brand text-white border-brand'
                    : 'bg-white text-[#475569] border-[#E2E8F0] hover:bg-slate-50'
                }`}
              >
                {day.label}
              </button>
            );
          })}
        </div>

        {/* Time window grid (passed slots greyed out like mobile 2.5.9) */}
        {selectedDay && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {selectedDay.windows.map((win) => {
              const active = selectedWindow === win.label && !win.passed;
              return (
                <button
                  key={win.id}
                  type="button"
                  disabled={win.passed}
                  onClick={() => !win.passed && setSelectedWindow(win.label)}
                  className={`px-4 py-3 rounded-xl border text-xs font-semibold text-left flex items-center justify-between transition-colors ${
                    win.passed
                      ? 'border-slate-100 bg-slate-50 text-slate-400 cursor-not-allowed line-through'
                      : active
                      ? 'border-brand bg-brand-light/50 text-brand'
                      : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:border-slate-300'
                  }`}
                >
                  <span>{win.label}</span>
                  {win.passed ? (
                    <span className="text-[10px] font-medium no-underline">Passed</span>
                  ) : (
                    active && <FaCheck size={11} />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {dropSlotPreview && (
          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#475569] flex flex-wrap items-center justify-between gap-2">
            <span>Estimated delivery:</span>
            <span className="font-semibold text-[#0F172A]">{dropSlotPreview.dropTime}</span>
          </div>
        )}
      </section>

      {/* 4. ACTIVE SUBSCRIPTION COVER BANNER */}
      {activeSubscription?.active && (
        <section className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <FaCrown size={15} />
            </div>
            <div>
              <p className="text-sm font-bold text-emerald-950">
                Active Andes subscription applied
              </p>
              <p className="text-xs text-emerald-800">
                {activeSubscription.remainingKg > 0
                  ? `${activeSubscription.remainingKg.toFixed(1)} kg remaining on your plan`
                  : 'Plan benefits auto-applied on eligible regular items'}
              </p>
            </div>
          </div>
          {subscriptionCoveredEstimate > 0 && (
            <span className="text-xs font-bold text-emerald-800 bg-white border border-emerald-200 px-2.5 py-1 rounded-lg shrink-0">
              Est. cover -₹{subscriptionCoveredEstimate.toFixed(0)}
            </span>
          )}
        </section>
      )}

      {/* 5. PACKAGING, COUPONS & WALLET */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Paper Bag */}
        <button
          type="button"
          onClick={() => setAddPaperBag(!addPaperBag)}
          className={`p-4 rounded-2xl border text-left transition-all flex items-center gap-3.5 ${
            addPaperBag
              ? 'border-brand bg-brand-light/40'
              : 'border-[#E2E8F0] bg-white hover:border-slate-300'
          }`}
        >
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              addPaperBag ? 'bg-brand text-white' : 'bg-slate-100 text-[#475569]'
            }`}
          >
            <FaShoppingBag size={14} />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-[#0F172A]">Eco paper bag</p>
            <p className="text-xs text-[#475569]">+₹{paperBagCost} reusable delivery bag</p>
          </div>
          <div
            className={`w-5 h-5 rounded-md border flex items-center justify-center ${
              addPaperBag ? 'bg-brand border-brand text-white' : 'border-slate-300 bg-white'
            }`}
          >
            {addPaperBag && <FaCheck size={10} />}
          </div>
        </button>

        {/* Andes Wallet toggle */}
        <button
          type="button"
          disabled={walletSpendable <= 0}
          onClick={() => setUseWallet?.(!useWallet)}
          className={`p-4 rounded-2xl border text-left transition-all flex items-center gap-3.5 ${
            useWallet && walletSpendable > 0
              ? 'border-brand bg-brand-light/40'
              : 'border-[#E2E8F0] bg-white hover:border-slate-300'
          } disabled:opacity-60 disabled:cursor-not-allowed`}
        >
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              useWallet && walletSpendable > 0
                ? 'bg-brand text-white'
                : 'bg-slate-100 text-[#475569]'
            }`}
          >
            <FaWallet size={14} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-[#0F172A]">Use Andes Wallet</p>
            <p className="text-xs text-[#475569] truncate">
              Available: ₹{walletSpendable.toFixed(0)}
              {useWallet && walletApplied > 0 ? ` • Using ₹${walletApplied.toFixed(0)}` : ''}
            </p>
          </div>
          <div
            className={`w-5 h-5 rounded-md border flex items-center justify-center ${
              useWallet && walletSpendable > 0
                ? 'bg-brand border-brand text-white'
                : 'border-slate-300 bg-white'
            }`}
          >
            {useWallet && walletSpendable > 0 && <FaCheck size={10} />}
          </div>
        </button>
      </div>

      {/* Coupon Card */}
      <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-brand-light text-brand flex items-center justify-center">
              <FaTags size={13} />
            </div>
            <div>
              <h3 className="font-display font-bold text-sm text-[#0F172A]">Coupons & offers</h3>
              <p className="text-xs text-[#475569]">Apply a valid Andes promo code</p>
            </div>
          </div>
          {availableCoupons.length > 0 && (
            <button
              type="button"
              onClick={() => setShowCouponsList((v) => !v)}
              className="text-xs font-semibold text-brand hover:underline"
            >
              {showCouponsList ? 'Hide offers' : `View ${availableCoupons.length} offers`}
            </button>
          )}
        </div>

        {appliedCoupon ? (
          <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 border border-emerald-200">
            <div>
              <p className="text-xs font-bold text-emerald-900">
                {appliedCoupon.code} applied
              </p>
              <p className="text-xs text-emerald-700">
                You save ₹{couponDiscount.toFixed(0)} on this order
              </p>
            </div>
            <button
              type="button"
              onClick={onRemoveCoupon}
              className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-100"
              aria-label="Remove coupon"
            >
              <FaTimes size={12} />
            </button>
          </div>
        ) : (
          <form onSubmit={handleCouponSubmit} className="flex gap-2">
            <input
              type="text"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
              placeholder="Enter coupon code"
              className="input-field flex-1 uppercase"
            />
            <button
              type="submit"
              disabled={couponLoading || !couponInput.trim()}
              className="btn-primary px-5 shrink-0"
            >
              {couponLoading ? 'Checking...' : 'Apply'}
            </button>
          </form>
        )}

        {couponError && <p className="text-xs font-medium text-red-600">{couponError}</p>}

        {showCouponsList && availableCoupons.length > 0 && !appliedCoupon && (
          <div className="pt-2 space-y-2 border-t border-slate-100">
            {availableCoupons.slice(0, 6).map((c) => (
              <div
                key={c.id || c.code}
                className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <span className="inline-block font-mono text-xs font-bold text-brand bg-brand-light px-2 py-0.5 rounded">
                    {c.code}
                  </span>
                  <p className="text-xs text-[#475569] mt-1 truncate">
                    {c.description ||
                      (c.discountPercentage
                        ? `${c.discountPercentage}% off${c.upto ? ` up to ₹${c.upto}` : ''}`
                        : c.flatDiscount || c.discountAmount
                        ? `Flat ₹${c.flatDiscount || c.discountAmount} off`
                        : 'Special Andes offer')}
                    {c.minOrder ? ` • Min order ₹${c.minOrder}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCouponInput(c.code);
                    onApplyCouponCode?.(c.code);
                  }}
                  className="text-xs font-semibold text-brand hover:underline shrink-0"
                >
                  Apply
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 5.5 IRONING STAINED/TORN NOTICE & SPECIAL INSTRUCTIONS (Mobile 2.5.9 Parity) */}
      <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-5 space-y-3.5">
        {hasIroningItems && (
          <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-3.5 space-y-2.5">
            <p className="text-xs font-bold text-amber-950">
              Ironing care notice for stained or torn items
            </p>
            <p className="text-xs text-amber-900/90 leading-relaxed">
              By default, our store skips ironing visibly stained or torn garments so heat does not set stains or worsen tears. Tick below if you still want them pressed.
            </p>
            <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-[#081B33]">
              <input
                type="checkbox"
                checked={proceedWithIroningAnyway}
                onChange={(e) => setProceedWithIroningAnyway?.(e.target.checked)}
                className="w-4 h-4 rounded border-amber-400 text-[#0A6FD8] focus:ring-[#0A6FD8]"
              />
              <span>Proceed with ironing anyway</span>
            </label>
          </div>
        )}

        <div>
          <label
            htmlFor="checkout-special-instructions"
            className="block text-xs font-semibold text-[#475569] mb-1.5"
          >
            Special instructions (optional)
          </label>
          <input
            id="checkout-special-instructions"
            type="text"
            maxLength={200}
            value={specialInstructions}
            onChange={(e) => setSpecialInstructions?.(e.target.value)}
            placeholder="e.g. Ring bell twice, separate whites, crease on trousers..."
            className="input-field"
          />
        </div>
      </section>

      {/* 6. PAYMENT METHOD (UPI-Only Pay on Delivery — No Cash Policy) */}
      <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-5 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h3 className="font-display font-bold text-base text-[#0F172A]">Payment method</h3>
          <span className="text-[11px] font-semibold text-[#0A6FD8] bg-[#EDF5FD] px-2.5 py-0.5 rounded-full">
            No-cash UPI policy
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setPaymentMethod?.('cod')}
            className={`p-4 rounded-xl border text-left flex items-start gap-3 transition-colors ${
              paymentMethod === 'cod'
                ? 'border-brand bg-brand-light/40'
                : 'border-[#E2E8F0] hover:border-slate-300'
            }`}
          >
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <FaMoneyBillWave size={15} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-[#0F172A]">Pay on delivery (UPI only)</p>
              <p className="text-xs text-[#475569] mt-0.5">
                Scan rider UPI QR when weighed or delivered. Cash is not accepted.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setPaymentMethod?.('phonepe')}
            className={`p-4 rounded-xl border text-left flex items-start gap-3 transition-colors ${
              paymentMethod === 'phonepe'
                ? 'border-brand bg-brand-light/40'
                : 'border-[#E2E8F0] hover:border-slate-300'
            }`}
          >
            <div className="w-9 h-9 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center shrink-0">
              <FaMobileAlt size={15} />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-[#0F172A]">PhonePe Web</p>
                {!phonePeWebEnabled && (
                  <span className="text-[10px] font-semibold bg-slate-100 text-[#475569] px-1.5 py-0.5 rounded">
                    Staging
                  </span>
                )}
              </div>
              <p className="text-xs text-[#475569] mt-0.5">
                {phonePeWebEnabled
                  ? 'UPI, Cards, and NetBanking via PhonePe'
                  : 'Online web gateway activating soon — COD recommended today'}
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Pass Savings Upsell for non-subscribers when cart matches a pass */}
      {!activeSubscription?.active && passUpsell && (
        <section className="rounded-2xl bg-[#07172C] text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 shadow-soft">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#7CC4FF]">
              <FaCrown size={10} />
              <span>Better value with {passUpsell.plan.label}</span>
            </div>
            <p className="text-sm font-bold leading-snug">
              {passUpsell.immediateSavings > 0
                ? `Save ₹${Math.round(passUpsell.immediateSavings)} on this order alone with ${passUpsell.plan.label} (₹${passUpsell.plan.price}/mo)`
                : `${passUpsell.plan.label} (₹${passUpsell.plan.price}/mo) covers ₹${Math.round(passUpsell.coveredNow)} of this bag`}
            </p>
            <p className="text-xs text-slate-300">
              {passUpsell.remainingIron > 0
                ? `Plus ${passUpsell.remainingIron} bonus ironing pieces left for ${passUpsell.plan.validityDays} days`
                : `Valid for ${passUpsell.plan.validityDays} days across web & mobile`}
            </p>
          </div>
          <Link
            to="/dashboard/subscriptions"
            className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-white text-[#081B33] hover:bg-[#EAF4FF] text-xs font-bold transition-colors shrink-0"
          >
            View passes &rarr;
          </Link>
        </section>
      )}

      {/* 7. BILL SUMMARY */}
      <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft overflow-hidden">
        <div className="px-5 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FaFileInvoice className="text-[#475569]" size={14} />
            <h3 className="font-display font-bold text-base text-[#0F172A]">Bill summary</h3>
          </div>
          <button
            type="button"
            onClick={() => setShowBillDetails((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand"
          >
            <span>{showBillDetails ? 'Hide details' : 'View details'}</span>
            {showBillDetails ? <FaChevronUp size={10} /> : <FaChevronDown size={10} />}
          </button>
        </div>

        <div className="p-5 space-y-3">
          {showBillDetails && (
            <div className="space-y-2.5 pb-3 border-b border-dashed border-[#E2E8F0] text-sm">
              <div className="flex justify-between">
                <span className="text-[#475569]">Item subtotal</span>
                <span className="font-semibold text-[#0F172A]">₹{totalPrice.toFixed(0)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#475569]">Convenience fee</span>
                <span className="font-semibold text-[#0F172A]">
                  {convenienceFee === 0 ? 'Free' : `₹${convenienceFee}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#475569]">Pickup & delivery</span>
                <span
                  className={`font-semibold ${
                    deliveryFee === 0 ? 'text-emerald-600' : 'text-[#0F172A]'
                  }`}
                >
                  {deliveryFee === 0 ? 'Free' : `₹${deliveryFee}`}
                </span>
              </div>
              {addPaperBag && (
                <div className="flex justify-between">
                  <span className="text-[#475569]">Eco paper bag</span>
                  <span className="font-semibold text-[#0F172A]">₹{paperBagCost}</span>
                </div>
              )}
              {subscriptionCoveredEstimate > 0 && (
                <div className="space-y-1.5 rounded-xl bg-emerald-50/80 border border-emerald-200/80 p-3">
                  <div className="flex justify-between text-emerald-800 font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      <FaCrown size={11} />
                      <span>{activeSubscription?.label || 'Pass'} cover</span>
                    </span>
                    <span>-₹{subscriptionCoveredEstimate.toFixed(0)}</span>
                  </div>
                  {planCover?.coveredLines?.length > 0 && (
                    <div className="text-[11px] text-emerald-700 space-y-0.5">
                      {planCover.coveredLines.map((l) => (
                        <div key={`cov-${l.name}`} className="flex justify-between">
                          <span>
                            {l.name} ({l.qty} {l.unit} covered)
                          </span>
                          <span>₹0</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {planCover?.extraLines?.length > 0 && (
                    <p className="text-[11px] text-[#475569] pt-1 border-t border-emerald-200/70">
                      Extra items beyond pass allowance are billed at regular rates.
                    </p>
                  )}
                </div>
              )}
              {couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Coupon discount</span>
                  <span className="font-semibold">-₹{couponDiscount.toFixed(0)}</span>
                </div>
              )}
              {walletApplied > 0 && (
                <div className="flex justify-between text-brand">
                  <span>Andes Wallet used</span>
                  <span className="font-semibold">-₹{walletApplied.toFixed(0)}</span>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-between items-center pt-1">
            <span className="font-display font-bold text-base text-[#0F172A]">
              Amount payable
            </span>
            <span className="font-display text-2xl font-bold text-brand">
              ₹{finalTotal.toFixed(0)}
            </span>
          </div>

          {cashbackConfig?.enabled && estimatedCashback > 0 && (
            <div className="rounded-xl bg-[#0A6FD8] text-white px-4 py-2.5 flex items-center justify-between text-xs font-semibold">
              <span>You&apos;ll earn ₹{estimatedCashback} wallet cashback on this order</span>
              <span className="text-blue-100">{cashbackConfig.percent}% back</span>
            </div>
          )}
        </div>

        <div className="px-5 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-center gap-2 text-xs text-[#475569]">
          <FaShieldAlt className="text-emerald-600" size={12} />
          <span>OTP-verified pickup & delivery • Synced live with Andes Rider & Store apps</span>
        </div>
      </section>

      {/* Bottom CTA */}
      <div className="fixed bottom-0 inset-x-0 lg:static bg-white lg:bg-transparent border-t lg:border-0 border-[#E2E8F0] p-4 lg:p-0 z-40">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#475569]">Total payable</p>
            <p className="font-display text-xl font-bold text-[#0F172A]">
              ₹{finalTotal.toFixed(0)}
            </p>
          </div>
          <button
            type="button"
            onClick={onPlaceOrder}
            disabled={loading || !selectedAddress || !serviceability.ok}
            className="btn-primary px-8 py-3.5 text-base min-w-[200px]"
          >
            {loading
              ? 'Placing order...'
              : paymentMethod === 'phonepe' && finalTotal > 0
              ? `Pay ₹${finalTotal.toFixed(0)} via PhonePe`
              : 'Place order'}
          </button>
        </div>
      </div>

      {/* Address Picker Modal */}
      {showAddressModal && (
        <div
          className="fixed inset-0 z-[110] bg-slate-900/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowAddressModal(false)}
        >
          <div
            className="w-full sm:max-w-lg max-h-[88vh] bg-white rounded-t-2xl sm:rounded-2xl overflow-hidden flex flex-col shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <AddressList
              selectedAddressId={selectedAddress?.id || null}
              onSelectAddress={(addr) => {
                setSelectedAddress(addr);
                if (addr) setShowAddressModal(false);
              }}
              onClose={() => setShowAddressModal(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentSummaryStep;
