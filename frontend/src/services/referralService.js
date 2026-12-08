import {
  doc,
  getDoc,
  increment,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase';

const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // 31 chars matching mobile referral_service.dart

async function shaBytes(algorithm, text) {
  const data = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest(algorithm, data);
  return new Uint8Array(hash);
}

/**
 * Deterministic human-friendly code `AN-XXXX-XXXX-XXXX` matching
 * andes_now_user/lib/services/referral_service.dart `_buildCodeFromUid`.
 */
async function buildCodeFromUid(source) {
  const hash = await shaBytes('SHA-256', source);
  const first10 = hash.slice(0, 10);
  let bitBuffer = 0;
  let bitCount = 0;
  const indices = [];

  for (const b of first10) {
    bitBuffer = (bitBuffer << 8) | b;
    bitCount += 8;
    while (bitCount >= 5 && indices.length < 10) {
      bitCount -= 5;
      const idx = (bitBuffer >> bitCount) & (ALPHABET.length - 1);
      indices.push(idx);
    }
  }

  const core = indices.map((i) => ALPHABET[i]).join('');
  const chkHash = await shaBytes('SHA-1', core);
  const chk1 = ALPHABET[chkHash[0] % ALPHABET.length];
  const chk2 = ALPHABET[chkHash[1] % ALPHABET.length];
  const full = `${core}${chk1}${chk2}`; // 12 chars
  return `AN-${full.slice(0, 4)}-${full.slice(4, 8)}-${full.slice(8, 12)}`;
}

export async function getOrCreateReferralCode(uid) {
  if (!uid) return { code: '', totalApplied: 0 };

  const userRef = doc(db, 'users', uid);
  const userSnap = await getDoc(userRef);
  const existing = userSnap.data()?.referralCode;

  if (existing && typeof existing === 'string') {
    const codeSnap = await getDoc(doc(db, 'referralCodes', existing));
    if (codeSnap.exists() && codeSnap.data()?.ownerUserId === uid) {
      return {
        code: existing,
        totalApplied: Number(codeSnap.data()?.totalApplied || 0),
      };
    }
  }

  let attempt = 0;
  while (attempt < 5) {
    const candidate = await buildCodeFromUid(attempt === 0 ? uid : `${uid}#${attempt}`);
    const codeRef = doc(db, 'referralCodes', candidate);

    const reserved = await runTransaction(db, async (tx) => {
      const snap = await tx.get(codeRef);
      if (!snap.exists()) {
        tx.set(codeRef, {
          ownerUserId: uid,
          createdAt: serverTimestamp(),
          totalApplied: 0,
        });
        tx.set(
          userRef,
          {
            referralCode: candidate,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
        return { code: candidate, totalApplied: 0 };
      }

      if (snap.data()?.ownerUserId === uid) {
        tx.set(
          userRef,
          {
            referralCode: candidate,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
        return {
          code: candidate,
          totalApplied: Number(snap.data()?.totalApplied || 0),
        };
      }
      return null;
    });

    if (reserved) return reserved;
    attempt += 1;
  }

  return { code: '', totalApplied: 0 };
}

export async function applyFriendReferralCode(uid, rawCode) {
  if (!uid) throw new Error('Please sign in first.');
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) throw new Error('Please enter a referral code.');

  const userRef = doc(db, 'users', uid);
  const codeRef = doc(db, 'referralCodes', code);
  const appliedRef = doc(db, 'referralCodes', code, 'applied', uid);

  return runTransaction(db, async (tx) => {
    const [userSnap, codeSnap, appliedSnap] = await Promise.all([
      tx.get(userRef),
      tx.get(codeRef),
      tx.get(appliedRef),
    ]);

    if (!userSnap.exists()) throw new Error('User profile not found.');
    const userData = userSnap.data() || {};
    if (userData.referredBy) {
      throw new Error('You have already applied a referral code.');
    }

    if (!codeSnap.exists()) {
      throw new Error('Invalid referral code. Please check and try again.');
    }

    const ownerId = codeSnap.data()?.ownerUserId;
    if (!ownerId) throw new Error('Invalid referral code.');
    if (ownerId === uid) throw new Error('You cannot apply your own referral code.');
    if (appliedSnap.exists()) throw new Error('You have already applied this referral code.');

    // Strictly write allowed fields per firestore.rules lines 250-252 and 797-807
    tx.update(userRef, {
      referredBy: ownerId,
      referredAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    tx.set(appliedRef, {
      userId: uid,
      appliedAt: serverTimestamp(),
    });

    tx.update(codeRef, {
      totalApplied: increment(1),
      updatedAt: serverTimestamp(),
    });

    return { success: true, code, ownerId };
  });
}
