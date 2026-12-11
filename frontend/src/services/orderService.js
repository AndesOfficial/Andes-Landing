import {
  addDoc,
  collection,
  doc,
  getCountFromServer,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from '../firebase';
import { DEFAULT_PUNE_COORDS, extractAreaFromText, getCoordsForArea } from '../utils/puneServiceability';

// Exact cancellation reason codes matching CANCELLATION_REASONS in rider Cloud Functions
// and andes_now_user/lib/services/firebase_order_service.dart
export const CANCELLATION_REASONS = [
  { code: 'customer_unavailable', label: "I won't be available" },
  { code: 'price', label: 'Price is too high' },
  { code: 'delay', label: 'Taking too long' },
  { code: 'service_issue', label: 'Problem with the service' },
  { code: 'duplicate', label: 'Placed this order twice' },
  { code: 'other', label: 'Other' },
];

export const RATING_LABELS = {
  1: 'Very Bad',
  2: 'Bad',
  3: 'Ok-Ok',
  4: 'Good',
  5: 'Very Good',
};

export function isKgBasedService(item) {
  if (item?.unit === 'kg' || item?.isSpecialKgService) return true;
  const lower = String(item?.name || item?.displayName || '').toLowerCase();
  return lower.includes('wash & fold') || lower.includes('wash & iron') || lower.includes('wash & dry');
}

export function buildCartDetailsPayload({
  user,
  customerName = '',
  cart,
  cartMode,
  addressObj,
  contactPhone,
  pickupDate,
  pickupTime,
  dropDate,
  dropTime,
  addPaperBag,
  convenienceFee,
  deliveryFee,
  otherCharges = 0,
  couponCode = null,
  couponDiscount = 0,
  walletAmountUsed = 0,
  paymentMethod = 'cod',
  paymentId = null,
  paymentStatus = 'pending',
  paymentGateway = null,
  proceedWithIroningAnyway = false,
  specialInstructions = '',
  highDemandAreaHit = false,
  subscriptionOrderFields = null,
  orderNumber = 0,
}) {
  const isInstant = cartMode === 'instant';
  const suffix = isInstant ? 'instant' : 'regular';

  const services = {};
  const serviceUnits = {};
  const serviceIds = {};
  const serviceRates = {};
  const serviceItemCosts = {};
  let totalItems = 0;
  let clothesCount = 0;
  let itemSubtotal = 0;

  cart.forEach((item) => {
    const cleanName = String(item.name || item.title || 'Service').trim();
    const key = item.isFeaturedDeal ? `${cleanName}_deal` : `${cleanName}_${suffix}`;
    const qty = Number(item.quantity || 1);
    const rate = Number(item.price || 0);

    services[key] = (services[key] || 0) + qty;
    serviceUnits[key] = item.unit || suffix;
    serviceRates[key] = rate;
    serviceItemCosts[key] = Number((rate * qty).toFixed(2));
    if (item.serviceId) {
      serviceIds[key] = item.serviceId;
    }

    totalItems += qty;
    if (!isKgBasedService(item)) {
      clothesCount += qty;
    }
    itemSubtotal += rate * qty;
  });

  const fullAddressText = addressObj?.landmark
    ? `${addressObj.address}, Near ${addressObj.landmark}${addressObj.area ? `, ${addressObj.area}` : ''}${addressObj.pincode ? ` - ${addressObj.pincode}` : ''}`
    : `${addressObj?.address || ''}${addressObj?.area ? `, ${addressObj.area}` : ''}${addressObj?.pincode ? ` - ${addressObj.pincode}` : ''}`;

  const area = addressObj?.area || extractAreaFromText(fullAddressText) || 'Pune';
  const fallbackCoords = getCoordsForArea(area);
  const latitude = Number.isFinite(Number(addressObj?.location?.latitude))
    ? Number(addressObj.location.latitude)
    : fallbackCoords.latitude ?? DEFAULT_PUNE_COORDS.latitude;
  const longitude = Number.isFinite(Number(addressObj?.location?.longitude))
    ? Number(addressObj.location.longitude)
    : fallbackCoords.longitude ?? DEFAULT_PUNE_COORDS.longitude;

  const effectiveConvenienceFee = Number(convenienceFee || 0);
  const effectiveDeliveryFee = Number(deliveryFee || 0);
  const effectiveOtherCharges = Number(otherCharges || 0);
  const effectiveCouponDiscount = Number(couponDiscount || 0);
  const effectiveWalletUsed = Number(walletAmountUsed || 0);

  const originalTotalCost = Math.max(
    0,
    Number(
      (
        itemSubtotal +
        effectiveConvenienceFee +
        effectiveDeliveryFee +
        effectiveOtherCharges -
        effectiveCouponDiscount
      ).toFixed(2)
    )
  );
  const totalCost = Math.max(0, Number((originalTotalCost - effectiveWalletUsed).toFixed(2)));

  // Normalize Indian mobile to +91XXXXXXXXXX
  const digits = String(contactPhone || user?.mobile || '').replace(/\D/g, '');
  const normalizedPhone = digits.length >= 10 ? `+91${digits.slice(-10)}` : String(contactPhone || '');

  const resolvedUserName = String(
    customerName || user?.name || user?.fullName || user?.displayName || ''
  ).trim();
  if (resolvedUserName.length < 2) {
    throw new Error('Customer name is required to place an order.');
  }

  // NEVER include assignmentFields or serverOnlyOrderFields!
  const docPayload = {
    userId: user.uid,
    userName: resolvedUserName,
    userMobile: normalizedPhone,
    address: fullAddressText.trim() || 'Pune',
    area,
    pickupTime,
    dropTime,
    pickupDate,
    ...(dropDate ? { dropDate } : {}),
    services,
    ...(Object.keys(serviceIds).length > 0 ? { serviceIds } : {}),
    serviceUnits,
    serviceRates,
    serviceItemCosts,
    totalItems,
    ...(clothesCount > 0 ? { clothesCount } : {}),
    originalTotalCost,
    totalCost,
    convenienceFee: effectiveConvenienceFee,
    otherCharges: effectiveOtherCharges,
    status: 'pending',
    ultraFastDelivery: isInstant,
    paperBag: Boolean(addPaperBag),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    orderTimestamp: Date.now(),
    orderNumber,
    walletAmountUsed: effectiveWalletUsed,
    deliveryFee: effectiveDeliveryFee,
    freeDeliveryApplied: effectiveDeliveryFee === 0,
    deliveryCharge: effectiveDeliveryFee,
    paymentMethod,
    paymentId: paymentId || null,
    paymentData: {
      convenienceFee: effectiveConvenienceFee,
      originalAmount: itemSubtotal,
      totalWithFee: originalTotalCost,
      ...(paymentGateway ? { gateway: paymentGateway } : {}),
    },
    paymentStatus: paymentStatus || 'pending',
    ...(proceedWithIroningAnyway ? { proceedWithIroningAnyway: true } : {}),
    ...(specialInstructions ? { specialInstructions } : {}),
    ...(highDemandAreaHit ? { highDemandArea: true } : {}),
    couponDiscount: effectiveCouponDiscount,
    ...(couponCode ? { couponCode: String(couponCode).trim().toUpperCase() } : {}),
    promotionDiscount: 0,
    location: {
      latitude,
      longitude,
      address: fullAddressText.trim() || 'Pune',
      pincode: String(addressObj?.pincode || ''),
      area,
      isManual: addressObj?.location?.isManual !== false,
      selectionSource: 'website',
      timestamp: new Date().toISOString(),
      userEnteredAddress: addressObj?.address || '',
    },
    ...(subscriptionOrderFields || {}),
  };

  return docPayload;
}

/**
 * Place a COD (or wallet-covered) order directly into `cartdetails` matching mobile app 100%.
 */
export async function placeCartDetailsOrder(params) {
  const { user, couponCode } = params;
  if (!user?.uid) throw new Error('Please sign in to place your order.');

  let orderNumber = 0;
  try {
    const countSnap = await getCountFromServer(
      query(collection(db, 'cartdetails'), where('userId', '==', user.uid))
    );
    orderNumber = countSnap.data().count || 0;
  } catch {
    orderNumber = 0;
  }

  const payload = buildCartDetailsPayload({ ...params, orderNumber });
  const docRef = await addDoc(collection(db, 'cartdetails'), payload);

  // Record coupon redemption if a coupon was applied
  if (couponCode) {
    const upper = String(couponCode).trim().toUpperCase();
    addDoc(collection(db, 'used_coupons'), {
      userId: user.uid,
      couponCode: upper,
      orderId: docRef.id,
      usedAt: serverTimestamp(),
    }).catch((err) => console.warn('Could not record used_coupons:', err?.code || err));
  }

  return { id: docRef.id, ...payload };
}

/**
 * Stash pending order payload in top-level `transactions/{merchantOrderId}` before PhonePe redirect.
 * Matches firestore.rules lines 580-608 (ONLY `pendingOrderData` and `realOrderId` keys allowed).
 */
export async function stashPendingPhonePeOrder(merchantOrderId, params, realOrderId = null) {
  const rawPayload = buildCartDetailsPayload({ ...params, paymentMethod: 'phonepe' });
  // Remove FieldValue sentinels inside nested map (serverTimestamp isn't allowed inside nested objects in set)
  const { createdAt, updatedAt, ...cleanPending } = rawPayload;
  await setDoc(
    doc(db, 'transactions', merchantOrderId),
    {
      pendingOrderData: {
        ...cleanPending,
        stashedAt: new Date().toISOString(),
      },
      ...(realOrderId ? { realOrderId } : {}),
    },
    { merge: true }
  );
  return merchantOrderId;
}

/**
 * Subscribe to the user's live orders from `cartdetails` (`where('userId', '==', uid)`).
 */
export function subscribeToUserOrders(uid, onUpdate, onError) {
  if (!uid) {
    onUpdate([]);
    return () => {};
  }
  const q = query(collection(db, 'cartdetails'), where('userId', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => {
          const aTime = a.orderTimestamp || (a.createdAt?.toMillis ? a.createdAt.toMillis() : 0);
          const bTime = b.orderTimestamp || (b.createdAt?.toMillis ? b.createdAt.toMillis() : 0);
          return bTime - aTime;
        });
      onUpdate(list);
    },
    (err) => {
      console.error('Failed to stream cartdetails orders:', err);
      onError?.(err);
    }
  );
}

