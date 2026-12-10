import { collection, getDocs } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from '../firebase';

export const PIECE_KEYS = ['iron', 'dry_cleaning', 'shoe_cleaning'];

export const PIECE_LABELS = {
  iron: 'Ironing',
  dry_cleaning: 'Dry Cleaning',
  shoe_cleaning: 'Shoe Care',
};

const round2 = (n) => Math.round(n * 100) / 100;

function toDateObj(val) {
  if (!val) return null;
  if (typeof val.toDate === 'function') return val.toDate();
  if (val instanceof Date) return val;
  if (typeof val === 'number') return new Date(val);
  const parsed = new Date(val);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

const baseName = (name) =>
  String(name || '')
    .toLowerCase()
    .replace(/\s*\([^)]*\)\s*$/, '')
    .replace(/_/g, ' ')
    .replace(/\s+and\s+/g, ' & ')
    .replace(/\s+/g, ' ')
    .trim();

export function isExpressOrPremiumItem(item, cartMode = 'regular') {
  if (cartMode === 'instant' || item?.instantOnly) return true;
  const cat = String(item?.mainCategory || item?.category || '').trim().toLowerCase();
  if (cat.startsWith('premium')) return true;
  const key = String(item?.name || item?.id || '').trim();
  return /_(instant|premium)$/i.test(key);
}

/**
 * Exact mirror of `andes_now_rider/functions/src/subscription_cover.ts` kgServiceKeyFor.
 */
export function planKgServiceKeyFor(item, cartMode = 'regular') {
  if (isExpressOrPremiumItem(item, cartMode)) return null;
  if (item?.unit && item.unit !== 'kg') return null;
  const raw = String(item?.name || item?.displayName || '').replace(/_regular$/i, '');
  const n = baseName(raw);
  if (n === 'wash & iron' || n === 'wash iron') return 'wash_iron';
  if (n === 'wash & fold' || n === 'wash fold') return 'wash_fold';
  return null;
}

/**
 * Exact mirror of `andes_now_rider/functions/src/subscription_cover.ts` pieceKeyFor.
 */
export function planPieceKeyFor(item, cartMode = 'regular') {
  if (isExpressOrPremiumItem(item, cartMode)) return null;
  const cat = String(item?.mainCategory || item?.category || '').trim().toLowerCase();
  if (cat === 'dry cleaning' || cat === 'dry_cleaning' || cat === 'drycleaning') {
    return 'dry_cleaning';
  }
  if (cat === 'shoes' || cat === 'footwear') {
    return 'shoe_cleaning';
  }
  if (planKgServiceKeyFor(item, cartMode)) return null;
  const raw = String(item?.name || item?.displayName || '').replace(/_regular$/i, '');
  const n = baseName(raw);
  if (/\biron(ing)?\b|\bpress(ing)?\b/.test(n)) return 'iron';
  return null;
}

/**
 * Derive active subscription summary from the user's hydrated Firestore doc
 * (zero Cloud Function calls on page load), optionally enriched with live
 * server data from `getSubscriptionStatus` (called only for active subscribers).
 */
