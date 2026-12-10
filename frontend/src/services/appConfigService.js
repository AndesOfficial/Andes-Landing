import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';

/**
 * Live store configuration from `store_settings/config` — mirrors
 * `andes_now_user/lib/services/app_config_service.dart` so web and mobile
 * share the exact same thresholds, time slots, cashback, service details,
 * high-demand areas, family schedule, student referral, and AI chat flag.
 */
export const DEFAULT_APP_CONFIG = {
  minimumOrderValue: 149,
  freeDeliveryThreshold: 149,
  instantEnabled: true,
  instantPausedMessage:
    'Andes Instant is currently paused due to high demand. Please choose our Regular 24-hour service for now.',
  subscriptionsEnabled: true,
  subscriptionPausedMessage:
    'Subscriptions are temporarily unavailable. Please check back later.',
  storeLat: 18.4916667,
  storeLng: 73.8190278,
  serviceRadiusKm: 10.0,
  outOfServiceMessage:
    'Sorry, we do not deliver to this area yet. Please choose an address closer to us, or check back soon.',
  highDemandAreas: null,
  cashback: {
    enabled: true,
    percent: 5,
    minOrder: 149,
    cap: 100,
  },
  bagsSectionEnabled: false,
  servicesCategoriesVisible: {},
  referrerReward: 100,
  refereeReward: 100,
  studentReferral: {
    enabled: false,
    price: 699,
    minOrderValue: 0,
  },
  familySchedule: {
    enabled: true,
    pickupWeekday: 3, // Wednesday (1=Mon .. 7=Sun)
    deliveryWeekday: 5, // Friday
  },
  timeSlots: null, // array of { label, startHour, endHour, ... } or strings from config
  serviceDetails: {},
  aiChatEnabled: false,
};

let cachedConfig = null;
let cachedAt = 0;
const CACHE_TTL_MS = 5 * 60 * 1000;

function numOr(v, fallback) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function parseCategoriesVisible(raw) {
  if (!raw || typeof raw !== 'object') return {};
  const out = {};
  Object.entries(raw).forEach(([k, v]) => {
    if (typeof v === 'boolean') {
      out[String(k).toLowerCase().trim()] = v;
    }
  });
  return out;
}

function parseCashback(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_APP_CONFIG.cashback;
  return {
    enabled: raw.enabled !== false,
    percent: Math.min(100, Math.max(0, numOr(raw.percent, 5))),
    minOrder: Math.max(0, numOr(raw.minOrder, 0)),
    cap: Math.max(0, numOr(raw.cap, 100)),
  };
}

function parseServiceDetailsMap(raw) {
  if (!raw || typeof raw !== 'object') return {};
  const out = {};
  Object.entries(raw).forEach(([k, val]) => {
    if (!val || typeof val !== 'object') return;
    const key = String(k).toLowerCase().replace(/\s+/g, ' ').trim();
    const expect = Array.isArray(val.expect)
      ? val.expect.map((s) => String(s).trim()).filter(Boolean)
      : [];
    const notIncluded = Array.isArray(val.notIncluded)
      ? val.notIncluded.map((s) => String(s).trim()).filter(Boolean)
      : [];
    if (key && (expect.length > 0 || notIncluded.length > 0)) {
      out[key] = { expect, notIncluded };
    }
  });
  return out;
}

function parseHighDemand(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const mode = String(raw.mode || 'log').toLowerCase();
  const pincodes = Array.isArray(raw.pincodes)
    ? raw.pincodes.map((p) => String(p).trim()).filter(Boolean)
    : [];
  const localities = Array.isArray(raw.localities)
    ? raw.localities.map((l) => String(l).toLowerCase().trim()).filter(Boolean)
    : [];
  if (pincodes.length === 0 && localities.length === 0) return null;
  return {
    mode, // 'block' | 'log'
    pincodes,
    localities,
    message:
      String(raw.message || '').trim() ||
      'This area is currently experiencing high demand. Please try again later.',
  };
}

