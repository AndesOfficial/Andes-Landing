import { httpsCallable } from 'firebase/functions';
import { functions } from '../firebase';
import { stashPendingPhonePeOrder } from './orderService';

export function isPhonePeWebEnabled() {
  return String(import.meta.env.VITE_PHONEPE_WEB_ENABLED || 'true').toLowerCase() !== 'false';
}

export function buildWebMerchantOrderId(prefix = 'WEB', uid = '') {
  const shortUid = String(uid || 'USR').replace(/[^a-zA-Z0-9]/g, '').slice(0, 6).toUpperCase();
  return `${prefix}_${shortUid}_${Date.now()}`;
}

/**
 * Prepares PhonePe Web Standard Checkout for an order:
 * 1. Stashes `pendingOrderData` into top-level `transactions/{merchantOrderId}`
 *    matching firestore.rules lines 580-608 so phonepeWebhook can always recover it.
 * 2. When VITE_PHONEPE_WEB_ENABLED=true, invokes `initiatePayment` Cloud Function
 *    and returns `{ redirectUrl, merchantOrderId }`.
 */
export async function initiatePhonePeWebOrderPayment(params) {
  const { user, payableAmount, contactPhone } = params;
  if (!user?.uid) throw new Error('Please sign in to pay online.');

  const merchantOrderId = buildWebMerchantOrderId('WEB', user.uid);

  // Always stash pendingOrderData matching firestore.rules (only pendingOrderData + optional realOrderId)
  await stashPendingPhonePeOrder(merchantOrderId, params);

  if (!isPhonePeWebEnabled()) {
    return {
      redirectUrl: null,
      merchantOrderId,
      message:
        'PhonePe Web checkout is ready and awaiting merchant callback activation. Please use Pay on Delivery for this order.',
    };
  }

  const initiatePayment = httpsCallable(functions, 'initiatePayment');
  const response = await initiatePayment({
    amount: Number(payableAmount),
    orderId: merchantOrderId,
    userId: user.uid,
    userPhone: contactPhone || user.mobile || '',
    userEmail: user.email || '',
    redirectUrl: `${window.location.origin}/dashboard/orders?paymentOrderId=${encodeURIComponent(merchantOrderId)}`,
  });

  const data = response.data || {};
  if (data.success && (data.paymentUrl || data.redirectUrl)) {
    return {
      redirectUrl: data.paymentUrl || data.redirectUrl,
      merchantOrderId,
    };
  }

  throw new Error(data.error || 'Could not start PhonePe payment. Please try Pay on Delivery.');
}

/**
 * Initiates a PhonePe Web payment for wallet top-up or subscription activation.
 */
export async function initiatePhonePeWebUtilityPayment({
  user,
  amount,
  prefix = 'TOPUP',
  returnPath = '/dashboard/wallet',
  metadata = {},
}) {
  if (!user?.uid) throw new Error('Please sign in first.');
  const merchantOrderId = buildWebMerchantOrderId(prefix, user.uid);

  if (!isPhonePeWebEnabled()) {
    return {
      redirectUrl: null,
      merchantOrderId,
      message:
        'Online PhonePe Web payments will go live once the web merchant callback URL is enabled. You can also complete top-ups & plans instantly in the Andes mobile app.',
    };
  }

  const initiatePayment = httpsCallable(functions, 'initiatePayment');
  const response = await initiatePayment({
    amount: Number(amount),
    orderId: merchantOrderId,
    userId: user.uid,
    userPhone: user.mobile || '',
    userEmail: user.email || '',
    redirectUrl: `${window.location.origin}${returnPath}?merchantTransactionId=${encodeURIComponent(merchantOrderId)}`,
    ...metadata,
  });

  const data = response.data || {};
  if (data.success && (data.paymentUrl || data.redirectUrl)) {
    return {
      redirectUrl: data.paymentUrl || data.redirectUrl,
      merchantOrderId,
    };
  }

  throw new Error(data.error || 'Could not initiate PhonePe payment.');
}

export async function checkPhonePePaymentStatus(merchantTransactionId) {
  const fn = httpsCallable(functions, 'checkPaymentStatus');
  const res = await fn({ merchantTransactionId });
  return res.data || {};
}
