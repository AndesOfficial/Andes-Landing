import crypto from 'crypto';

const API_ROOT = 'https://payments.zoho.in/api/v1';

export function zohoConfig() {
  return {
    accountId: String(process.env.ZOHO_PAYMENTS_ACCOUNT_ID || '').trim(),
    oauth: String(process.env.ZOHO_PAYMENTS_OAUTH_TOKEN || '').trim(),
    clientId: String(process.env.ZOHO_PAYMENTS_CLIENT_ID || '').trim(),
    clientSecret: String(process.env.ZOHO_PAYMENTS_CLIENT_SECRET || '').trim(),
    refreshToken: String(process.env.ZOHO_PAYMENTS_REFRESH_TOKEN || '').trim(),
    apiKey: String(process.env.ZOHO_PAYMENTS_API_KEY || '').trim(),
    signingKey: String(process.env.ZOHO_PAYMENTS_SIGNING_KEY || '').trim(),
    firebaseApiKey: String(
      process.env.VITE_FIREBASE_API_KEY || process.env.FIREBASE_WEB_API_KEY || ''
    ).trim(),
  };
}

function hasRefresh(cfg) {
  return Boolean(cfg.clientId && cfg.clientSecret && cfg.refreshToken);
}

export function configError(needs) {
  const cfg = zohoConfig();
  const missing = needs.filter((key) => {
    if (key === 'oauth') return !(hasRefresh(cfg) || cfg.oauth);
    return !cfg[key];
  });
  if (!missing.length) return null;
  const err = new Error('Zoho Payments is not configured on this preview yet.');
  err.status = 503;
  err.code = 'zoho_not_configured';
  return err;
}

export function money(value) {
  const amount = Math.round(Number(value) * 100) / 100;
  if (!Number.isFinite(amount)) return null;
  return amount;
}

export function widgetSignature(paymentId, sessionId, signingKey) {
  return crypto
    .createHmac('sha256', signingKey)
    .update(`${paymentId}|${sessionId}`)
    .digest('hex');
}

export function signaturesMatch(left, right) {
  const a = Buffer.from(String(left || '').trim().toLowerCase());
  const b = Buffer.from(String(right || '').trim().toLowerCase());
  if (!a.length || a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function requireSignedInUser(req) {
  const cfg = zohoConfig();
  const header = String(req.headers.authorization || req.headers.Authorization || '');
  const idToken = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!cfg.firebaseApiKey || !idToken) {
    const err = new Error('Please sign in to pay online.');
    err.status = 401;
    err.code = 'auth_required';
    throw err;
  }

  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(cfg.firebaseApiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    }
  );
  const data = await res.json().catch(() => ({}));
  const user = data.users && data.users[0];
  if (!res.ok || !user?.localId) {
    const err = new Error('Please sign in again to pay online.');
    err.status = 401;
    err.code = 'auth_required';
    throw err;
  }
  return user;
}

let cachedAccess = { token: '', expiresAt: 0 };

async function accessToken() {
  const cfg = zohoConfig();
  const now = Date.now();
  if (cachedAccess.token && cachedAccess.expiresAt > now + 60_000) {
    return cachedAccess.token;
  }
  if (hasRefresh(cfg)) {
    const form = new URLSearchParams({
      refresh_token: cfg.refreshToken,
      client_id: cfg.clientId,
      client_secret: cfg.clientSecret,
      grant_type: 'refresh_token',
    });
    const res = await fetch('https://accounts.zoho.in/oauth/v2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.access_token) {
      const err = new Error('Zoho Payments could not refresh its login.');
      err.status = 503;
      err.code = 'zoho_auth';
      throw err;
    }
    const ttl = Number(data.expires_in) || 3600;
    cachedAccess = {
      token: String(data.access_token),
      expiresAt: now + ttl * 1000,
    };
    return cachedAccess.token;
  }
  if (cfg.oauth) return cfg.oauth;
  const missing = configError(['oauth']);
  throw missing;
}

export async function zohoRequest(path, { method = 'GET', body } = {}) {
  const missing = configError(['accountId', 'oauth']);
  if (missing) throw missing;

  const cfg = zohoConfig();
  const token = await accessToken();
  const url = new URL(`${API_ROOT}${path}`);
  url.searchParams.set('account_id', cfg.accountId);

  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Zoho-oauthtoken ${token}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  const code = data.code;
  const okCode = code === undefined || code === 0 || code === '0';
  if (!res.ok || !okCode) {
    const err = new Error(data.message || 'Zoho Payments refused the request.');
    err.status = res.status >= 400 ? res.status : 502;
    err.code = String(code || 'zoho_error');
    throw err;
  }
  return data;
}

export function publicError(res, error) {
  const status = error.status || 500;
  const safe = status >= 500 && error.code !== 'zoho_not_configured'
    ? 'Zoho Payments could not complete that step.'
    : error.message || 'Zoho Payments could not complete that step.';
  res.status(status).json({ error: safe, code: error.code || 'zoho_error' });
}

export function readJson(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body) {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return {};
}
