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
    const paymentId = String(body.payment_id || '').trim();
    const sessionId = String(body.payments_session_id || body.payment_session_id || '').trim();
    const signature = String(body.signature || '').trim();
    if (!paymentId || !sessionId || !signature) {
      res.status(400).json({ error: 'Refund confirmation was incomplete.' });
      return;
    }

    const cfg = zohoConfig();
    const expected = widgetSignature(paymentId, sessionId, cfg.signingKey);
    if (!signaturesMatch(expected, signature)) {
      res.status(400).json({ error: 'Refund confirmation did not match Zoho.' });
      return;
    }

    const retrieved = await zohoRequest(`/payments/${encodeURIComponent(paymentId)}`);
    const row = retrieved.payment || retrieved;
    const amount = money(row.amount);
    if (amount == null || amount <= 0) {
      res.status(409).json({ error: 'Zoho did not return a refundable amount.' });
      return;
    }

    const refunded = await zohoRequest(`/payments/${encodeURIComponent(paymentId)}/refunds`, {
      method: 'POST',
      body: {
        amount,
        reason: 'requested_by_customer',
        type: 'initiated_by_merchant',
        description: 'Andes order was not created after payment',
      },
    });

    res.status(200).json({
      refunded: true,
      refund_id: refunded.refund?.refund_id || null,
      amount,
    });
  } catch (error) {
    publicError(res, error);
  }
}
