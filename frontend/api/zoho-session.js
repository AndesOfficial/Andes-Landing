import {
  configError,
  money,
  publicError,
  readJson,
  requireSignedInUser,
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
    const missing = configError(['accountId', 'oauth', 'apiKey', 'signingKey']);
    if (missing) throw missing;

    const body = readJson(req);
    const amount = money(body.amount);
    if (amount == null || amount < 1 || amount > 50000) {
      res.status(400).json({ error: 'Enter an amount between ₹1 and ₹50,000.' });
      return;
    }

    const description = String(body.description || 'Andes laundry order')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 120) || 'Andes laundry order';
    const reference = `ANDES${Date.now()}`.slice(0, 50);
    const phone = String(body.phone || '').replace(/\D/g, '').slice(-10);
    const email = String(body.email || '').trim();
    const name = String(body.name || '').trim().slice(0, 80);

    const created = await zohoRequest('/paymentsessions', {
      method: 'POST',
      body: {
        amount,
        currency: 'INR',
        description,
        reference_number: reference,
        invoice_number: reference,
        expires_in: 900,
        meta_data: [{ key: 'source', value: 'preview_web' }],
        configurations: {
          allowed_payment_methods: ['upi', 'card', 'net_banking', 'wallet'],
        },
      },
    });

    const session = created.payments_session || created;
    const paymentsSessionId = session.payments_session_id || session.payment_session_id;
    if (!paymentsSessionId) {
      res.status(502).json({ error: 'Zoho Payments did not return a payment session.' });
      return;
    }

    const cfg = zohoConfig();
    res.status(200).json({
      payments_session_id: String(paymentsSessionId),
      amount,
      currency: 'INR',
      description,
      reference_number: reference,
      account_id: cfg.accountId,
      api_key: cfg.apiKey,
      customer: {
        name,
        email: email.includes('@') ? email : '',
        phone,
      },
    });
  } catch (error) {
    publicError(res, error);
  }
}
