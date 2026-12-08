import {
  collection,
  getCountFromServer,
  getDocs,
  query,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';

const SEQUENTIAL_OFFER_REQUIREMENTS = {
  ANDESFIRST: 0,
  ANDESECOND: 1,
  ANDESTHIRD: 2,
};

function parseDateValue(v) {
  if (!v) return null;
  if (typeof v.toDate === 'function') return v.toDate();
  if (v instanceof Date) return v;
  const parsed = new Date(v);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function isCouponCurrentlyActive(data) {
  if (!data || data.hidden === true) return false;
  const active = data.isActive ?? data.active;
  if (active === false || active === 0 || String(active).toLowerCase() === 'false') {
    return false;
  }

  const now = new Date();
  const until = parseDateValue(data.validUntil ?? data.expiresAt);
  if (until && now >= until) return false;

  const from = parseDateValue(data.validFrom);
  if (from && now < from) return false;

  return true;
}

/**
 * Mirrors andes_now_user/lib/services/tiered_coupon.dart
 */
export function parseCouponTiers(coupon) {
  if (!Array.isArray(coupon?.tiers)) return [];
  return coupon.tiers
    .filter((t) => t && typeof t === 'object')
    .map((t) => ({
      minOrder: Number(t.minOrder ?? 0),
      discount: Number(t.discount ?? 0),
    }))
    .filter((t) => t.discount > 0 && Number.isFinite(t.minOrder))
    .sort((a, b) => a.minOrder - b.minOrder);
}

export function computeTieredDiscount(tiers, itemTotal) {
  let best = 0;
  for (const t of tiers) {
    if (itemTotal >= t.minOrder && t.discount > best) {
      best = t.discount;
    }
  }
  return Math.max(0, Math.min(best, itemTotal));
}

export async function fetchAvailableCoupons(uid) {
  const byCode = new Map();

  // 1. Global active offers from `available_coupons`
  try {
    const snap = await getDocs(collection(db, 'available_coupons'));
    snap.docs.forEach((d) => {
      const data = d.data() || {};
      const code = String(data.code || data.couponCode || d.id).trim().toUpperCase();
      if (!code || !isCouponCurrentlyActive(data)) return;
      byCode.set(code, { ...data, id: d.id, code, source: 'available_coupons' });
    });
  } catch (err) {
    console.warn('Could not fetch available_coupons:', err?.code || err);
  }

  if (uid) {
    // 2. Personal coupons from `coupons` (`userId == uid`)
    try {
      const snap = await getDocs(query(collection(db, 'coupons'), where('userId', '==', uid)));
      snap.docs.forEach((d) => {
        const data = d.data() || {};
        const code = String(data.code || data.couponCode || d.id).trim().toUpperCase();
        if (!code || !isCouponCurrentlyActive(data)) return;
        if (!byCode.has(code)) {
          byCode.set(code, { ...data, id: d.id, code, source: 'coupons' });
        }
      });
    } catch {
      // ignore
    }

    // 3. Won unused coupons from `user_coupons`
    try {
      const snap = await getDocs(
        query(
          collection(db, 'user_coupons'),
          where('userId', '==', uid),
          where('isUsed', '==', false)
        )
      );
      snap.docs.forEach((d) => {
        const data = d.data() || {};
        const code = String(data.couponCode || data.code || '').trim().toUpperCase();
        if (!code) return;
        const existing = byCode.get(code) || {};
        byCode.set(code, {
          ...existing,
          ...data,
          id: existing.id || d.id,
          code,
          isWonCoupon: true,
        });
      });
    } catch {
      // ignore
    }
  }

  return Array.from(byCode.values());
}

export async function validateAndComputeCoupon({ code, uid, itemTotal, couponsList = null }) {
  const upper = String(code || '').trim().toUpperCase();
  if (!upper) return { valid: false, error: 'Please enter a coupon code.' };

  const list = Array.isArray(couponsList) && couponsList.length > 0
    ? couponsList
    : await fetchAvailableCoupons(uid);

  const coupon = list.find((c) => c.code === upper);
  if (!coupon) {
    return { valid: false, error: 'This coupon code is invalid or expired.' };
  }

  // Sequential new-user offers (ANDESFIRST / ANDESECOND / ANDESTHIRD)
  if (upper in SEQUENTIAL_OFFER_REQUIREMENTS && uid) {
    const requiredOrderIndex = SEQUENTIAL_OFFER_REQUIREMENTS[upper];
    try {
      const orderCountSnap = await getCountFromServer(
        query(collection(db, 'cartdetails'), where('userId', '==', uid))
      );
      const count = orderCountSnap.data().count || 0;
      if (count !== requiredOrderIndex) {
        return {
          valid: false,
          error: `Code ${upper} is valid only on order #${requiredOrderIndex + 1}.`,
        };
      }
    } catch {
      // non-fatal
    }
  }

  // Usage limits on `used_coupons`
  const maxTotal = coupon.maxTotalUses != null ? Number(coupon.maxTotalUses) : null;
  const maxPerUser =
    coupon.maxUsesPerUser != null
      ? Number(coupon.maxUsesPerUser)
      : upper in SEQUENTIAL_OFFER_REQUIREMENTS
      ? 1
      : null;

  if (uid && (maxTotal != null || maxPerUser != null)) {
    try {
      if (maxTotal != null) {
        const totalSnap = await getCountFromServer(
          query(collection(db, 'used_coupons'), where('couponCode', '==', upper))
        );
        if ((totalSnap.data().count || 0) >= maxTotal) {
          return { valid: false, error: 'This coupon has reached its maximum usage limit.' };
        }
      }
      if (maxPerUser != null) {
        const userSnap = await getCountFromServer(
          query(
            collection(db, 'used_coupons'),
            where('couponCode', '==', upper),
            where('userId', '==', uid)
          )
        );
        if ((userSnap.data().count || 0) >= maxPerUser) {
          return { valid: false, error: 'You have already used this coupon.' };
        }
      }
    } catch {
      // non-fatal
    }
  }

  // Tiered coupon calculation
  const tiers = parseCouponTiers(coupon);
  if (tiers.length > 0) {
    const lowestMin = tiers[0].minOrder;
    if (itemTotal < lowestMin) {
      return {
        valid: false,
        error: `Add ₹${Math.ceil(lowestMin - itemTotal)} more to unlock ${upper}.`,
      };
    }
    const discount = computeTieredDiscount(tiers, itemTotal);
    return { valid: true, coupon, discount };
  }

  // Minimum order check
  const minOrder = Number(coupon.minOrder || 0);
  if (minOrder > 0 && itemTotal < minOrder) {
    return {
      valid: false,
      error: `Minimum order value for ${upper} is ₹${minOrder}.`,
    };
  }

  // Percentage or flat discount
  let discount = 0;
  const pct = Number(coupon.discountPercentage || 0);
  const upto = Number(coupon.upto || coupon.maxDiscount || 0);
  const flat = Number(coupon.flatDiscount || coupon.discountAmount || coupon.discount || 0);

  if (pct > 0) {
    discount = (itemTotal * pct) / 100;
    if (upto > 0) discount = Math.min(discount, upto);
  } else if (flat > 0) {
    discount = flat;
  }

  discount = Math.max(0, Math.min(Math.round(discount), itemTotal));

  if (discount === 0 && !coupon.freeDelivery) {
    return { valid: false, error: 'This coupon does not apply to your current cart.' };
  }

  return { valid: true, coupon, discount };
}
