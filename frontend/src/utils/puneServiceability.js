// Pune serviceability, locality extraction (mirrors andes_now_user area_extraction_service.dart),
// and pickup/drop slot helpers (mirrors orderScheduleDates in firebase_order_service.dart).

export const PUNE_PINCODE_REGEX = /^411\d{3}$/;

// Approximate Pune & PCMC bounding box
export const PUNE_BOUNDS = {
  minLat: 18.38,
  maxLat: 18.72,
  minLng: 73.68,
  maxLng: 74.05,
};

export const DEFAULT_PUNE_COORDS = {
  latitude: 18.5204,
  longitude: 73.8567,
};

export const PUNE_AREA_COORDS = {
  Kothrud: { latitude: 18.5074, longitude: 73.8077, pincode: '411038' },
  'Karve Nagar': { latitude: 18.4896, longitude: 73.8165, pincode: '411052' },
  Warje: { latitude: 18.4865, longitude: 73.7968, pincode: '411058' },
  'Chandani Chowk': { latitude: 18.5082, longitude: 73.7798, pincode: '411021' },
  Erandwane: { latitude: 18.5089, longitude: 73.8313, pincode: '411004' },
  Deccan: { latitude: 18.5158, longitude: 73.8414, pincode: '411004' },
  Shivajinagar: { latitude: 18.5308, longitude: 73.8475, pincode: '411005' },
  'Model Colony': { latitude: 18.5293, longitude: 73.8364, pincode: '411016' },
  'Gokhale Nagar': { latitude: 18.5284, longitude: 73.8295, pincode: '411016' },
  'SB Road': { latitude: 18.5314, longitude: 73.8286, pincode: '411016' },
  'FC Road': { latitude: 18.5229, longitude: 73.8412, pincode: '411004' },
  'JM Road': { latitude: 18.5214, longitude: 73.8458, pincode: '411004' },
  'Pune University Area': { latitude: 18.5529, longitude: 73.8246, pincode: '411007' },
  Bavdhan: { latitude: 18.5135, longitude: 73.7795, pincode: '411021' },
};

export const SERVICEABLE_PINCODES = new Set(
  Object.values(PUNE_AREA_COORDS).map((info) => info.pincode)
);

const AREA_ALIASES = {
  Kothrud: ['kothrud', 'dahanukar', 'mayur colony', 'paud road', 'vanaz', 'karve road', 'mit college', 'bhusari', 'hingne'],
  'Karve Nagar': ['karve nagar', 'karvenagar', 'cummins college'],
  Warje: ['warje', 'warje malwadi'],
  'Chandani Chowk': ['chandani chowk', 'chandni chowk'],
  Erandwane: ['erandwane', 'erandwana', 'law college', 'nal stop', 'prabhat road'],
  Deccan: ['deccan', 'deccan gymkhana', 'garware', 'goodluck'],
  Shivajinagar: ['shivajinagar', 'shivaji nagar', 'bmcc'],
  'Model Colony': ['model colony'],
  'Gokhale Nagar': ['gokhale nagar', 'gokhalenagar'],
  'SB Road': ['sb road', 'senapati bapat', 'jw marriott', 'pavillion'],
  'FC Road': ['fc road', 'fergusson college', 'fergusson'],
  'JM Road': ['jm road', 'jangli maharaj'],
  'Pune University Area': ['pune university', 'sppu', 'university road', 'university circle', 'ganeshkhind'],
  Bavdhan: ['bavdhan'],
};

export function isServiceablePunePincode(pincode) {
  const clean = String(pincode || '').trim();
  return PUNE_PINCODE_REGEX.test(clean) && SERVICEABLE_PINCODES.has(clean);
}

export function isCoordsInPune(lat, lng) {
  const latitude = Number(lat);
  const longitude = Number(lng);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return false;
  return (
    latitude >= PUNE_BOUNDS.minLat &&
    latitude <= PUNE_BOUNDS.maxLat &&
    longitude >= PUNE_BOUNDS.minLng &&
    longitude <= PUNE_BOUNDS.maxLng
  );
}

export function extractAreaFromText(text) {
  const lower = String(text || '').toLowerCase();
  if (!lower) return null;
  for (const [canonical, aliases] of Object.entries(AREA_ALIASES)) {
    if (aliases.some((alias) => lower.includes(alias))) {
      return canonical;
    }
  }
  return null;
}

