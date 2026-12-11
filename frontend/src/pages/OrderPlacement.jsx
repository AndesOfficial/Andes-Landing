import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useOrder } from '../context/OrderContext';
import { useAuth } from '../context/AuthContext';
import { FaArrowLeft, FaCheck } from 'react-icons/fa';
import { Helmet } from 'react-helmet-async';
import { toast } from 'react-toastify';

import CartReviewStep from '../components/checkout/CartReviewStep';
import PaymentSummaryStep from '../components/checkout/PaymentSummaryStep';
import { fetchFeeConfig, DEFAULT_FEE_CONFIG } from '../services/feeConfigService';
import {
  fetchAppConfig,
  DEFAULT_APP_CONFIG,
  checkAddressServiceability,
  computeCashback,
} from '../services/appConfigService';
import { isIroningOnlyItem } from '../utils/serviceDetails';
import { subscribeToUserAddresses } from '../services/addressService';
import {
  buildPickupDateOptions,
  buildDropSlotInfo,
} from '../utils/puneServiceability';
import {
  subscribeToWallet,
  spendFromWallet,
  reverseWalletSpend,
} from '../services/walletService';
import {
  fetchAvailableCoupons,
  validateAndComputeCoupon,
} from '../services/couponService';
import { payWithZoho, refundZohoPayment } from '../services/zohoPaymentService';
import {
  getActiveSubscriptionSummary,
  computePlanCoverEstimate,
  fetchLiveSubscriptionStatus,
  fetchSubscriptionPlans,
  findBestPassUpsell,
} from '../services/subscriptionService';

const MIN_ORDER_VALUE = 149;

