import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, storage } from '../firebase';

export const COMPLAINT_CATEGORIES = [
  'Missing garment',
  'Damaged fabric',
  'Stain not removed',
  'Late pickup or delivery',
  'Billing / payment issue',
  'Rider or service feedback',
  'Other',
];

const MAX_PHOTOS = 4;
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5MB limit in storage.rules

export async function uploadComplaintPhotos(uid, files, folder = 'normal_complaint_photos') {
  if (!uid || !files || files.length === 0) return [];
  const list = Array.from(files).slice(0, MAX_PHOTOS);
  const urls = [];

  for (let i = 0; i < list.length; i += 1) {
    const file = list[i];
    if (!file.type.startsWith('image/')) {
      throw new Error(`"${file.name}" is not an image file.`);
    }
    if (file.size >= MAX_FILE_BYTES) {
      throw new Error(`"${file.name}" exceeds the 5 MB image limit.`);
    }
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 60);
    const storagePath = `${folder}/${uid}/${Date.now()}_${i}_${safeName}`;
    const fileRef = ref(storage, storagePath);
    await uploadBytes(fileRef, file, { contentType: file.type });
    const url = await getDownloadURL(fileRef);
    urls.push(url);
  }

  return urls;
}

/**
 * Submit a standard customer complaint to `normal_complaint`
 * (matching firebase_complaint_service.dart & firestore.rules lines 752-761).
 */
export async function submitNormalComplaint({
  user,
  orderId = '',
  category = 'Other',
  description,
  photoUrls = [],
}) {
  if (!user?.uid) throw new Error('Please sign in to submit a complaint.');
  const issueText = String(description || '').trim();
  if (issueText.length < 10) {
    throw new Error('Please describe your issue in at least 10 characters.');
  }

  // Use client Timestamp.fromDate so `createdAt is timestamp && updatedAt is timestamp` passes rules
  const now = Timestamp.fromDate(new Date());
  const docRef = await addDoc(collection(db, 'normal_complaint'), {
    orderId: String(orderId || ''),
    userId: user.uid,
    userName: user.name || user.fullName || user.displayName || 'Customer',
    userMobile: user.mobile || user.phoneNumber || '',
    category: String(category || 'Other'),
    issue: issueText,
    photoUrls: Array.isArray(photoUrls) ? photoUrls.slice(0, MAX_PHOTOS) : [],
    status: 'open',
    location: null,
    createdAt: now,
    updatedAt: now,
    resolvedAt: null,
    adminNote: null,
  });

  return { id: docRef.id, collectionName: 'normal_complaint' };
}

/**
 * Submit an order-linked / hostel complaint to `complaint`
 * (matching firestore.rules lines 689-700).
 */
export async function submitHostelComplaint({
  user,
  orderId = '',
  hostel = '',
  room = '',
  description,
  photoUrls = [],
}) {
  if (!user?.uid) throw new Error('Please sign in to submit a complaint.');
  const issueText = String(description || '').trim();
  if (issueText.length < 10) {
    throw new Error('Please describe your issue in at least 10 characters.');
  }

  const now = Timestamp.fromDate(new Date());
  const docRef = await addDoc(collection(db, 'complaint'), {
    orderId: String(orderId || ''),
    userId: user.uid,
    userName: user.name || user.fullName || user.displayName || 'Resident',
    userMobile: user.mobile || user.phoneNumber || '',
    hostel: String(hostel || ''),
    room: String(room || ''),
    issue: issueText,
    photoUrls: Array.isArray(photoUrls) ? photoUrls.slice(0, MAX_PHOTOS) : [],
    status: 'open',
    createdAt: now,
    updatedAt: now,
  });

  return { id: docRef.id, collectionName: 'complaint' };
}

/**
 * Cancel an open complaint — updates ONLY `status` and `updatedAt` per firestore.rules.
 */
export async function cancelUserComplaint(collectionName, complaintId) {
  const safeCol = collectionName === 'complaint' ? 'complaint' : 'normal_complaint';
  await updateDoc(doc(db, safeCol, complaintId), {
    status: 'cancelled',
    updatedAt: serverTimestamp(),
  });
}

/**
 * Live stream of both `normal_complaint` and `complaint` docs owned by `uid`.
 */
export function subscribeToUserComplaints(uid, onUpdate) {
  if (!uid) {
    onUpdate([]);
    return () => {};
  }

  let normalList = [];
  let hostelList = [];

  const emit = () => {
    const merged = [...normalList, ...hostelList].sort((a, b) => {
      const aMs = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
      const bMs = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
      return bMs - aMs;
    });
    onUpdate(merged);
  };

  const unsubNormal = onSnapshot(
    query(collection(db, 'normal_complaint'), where('userId', '==', uid)),
    (snap) => {
      normalList = snap.docs.map((d) => ({
        id: d.id,
        collectionName: 'normal_complaint',
        ...d.data(),
      }));
      emit();
    },
    () => {}
  );

  const unsubHostel = onSnapshot(
    query(collection(db, 'complaint'), where('userId', '==', uid)),
    (snap) => {
      hostelList = snap.docs.map((d) => ({
        id: d.id,
        collectionName: 'complaint',
        ...d.data(),
      }));
      emit();
    },
    () => {}
  );

  return () => {
    unsubNormal();
    unsubHostel();
  };
}
