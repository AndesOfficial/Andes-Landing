import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase';
import {
  DEFAULT_PUNE_COORDS,
  extractAreaFromText,
  getCoordsForArea,
  isServiceablePunePincode,
} from '../utils/puneServiceability';

/**
 * Normalize an address doc from either the mobile top-level `addresses` collection
 * or a legacy web `users/{uid}/addresses` doc into one consistent shape.
 */
export function normalizeAddressDoc(docSnap, source = 'top') {
  const d = typeof docSnap.data === 'function' ? docSnap.data() : docSnap;
  const id = docSnap.id || d.id;
  const addressText = d.address || d.scAddress || '';
  const pincode = d.pincode || d.location?.pincode || d.scZip || '';
  const area = d.area || d.location?.area || extractAreaFromText(addressText) || d.scCity || 'Pune';
  const coords = d.location && typeof d.location.latitude === 'number' && typeof d.location.longitude === 'number'
    ? d.location
    : { ...getCoordsForArea(area), address: addressText, pincode, area };

  return {
    id,
    source,
    userId: d.userId || '',
    addressType: d.addressType || d.scTitle || 'Home',
    address: addressText,
    landmark: d.landmark || '',
    area,
    pincode,
    city: d.city || d.scCity || 'Pune',
    phoneNumber: d.phoneNumber || '',
    isDefault: d.isDefault === true,
    location: {
      latitude: Number(coords.latitude ?? DEFAULT_PUNE_COORDS.latitude),
      longitude: Number(coords.longitude ?? DEFAULT_PUNE_COORDS.longitude),
      address: coords.address || addressText,
      pincode: coords.pincode || pincode,
      area: coords.area || area,
    },
    createdAt: d.createdAt || null,
    // Keep legacy fields for any older reader
    scTitle: d.addressType || d.scTitle || 'Home',
    scAddress: addressText,
    scCity: area || 'Pune',
    scZip: pincode,
  };
}

/**
 * Subscribe to the signed-in user's top-level `addresses` collection (`where('userId', '==', uid)`).
 */
export function subscribeToUserAddresses(uid, onUpdate, onError) {
  if (!uid) {
    onUpdate([]);
    return () => {};
  }
  const q = query(collection(db, 'addresses'), where('userId', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => normalizeAddressDoc(d, 'top'))
        .sort((a, b) => {
          if (a.isDefault !== b.isDefault) return a.isDefault ? -1 : 1;
          const aMs = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
          const bMs = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
          return bMs - aMs;
        });
      onUpdate(list);
    },
    (err) => {
      console.error('Failed to subscribe to addresses:', err);
      onError?.(err);
    }
  );
}

async function enforceSingleDefault(uid, defaultId, defaultAddressText) {
  const q = query(collection(db, 'addresses'), where('userId', '==', uid));
  const snap = await getDocs(q);
  const batch = writeBatch(db);
  snap.docs.forEach((d) => {
    if (d.id === defaultId) {
      batch.update(d.ref, { isDefault: true, updatedAt: serverTimestamp() });
    } else if (d.data().isDefault === true) {
      batch.update(d.ref, { isDefault: false, updatedAt: serverTimestamp() });
    }
  });
  batch.set(
    doc(db, 'users', uid),
    {
      defaultAddressId: defaultId,
      ...(defaultAddressText ? { defaultAddress: defaultAddressText } : {}),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
  await batch.commit();
}

export async function saveUserAddress(uid, payload, existingCount = 0) {
  if (!uid) throw new Error('You must be signed in to save an address.');
  const pincode = String(payload.pincode || '').trim();
  if (!isServiceablePunePincode(pincode)) {
    throw new Error('Andes currently serves Pune (pincodes 411xxx). Please enter a valid Pune pincode.');
  }

  const address = String(payload.address || '').trim();
  if (!address || address.length < 5) {
    throw new Error('Please enter your complete flat / street address.');
  }

  const area = String(payload.area || extractAreaFromText(address) || 'Pune').trim();
  const fallbackCoords = getCoordsForArea(area);
  const latitude = Number.isFinite(Number(payload.latitude))
    ? Number(payload.latitude)
    : fallbackCoords.latitude;
  const longitude = Number.isFinite(Number(payload.longitude))
    ? Number(payload.longitude)
    : fallbackCoords.longitude;

  const shouldBeDefault = Boolean(payload.isDefault) || existingCount === 0;

  const docData = {
    userId: uid,
    address,
    landmark: String(payload.landmark || '').trim(),
    addressType: payload.addressType || 'Home',
    phoneNumber: String(payload.phoneNumber || '').trim(),
    area,
    pincode,
    city: 'Pune',
    isDefault: shouldBeDefault,
    location: {
      latitude,
      longitude,
      address,
      pincode,
      area,
      isManual: !payload.usedGps,
      selectionSource: payload.usedGps ? 'web_gps' : 'website',
    },
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const ref = await addDoc(collection(db, 'addresses'), docData);
  if (shouldBeDefault) {
    await enforceSingleDefault(uid, ref.id, address);
  }
  return { id: ref.id, ...docData };
}

export async function updateUserAddress(uid, addressId, payload) {
  if (!uid || !addressId) throw new Error('Missing address details.');
  const pincode = String(payload.pincode || '').trim();
  if (!isServiceablePunePincode(pincode)) {
    throw new Error('Andes currently serves Pune (pincodes 411xxx). Please enter a valid Pune pincode.');
  }

  const address = String(payload.address || '').trim();
  if (!address || address.length < 5) {
    throw new Error('Please enter your complete flat / street address.');
  }

  const area = String(payload.area || extractAreaFromText(address) || 'Pune').trim();
  const fallbackCoords = getCoordsForArea(area);
  const latitude = Number.isFinite(Number(payload.latitude))
    ? Number(payload.latitude)
    : fallbackCoords.latitude;
  const longitude = Number.isFinite(Number(payload.longitude))
    ? Number(payload.longitude)
    : fallbackCoords.longitude;

  await updateDoc(doc(db, 'addresses', addressId), {
    userId: uid,
    address,
    landmark: String(payload.landmark || '').trim(),
    addressType: payload.addressType || 'Home',
    phoneNumber: String(payload.phoneNumber || '').trim(),
    area,
    pincode,
    city: 'Pune',
    location: {
      latitude,
      longitude,
      address,
      pincode,
      area,
      isManual: !payload.usedGps,
      selectionSource: payload.usedGps ? 'web_gps' : 'website',
    },
    updatedAt: serverTimestamp(),
  });

  if (payload.isDefault) {
    await enforceSingleDefault(uid, addressId, address);
  }
}

export async function setDefaultUserAddress(uid, addressId, addressText) {
  if (!uid || !addressId) return;
  await enforceSingleDefault(uid, addressId, addressText);
}

export async function deleteUserAddress(uid, addressId, wasDefault = false) {
  if (!uid || !addressId) return;
  await deleteDoc(doc(db, 'addresses', addressId));
  if (wasDefault) {
    const snap = await getDocs(query(collection(db, 'addresses'), where('userId', '==', uid)));
    if (!snap.empty) {
      const next = snap.docs[0];
      await enforceSingleDefault(uid, next.id, next.data()?.address || '');
    } else {
      await setDoc(
        doc(db, 'users', uid),
        { defaultAddressId: null, defaultAddress: null, updatedAt: serverTimestamp() },
        { merge: true }
      );
    }
  }
}
