import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase';

/**
 * Built-in fallback Home coupons matching andes_now_user HomeConfigService.defaultHomeCoupons.
 * Shown immediately for guests (since `available_coupons` requires auth) and while Firestore loads.
 */
export const DEFAULT_HOME_COUPONS = [
  {
    id: 'SAVE50',
    code: 'SAVE50',
    labelTop: 'FLAT',
    label: '₹50 OFF',
    discount: 50,
    discountType: 'flat',
    minOrder: 500,
    description: '₹50 OFF on cart value above ₹500',
  },
  {
    id: 'SAVE75',
    code: 'SAVE75',
    labelTop: 'FLAT',
    label: '₹75 OFF',
    discount: 75,
    discountType: 'flat',
    minOrder: 750,
    description: '₹75 OFF on cart value above ₹750',
  },
  {
    id: 'SAVE100',
    code: 'SAVE100',
    labelTop: 'FLAT',
    label: '₹100 OFF',
    discount: 100,
    discountType: 'flat',
    minOrder: 1000,
    description: '₹100 OFF on cart value above ₹1,000',
  },
];

/**
 * Exact Steal Deals bands matching andes_now_user/lib/screen/home_v2/steal_deals_logic.dart
 */
export const STEAL_BANDS = [
  { id: 'trending', label: 'Trending', caption: 'Shoes & Blankets', min: null, max: null },
  { id: 's9', label: '₹9', caption: 'Store', min: null, max: 9 },
  { id: 's19', label: '₹19', caption: 'Store', min: 9, max: 19 },
  { id: 's49', label: '₹49', caption: 'Store', min: 19, max: 49 },
  { id: 's99', label: '₹99', caption: 'Store', min: 49, max: 99 },
];

const toPositive = (v) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : null;
};

const bandContainsDeal = (band, deal) => {
  if (band.id === 'trending') {
    const name = (deal.name || '').toLowerCase();
    const cat = (deal.category || '').toLowerCase();
    return (
      name.includes('shoe') ||
      name.includes('sneaker') ||
      name.includes('footwear') ||
      name.includes('blanket') ||
      cat.includes('footwear') ||
      cat.includes('shoe')
    );
  }
  return (
    (band.min === null || deal.price > band.min) &&
    (band.max === null || deal.price <= band.max)
  );
};

export function groupStealDealsByBand(deals, perBand = 12) {
  const sorted = [...deals].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  const out = [];

  for (const band of STEAL_BANDS) {
    const matching = sorted.filter((d) => {
      if (Array.isArray(d.bands) && d.bands.length > 0) {
        return d.bands.includes(band.id);
      }
      if (band.id === 'trending') {
        return bandContainsDeal(band, d);
      }
      const firstBand =
        STEAL_BANDS.find((x) => x.id !== 'trending' && bandContainsDeal(x, d)) ||
        STEAL_BANDS[STEAL_BANDS.length - 1];
      return firstBand.id === band.id;
    });

    if (matching.length > 0) {
      out.push({ band, deals: matching.slice(0, perBand) });
    }
  }
  return out;
}

/**
 * Fetches live `steal_deals` (public read per firestore.rules).
 */
export async function fetchStealDeals() {
  try {
    const snap = await getDocs(collection(db, 'steal_deals'));
    const deals = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data() || {};
      if (d.active === false) return;
      const name = String(d.name || '').trim();
      const price = Number(d.price);
      if (!name || !Number.isFinite(price) || price < 0) return;

      const original = toPositive(d.originalPrice);
      const image = String(d.image || '').trim();
      const subtitle = String(d.subtitle || '').trim();

      deals.push({
        id: `deal_${docSnap.id}`,
        docId: docSnap.id,
        name,
        displayName: name,
        serviceName: String(d.serviceName || name),
        category: String(d.category || ''),
        price,
        originalPrice: original && original > price ? original : null,
        saving: original && original > price ? original - price : 0,
        unit: String(d.unit || 'piece'),
        isKg: false,
        minCartValue: toPositive(d.minCartValue),
        subtitle: subtitle || null,
        image: image.startsWith('http') ? image : null,
        isFeaturedDeal: true,
        bands: Array.isArray(d.bands) ? d.bands.map(String) : [],
        sortOrder: Number(d.sortOrder || 0),
      });
    });

    deals.sort((a, b) => a.sortOrder - b.sortOrder);
    return deals;
  } catch (err) {
    console.warn('Could not load steal_deals:', err);
    return [];
  }
}

/**
 * Fetches `available_coupons` with `showOnHome: true` when user is signed in;
 * otherwise returns DEFAULT_HOME_COUPONS cleanly without triggering rules errors.
 */
export async function fetchHomeCoupons(isAuthenticated) {
  if (!isAuthenticated) {
    return DEFAULT_HOME_COUPONS;
  }
  try {
    const q = query(
      collection(db, 'available_coupons'),
      where('showOnHome', '==', true)
    );
    const snap = await getDocs(q);
    const now = new Date();
    const list = [];

    snap.forEach((docSnap) => {
      const c = { id: docSnap.id, ...docSnap.data() };
      if (c.isActive === false || c.hidden === true) return;
      const until = c.validUntil || c.expiresAt;
      if (until?.toDate && until.toDate() <= now) return;
      const from = c.validFrom;
      if (from?.toDate && from.toDate() > now) return;

      const code = String(c.code || c.couponCode || c.id || '').toUpperCase();
      const pct = Number(c.discountPercentage || 0);
      const flat = Number(c.discount || c.upto || 0);
      const isFirst = Boolean(c.firstTimeOnly);

      list.push({
        ...c,
        code,
        labelTop: String(c.labelTop || (isFirst ? 'NEW USER' : pct > 0 ? 'GET' : 'FLAT')),
        label: String(
          c.label ||
            (pct > 0 ? `${pct}% OFF` : flat > 0 ? `₹${flat} OFF` : c.title || code)
        ),
        minOrder: Number(c.minOrder || 0),
        homeOrder: Number(c.homeOrder || 0),
      });
    });

    list.sort((a, b) => a.homeOrder - b.homeOrder);
    return list.length > 0 ? list : DEFAULT_HOME_COUPONS;
  } catch (err) {
    console.warn('Could not load home coupons:', err);
    return DEFAULT_HOME_COUPONS;
  }
}