const OrderPlacement = () => {
  const {
    cart,
    cartMode,
    addToCart,
    removeFromCart,
    updateQuantity,
    placeOrder,
    clearCart,
    totalItems,
    totalPrice,
  } = useOrder();
  const { currentUser, saveCustomerName } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [feeConfig, setFeeConfig] = useState(DEFAULT_FEE_CONFIG);
  const [appConfig, setAppConfig] = useState(DEFAULT_APP_CONFIG);
  const [addPaperBag, setAddPaperBag] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [customerName, setCustomerName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [proceedWithIroningAnyway, setProceedWithIroningAnyway] = useState(false);
  const [specialInstructions, setSpecialInstructions] = useState('');

  // Pickup/Drop slot state (driven by live store_settings/config.time_slots)
  const isInstant = cartMode === 'instant';
  const dateOptions = useMemo(
    () => buildPickupDateOptions(isInstant, appConfig.timeSlots),
    [isInstant, appConfig.timeSlots]
  );
  const [selectedDateIso, setSelectedDateIso] = useState(dateOptions[0]?.iso || '');
  const [selectedWindow, setSelectedWindow] = useState(
    dateOptions[0]?.windows?.find((w) => !w.passed)?.label ||
      dateOptions[0]?.windows?.[0]?.label ||
      '6:00 PM - 9:00 PM'
  );

  // Wallet state
  const [walletState, setWalletState] = useState({ balance: 0, held: 0, spendable: 0 });
  const [useWallet, setUseWallet] = useState(false);

  // Coupon state
  const [availableCoupons, setAvailableCoupons] = useState([]);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState('');

  // Payment method
  const [paymentMethod, setPaymentMethod] = useState('cod');


  // Keep selected date/window valid if dateOptions changes (e.g. regular <-> instant or config loaded)
  useEffect(() => {
    const matchDay = dateOptions.find((d) => d.iso === selectedDateIso) || dateOptions[0];
    if (!matchDay) return;
    if (matchDay.iso !== selectedDateIso) {
      setSelectedDateIso(matchDay.iso);
    }
    const currentWin = matchDay.windows.find((w) => w.label === selectedWindow && !w.passed);
    if (!currentWin) {
      const firstOpen = matchDay.windows.find((w) => !w.passed) || matchDay.windows[0];
      if (firstOpen?.label) setSelectedWindow(firstOpen.label);
    }
  }, [dateOptions, selectedDateIso, selectedWindow]);

  useEffect(() => {
    fetchFeeConfig().then(setFeeConfig).catch(() => {});
    fetchAppConfig().then(setAppConfig).catch(() => {});
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    if (!contactPhone) {
      setContactPhone(currentUser.mobile || currentUser.phoneNumber || '');
    }
    if (!customerName) {
      const existingName = String(
        currentUser.name || currentUser.fullName || currentUser.displayName || ''
      ).trim();
      const lower = existingName.toLowerCase();
      if (existingName && lower !== 'unknown' && lower !== 'andes customer') {
        setCustomerName(existingName);
      }
    }
  }, [currentUser, contactPhone, customerName]);

  // Auto-select user's default address from top-level `addresses`
  useEffect(() => {
    if (!currentUser?.uid) return;
    const unsub = subscribeToUserAddresses(currentUser.uid, (list) => {
      setSelectedAddress((prev) => {
        if (prev && list.some((a) => a.id === prev.id)) return prev;
        return list.find((a) => a.isDefault) || list[0] || null;
      });
    });
    return () => unsub();
  }, [currentUser?.uid]);

  // Subscribe to user's live wallet
  useEffect(() => {
    if (!currentUser?.uid) return;
    return subscribeToWallet(currentUser.uid, setWalletState);
  }, [currentUser?.uid]);

  // Load available coupons when entering step 2
  useEffect(() => {
    if (step !== 2 || !currentUser?.uid) return;
    fetchAvailableCoupons(currentUser.uid)
      .then(setAvailableCoupons)
      .catch(() => {});
  }, [step, currentUser?.uid]);

  useEffect(() => {
    if (location.state?.selectedSlot) {
      setStep(2);
    }
    window.scrollTo(0, 0);
  }, [location.state, step]);

  const [liveSubStatus, setLiveSubStatus] = useState(null);
  const [regularPlans, setRegularPlans] = useState([]);

  useEffect(() => {
    fetchSubscriptionPlans()
      .then((res) => setRegularPlans(res.regular || []))
      .catch(() => {});
  }, []);

  // Fetch exact remaining piece/kg balances only for active subscribers
  useEffect(() => {
    if (!currentUser?.uid || currentUser?.subscriptionActive !== true) {
      setLiveSubStatus(null);
      return;
    }
    let alive = true;
    fetchLiveSubscriptionStatus(currentUser.uid)
      .then((res) => {
        if (alive && res) setLiveSubStatus(res);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [currentUser?.uid, currentUser?.subscriptionActive]);

  // Subscription cover estimate (supports kg, piece, and combined plans + overflow)
  const activeSubscription = useMemo(
    () => getActiveSubscriptionSummary(currentUser, liveSubStatus),
    [currentUser, liveSubStatus]
  );
  const planCover = useMemo(
    () => computePlanCoverEstimate(activeSubscription, cart, cartMode),
    [activeSubscription, cart, cartMode]
  );
  const passUpsell = useMemo(
    () => findBestPassUpsell(cart, regularPlans, activeSubscription, cartMode),
    [cart, regularPlans, activeSubscription, cartMode]
  );

  // Fee & threshold calculations synced with store_settings/config (mobile parity)
  const minOrderValue = appConfig.minimumOrderValue ?? MIN_ORDER_VALUE;
  const paperBagCost = feeConfig.paperBagFee ?? 6;
  const convenienceFee = isInstant
    ? feeConfig.instantConvenienceFee
    : feeConfig.regularConvenienceFee;
  const freeDeliveryThreshold =
    appConfig.freeDeliveryThreshold ?? feeConfig.freeDeliveryMinOrder ?? 149;
  const deliveryFee =
    planCover.usesPlan || appliedCoupon?.freeDelivery || totalPrice >= freeDeliveryThreshold
      ? 0
      : feeConfig.deliveryFee;

  const itemTotalAfterPlan = Math.max(0, totalPrice - planCover.estimatedCoverAmount);
  const effectiveCouponDiscount = Math.min(couponDiscount, itemTotalAfterPlan);

  const subtotalBeforeWallet = Math.max(
    0,
    itemTotalAfterPlan +
      convenienceFee +
      deliveryFee +
      (addPaperBag ? paperBagCost : 0) -
      effectiveCouponDiscount
  );

  const walletApplied =
    useWallet && walletState.spendable > 0
      ? Math.min(walletState.spendable, subtotalBeforeWallet)
      : 0;

  const finalTotal = Math.max(0, subtotalBeforeWallet - walletApplied);
  const isBelowMOV = !planCover.fullyCovered && totalPrice < minOrderValue;
  const hasIroningItems = useMemo(() => cart.some((item) => isIroningOnlyItem(item)), [cart]);
  const serviceability = useMemo(
    () => checkAddressServiceability(selectedAddress, appConfig),
    [selectedAddress, appConfig]
  );
  const estimatedCashback = useMemo(
    () => computeCashback(finalTotal, appConfig.cashback),
    [finalTotal, appConfig.cashback]
  );

  const selectedDayObj = dateOptions.find((d) => d.iso === selectedDateIso) || dateOptions[0];
  const pickupTimeStr = `${selectedDayObj?.label || 'Today'} · ${selectedWindow}`;
  const dropSlotPreview = selectedDayObj
    ? buildDropSlotInfo(selectedDayObj.iso, selectedWindow, isInstant)
    : null;

  const handleApplyCouponCode = async (code) => {
    if (!currentUser?.uid) {
      toast.error('Please sign in to apply coupons.');
      return;
    }
    setCouponLoading(true);
    setCouponError('');
    try {
      const res = await validateAndComputeCoupon({
        code,
        uid: currentUser.uid,
        itemTotal: totalPrice,
        couponsList: availableCoupons,
      });
      if (!res.valid) {
        setCouponError(res.error || 'Invalid coupon code.');
        setAppliedCoupon(null);
        setCouponDiscount(0);
      } else {
        setAppliedCoupon(res.coupon);
        setCouponDiscount(res.discount);
        toast.success(`Coupon ${res.coupon.code} applied — saved ₹${res.discount.toFixed(0)}!`);
      }
    } catch (err) {
      setCouponError(err?.message || 'Could not validate coupon.');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponDiscount(0);
    setCouponError('');
  };

  const handleProceedToSummary = () => {
    if (isBelowMOV) {
      toast.error(`Minimum order value is ₹${minOrderValue}`);
      return;
    }
    if (!currentUser) {
      navigate('/login', { state: { from: '/order' } });
      return;
    }
    if (window.fbq) {
      window.fbq('track', 'InitiateCheckout', { currency: 'INR', value: totalPrice });
    }
    setStep(2);
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      toast.error('Please select or add a Pune pickup address.');
      return;
    }
    if (!serviceability.ok) {
      toast.error(serviceability.message || 'This address is currently outside our serviceable area.');
      return;
    }
    const cleanName = String(customerName || '').trim();
    if (cleanName.length < 2) {
      toast.error('Please enter your full name to place the order.');
      return;
    }
    const cleanDigits = String(contactPhone || '').replace(/\D/g, '');
    if (cleanDigits.length < 10) {
      toast.error('Please enter a valid 10-digit mobile number.');
      return;
    }

    setLoading(true);
    let walletDebitId = null;
    let zohoPayment = null;

    try {
      // Save missing or updated customer name to users/{uid} so they only enter it once
      const existingProfileName = String(
        currentUser?.name || currentUser?.fullName || ''
      ).trim();
      if (!existingProfileName || existingProfileName.toLowerCase() === 'unknown') {
        await saveCustomerName(cleanName).catch(() => {});
      }

      const userWithName = {
        ...currentUser,
        name: cleanName,
        fullName: cleanName,
        displayName: cleanName,
      };

      if (paymentMethod === 'zoho' && finalTotal > 0) {
        zohoPayment = await payWithZoho({
          amount: finalTotal,
          description: 'Andes laundry pickup',
          name: cleanName,
          email: userWithName.email || '',
          phone: contactPhone,
        });
        const paid = Number(zohoPayment.amount);
        if (Number.isFinite(paid) && Math.abs(paid - finalTotal) > 1) {
          throw new Error('Paid amount did not match this order.');
        }
      }

      // Debit wallet atomically via Cloud Function before writing order
      if (walletApplied > 0) {
        const spendRes = await spendFromWallet(walletApplied);
        walletDebitId = spendRes.debitId || null;
      }

      const created = await placeOrder({
        deliverySlot: pickupTimeStr,
        pickupDate: selectedDayObj?.iso,
        pickupTime: pickupTimeStr,
        dropDate: dropSlotPreview?.dropDate,
        dropTime: dropSlotPreview?.dropTime,
        ultraFastDelivery: isInstant,
        addPaperBag,
        otherCharges: addPaperBag ? paperBagCost : 0,
        finalTotal,
        deliveryAddress: selectedAddress,
        convenienceFee,
        deliveryFee,
        couponCode: appliedCoupon?.code || null,
        couponDiscount,
        walletAmountUsed: walletApplied,
        paymentMethod:
          zohoPayment
            ? 'zoho'
            : finalTotal === 0 && walletApplied > 0
              ? 'wallet'
              : 'cod',
        paymentId: zohoPayment?.payment_id || null,
        paymentStatus: zohoPayment ? 'completed' : 'pending',
        paymentGateway: zohoPayment ? 'zoho' : null,
        customerName: cleanName,
        userPhone: contactPhone,
        proceedWithIroningAnyway: hasIroningItems ? proceedWithIroningAnyway : false,
        specialInstructions: String(specialInstructions || '').trim(),
        highDemandAreaHit: Boolean(serviceability.highDemandHit),
        subscriptionOrderFields: planCover.orderFields,
      });

      navigate('/order-confirmation', {
        state: {
          orderId: created?.id,
          finalTotal,
          pickupTime: pickupTimeStr,
          dropTime: dropSlotPreview?.dropTime,
        },
      });
    } catch (error) {
      console.error('Order placement failed:', error);
      if (!zohoPayment && error?.payment_id && error?.signature) {
        zohoPayment = {
          payment_id: error.payment_id,
          payments_session_id: error.payments_session_id,
          signature: error.signature,
        };
      }
      // Roll back wallet spend if order creation failed
      if (walletDebitId) {
        await reverseWalletSpend(walletDebitId).catch(() => {});
      }
      if (zohoPayment?.payment_id) {
        const refunded = await refundZohoPayment({
          paymentId: zohoPayment.payment_id,
          sessionId: zohoPayment.payments_session_id,
          signature: zohoPayment.signature,
        }).catch(() => null);
        toast.error(
          refunded
            ? `${error?.message || 'Order was not created.'} The Zoho payment was refunded.`
            : error?.message || 'Could not place your order. Please try again.'
        );
      } else {
        toast.error(error?.message || 'Could not place your order. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#F8FAFC] pt-24 pb-16">
      <Helmet>
        <title>Checkout | Andes Laundry</title>
        <meta name="description" content="Review your cart, pick a Pune pickup slot, and place your Andes laundry order." />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button
            type="button"
            onClick={() => (step === 1 ? navigate(-1) : setStep(1))}
            aria-label="Go back"
            className="w-10 h-10 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-center text-[#475569] hover:text-brand transition-colors"
          >
            <FaArrowLeft size={13} />
          </button>
          <div>
            <h1 className="font-display text-2xl font-bold text-[#0F172A]">
              {step === 1 ? 'Review cart' : 'Pickup & payment'}
            </h1>
            <p className="text-xs text-[#475569]">
              Step {step} of 2
            </p>
          </div>
        </div>

        {/* Clean Stepper */}
        <div className="flex items-center gap-3 mb-7">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-full bg-brand text-white text-xs font-bold flex items-center justify-center">
              {step > 1 ? <FaCheck size={10} /> : '1'}
            </span>
            <span className="text-xs font-semibold text-[#0F172A]">Cart</span>
          </div>
          <div className="flex-1 h-0.5 bg-[#E2E8F0] overflow-hidden rounded-full">
            <div
              className={`h-full bg-brand transition-all duration-300 ${
                step === 2 ? 'w-full' : 'w-0'
              }`}
            />
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center ${
                step === 2
                  ? 'bg-brand text-white'
                  : 'bg-white border border-[#E2E8F0] text-[#475569]'
              }`}
            >
              2
            </span>
            <span
              className={`text-xs font-semibold ${
                step === 2 ? 'text-[#0F172A]' : 'text-[#475569]'
              }`}
            >
              Summary
            </span>
          </div>
        </div>

        {step === 1 ? (
          <CartReviewStep
            cart={cart}
            cartMode={cartMode}
            updateQuantity={updateQuantity}
            removeFromCart={removeFromCart}
            clearCart={clearCart}
            totalPrice={totalPrice}
            isBelowMOV={isBelowMOV}
            minOrderValue={minOrderValue}
            onNext={handleProceedToSummary}
            addToCart={addToCart}
          />
        ) : (
          <PaymentSummaryStep
            totalPrice={totalPrice}
            cartMode={cartMode}
            addPaperBag={addPaperBag}
            setAddPaperBag={setAddPaperBag}
            paperBagCost={paperBagCost}
            convenienceFee={convenienceFee}
            deliveryFee={deliveryFee}
            dateOptions={dateOptions}
            selectedDateIso={selectedDateIso}
            setSelectedDateIso={setSelectedDateIso}
            selectedWindow={selectedWindow}
            setSelectedWindow={setSelectedWindow}
            dropSlotPreview={dropSlotPreview}
            selectedAddress={selectedAddress}
            setSelectedAddress={setSelectedAddress}
            customerName={customerName}
            setCustomerName={setCustomerName}
            contactPhone={contactPhone}
            setContactPhone={setContactPhone}
            availableCoupons={availableCoupons}
            appliedCoupon={appliedCoupon}
            couponDiscount={couponDiscount}
            onApplyCouponCode={handleApplyCouponCode}
            onRemoveCoupon={handleRemoveCoupon}
            couponLoading={couponLoading}
            couponError={couponError}
            walletSpendable={walletState.spendable}
            useWallet={useWallet}
            setUseWallet={setUseWallet}
            walletApplied={walletApplied}
            activeSubscription={activeSubscription}
            subscriptionCoveredEstimate={planCover.estimatedCoverAmount}
            planCover={planCover}
            passUpsell={passUpsell}
            paymentMethod={paymentMethod}
            setPaymentMethod={setPaymentMethod}

            hasIroningItems={hasIroningItems}
            proceedWithIroningAnyway={proceedWithIroningAnyway}
            setProceedWithIroningAnyway={setProceedWithIroningAnyway}
            specialInstructions={specialInstructions}
            setSpecialInstructions={setSpecialInstructions}
            serviceability={serviceability}
            cashbackConfig={appConfig.cashback}
            estimatedCashback={estimatedCashback}
            finalTotal={finalTotal}
            onPlaceOrder={handlePlaceOrder}
            loading={loading}
          />
        )}
      </div>
    </div>
  );
};

export default OrderPlacement;
