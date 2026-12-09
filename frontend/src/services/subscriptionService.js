import { collection, getDocs } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from '../firebase';

function toDateObj(val) {
  if (!val) return null;
  if (typeof val.toDate === 'function') return val.toDate();
  if (val instanceof Date) return val;
  if (typeof val === 'number') return new Date(val);
  const parsed = new Date(val);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * Derive active subscription summary directly from the user's hydrated Firestore doc
 * (zero Cloud Function calls on page load!).
 */
export function getActiveSubscriptionSummary(user) {
  if (!user) return { active: false };
  const expiryDate = toDateObj(user.subscriptionExpiryDate);
  const notExpired = !expiryDate || expiryDate.getTime() > Date.now();
  const active = user.subscriptionActive === true && notExpired;
  const planKg = Number(user.subscriptionPlanKg || 0);
  const usedKg = Number(user.subscriptionUsedKg || 0);
  const remainingKg = Math.max(0, Number((planKg - usedKg).toFixed(2)));

  return {
    active,
    planId: user.subscriptionPlanId || '',
    planKg,
    usedKg,
    remainingKg,
    amount: Number(user.subscriptionAmount || 0),
    startDate: toDateObj(user.subscriptionStartDate),
    expiryDate,
    couponCode: user.subscriptionCouponCode || '',
  };
}

function normalizePlanDoc(docSnap, isStudent = false) {
  const d = docSnap.data() || {};
  if (d.active === false || d.isActive === false || d.deleted === true) return null;
  const kind = ['kg', 'piece', 'both'].includes(d.kind) ? d.kind : 'kg';
  const kg = kind === 'piece' ? 0 : Number(d.kg || 0);
  const price = Number(d.price || 0);
  if (price <= 0) return null;
  if (kind !== 'piece' && kg <= 0) return null;

  const pieces = {};
  if (kind !== 'kg' && d.pieces && typeof d.pieces === 'object') {
    ['iron', 'dry_cleaning', 'shoe_cleaning'].forEach((k) => {
      const n = Math.floor(Number(d.pieces[k] || 0));
      if (n > 0) pieces[k] = n;
    });
  }
  if (kind !== 'kg' && Object.keys(pieces).length === 0) return null;

  const originalPrice =
    Number(d.originalPrice || 0) > price ? Number(d.originalPrice) : price;
  const validityDays = Number(d.validityDays || 30);
  const totalPieces = Object.values(pieces).reduce((s, n) => s + n, 0);

  return {
    id: docSnap.id,
    isStudent,
    label:
      d.label ||
      (kind === 'piece' ? `${totalPieces} piece plan` : `${kg} kg plan`),
    subtitle: d.subtitle || (d.kgService === 'wash_fold' ? 'Wash & Fold' : 'Wash & Iron'),
    kind,
    kgService: d.kgService === 'wash_fold' ? 'wash_fold' : 'wash_iron',
    kg,
    pieces,
    totalPieces,
    price,
    originalPrice,
    savings: Math.max(0, originalPrice - price),
    validityDays,
    badge: d.badge || '',
    bonusText: d.bonusText || d.bonus || '',
    highlights: Array.isArray(d.highlights) ? d.highlights.filter(Boolean).slice(0, 6) : [],
    pickupCount: Number(d.pickups?.count || 0),
    pickupPer: d.pickups?.per === 'week' ? 'week' : 'month',
    maxKgPerPickup: Number(d.maxKgPerPickup || 0),
    turnaroundHours: Number(d.turnaroundHours || 0),
    displayOrder: Number(d.displayOrder ?? 999),
  };
}

export async function fetchSubscriptionPlans() {
  const [regSnap, stuSnap] = await Promise.all([
    getDocs(collection(db, 'subscription_plans')).catch(() => ({ docs: [] })),
    getDocs(collection(db, 'student_plans')).catch(() => ({ docs: [] })),
  ]);

  const regular = regSnap.docs
    .map((d) => normalizePlanDoc(d, false))
    .filter(Boolean)
    .sort((a, b) => a.displayOrder - b.displayOrder || a.price - b.price);

  const student = stuSnap.docs
    .map((d) => normalizePlanDoc(d, true))
    .filter(Boolean)
    .sort((a, b) => a.displayOrder - b.displayOrder || a.price - b.price);

  return { regular, student };
}

export async function fetchLiveSubscriptionStatus() {
  const fn = httpsCallable(functions, 'getSubscriptionStatus');
  const res = await fn();
  return res.data || null;
}

export async function validateSubscriptionCoupon(planId, code) {
  const fn = httpsCallable(functions, 'validateSubscriptionCoupon');
  const res = await fn({ planId, code: String(code || '').trim().toUpperCase() });
  return res.data || {};
}

export async function activateSubscriptionViaServer(merchantTransactionId) {
  const fn = httpsCallable(functions, 'activateSubscription');
  const res = await fn({ merchantTransactionId });
  return res.data || {};
}

/**
 * Estimate plan cover for regular wash & fold / wash & iron cart items
 * and build the optional `usesSubscription` / `subscriptionEstimate` order fields
 * matching `PlanCoverService.orderFields()`.
 */
export function computePlanCoverEstimate(activeSub, cart, cartMode) {
  if (!activeSub?.active || cartMode === 'instant' || !Array.isArray(cart) || cart.length === 0) {
    return { estimatedCoverAmount: 0, orderFields: null };
  }

  let kgLeft = activeSub.remainingKg || 0;
  let coveredAmount = 0;
  let coveredKg = 0;

  for (const item of cart) {
    if (kgLeft <= 0) break;
    const name = String(item.name || item.displayName || '').toLowerCase();
    const isRegularKgWash =
      item.unit === 'kg' && (name.includes('wash & iron') || name.includes('wash & fold'));
    if (!isRegularKgWash) continue;

    const qty = Number(item.quantity || 0);
    const takeKg = Math.min(kgLeft, qty);
    if (takeKg > 0) {
      coveredKg += takeKg;
      coveredAmount += takeKg * Number(item.price || 0);
      kgLeft -= takeKg;
    }
  }

  if (coveredKg <= 0) {
    return { estimatedCoverAmount: 0, orderFields: null };
  }

  return {
    estimatedCoverAmount: coveredAmount,
    orderFields: {
      usesSubscription: true,
      subscriptionEstimate: {
        usesPlan: true,
        coveredKg: Number(coveredKg.toFixed(2)),
        estimatedSavings: Number(coveredAmount.toFixed(2)),
      },
    },
  };
}
