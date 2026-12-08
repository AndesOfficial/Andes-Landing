import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';

export const DEFAULT_FEE_CONFIG = {
  regularConvenienceFee: 10,
  instantConvenienceFee: 10,
  deliveryFee: 30,
  freeDeliveryRadiusKm: 4,
  distanceChargePerKm: 10,
  freeDeliveryMinOrder: 99,
  paperBagFee: 6,
  showStrikethroughWhenConvenienceFee: null,
  showStrikethroughWhenDeliveryFee: null,
};

let cachedFeeConfig = null;
let lastLoadedAt = 0;
const CACHE_TTL_MS = 5 * 60 * 1000;

export async function fetchFeeConfig(force = false) {
  const now = Date.now();
  if (!force && cachedFeeConfig && now - lastLoadedAt < CACHE_TTL_MS) {
    return cachedFeeConfig;
  }
  try {
    const snap = await getDoc(doc(db, 'fee_config', 'default'));
    if (snap.exists()) {
      const d = snap.data() || {};
      cachedFeeConfig = {
        ...DEFAULT_FEE_CONFIG,
        regularConvenienceFee:
          typeof d.regularConvenienceFee === 'number'
            ? d.regularConvenienceFee
            : DEFAULT_FEE_CONFIG.regularConvenienceFee,
        instantConvenienceFee:
          typeof d.instantConvenienceFee === 'number'
            ? d.instantConvenienceFee
            : DEFAULT_FEE_CONFIG.instantConvenienceFee,
        deliveryFee:
          typeof d.deliveryFee === 'number'
            ? d.deliveryFee
            : DEFAULT_FEE_CONFIG.deliveryFee,
        freeDeliveryRadiusKm:
          typeof d.freeDeliveryRadiusKm === 'number'
            ? d.freeDeliveryRadiusKm
            : DEFAULT_FEE_CONFIG.freeDeliveryRadiusKm,
        distanceChargePerKm:
          typeof d.distanceChargePerKm === 'number'
            ? d.distanceChargePerKm
            : DEFAULT_FEE_CONFIG.distanceChargePerKm,
        showStrikethroughWhenConvenienceFee:
          typeof d.showStrikethroughWhenConvenienceFee === 'number'
            ? d.showStrikethroughWhenConvenienceFee
            : null,
        showStrikethroughWhenDeliveryFee:
          typeof d.showStrikethroughWhenDeliveryFee === 'number'
            ? d.showStrikethroughWhenDeliveryFee
            : null,
      };
      lastLoadedAt = now;
      return cachedFeeConfig;
    }
  } catch (err) {
    console.warn('Could not fetch fee_config/default, using defaults:', err?.code || err);
  }
  return DEFAULT_FEE_CONFIG;
}
