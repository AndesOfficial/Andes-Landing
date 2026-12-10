import React, { useState, useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { useOrder } from '../context/OrderContext';
import { useServiceCatalog } from '../utils/serviceCatalog';
import {
  subscribeToUserOrders,
  subscribeToOrderOtp,
  cancelOrderViaServer,
  submitOrderRating,
  CANCELLATION_REASONS,
  RATING_LABELS,
} from '../services/orderService';
import { checkPhonePePaymentStatus } from '../services/paymentService';
import ConfirmModal from '../components/common/ConfirmModal';
import {
  FaBoxOpen,
  FaCheck,
  FaCheckCircle,
  FaMotorcycle,
  FaBox,
  FaTshirt,
  FaTruck,
  FaHome,
  FaCopy,
  FaLockOpen,
  FaStar,
  FaRedo,
  FaTimes,
  FaBolt,
  FaMapMarkerAlt,
  FaClock,
  FaLifeRing,
  FaExternalLinkAlt,
} from 'react-icons/fa';

const GOOGLE_REVIEW_URL = 'https://maps.app.goo.gl/vyhuTfA5ZEgF4wi48?g_st=iw';

const TRACKING_STEPS = [
  { id: 'confirmed', label: 'Order confirmed', icon: FaCheckCircle, match: ['confirm', 'accepted', 'assigned'] },
  { id: 'partner_on_way', label: 'Rider on the way', icon: FaMotorcycle, match: ['on the way', 'arriving', 'out for pickup', 'en route'] },
  { id: 'picked_up', label: 'Picked up', icon: FaBox, match: ['picked', 'pickup completed', 'reached'] },
  { id: 'processing', label: 'In laundry care', icon: FaTshirt, match: ['process', 'wash', 'iron', 'ready'] },
  { id: 'out_for_delivery', label: 'Out for delivery', icon: FaTruck, match: ['out for delivery'] },
  { id: 'delivered', label: 'Delivered', icon: FaHome, match: ['deliver', 'completed'] },
];

const PAST_STATUS_LIST = ['completed', 'delivered', 'cancelled'];

function isUnconfirmedStatus(rawStatus) {
  const s = String(rawStatus || 'pending').toLowerCase().trim();
  return !s || s === 'pending' || s === 'placed' || s === 'order placed' || s === 'unconfirmed' || s === 'confirming';
}

function getStepIndex(rawStatus) {
  const s = String(rawStatus || 'pending').toLowerCase();
  if (s.includes('cancel')) return -2;
  if (isUnconfirmedStatus(s)) return -1;
  for (let i = TRACKING_STEPS.length - 1; i >= 0; i--) {
    if (TRACKING_STEPS[i].match.some((m) => s.includes(m))) {
      return i;
    }
  }
  return -1;
}

function getPickupScheduleInfo(order) {
  const rawPickup = String(order?.pickupTime || order?.deliverySlot || '').trim();
  const rawDate = String(order?.pickupDate || '').trim();
  let isFutureDay = false;
  let formattedDateLabel = '';

  if (/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
    const [y, m, d] = rawDate.split('-').map(Number);
    const pickupDay = new Date(y, m - 1, d);
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    isFutureDay = pickupDay.getTime() > todayStart.getTime();
    formattedDateLabel = pickupDay.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  } else if (/tomorrow/i.test(rawPickup)) {
    isFutureDay = true;
  }

  // Extract time window (e.g. "6:00 PM - 8:00 PM") and combine with actual date if pickupTime just says "Today"/"Tomorrow"
  const windowMatch = rawPickup.match(/(\d{1,2}:\d{2}\s*[AP]M\s*[-–]\s*\d{1,2}:\d{2}\s*[AP]M)/i);
  const displayPickup =
    formattedDateLabel && windowMatch
      ? `${formattedDateLabel} · ${windowMatch[1]}`
      : rawPickup || (formattedDateLabel ? formattedDateLabel : 'Scheduled');

  const displayDrop =
    String(order?.dropTime || '').trim() ||
    (order?.ultraFastDelivery ? 'Within 4 hours of pickup' : '24–48h after pickup');

  return { isFutureDay, displayPickup, displayDrop };
}

function formatStatusLabel(rawStatus) {
  const s = String(rawStatus || 'pending').trim();
  if (isUnconfirmedStatus(s)) return 'Confirming order';
  return s
    .split(/[\s_]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

function getStatusPillClass(rawStatus) {
  const s = String(rawStatus || '').toLowerCase();
  if (s.includes('deliver') || s.includes('complet')) {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  }
  if (s.includes('cancel')) {
    return 'bg-red-50 text-red-700 border-red-200';
  }
  if (isUnconfirmedStatus(s)) {
    return 'bg-amber-50 text-amber-800 border-amber-200';
  }
  if (s.includes('out for delivery')) {
    return 'bg-indigo-50 text-indigo-700 border-indigo-200';
  }
  return 'bg-brand-light text-brand border-brand/20';
}

function formatOrderDate(order) {
  const ts = order.createdAt || order.orderTimestamp;
  if (!ts) return '';
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function canCancelOrder(order) {
  const s = String(order?.status || 'pending').toLowerCase();
  return s === 'pending' || s === 'placed' || s === 'confirmed' || s === 'assigned';
}

function isDeliveredOrder(order) {
  const s = String(order?.status || '').toLowerCase();
  return s.includes('deliver') || s.includes('complet');
}

/**
 * Live OTP card that listens to `cartdetails/{orderId}/private/otp`
 * (matching andes_now_user/lib/widgets/otp_note.dart).
 */
const OrderOtpCard = ({ order }) => {
  const [privateOtp, setPrivateOtp] = useState(null);
  const deliveryPending = order.deliveryOtpVerified !== true;
  const pickupPending = order.pickupOtpVerified !== true;

  useEffect(() => {
    if (!order?.id || (!deliveryPending && !pickupPending)) return;
    return subscribeToOrderOtp(order.id, setPrivateOtp);
  }, [order?.id, deliveryPending, pickupPending]);

  if (!deliveryPending && !pickupPending) return null;

  const deliveryCode = String(privateOtp?.deliveryOtp ?? order.deliveryOtp ?? '').trim();
  const pickupCode = String(privateOtp?.pickupOtp ?? order.pickupOtp ?? '').trim();

  let label = '';
  let code = '';
  if (deliveryCode && deliveryPending) {
    label = 'Delivery OTP';
    code = deliveryCode;
  } else if (pickupCode && pickupPending) {
    label = 'Pickup OTP';
    code = pickupCode;
  }

  if (!code) return null;

  const copyCode = () => {
    navigator.clipboard?.writeText(code);
    toast.success(`${label} copied`);
  };

  return (
    <div className="p-4 rounded-xl bg-brand-light border border-brand/25 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-white text-brand flex items-center justify-center shrink-0 shadow-sm">
          <FaLockOpen size={15} />
        </div>
        <div>
          <p className="text-xs font-semibold text-brand-dark">{label}</p>
          <p className="font-mono text-2xl font-bold tracking-[0.25em] text-[#0F172A] leading-tight">
            {code}
          </p>
          <p className="text-[11px] text-[#475569] mt-0.5">
            Share this code with your Andes rider at handover
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={copyCode}
        className="p-2.5 rounded-xl bg-white text-brand border border-brand/20 hover:bg-brand hover:text-white transition-colors"
        title="Copy OTP"
      >
        <FaCopy size={13} />
      </button>
    </div>
  );
};

const MyOrders = () => {
  const { currentUser } = useAuth();
  const { reorderFromOrder, clearCart } = useOrder();
  const { services: catalogServices } = useServiceCatalog();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('active');
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  // Cancel modal state
  const [cancelOrder, setCancelOrder] = useState(null);
  const [cancelReason, setCancelReason] = useState('customer_unavailable');
  const [cancelNote, setCancelNote] = useState('');
  const [cancelling, setCancelling] = useState(false);

  // Rating modal state
  const [ratingOrder, setRatingOrder] = useState(null);
  const [starValue, setStarValue] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [submittingRating, setSubmittingRating] = useState(false);
  const [ratingSubmitted, setRatingSubmitted] = useState(false);

  useEffect(() => {
    if (!currentUser?.uid) {
      setLoading(false);
      return;
    }
    return subscribeToUserOrders(
      currentUser.uid,
      (list) => {
        setOrders(list);
        setLoading(false);
      },
      () => setLoading(false)
    );
  }, [currentUser?.uid]);

  const activeOrders = useMemo(
    () => orders.filter((o) => !PAST_STATUS_LIST.includes(String(o.status || 'pending').toLowerCase())),
    [orders]
  );

  const pastOrders = useMemo(
    () => orders.filter((o) => PAST_STATUS_LIST.includes(String(o.status || 'pending').toLowerCase())),
    [orders]
  );

  const displayedOrders = activeTab === 'active' ? activeOrders : pastOrders;

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || null,
    [orders, selectedOrderId]
  );

  // Verify returning PhonePe order payment if `paymentOrderId` is in URL
  useEffect(() => {
    const paymentOrderId = searchParams.get('paymentOrderId');
    if (!paymentOrderId || !currentUser?.uid) return;

    let active = true;
    checkPhonePePaymentStatus(paymentOrderId)
      .then((res) => {
        if (!active) return;
        const status = String(res?.status || res?.state || '').toUpperCase();
        if (status === 'SUCCESS' || status === 'COMPLETED') {
          clearCart?.();
          toast.success('PhonePe payment confirmed! Your pickup order is live.');
        } else if (status === 'FAILED' || status === 'DECLINED') {
          toast.error(res?.message || 'PhonePe payment failed. Your cart items are still saved.');
        } else {
          toast.info('PhonePe payment is confirming. Your order will appear here once verified.');
        }
      })
      .catch(() => {
        if (active) {
          toast.info('Checking PhonePe payment status. Your order will appear here once confirmed.');
        }
      })
      .finally(() => {
        if (active) {
          const next = new URLSearchParams(searchParams);
          next.delete('paymentOrderId');
          setSearchParams(next, { replace: true });
        }
      });

    return () => {
      active = false;
    };
  }, [searchParams, setSearchParams, currentUser?.uid, clearCart]);

  // Auto-open tracking drawer if navigated with autoTrackOrderId
  useEffect(() => {
    const targetId = location.state?.autoTrackOrderId;
    if (targetId && orders.length > 0) {
      const found = orders.find((o) => o.id === targetId);
      if (found) {
        if (PAST_STATUS_LIST.includes(String(found.status || '').toLowerCase())) {
          setActiveTab('past');
        }
        setSelectedOrderId(found.id);
        navigate(location.pathname, { replace: true, state: {} });
      }
    }
  }, [location.state, orders, navigate, location.pathname]);

  const handleConfirmCancel = async () => {
    if (!cancelOrder) return;
    setCancelling(true);
    try {
      await cancelOrderViaServer(cancelOrder.id, cancelReason, cancelNote);
      toast.success('Order cancelled. Any wallet balance used has been refunded.');
      setCancelOrder(null);
      setCancelNote('');
    } catch (err) {
      toast.error(err?.message || 'Could not cancel this order. Please contact support.');
    } finally {
      setCancelling(false);
    }
  };

  const handleSubmitRating = async (e) => {
    e.preventDefault();
    if (!ratingOrder || !currentUser?.uid) return;
    setSubmittingRating(true);
    try {
      await submitOrderRating({
        orderId: ratingOrder.id,
        userId: currentUser.uid,
        rating: starValue,
        review: reviewText,
      });
      toast.success('Thanks for rating your Andes experience!');
      setReviewText('');
      setRatingSubmitted(true);
    } catch (err) {
      toast.error(err?.message || 'Could not submit rating. Please try again.');
    } finally {
      setSubmittingRating(false);
    }
  };

  const handleReorder = (order) => {
    const ok = reorderFromOrder(order, catalogServices);
    if (!ok) {
      toast.info('Items from this order could not be added automatically. Browse live services instead.');
      navigate('/services');
      return;
    }
    toast.success('Items added to your cart!');
    navigate('/order');
  };

  return (
    <div className="space-y-6">
      <Helmet>
        <title>My Orders | Andes Laundry</title>
      </Helmet>

      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">My orders</h1>
          <p className="text-sm text-[#475569] mt-0.5">
            Live tracking, handover OTPs, and order history synced with the Andes mobile app.
          </p>
        </div>

        <div className="inline-flex bg-white p-1 rounded-xl border border-[#E2E8F0] self-start">
          <button
            type="button"
            onClick={() => setActiveTab('active')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'active'
                ? 'bg-brand text-white'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            Active ({activeOrders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('past')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'past'
                ? 'bg-brand text-white'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            Past ({pastOrders.length})
          </button>
        </div>
      </div>

      {/* Loading Skeletons */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-3 animate-pulse"
            >
              <div className="flex justify-between">
                <div className="h-4 w-36 bg-slate-100 rounded" />
                <div className="h-6 w-24 bg-slate-100 rounded-full" />
              </div>
              <div className="h-4 w-64 bg-slate-100 rounded" />
              <div className="h-3 w-44 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      ) : displayedOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-10 text-center">
          <div className="w-14 h-14 rounded-2xl bg-brand-light text-brand flex items-center justify-center mx-auto mb-4">
            <FaBoxOpen size={22} />
          </div>
          <h2 className="font-display text-lg font-bold text-[#0F172A]">
            {activeTab === 'active' ? 'No active orders right now' : 'No past orders yet'}
          </h2>
          <p className="text-sm text-[#475569] mt-1 mb-6">
            {activeTab === 'active'
              ? 'Ready for fresh laundry? Schedule a doorstep pickup in under a minute.'
              : 'Your completed and cancelled orders will appear here.'}
          </p>
          <Link to="/services" className="btn-primary">
            Schedule a pickup
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {displayedOrders.map((order) => {
            const entries = Object.entries(order.services || {});
            const delivered = isDeliveredOrder(order);
            const cancellable = canCancelOrder(order);
            const isPast = PAST_STATUS_LIST.includes(String(order.status || '').toLowerCase());

            return (
              <article
                key={order.id}
                className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-5 space-y-4"
              >
                {/* Top row */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#0F172A] bg-slate-100 px-2.5 py-0.5 rounded-md">
                        #{String(order.id).slice(-8).toUpperCase()}
                      </span>
                      {order.ultraFastDelivery && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full">
                          <FaBolt size={9} /> 4h Instant
                        </span>
                      )}
                      <span className="text-xs text-[#475569]">{formatOrderDate(order)}</span>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {entries.length > 0 ? (
                        entries.map(([k, qty]) => (
                          <span
                            key={k}
                            className="text-xs font-medium text-[#0F172A] bg-[#F8FAFC] border border-[#E2E8F0] px-2.5 py-1 rounded-lg"
                          >
                            {k.replace(/_(regular|instant|premium)$/i, '')} × {qty}
                          </span>
                        ))
                      ) : (
                        <span className="text-sm font-semibold text-[#0F172A]">Laundry order</span>
                      )}
                    </div>
                  </div>

                  <div className="text-right space-y-1">
                    <span
                      className={`inline-block text-xs font-semibold px-3 py-1 rounded-full border ${getStatusPillClass(
                        order.status
                      )}`}
                    >
                      {formatStatusLabel(order.status)}
                    </span>
                    <p className="font-display text-lg font-bold text-[#0F172A]">
                      ₹{Number(order.totalCost ?? order.originalTotalCost ?? 0).toFixed(0)}
                    </p>
                    <p className="text-[11px] text-[#475569]">
                      {order.paymentStatus === 'completed'
                        ? 'Paid'
                        : Number(order.totalCost ?? order.originalTotalCost ?? 0) === 0 && order.usesSubscription
                        ? 'Covered by pass'
                        : 'Pay on delivery (UPI)'}
                    </p>
                  </div>
                </div>

                {/* Live OTP right on active order cards */}
                {!isPast && <OrderOtpCard order={order} />}

                {/* Meta row */}
                {(() => {
                  const sched = getPickupScheduleInfo(order);
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#475569] pt-2 border-t border-slate-100">
                      <div className="flex items-center gap-2 truncate">
                        <FaClock className="text-slate-400 shrink-0" />
                        <span className="truncate">
                          {sched.isFutureDay ? 'Scheduled: ' : 'Pickup: '}
                          {sched.displayPickup}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 truncate">
                        <FaMapMarkerAlt className="text-slate-400 shrink-0" />
                        <span className="truncate">{order.address || order.area || 'Pune'}</span>
                      </div>
                    </div>
                  );
                })()}

                {/* Rating display if already rated */}
                {order.rating && (
                  <div className="flex items-center gap-2 text-xs bg-amber-50/70 border border-amber-200/70 px-3 py-2 rounded-xl text-amber-950">
                    <div className="flex items-center gap-0.5 text-amber-500">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <FaStar
                          key={s}
                          size={12}
                          className={s <= order.rating ? 'text-amber-500' : 'text-slate-300'}
                        />
                      ))}
                    </div>
                    <span className="font-semibold">{order.ratingLabel || `${order.rating}/5`}</span>
                    {order.review && <span className="text-[#475569] truncate">• {order.review}</span>}
                  </div>
                )}

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedOrderId(order.id)}
                      className="btn-secondary py-2 px-3.5 text-xs"
                    >
                      View timeline & bill
                    </button>

                    <button
                      type="button"
                      onClick={() => handleReorder(order)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-brand bg-brand-light hover:bg-brand hover:text-white transition-colors"
                    >
                      <FaRedo size={10} />
                      <span>Reorder</span>
                    </button>

                    {delivered && !order.rating && (
                      <button
                        type="button"
                        onClick={() => {
                          setRatingOrder(order);
                          setStarValue(5);
                          setReviewText('');
                          setRatingSubmitted(false);
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 hover:bg-amber-100 transition-colors"
                      >
                        <FaStar size={11} />
                        <span>Rate order</span>
                      </button>
                    )}

                    {delivered && (
                      <a
                        href={GOOGLE_REVIEW_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#081B33] bg-[#F6F4EF] border border-[#E5E1D8] hover:border-[#0A6FD8] hover:text-[#0A6FD8] transition-colors"
                      >
                        <FaStar size={10} className="text-amber-500" />
                        <span>Review on Google</span>
                        <FaExternalLinkAlt size={9} />
                      </a>
                    )}

                    <Link
                      to="/dashboard/complaints"
                      state={{ orderId: order.id }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-[#475569] hover:text-[#0F172A] hover:bg-slate-100 transition-colors"
                    >
                      <FaLifeRing size={11} />
                      <span>Need help?</span>
                    </Link>
                  </div>

                  {cancellable && (
                    <button
                      type="button"
                      onClick={() => {
                        setCancelOrder(order);
                        setCancelReason('customer_unavailable');
                        setCancelNote('');
                      }}
                      className="text-xs font-semibold text-red-600 hover:bg-red-50 px-3 py-2 rounded-xl transition-colors"
                    >
                      Cancel order
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Order Detail & Live Timeline Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-[110] bg-slate-900/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setSelectedOrderId(null)}
        >
          <div
            className="w-full sm:max-w-xl max-h-[90vh] bg-white rounded-t-2xl sm:rounded-2xl overflow-hidden flex flex-col shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between">
              <div>
                <p className="font-mono text-xs font-bold text-brand">
                  ORDER #{String(selectedOrder.id).slice(-8).toUpperCase()}
                </p>
                <h3 className="font-display text-lg font-bold text-[#0F172A]">
                  Live order timeline
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                aria-label="Close details"
                className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60"
              >
                <FaTimes size={14} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              <OrderOtpCard order={selectedOrder} />

              {/* Timeline */}
              {String(selectedOrder.status || '').toLowerCase().includes('cancel') ? (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
                  This order was cancelled.
                </div>
              ) : (() => {
                const currentIdx = getStepIndex(selectedOrder.status);
                const unconfirmed = currentIdx === -1;
                const sched = getPickupScheduleInfo(selectedOrder);
                return (
                  <div className="space-y-4">
                    {TRACKING_STEPS.map((step, idx) => {
                      const isConfirmStep = idx === 0;
                      const done = !unconfirmed && idx <= currentIdx;
                      const active = unconfirmed ? isConfirmStep : idx === currentIdx;
                      const Icon = unconfirmed && isConfirmStep ? FaClock : step.icon;
                      const label = unconfirmed && isConfirmStep ? 'Confirming order' : step.label;
                      let subtext = '';
                      if (unconfirmed && isConfirmStep) {
                        subtext = 'Waiting for Pune ops team to confirm your pickup slot';
                      } else if (isConfirmStep && active) {
                        subtext = sched.isFutureDay
                          ? `Confirmed · Pickup scheduled for ${sched.displayPickup}`
                          : `Confirmed · Pickup window ${sched.displayPickup}`;
                      } else if (step.id === 'partner_on_way' && !done && currentIdx === 0) {
                        subtext = `Rider will head out during ${sched.displayPickup}`;
                      } else if (active) {
                        subtext = 'Current stage';
                      }
                      return (
                        <div key={step.id} className="flex items-start gap-3.5 relative">
                          {idx < TRACKING_STEPS.length - 1 && (
                            <div
                              className={`absolute left-[15px] top-8 w-0.5 h-6 ${
                                !unconfirmed && idx < currentIdx ? 'bg-brand' : 'bg-slate-200'
                              }`}
                            />
                          )}
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 z-10 ${
                              unconfirmed && isConfirmStep
                                ? 'bg-amber-100 text-amber-700 border border-amber-300 ring-4 ring-amber-100'
                                : done
                                ? 'bg-brand text-white'
                                : 'bg-slate-100 text-slate-400 border border-[#E2E8F0]'
                            } ${active && !unconfirmed ? 'ring-4 ring-brand/15' : ''}`}
                          >
                            <Icon size={12} />
                          </div>
                          <div className="pt-1">
                            <p
                              className={`text-sm font-semibold ${
                                unconfirmed && isConfirmStep
                                  ? 'text-amber-900'
                                  : done
                                  ? 'text-[#0F172A]'
                                  : 'text-slate-400'
                              }`}
                            >
                              {label}
                            </p>
                            {subtext && (
                              <p
                                className={`text-xs font-medium ${
                                  unconfirmed && isConfirmStep
                                    ? 'text-amber-700'
                                    : active
                                    ? 'text-brand'
                                    : 'text-[#64748B]'
                                }`}
                              >
                                {subtext}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}

              {/* Bill & Schedule Details */}
              {(() => {
                const sched = getPickupScheduleInfo(selectedOrder);
                return (
                  <div className="bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] p-4 space-y-2 text-sm">
                    <p className="font-semibold text-[#0F172A] mb-1">Order details</p>
                    <div className="flex justify-between text-xs gap-4">
                      <span className="text-[#475569]">Pickup slot</span>
                      <span className="font-medium text-[#0F172A] text-right">{sched.displayPickup}</span>
                    </div>
                    <div className="flex justify-between text-xs gap-4">
                      <span className="text-[#475569]">Est. delivery</span>
                      <span className="font-medium text-[#0F172A] text-right">{sched.displayDrop}</span>
                    </div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#475569]">Address</span>
                  <span className="font-medium text-[#0F172A] text-right max-w-[65%]">
                    {selectedOrder.address || selectedOrder.area || 'Pune'}
                  </span>
                </div>
                {Number(selectedOrder.couponDiscount || 0) > 0 && (
                  <div className="flex justify-between text-xs text-emerald-700">
                    <span>Coupon ({selectedOrder.couponCode})</span>
                    <span>-₹{Number(selectedOrder.couponDiscount).toFixed(0)}</span>
                  </div>
                )}
                {Number(selectedOrder.walletAmountUsed || 0) > 0 && (
                  <div className="flex justify-between text-xs text-brand">
                    <span>Wallet used</span>
                    <span>-₹{Number(selectedOrder.walletAmountUsed).toFixed(0)}</span>
                  </div>
                )}
                    <div className="flex justify-between pt-2 border-t border-[#E2E8F0] font-bold text-[#0F172A]">
                      <span>Total payable</span>
                      <span className="text-brand">
                        ₹{Number(selectedOrder.totalCost ?? selectedOrder.originalTotalCost ?? 0).toFixed(0)}
                      </span>
                    </div>
                  </div>
                );
              })()}

              {isDeliveredOrder(selectedOrder) && (
                <div className="rounded-xl bg-[#EDF5FD] border border-[#D4E6FA] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="text-sm font-bold text-[#081B33]">
                      Happy with your fresh laundry?
                    </p>
                    <p className="text-xs text-[#475569]">
                      A quick Google review helps Pune neighbours discover Andes.
                    </p>
                  </div>
                  <a
                    href={GOOGLE_REVIEW_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#081B33] hover:bg-[#0A6FD8] text-white text-xs font-semibold transition-colors shrink-0"
                  >
                    <FaStar size={10} className="text-amber-300" />
                    <span>Review on Google</span>
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Cancel Order Modal (calls cancelMyOrder Cloud Function) */}
      <ConfirmModal
        open={Boolean(cancelOrder)}
        title="Cancel this order?"
        description="Please tell us why you're cancelling. Any Andes Wallet balance spent on this order will be refunded automatically."
        confirmLabel="Cancel order"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => !cancelling && setCancelOrder(null)}
      >
        <div className="space-y-3">
          <div className="space-y-1.5">
            {CANCELLATION_REASONS.map((r) => (
              <label
                key={r.code}
                className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
                  cancelReason === r.code
                    ? 'border-brand bg-brand-light/40 text-[#0F172A]'
                    : 'border-[#E2E8F0] text-[#475569] hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="cancelReason"
                  value={r.code}
                  checked={cancelReason === r.code}
                  onChange={() => setCancelReason(r.code)}
                  className="text-brand focus:ring-brand"
                />
                <span>{r.label}</span>
              </label>
            ))}
          </div>
          <textarea
            rows={2}
            value={cancelNote}
            onChange={(e) => setCancelNote(e.target.value)}
            placeholder="Optional note..."
            className="input-field"
          />
        </div>
      </ConfirmModal>

      {/* Post-Delivery Star Rating Modal */}
      {ratingOrder && (
        <div
          className="fixed inset-0 z-[120] bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => {
            if (!submittingRating) {
              setRatingOrder(null);
              setRatingSubmitted(false);
            }
          }}
        >
          {ratingSubmitted ? (
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white rounded-2xl border border-[#E2E8F0] shadow-xl p-6 text-center space-y-4"
            >
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center mx-auto">
                <FaStar size={22} />
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-lg font-bold text-[#0F172A]">
                  Thank you for your feedback!
                </h3>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                  Mind sharing a 10-second Google review too? It really helps our Pune team grow.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <a
                  href={GOOGLE_REVIEW_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    setRatingOrder(null);
                    setRatingSubmitted(false);
                  }}
                  className="btn-primary flex-1 py-2.5 inline-flex items-center justify-center gap-1.5"
                >
                  <FaStar size={11} className="text-amber-300" />
                  <span>Leave a Google review</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setRatingOrder(null);
                    setRatingSubmitted(false);
                  }}
                  className="btn-secondary flex-1 py-2.5"
                >
                  Maybe later
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmitRating}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white rounded-2xl border border-[#E2E8F0] shadow-xl p-6 space-y-5"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0F172A]">
                    Rate your laundry order
                  </h3>
                  <p className="text-xs text-[#475569] mt-0.5">
                    Order #{String(ratingOrder.id).slice(-8).toUpperCase()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setRatingOrder(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
                >
                  <FaTimes size={14} />
                </button>
              </div>

              <div className="text-center space-y-2 py-2">
                <div className="flex items-center justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setStarValue(star)}
                      className="p-1 transition-transform hover:scale-110"
                      aria-label={`${star} stars`}
                    >
                      <FaStar
                        size={30}
                        className={star <= starValue ? 'text-amber-400' : 'text-slate-200'}
                      />
                    </button>
                  ))}
                </div>
                <p className="text-sm font-semibold text-[#0F172A]">
                  {RATING_LABELS[starValue]}
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1.5">
                  Feedback (optional)
                </label>
                <textarea
                  rows={3}
                  maxLength={300}
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="How was the wash quality, packaging, and rider experience?"
                  className="input-field"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setRatingOrder(null)}
                  disabled={submittingRating}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button type="submit" disabled={submittingRating} className="btn-primary flex-1">
                  {submittingRating ? 'Submitting...' : 'Submit rating'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
