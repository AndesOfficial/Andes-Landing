import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from '../firebase';

export async function fetchHostelPartners() {
  try {
    const snap = await getDocs(collection(db, 'b2b_partner'));
    return snap.docs
      .map((d) => {
        const data = d.data() || {};
        const name = String(data.name || data.partnerName || data.hostelName || d.id).trim();
        return {
          id: d.id,
          name,
          pickupDays: Array.isArray(data.pickupDays) ? data.pickupDays : [],
        };
      })
      .filter((h) => h.name)
      .sort((a, b) => a.name.localeCompare(b.name));
  } catch (err) {
    console.warn('Could not load b2b_partner hostels:', err?.code || err);
    return [];
  }
}

export function isUnlimitedLaundryHostel(hostelName) {
  const lower = String(hostelName || '').toLowerCase().trim();
  return lower.includes('viman nagar') || lower.includes('vimannagar');
}

export function normalizeHostelStatus(raw) {
  const v = String(raw || '').trim().toLowerCase();
  if (v === 'pickup_confirmed' || v === 'pickup confirmed' || v === 'confirmed') {
    return 'pickup confirmed';
  }
  if (v === 'in_process' || v === 'in process' || v === 'processing') {
    return 'in process';
  }
  if (v === 'out_for_delivery' || v === 'out for delivery') {
    return 'out for delivery';
  }
  if (v === 'completed' || v === 'delivered') {
    return 'completed';
  }
  if (v === 'cancelled') {
    return 'cancelled';
  }
  return 'requested';
}

export function hostelStatusLabel(raw) {
  switch (normalizeHostelStatus(raw)) {
    case 'pickup confirmed':
      return 'Pickup confirmed';
    case 'in process':
      return 'In process';
    case 'out for delivery':
      return 'Out for delivery';
    case 'completed':
      return 'Completed';
    case 'cancelled':
      return 'Cancelled';
    default:
      return 'Requested';
  }
}

export function subscribeToHostelOrders(uid, onUpdate, onError) {
  if (!uid) {
    onUpdate([]);
    return () => {};
  }
  const q = query(collection(db, 'hostels_orders'), where('userId', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => {
          const aMs = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
          const bMs = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
          return bMs - aMs;
        });
      onUpdate(list);
    },
    (err) => {
      console.warn('Hostel orders listener error:', err?.code || err);
      onUpdate([]);
      onError?.(err);
    }
  );
}

export function computeMonthlyHostelKg(orders) {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  let totalKg = 0;

  orders.forEach((o) => {
    if (normalizeHostelStatus(o.status) === 'cancelled') return;
    const d = o.createdAt?.toDate ? o.createdAt.toDate() : null;
    if (!d || d.getFullYear() !== y || d.getMonth() !== m) return;
    const weight = Number(o.weight ?? o.clothesWeightKg ?? o.actualWeight ?? 0);
    if (weight > 0) totalKg += weight;
  });

  return Number(totalKg.toFixed(2));
}

export async function saveHostelProfile(uid, { name, hostel, room }) {
  if (!uid) throw new Error('Not authenticated.');
  const trimmedName = String(name || '').trim();
  const trimmedHostel = String(hostel || '').trim();
  const trimmedRoom = String(room || '').trim();

  if (!trimmedName || !trimmedHostel || !trimmedRoom) {
    throw new Error('Please fill in your name, hostel, and room number.');
  }

  // Strictly writes non-protected profile fields per firestore.rules lines 235-252
  await setDoc(
    doc(db, 'users', uid),
    {
      name: trimmedName,
      fullName: trimmedName,
      hostelProfile: {
        name: trimmedName,
        hostel: trimmedHostel,
        room: trimmedRoom,
        setupComplete: true,
        updatedAt: serverTimestamp(),
      },
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

/**
 * Submit a hostel pickup request via Cloud Function `submitHostelPickupRequest`
 * (matching MitwpuScreen.dart lines 826-835 — direct client creates on `hostels_orders`
 * with a non-empty userId are disallowed by firestore.rules).
 */
export async function submitHostelPickup({
  hostel,
  room,
  clothes,
  name,
  userEmail,
  userMobile,
}) {
  const fn = httpsCallable(functions, 'submitHostelPickupRequest');
  const res = await fn({
    hostel: String(hostel || '').trim(),
    room: String(room || '').trim(),
    clothes: String(clothes || '').trim(),
    name: String(name || '').trim(),
    userEmail: String(userEmail || '').trim(),
    userMobile: String(userMobile || '').trim(),
  });
  return res.data || {};
}
