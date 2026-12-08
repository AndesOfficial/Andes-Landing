import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import {
  fetchSubscriptionPlans,
  getActiveSubscriptionSummary,
  validateSubscriptionCoupon,
  activateSubscriptionViaServer,
} from '../services/subscriptionService';
import {
  initiatePhonePeWebUtilityPayment,
  isPhonePeWebEnabled,
} from '../services/paymentService';
import {
  FaCrown,
  FaCheckCircle,
  FaTags,
  FaInfoCircle,
  FaArrowRight,
  FaGraduationCap,
} from 'react-icons/fa';

const SubscriptionsPage = () => {
  const { currentUser, refreshCurrentUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [plans, setPlans] = useState({ regular: [], student: [] });
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('regular');
  const [selectedPlanId, setSelectedPlanId] = useState(null);

  const [couponCode, setCouponCode] = useState('');
  const [couponState, setCouponState] = useState({ checking: false, applied: null, error: '' });
  const [purchasing, setPurchasing] = useState(false);

  const phonePeWebEnabled = isPhonePeWebEnabled();
  const activeSub = useMemo(() => getActiveSubscriptionSummary(currentUser), [currentUser]);

  useEffect(() => {
    fetchSubscriptionPlans()
      .then((res) => {
        setPlans(res);
        if (res.regular.length > 0) setSelectedPlanId(res.regular[0].id);
        else if (res.student.length > 0) {
          setTab('student');
          setSelectedPlanId(res.student[0].id);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Activate subscription if returning from PhonePe checkout with merchantTransactionId
  useEffect(() => {
    const txnId = searchParams.get('merchantTransactionId');
    if (!txnId || !currentUser?.uid) return;

    let alive = true;
    activateSubscriptionViaServer(txnId)
      .then(async (res) => {
        if (!alive) return;
        if (res?.active) {
          toast.success('Your Andes subscription is now active!');
          await refreshCurrentUser?.();
        } else {
          toast.info('Payment is still confirming. Your plan will activate automatically once verified.');
        }
      })
      .catch(() => {
        if (alive) toast.warn('Could not verify plan activation yet. Please refresh shortly.');
      })
      .finally(() => {
        if (alive) {
          searchParams.delete('merchantTransactionId');
          setSearchParams(searchParams, { replace: true });
        }
      });

    return () => {
      alive = false;
    };
  }, [searchParams, setSearchParams, currentUser?.uid, refreshCurrentUser]);

  const displayedPlans = tab === 'student' ? plans.student : plans.regular;
  const selectedPlan =
    displayedPlans.find((p) => p.id === selectedPlanId) || displayedPlans[0] || null;

  const effectivePrice =
    couponState.applied && couponState.applied.planId === selectedPlan?.id
      ? couponState.applied.price
      : selectedPlan?.price || 0;

  const handleValidateCoupon = async (e) => {
    e.preventDefault();
    if (!selectedPlan || !couponCode.trim()) return;
    setCouponState({ checking: true, applied: null, error: '' });
    try {
      const data = await validateSubscriptionCoupon(selectedPlan.id, couponCode);
      if (data?.ok && typeof data.price === 'number') {
        setCouponState({
          checking: false,
          applied: {
            code: couponCode.trim().toUpperCase(),
            planId: selectedPlan.id,
            price: data.price,
            label: data.label || '',
          },
          error: '',
        });
        toast.success(`Coupon applied! Plan price updated to ₹${data.price}.`);
      } else {
        setCouponState({
          checking: false,
          applied: null,
          error: data?.message || 'Coupon is not valid for this plan.',
        });
      }
    } catch (err) {
      setCouponState({
        checking: false,
        applied: null,
        error: err?.message || 'Could not validate subscription coupon.',
      });
    }
  };

  const handleSubscribe = async () => {
    if (!selectedPlan || !currentUser) return;
    setPurchasing(true);
    try {
      const res = await initiatePhonePeWebUtilityPayment({
        user: currentUser,
        amount: effectivePrice,
        prefix: 'SUB',
        returnPath: '/dashboard/subscriptions',
        metadata: {
          planId: selectedPlan.id,
          ...(couponState.applied ? { couponCode: couponState.applied.code } : {}),
        },
      });

      if (res.redirectUrl) {
        window.location.href = res.redirectUrl;
        return;
      }
      toast.info(res.message);
    } catch (err) {
      toast.error(err?.message || 'Could not start plan checkout.');
    } finally {
      setPurchasing(false);
    }
  };

  const usedPct =
    activeSub.active && activeSub.planKg > 0
      ? Math.min(100, Math.round((activeSub.usedKg / activeSub.planKg) * 100))
      : 0;

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Laundry Plans | Andes Laundry</title>
      </Helmet>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
            Andes laundry plans
          </h1>
          <p className="text-sm text-[#475569] mt-0.5">
            Prepaid kg and piece plans that auto-apply at checkout across web and mobile.
          </p>
        </div>

        {plans.student.length > 0 && (
          <div className="inline-flex bg-white p-1 rounded-xl border border-[#E2E8F0] self-start">
            <button
              type="button"
              onClick={() => {
                setTab('regular');
                setSelectedPlanId(plans.regular[0]?.id || null);
                setCouponState({ checking: false, applied: null, error: '' });
              }}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                tab === 'regular' ? 'bg-brand text-white' : 'text-[#475569]'
              }`}
            >
              Regular plans
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('student');
                setSelectedPlanId(plans.student[0]?.id || null);
                setCouponState({ checking: false, applied: null, error: '' });
              }}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                tab === 'student' ? 'bg-brand text-white' : 'text-[#475569]'
              }`}
            >
              <FaGraduationCap size={12} />
              <span>Student plans</span>
            </button>
          </div>
        )}
      </div>

      {/* Active Subscription Status Card */}
      {activeSub.active && (
        <section className="bg-white rounded-2xl border border-emerald-200 shadow-soft p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <FaCrown size={20} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-lg font-bold text-[#0F172A]">
                    Active subscription
                  </h2>
                  <span className="text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                    Active
                  </span>
                </div>
                <p className="text-xs text-[#475569] mt-0.5">
                  {activeSub.expiryDate
                    ? `Expires on ${activeSub.expiryDate.toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}`
                    : 'Auto-applied on eligible regular wash orders'}
                </p>
              </div>
            </div>

            <Link to="/services" className="btn-primary text-xs">
              <span>Use plan in cart</span>
              <FaArrowRight size={10} />
            </Link>
          </div>

          {activeSub.planKg > 0 && (
            <div className="space-y-2 pt-2">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-[#475569]">
                  Used {activeSub.usedKg.toFixed(1)} kg of {activeSub.planKg} kg
                </span>
                <span className="text-emerald-700">
                  {activeSub.remainingKg.toFixed(1)} kg remaining
                </span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all"
                  style={{ width: `${usedPct}%` }}
                />
              </div>
            </div>
          )}
        </section>
      )}

      {/* Available Plans Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 animate-pulse">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-64 bg-white rounded-2xl border border-[#E2E8F0]" />
          ))}
        </div>
      ) : displayedPlans.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-10 text-center">
          <p className="text-sm font-semibold text-[#0F172A]">No subscription plans available right now</p>
          <p className="text-xs text-[#475569] mt-1">
            You can still order anytime with pay-per-order pricing.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayedPlans.map((plan) => {
            const isSelected = selectedPlan?.id === plan.id;
            return (
              <button
                key={plan.id}
                type="button"
                onClick={() => {
                  setSelectedPlanId(plan.id);
                  setCouponState({ checking: false, applied: null, error: '' });
                }}
                className={`text-left bg-white rounded-2xl border p-6 transition-all flex flex-col justify-between gap-5 ${
                  isSelected
                    ? 'border-brand ring-2 ring-brand/15 shadow-brand-soft'
                    : 'border-[#E2E8F0] shadow-soft hover:border-slate-300'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-brand bg-brand-light px-2.5 py-1 rounded-lg">
                      {plan.validityDays} days
                    </span>
                    {plan.badge && (
                      <span className="text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-0.5 rounded-full">
                        {plan.badge}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-display text-xl font-bold text-[#0F172A]">{plan.label}</h3>
                    <p className="text-xs text-[#475569] mt-0.5">{plan.subtitle}</p>
                  </div>

                  <div className="flex items-baseline gap-2 pt-1">
                    <span className="font-display text-3xl font-bold text-[#0F172A]">
                      ₹{plan.price}
                    </span>
                    {plan.originalPrice > plan.price && (
                      <span className="text-sm text-slate-400 line-through">
                        ₹{plan.originalPrice}
                      </span>
                    )}
                  </div>

                  <ul className="space-y-2 pt-2 border-t border-slate-100 text-xs text-[#475569]">
                    {plan.kg > 0 && (
                      <li className="flex items-center gap-2">
                        <FaCheckCircle className="text-emerald-600 shrink-0" />
                        <span>
                          {plan.kg} kg {plan.kgService === 'wash_fold' ? 'Wash & Fold' : 'Wash & Iron'}
                        </span>
                      </li>
                    )}
                    {plan.totalPieces > 0 && (
                      <li className="flex items-center gap-2">
                        <FaCheckCircle className="text-emerald-600 shrink-0" />
                        <span>{plan.totalPieces} included piece services</span>
                      </li>
                    )}
                    <li className="flex items-center gap-2">
                      <FaCheckCircle className="text-emerald-600 shrink-0" />
                      <span>
                        {plan.pickupCount > 0
                          ? `${plan.pickupCount} pickups per ${plan.pickupPer}`
                          : 'Unlimited pickups'}
                      </span>
                    </li>
                    {plan.bonusText && (
                      <li className="flex items-center gap-2 text-brand font-semibold">
                        <FaCheckCircle className="text-brand shrink-0" />
                        <span>{plan.bonusText}</span>
                      </li>
                    )}
                    {plan.highlights.map((h) => (
                      <li key={h} className="flex items-center gap-2">
                        <FaCheckCircle className="text-emerald-600 shrink-0" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div
                  className={`w-full py-2.5 rounded-xl text-center text-xs font-semibold ${
                    isSelected
                      ? 'bg-brand text-white'
                      : 'bg-slate-100 text-[#0F172A]'
                  }`}
                >
                  {isSelected ? 'Selected' : 'Select plan'}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Selected Plan Checkout Bar */}
      {selectedPlan && (
        <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-6 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#475569]">Selected plan</p>
              <h3 className="font-display text-lg font-bold text-[#0F172A]">
                {selectedPlan.label} — ₹{effectivePrice}
              </h3>
              <p className="text-xs text-[#475569]">
                Valid for {selectedPlan.validityDays} days • Instant & Premium lines excluded
              </p>
            </div>

            <form onSubmit={handleValidateCoupon} className="flex gap-2 w-full lg:w-auto">
              <div className="relative flex-1 lg:w-56">
                <FaTags className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Plan coupon code"
                  className="input-field pl-9 uppercase"
                />
              </div>
              <button
                type="submit"
                disabled={couponState.checking || !couponCode.trim()}
                className="btn-secondary shrink-0"
              >
                {couponState.checking ? 'Checking...' : 'Apply'}
              </button>
            </form>
          </div>

          {couponState.error && (
            <p className="text-xs font-medium text-red-600">{couponState.error}</p>
          )}
          {couponState.applied && (
            <p className="text-xs font-semibold text-emerald-700">
              Coupon {couponState.applied.code} applied! Final price: ₹{couponState.applied.price}
            </p>
          )}

          {!phonePeWebEnabled && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#475569]">
              <FaInfoCircle className="text-brand mt-0.5 shrink-0" />
              <span>
                Web subscription checkout via PhonePe activates once merchant web callbacks are enabled. Any active plan purchased on the Andes app is automatically recognized and applied here.
              </span>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSubscribe}
              disabled={purchasing}
              className="btn-primary px-8 py-3"
            >
              {purchasing ? 'Starting checkout...' : `Subscribe for ₹${effectivePrice}`}
            </button>
          </div>
        </section>
      )}
    </div>
  );
};

export default SubscriptionsPage;
