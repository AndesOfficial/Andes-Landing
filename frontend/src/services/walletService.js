import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from '../firebase';

/**
 * Subscribe to the user's live wallet balance from `wallets/{uid}`.
 * Read-only on client: balance mutations always happen via Cloud Functions.
 */
export function subscribeToWallet(uid, onUpdate, onError) {
  if (!uid) {
    onUpdate({ balance: 0, held: 0, spendable: 0, loading: false });
    return () => {};
  }

  return onSnapshot(
    doc(db, 'wallets', uid),
    (snap) => {
      if (!snap.exists()) {
        onUpdate({ balance: 0, held: 0, spendable: 0, loading: false });
        return;
      }
      const d = snap.data() || {};
      const balance = Number(d.balance || 0);
      const held = Number(d.heldForCampaign || 0);
      const spendable = Math.max(0, balance - held);
      onUpdate({ balance, held, spendable, loading: false });
    },
    (err) => {
      console.warn('Wallet listener error:', err?.code || err);
      onUpdate({ balance: 0, held: 0, spendable: 0, loading: false });
      onError?.(err);
    }
  );
}

/**
 * Subscribe to the user's wallet transaction ledger `wallets/{uid}/transactions`.
 */
export function subscribeToWalletTransactions(uid, onUpdate, onError) {
  if (!uid) {
    onUpdate([]);
    return () => {};
  }

  const q = query(
    collection(db, 'wallets', uid, 'transactions'),
    orderBy('timestamp', 'desc'),
    limit(30)
  );

  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      onUpdate(list);
    },
    (err) => {
      console.warn('Wallet transactions listener error:', err?.code || err);
      onUpdate([]);
      onError?.(err);
    }
  );
}

/**
 * Debit wallet via Cloud Function `walletSpend`. Returns `{ balance, debitId }`.
 */
export async function spendFromWallet(amount) {
  const numericAmount = Number(amount || 0);
  if (numericAmount <= 0) return { balance: null, debitId: null };
  const fn = httpsCallable(functions, 'walletSpend');
  const res = await fn({ amount: numericAmount });
  return res.data || {};
}

/**
 * Reverse a previous wallet debit via `walletReverseSpend` if order creation fails.
 */
export async function reverseWalletSpend(debitId) {
  if (!debitId) return null;
  const fn = httpsCallable(functions, 'walletReverseSpend');
  const res = await fn({ debitId });
  return res.data || {};
}

/**
 * Credit a confirmed PhonePe wallet top-up via `walletTopUp`.
 */
export async function creditWalletTopUp(merchantTransactionId) {
  const fn = httpsCallable(functions, 'walletTopUp');
  const res = await fn({ merchantTransactionId });
  return res.data || {};
}