export function getCoordsForArea(area) {
  if (area && PUNE_AREA_COORDS[area]) {
    return PUNE_AREA_COORDS[area];
  }
  return DEFAULT_PUNE_COORDS;
}

export function formatIsoDate(date) {
  const d = date instanceof Date ? date : new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function formatSlotDateLabel(date, offsetDays = 0) {
  const d = new Date(date);
  const dayPart = `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
  if (offsetDays === 0) return `Today, ${dayPart}`;
  if (offsetDays === 1) return `Tomorrow, ${dayPart}`;
  return `${DAYS_SHORT[d.getDay()]}, ${dayPart}`;
}

export const PICKUP_TIME_WINDOWS = [
  { id: 'morning', label: '9:00 AM - 12:00 PM', startHour: 9, endHour: 12 },
  { id: 'afternoon', label: '12:00 PM - 3:00 PM', startHour: 12, endHour: 15 },
  { id: 'evening', label: '3:00 PM - 6:00 PM', startHour: 15, endHour: 18 },
  { id: 'night', label: '6:00 PM - 9:00 PM', startHour: 18, endHour: 21 },
];

function parseSlotEndHour(label, fallback = 21) {
  const m = String(label || '').match(/-\s*(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/i);
  if (!m) return fallback;
  let hr = Number(m[1]);
  const ampm = m[3].toUpperCase();
  if (ampm === 'PM' && hr < 12) hr += 12;
  if (ampm === 'AM' && hr === 12) hr = 0;
  return hr;
}

function normalizeConfigSlots(configTimeSlots) {
  if (!Array.isArray(configTimeSlots) || configTimeSlots.length === 0) {
    return PICKUP_TIME_WINDOWS;
  }
  const parsed = configTimeSlots
    .filter((s) => (typeof s === 'string' ? s.trim().length > 0 : s && s.active !== false && (s.label || s.slot)))
    .map((s, idx) => {
      if (typeof s === 'string') {
        const label = s.trim();
        return {
          id: `slot_${idx}`,
          label,
          endHour: parseSlotEndHour(label, 21),
        };
      }
      const label = String(s.label || s.slot).trim();
      return {
        id: s.id || `slot_${idx}`,
        label,
        startHour: Number.isFinite(Number(s.startHour)) ? Number(s.startHour) : undefined,
        endHour: Number.isFinite(Number(s.endHour))
          ? Number(s.endHour)
          : parseSlotEndHour(label, 21),
      };
    });
  return parsed.length > 0 ? parsed : PICKUP_TIME_WINDOWS;
}

export function buildPickupDateOptions(isInstant = false, configTimeSlots = null) {
  const now = new Date();
  const baseWindows = normalizeConfigSlots(configTimeSlots);
  const daysCount = isInstant ? 2 : 4;
  return Array.from({ length: daysCount }, (_, offset) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    const iso = formatIsoDate(d);
    const windows = baseWindows.map((w) => {
      const passed = offset === 0 && now.getHours() >= (w.endHour || 21) - 1;
      return { ...w, passed };
    });
    const hasOpenSlot = windows.some((w) => !w.passed);
    return {
      offset,
      iso,
      date: d,
      label: formatSlotDateLabel(d, offset),
      windows,
      hasOpenSlot,
    };
  }).filter((d) => d.hasOpenSlot);
}

export function buildDropSlotInfo(pickupDateIso, pickupWindowLabel, isInstant = false) {
  const [y, m, day] = pickupDateIso.split('-').map(Number);
  const pickupDate = new Date(y, (m || 1) - 1, day || 1);
  if (isInstant) {
    return {
      dropDate: pickupDateIso,
      dropTime: `${formatSlotDateLabel(pickupDate, pickupDateIso === formatIsoDate(new Date()) ? 0 : 1)} · Express 4h Delivery`,
    };
  }
  const dropDate = new Date(pickupDate.getFullYear(), pickupDate.getMonth(), pickupDate.getDate() + 1);
  const today = new Date();
  const diffDays = Math.round(
    (dropDate.setHours(0, 0, 0, 0) - new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()) /
      86400000
  );
  return {
    dropDate: formatIsoDate(dropDate),
    dropTime: `${formatSlotDateLabel(dropDate, diffDays)} · ${pickupWindowLabel}`,
  };
}
