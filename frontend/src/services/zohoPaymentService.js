import { auth } from '../firebase';

const SCRIPT_SRC = 'https://static.zohocdn.com/zpay/zpay-js/v1/zpayments.js';

function loadZohoScript() {
  if (typeof window !== 'undefined' && window.ZPayments) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${SCRIPT_SRC}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Could not load Zoho Payments.')), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Could not load Zoho Payments.'));
    document.head.appendChild(script);
  });
}

async function authHeader() {
  const user = auth.currentUser;
  if (!user) throw new Error('Please sign in to pay online.');
  const token = await user.getIdToken();
  return { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
}

async function postJson(path, body) {
  const headers = await authHeader();
  const res = await fetch(path, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || 'Zoho Payments could not complete that step.');
    err.code = data.code || '';
    throw err;
  }
  return data;
}

export async function payWithZoho({ amount, description, name, email, phone }) {
  const session = await postJson('/api/zoho-session', {
    amount,
    description,
    name,
    email,
    phone,
  });

  await loadZohoScript();
  if (!window.ZPayments) throw new Error('Zoho Payments did not load.');

  const instance = new window.ZPayments({
    account_id: String(session.account_id),
    domain: 'IN',
    otherOptions: { api_key: session.api_key },
  });

  const address = {};
  if (session.customer?.name) address.name = session.customer.name;
  if (session.customer?.email) address.email = session.customer.email;
  if (session.customer?.phone) address.phone = session.customer.phone;

  let result;
  try {
    result = await instance.requestPaymentMethod({
      amount: Number(session.amount).toFixed(2),
      currency_code: 'INR',
      payments_session_id: String(session.payments_session_id),
      currency_symbol: '₹',
      business: 'Andes',
      description: session.description,
      reference_number: session.reference_number,
      invoice_number: session.reference_number,
      ...(Object.keys(address).length ? { address } : {}),
    });
  } catch (err) {
    if (err?.code === 'widget_closed') throw new Error('Payment cancelled.');
    throw new Error(err?.message || 'Payment was not completed.');
  } finally {
    try {
      await instance.close();
    } catch {
      /* widget already closed */
    }
  }

  const paymentId = result?.payment_id || result?.paymentId;
  const signature = result?.signature;
  const sessionId = result?.payment_session_id || result?.payments_session_id || session.payments_session_id;
  if (!paymentId || !signature) {
    throw new Error('Payment finished without a confirmation. No order was placed.');
  }

  try {
    const verified = await postJson('/api/zoho-verify', {
      payment_id: paymentId,
      payments_session_id: sessionId,
      signature,
    });
    return { ...verified, signature };
  } catch (error) {
    error.payment_id = paymentId;
    error.payments_session_id = sessionId;
    error.signature = signature;
    throw error;
  }
}

export async function refundZohoPayment({ paymentId, sessionId, signature }) {
  return postJson('/api/zoho-refund', {
    payment_id: paymentId,
    payments_session_id: sessionId,
    signature,
  });
}
