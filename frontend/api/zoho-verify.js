import {
  configError,
  money,
  publicError,
  readJson,
  requireSignedInUser,
  signaturesMatch,
  widgetSignature,
  zohoConfig,
  zohoRequest,
} from './_zoho.js';

const PAID = new Set(['succeeded', 'success', 'paid', 'captured']);

function paymentList(session) {
  const list = session?.payments || session?.payments_session?.payments || [];
  return Array.isArray(list) ? list : [];
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'POST only' });
    return;
  }

  try {
    await requireSignedInUser(req);
    const missing = configError(['accountId', 'oauth', 'signingKey']);
    if (missing) throw missing;

    const body = readJson(req);
    const paymentId = String(body.payment_id || body.paymentId || '').trim();
    const sessionId = String(
      body.payments_session_id || body.payment_session_id || body.paymentsSessionId || ''
    ).trim();
    const signature = String(body.signature || '').trim();
    if (!paymentId || !sessionId || !signature) {
      res.status(400).json({ error: 'Payment confirmation was incomplete.' });
      return;
    }

    const cfg = zohoConfig();
    const expected = widgetSignature(paymentId, sessionId, cfg.signingKey);
    if (!signaturesMatch(expected, signature)) {
      res.status(400).json({ error: 'Payment confirmation did not match Zoho.' });
      return;
    }

    const retrieved = await zohoRequest(`/paymentsessions/${encodeURIComponent(sessionId)}`);
    const session = retrieved.payments_session || retrieved;
    const sessionAmount = money(session.amount);
    const match = paymentList(session).find((item) => String(item.payment_id) === paymentId);
    let status = String(match?.status || session.status || '').toLowerCase();
    let amount = sessionAmount;

    if (!match || !PAID.has(status)) {
      const payment = await zohoRequest(`/payments/${encodeURIComponent(paymentId)}`);
      const row = payment.payment || payment;
      status = String(row.status || '').toLowerCase();
      amount = money(row.amount) ?? sessionAmount;
    }

    if (!PAID.has(status)) {
      res.status(409).json({
        error: 'Payment is not confirmed yet. No order was placed.',
        status: status || 'unknown',
      });
      return;
    }

    res.status(200).json({
      verified: true,
      payment_id: paymentId,
      payments_session_id: sessionId,
      amount,
      status,
    });
  } catch (error) {
    publicError(res, error);
  }
}