/**
 * Subscribe to private pickup/delivery OTPs for an active order (`cartdetails/{orderId}/private/otp`).
 */
export function subscribeToOrderOtp(orderId, onUpdate) {
  if (!orderId) {
    onUpdate(null);
    return () => {};
  }
  return onSnapshot(
    doc(db, 'cartdetails', orderId, 'private', 'otp'),
    (snap) => {
      onUpdate(snap.exists() ? snap.data() : null);
    },
    () => {
      onUpdate(null);
    }
  );
}

/**
 * Cancel an order via the server-side `cancelMyOrder` Cloud Function (handles wallet refund safely).
 */
export async function cancelOrderViaServer(orderId, reasonCode, note = '') {
  const fn = httpsCallable(functions, 'cancelMyOrder');
  const res = await fn({
    orderId,
    reasonCode,
    note: String(note || '').trim(),
  });
  return res.data;
}

/**
 * Submit a post-delivery star rating & review on `cartdetails/{orderId}`.
 * Strictly writes ONLY keys allowed by firestore.rules line 325.
 */
export async function submitOrderRating({ orderId, userId, rating, review = '' }) {
  const numericRating = Math.max(1, Math.min(5, Number(rating) || 5));
  const payload = {
    rating: numericRating,
    ratingLabel: RATING_LABELS[numericRating] || 'Good',
    ratedAt: serverTimestamp(),
    ratedBy: userId,
    updatedAt: serverTimestamp(),
  };
  const trimmedReview = String(review || '').trim();
  if (trimmedReview) {
    payload.review = trimmedReview;
  }
  await updateDoc(doc(db, 'cartdetails', orderId), payload);
}
