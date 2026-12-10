import { PUNE_AREA_COORDS, isServiceablePunePincode } from './puneServiceability';

const STORAGE_KEY = 'andes_detected_location_v2';

const toRad = (deg) => (deg * Math.PI) / 180;

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function findNearestPuneArea(lat, lng) {
  let best = null;
  for (const [name, info] of Object.entries(PUNE_AREA_COORDS)) {
    const dist = haversineKm(lat, lng, info.latitude, info.longitude);
    if (!best || dist < best.dist) {
      best = { name, pincode: info.pincode, dist };
    }
  }
  return best;
}

export function getSavedDetectedLocation() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.display && typeof parsed.serviceable === 'boolean') {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function saveDetectedLocation(loc) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(loc));
  } catch {
    // ignore storage errors
  }
}

/**
 * Reverse-geocodes browser coordinates using OpenStreetMap Nominatim,
 * falling back to nearest Pune locality via Haversine distance.
 */
async function reverseGeocodeCoords(lat, lng) {
  const nearest = findNearestPuneArea(lat, lng);

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
      lat
    )}&lon=${encodeURIComponent(lng)}&addressdetails=1`;

    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      const addr = data?.address || {};
      const postcode = String(addr.postcode || '').replace(/\D/g, '').slice(0, 6);
      const suburb =
        addr.suburb ||
        addr.neighbourhood ||
        addr.city_district ||
        addr.town ||
        addr.village ||
        '';
      const city = addr.city || addr.state_district || addr.county || '';

      if (postcode.length === 6 && isServiceablePunePincode(postcode)) {
        const label = suburb ? `${suburb}, Pune` : nearest ? `${nearest.name}, Pune` : 'Pune';
        return {
          serviceable: true,
          area: `${label} (${postcode})`,
          shortArea: suburb || nearest?.name || 'Pune',
          pincode: postcode,
          display: `${suburb || nearest?.name || 'Pune'}, ${postcode}`,
          lat,
          lng,
        };
      }

      // If Nominatim didn't return a serviceable 6-digit postcode, check proximity (~4.5 km) to Tier 1 areas
      if (nearest && nearest.dist <= 4.5) {
        const label = suburb || nearest.name;
        return {
          serviceable: true,
          area: `${label} (${nearest.pincode})`,
          shortArea: label,
          pincode: nearest.pincode,
          display: `${label}, ${nearest.pincode}`,
          lat,
          lng,
        };
      }

      const outsidePlace = [suburb, city].filter(Boolean).join(', ') || 'your current location';
      return {
        serviceable: false,
        area: outsidePlace,
        shortArea: outsidePlace,
        pincode: postcode || '',
        display: postcode ? `${outsidePlace}, ${postcode}` : outsidePlace,
        message: 'Not available in your area yet. Try a nearby Pune area below, or explore our services.',
        lat,
        lng,
      };
    }
  } catch {
    // Network or CORS abort — fall back cleanly to coordinate distance
  }

  if (nearest && nearest.dist <= 4.5) {
    return {
      serviceable: true,
      area: `${nearest.name} (${nearest.pincode})`,
      shortArea: nearest.name,
      pincode: nearest.pincode,
      display: `${nearest.name}, ${nearest.pincode}`,
      lat,
      lng,
    };
  }

  return {
    serviceable: false,
    area: 'Outside active areas',
    shortArea: 'Outside active areas',
    pincode: '',
    display: '',
    message: 'Not available in your area yet. Try a nearby Pune area below, or explore our services.',
    lat,
    lng,
  };
}

/**
 * Requests browser geolocation and resolves a structured Pune location object.
 */
export function detectUserLocation() {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Location detection is not supported in this browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const result = await reverseGeocodeCoords(latitude, longitude);
          if (result.serviceable) {
            saveDetectedLocation(result);
          }
          resolve(result);
        } catch (err) {
          reject(err);
        }
      },
      (err) => {
        if (err?.code === 1) {
          reject(new Error('Location permission denied. Enter your Pune pincode or pick an area.'));
        } else {
          reject(new Error('Could not detect location. Enter your Pune pincode or pick an area.'));
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 7000,
        maximumAge: 300000,
      }
    );
  });
}