export function getActiveSubscriptionSummary(user, liveStatus = null) {
  if (liveStatus && typeof liveStatus === 'object') {
    const plan = liveStatus.plan || {};
    const active = liveStatus.active === true;
    const kind = ['kg', 'piece', 'both'].includes(plan.kind) ? plan.kind : 'kg';
    const kg = kind === 'piece' ? 0 : Number(plan.kg || 0);
    const kgLeft =
      typeof liveStatus.kgLeft === 'number'
        ? Math.max(0, round2(liveStatus.kgLeft))
        : Math.max(0, round2(kg - Number(liveStatus.usedKg || 0)));
    const usedKg = Math.max(0, round2(kg - kgLeft));

    const pieces = {};
    const piecesLeft = {};
    const usedPieces = {};
    const rawPlanPieces = plan.pieces || {};
    const rawUsedPieces = liveStatus.usedPieces || {};
    for (const k of PIECE_KEYS) {
      const total = Math.floor(Number(rawPlanPieces[k] || 0));
      if (total > 0) {
        const used = Math.max(0, Math.floor(Number(rawUsedPieces[k] || 0)));
        pieces[k] = total;
        usedPieces[k] = Math.min(total, used);
        piecesLeft[k] = Math.max(0, total - used);
      }
    }

    const expiryDate = liveStatus.endMs
      ? new Date(Number(liveStatus.endMs))
      : toDateObj(user?.subscriptionExpiryDate);

    return {
      active,
      planId: String(plan.planId || user?.subscriptionPlanId || ''),
      label: String(plan.label || user?.subscriptionPlan?.label || 'Active Pass'),
      kind,
      kgService: plan.kgService === 'wash_fold' ? 'wash_fold' : 'wash_iron',
      planKg: kg,
      usedKg,
      remainingKg: kgLeft,
      pieces,
      usedPieces,
      piecesLeft,
      pickupsLeft:
        typeof liveStatus.pickupsLeft === 'number' ? liveStatus.pickupsLeft : null,
      amount: Number(user?.subscriptionAmount || plan.price || 0),
      startDate: toDateObj(user?.subscriptionStartDate),
      expiryDate,
      couponCode: user?.subscriptionCouponCode || '',
    };
  }

  if (!user) {
    return {
      active: false,
      planId: '',
      label: '',
      kind: 'kg',
      kgService: 'wash_iron',
      planKg: 0,
      usedKg: 0,
      remainingKg: 0,
      pieces: {},
      usedPieces: {},
      piecesLeft: {},
      pickupsLeft: null,
    };
  }

  const expiryDate = toDateObj(user.subscriptionExpiryDate);
  const notExpired = !expiryDate || expiryDate.getTime() > Date.now();
  const active = user.subscriptionActive === true && notExpired;

  const rawPlan = user.subscriptionPlan && typeof user.subscriptionPlan === 'object'
    ? user.subscriptionPlan
    : null;

  const kind = rawPlan && ['kg', 'piece', 'both'].includes(rawPlan.kind) ? rawPlan.kind : 'kg';
  const planKg = kind === 'piece' ? 0 : Number(rawPlan?.kg ?? user.subscriptionPlanKg ?? 0);
  const usedKg = Number(user.subscriptionUsedKg || 0);
  const remainingKg = Math.max(0, round2(planKg - usedKg));

  const pieces = {};
  const usedPieces = {};
  const piecesLeft = {};
  if (kind !== 'kg' && rawPlan?.pieces && typeof rawPlan.pieces === 'object') {
    const rawUsed = user.subscriptionUsedPieces || {};
    for (const k of PIECE_KEYS) {
      const total = Math.floor(Number(rawPlan.pieces[k] || 0));
      if (total > 0) {
        const used = Math.max(0, Math.floor(Number(rawUsed[k] || 0)));
        pieces[k] = total;
        usedPieces[k] = Math.min(total, used);
        piecesLeft[k] = Math.max(0, total - used);
      }
    }
  }

  return {
    active,
    planId: String(rawPlan?.planId || user.subscriptionPlanId || ''),
    label: String(rawPlan?.label || user.subscriptionPlanLabel || 'Active Pass'),
    kind,
    kgService: rawPlan?.kgService === 'wash_fold' ? 'wash_fold' : 'wash_iron',
    planKg,
    usedKg,
    remainingKg,
    pieces,
    usedPieces,
    piecesLeft,
    pickupsLeft:
      typeof user.subscriptionPickupsLeft === 'number' ? user.subscriptionPickupsLeft : null,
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
    PIECE_KEYS.forEach((k) => {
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
    displayOrder: Number(d.sortOrder ?? d.displayOrder ?? 999),
  };
}

let cachedPlans = null;
let cachedPlansAt = 0;
const PLANS_TTL_MS = 5 * 60 * 1000;

export async function fetchSubscriptionPlans(force = false) {
  const now = Date.now();
  if (!force && cachedPlans && now - cachedPlansAt < PLANS_TTL_MS) {
    return cachedPlans;
  }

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

  cachedPlans = { regular, student };
  cachedPlansAt = now;
  return cachedPlans;
}

let liveStatusCache = { uid: null, data: null, fetchedAt: 0 };

export async function fetchLiveSubscriptionStatus(uid = null, force = false) {
  const now = Date.now();
  if (
    !force &&
    uid &&
    liveStatusCache.uid === uid &&
    liveStatusCache.data &&
    now - liveStatusCache.fetchedAt < 30 * 1000
  ) {
    return liveStatusCache.data;
  }
  const fn = httpsCallable(functions, 'getSubscriptionStatus');
  const res = await fn();
  const data = res.data || null;
  if (uid) {
    liveStatusCache = { uid, data, fetchedAt: now };
  }
  return data;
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
 * Full client-side mirror of `andes_now_rider/functions/src/subscription_cover.ts`
 * supporting kg, piece (iron / dry_cleaning / shoe_cleaning), and combined plans,
 * plus exact overflow math when cart quantity exceeds remaining allowance.
 */
export function computePlanCoverEstimate(activeSub, cart, cartMode = 'regular') {
  const empty = {
    usesPlan: false,
    fullyCovered: false,
    estimatedCoverAmount: 0,
    coveredKg: 0,
    coveredPieces: {},
    coveredLines: [],
    extraLines: [],
    lineBreakdown: {},
    reason: null,
    orderFields: null,
  };

  if (!activeSub?.active || cartMode === 'instant' || !Array.isArray(cart) || cart.length === 0) {
    return empty;
  }

  if (typeof activeSub.pickupsLeft === 'number' && activeSub.pickupsLeft <= 0) {
    return { ...empty, reason: 'pickups_used' };
  }

  let kgLeft = activeSub.kind === 'piece' ? 0 : Math.max(0, Number(activeSub.remainingKg || 0));
  const piecesLeft = {};
  for (const k of PIECE_KEYS) {
    piecesLeft[k] =
      activeSub.kind === 'kg' ? 0 : Math.max(0, Math.floor(Number(activeSub.piecesLeft?.[k] || 0)));
  }

  let coveredAmount = 0;
  let coveredKg = 0;
  const coveredPieces = {};
  const coveredLines = [];
  const extraLines = [];
  const lineBreakdown = {};
  let totalCartValue = 0;

  for (const item of cart) {
    const qty = Number(item.quantity || 0);
    const unitPrice = Number(item.price || 0);
    const subtotal = round2(qty * unitPrice);
    if (qty <= 0 || subtotal <= 0) continue;
    totalCartValue = round2(totalCartValue + subtotal);

    const itemName = item.name || item.displayName || '';
    const kgKey = activeSub.kind !== 'piece' ? planKgServiceKeyFor(item, cartMode) : null;
    const pieceKey = activeSub.kind !== 'kg' ? planPieceKeyFor(item, cartMode) : null;

    if (kgKey && kgKey === activeSub.kgService && kgLeft > 0) {
      const covered = round2(Math.min(kgLeft, qty));
      const extra = round2(Math.max(0, qty - covered));
      const discount = round2(Math.min(subtotal, covered * unitPrice));
      const extraAmt = round2(Math.max(0, subtotal - discount));

      kgLeft = round2(kgLeft - covered);
      coveredKg = round2(coveredKg + covered);
      coveredAmount = round2(coveredAmount + discount);

      coveredLines.push({ name: itemName, unit: 'kg', qty: covered, amount: discount });
      if (extra > 0) {
        extraLines.push({ name: itemName, unit: 'kg', qty: extra, amount: extraAmt });
      }
      lineBreakdown[item.id] = {
        coveredQty: covered,
        extraQty: extra,
        coveredAmount: discount,
        extraAmount: extraAmt,
        bucket: kgKey,
      };
      continue;
    }

    if (pieceKey && piecesLeft[pieceKey] > 0) {
      const intQty = Math.floor(qty);
      const covered = Math.min(piecesLeft[pieceKey], intQty);
      const extra = Math.max(0, intQty - covered);
      const discount = round2(Math.min(subtotal, covered * unitPrice));
      const extraAmt = round2(Math.max(0, subtotal - discount));

      piecesLeft[pieceKey] -= covered;
      coveredPieces[pieceKey] = (coveredPieces[pieceKey] || 0) + covered;
      coveredAmount = round2(coveredAmount + discount);

      coveredLines.push({ name: itemName, unit: 'piece', qty: covered, amount: discount });
      if (extra > 0) {
        extraLines.push({ name: itemName, unit: 'piece', qty: extra, amount: extraAmt });
      }
      lineBreakdown[item.id] = {
        coveredQty: covered,
        extraQty: extra,
        coveredAmount: discount,
        extraAmount: extraAmt,
        bucket: pieceKey,
      };
      continue;
    }

    extraLines.push({
      name: itemName,
      unit: item.unit === 'kg' ? 'kg' : 'piece',
      qty,
      amount: subtotal,
    });
    lineBreakdown[item.id] = {
      coveredQty: 0,
      extraQty: qty,
      coveredAmount: 0,
      extraAmount: subtotal,
      bucket: null,
    };
  }

  if (coveredAmount <= 0) {
    return empty;
  }

  const fullyCovered = extraLines.length === 0 && coveredAmount >= totalCartValue;

  return {
    usesPlan: true,
    fullyCovered,
    estimatedCoverAmount: round2(coveredAmount),
    coveredKg,
    coveredPieces,
    coveredLines,
    extraLines,
    lineBreakdown,
    reason: null,
    orderFields: {
      usesSubscription: true,
      subscriptionEstimate: {
        usesPlan: true,
        discount: round2(coveredAmount),
        coveredKg,
        coveredPieces,
        covered: coveredLines,
        extra: extraLines,
      },
    },
  };
}

/**
 * Checks whether a catalog service is included in the user's active pass,
 * and how many covered units remain after accounting for items already in cart.
 */
export function getServicePassCoverage(service, activeSub, cart = [], cartMode = 'regular') {
  if (!activeSub?.active || cartMode === 'instant' || !service) {
    return { eligible: false, remainingAfterCart: 0, bucket: null };
  }
  if (typeof activeSub.pickupsLeft === 'number' && activeSub.pickupsLeft <= 0) {
    return { eligible: false, remainingAfterCart: 0, bucket: null };
  }

  const kgKey = activeSub.kind !== 'piece' ? planKgServiceKeyFor(service, cartMode) : null;
  if (kgKey && kgKey === activeSub.kgService && activeSub.planKg > 0) {
    const cover = computePlanCoverEstimate(activeSub, cart, cartMode);
    const remainingAfterCart = Math.max(0, round2(activeSub.remainingKg - cover.coveredKg));
    return {
      eligible: true,
      remainingAfterCart,
      totalLeft: activeSub.remainingKg,
      bucket: kgKey,
      unit: 'kg',
    };
  }

  const pieceKey = activeSub.kind !== 'kg' ? planPieceKeyFor(service, cartMode) : null;
  if (pieceKey && (activeSub.pieces?.[pieceKey] || 0) > 0) {
    const cover = computePlanCoverEstimate(activeSub, cart, cartMode);
    const usedInCart = cover.coveredPieces?.[pieceKey] || 0;
    const totalLeft = activeSub.piecesLeft?.[pieceKey] || 0;
    const remainingAfterCart = Math.max(0, totalLeft - usedInCart);
    return {
      eligible: true,
      remainingAfterCart,
      totalLeft,
      bucket: pieceKey,
      unit: 'piece',
    };
  }

  return { eligible: false, remainingAfterCart: 0, bucket: null };
}

/**
 * Recommends the best-value Andes Pass for a non-subscriber's current cart
 * whenever their cart contains pass-eligible items (Dry Cleaning, Ironing, or Wash kg).
 */
export function findBestPassUpsell(cart = [], plans = [], activeSub = null, cartMode = 'regular') {
  if (activeSub?.active || cartMode === 'instant' || !Array.isArray(cart) || cart.length === 0) {
    return null;
  }
  if (!Array.isArray(plans) || plans.length === 0) return null;

  let best = null;

  for (const plan of plans) {
    if (!plan || plan.price <= 0) continue;
    const simulatedSub = {
      active: true,
      kind: plan.kind,
      kgService: plan.kgService,
      planKg: plan.kg,
      remainingKg: plan.kg,
      pieces: plan.pieces || {},
      piecesLeft: { ...(plan.pieces || {}) },
      pickupsLeft: null,
    };
    const cover = computePlanCoverEstimate(simulatedSub, cart, cartMode);
    if (!cover.usesPlan || cover.estimatedCoverAmount <= 0) continue;

    // Only recommend when the cart has meaningful match (covers >= ₹120 or >= 2 eligible pieces)
    const totalCoveredPieces = Object.values(cover.coveredPieces || {}).reduce((s, n) => s + n, 0);
    if (cover.estimatedCoverAmount < 120 && totalCoveredPieces < 2 && cover.coveredKg < 2) {
      continue;
    }

    const immediateSavings = round2(cover.estimatedCoverAmount - plan.price);
    const remainingIron = Math.max(0, (plan.pieces?.iron || 0) - (cover.coveredPieces?.iron || 0));
    const remainingDc = Math.max(
      0,
      (plan.pieces?.dry_cleaning || 0) - (cover.coveredPieces?.dry_cleaning || 0)
    );
    const remainingKg = Math.max(0, round2((plan.kg || 0) - cover.coveredKg));

    // Score prefers plans that immediately beat cart price, or highest coverage-to-price ratio
    const score =
      immediateSavings > 0
        ? 1000 + immediateSavings
        : (cover.estimatedCoverAmount / plan.price) * 500 - plan.price * 0.05;

    if (!best || score > best.score) {
      best = {
        plan,
        coveredNow: cover.estimatedCoverAmount,
        immediateSavings,
        remainingIron,
        remainingDc,
        remainingKg,
        score,
      };
    }
  }

  return best;
}