export async function fetchAppConfig(force = false) {
  const now = Date.now();
  if (!force && cachedConfig && now - cachedAt < CACHE_TTL_MS) {
    return cachedConfig;
  }
  try {
    const snap = await getDoc(doc(db, 'store_settings', 'config'));
    if (snap.exists()) {
      const d = snap.data() || {};
      const fam = d.family_plan_schedule || {};
      const stu = d.student_referral || {};
      const aiChat = d.ai_chat || {};
      cachedConfig = {
        ...DEFAULT_APP_CONFIG,
        minimumOrderValue: numOr(d.minimum_order_value, DEFAULT_APP_CONFIG.minimumOrderValue),
        freeDeliveryThreshold: numOr(
          d.free_delivery_threshold,
          DEFAULT_APP_CONFIG.freeDeliveryThreshold
        ),
        instantEnabled:
          typeof d.instant_enabled === 'boolean'
            ? d.instant_enabled
            : DEFAULT_APP_CONFIG.instantEnabled,
        instantPausedMessage:
          String(d.instant_paused_message || '').trim() ||
          DEFAULT_APP_CONFIG.instantPausedMessage,
        subscriptionsEnabled:
          typeof d.subscriptions_enabled === 'boolean'
            ? d.subscriptions_enabled
            : DEFAULT_APP_CONFIG.subscriptionsEnabled,
        subscriptionPausedMessage:
          String(d.subscription_paused_message || '').trim() ||
          DEFAULT_APP_CONFIG.subscriptionPausedMessage,
        storeLat: numOr(d.store_lat, DEFAULT_APP_CONFIG.storeLat),
        storeLng: numOr(d.store_lng, DEFAULT_APP_CONFIG.storeLng),
        serviceRadiusKm: numOr(d.service_radius_km, DEFAULT_APP_CONFIG.serviceRadiusKm),
        outOfServiceMessage:
          String(d.out_of_service_message || '').trim() ||
          DEFAULT_APP_CONFIG.outOfServiceMessage,
        highDemandAreas: parseHighDemand(d.high_demand_areas),
        cashback: parseCashback(d.cashback),
        bagsSectionEnabled:
          typeof d.bags_section_enabled === 'boolean'
            ? d.bags_section_enabled
            : DEFAULT_APP_CONFIG.bagsSectionEnabled,
        servicesCategoriesVisible: parseCategoriesVisible(d.services_categories_visible),
        referrerReward: numOr(d.referrer_reward, DEFAULT_APP_CONFIG.referrerReward),
        refereeReward: numOr(d.referee_reward, DEFAULT_APP_CONFIG.refereeReward),
        studentReferral: {
          enabled: stu.enabled === true,
          price: numOr(stu.price, 699),
          minOrderValue: numOr(stu.minOrderValue, 0),
        },
        familySchedule: {
          enabled: fam.enabled !== false,
          pickupWeekday: numOr(fam.pickupWeekday, 3),
          deliveryWeekday: numOr(fam.deliveryWeekday, 5),
        },
        timeSlots: Array.isArray(d.time_slots) && d.time_slots.length > 0 ? d.time_slots : null,
        serviceDetails: parseServiceDetailsMap(d.service_details),
        aiChatEnabled: aiChat.enabled === true,
      };
      cachedAt = now;
      return cachedConfig;
    }
  } catch (err) {
    console.warn('Could not load store_settings/config, using defaults:', err?.code || err);
  }
  return DEFAULT_APP_CONFIG;
}

export function computeCashback(payable, cashbackConfig = DEFAULT_APP_CONFIG.cashback) {
  if (!cashbackConfig?.enabled) return 0;
  const amount = Number(payable || 0);
  if (!Number.isFinite(amount) || amount <= 0 || amount < Number(cashbackConfig.minOrder || 0)) {
    return 0;
  }
  const raw = Math.floor((amount * Number(cashbackConfig.percent || 0)) / 100);
  return Math.min(raw, Number(cashbackConfig.cap || 100));
}

function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function checkAddressServiceability(addressObj, config = DEFAULT_APP_CONFIG) {
  if (!addressObj) return { ok: true, highDemandHit: false };

  const pin = String(addressObj.pincode || '').trim();
  const fullText = `${addressObj.address || ''} ${addressObj.area || ''} ${addressObj.landmark || ''}`.toLowerCase();

  // High-demand area check
  const hd = config?.highDemandAreas;
  let highDemandHit = false;
  if (hd) {
    if (pin && hd.pincodes.includes(pin)) highDemandHit = true;
    if (!highDemandHit && hd.localities.some((loc) => loc && fullText.includes(loc))) {
      highDemandHit = true;
    }
    if (highDemandHit && hd.mode === 'block') {
      return {
        ok: false,
        highDemandHit: true,
        reason: 'high_demand',
        message: hd.message,
      };
    }
  }

  // Distance radius check when coordinates are available
  const lat = Number(addressObj.location?.latitude);
  const lng = Number(addressObj.location?.longitude);
  if (Number.isFinite(lat) && Number.isFinite(lng) && lat !== 0 && lng !== 0) {
    const dist = haversineKm(config.storeLat, config.storeLng, lat, lng);
    if (dist > Number(config.serviceRadiusKm || 10)) {
      return {
        ok: false,
        highDemandHit,
        reason: 'out_of_radius',
        distanceKm: Number(dist.toFixed(1)),
        message: config.outOfServiceMessage,
      };
    }
  }

  return { ok: true, highDemandHit };
}
