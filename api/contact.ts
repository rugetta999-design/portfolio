import { Resend } from 'resend';

const DEFAULT_RECIPIENT = 'rugetta999@gmail.com';
const DEFAULT_SENDER = 'Portafolio Angel Rodriguez <onboarding@resend.dev>';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function cleanEnv(value: string | undefined): string {
  if (!value) return '';
  return value.trim().replace(/^['"]|['"]$/g, '').trim();
}

const PUBLIC_WEBMAIL_DOMAINS = new Set([
  'gmail.com',
  'googlemail.com',
  'outlook.com',
  'hotmail.com',
  'live.com',
  'msn.com',
  'yahoo.com',
  'icloud.com',
  'me.com',
  'proton.me',
  'protonmail.com',
]);

function resolveSenderAddress(rawFrom: string): string {
  const cleaned = cleanEnv(rawFrom);
  if (!cleaned) return DEFAULT_SENDER;
  const emailMatch =
    cleaned.match(/<([^>]+)>/) || cleaned.match(/([^\s<>]+@[^\s<>]+)/);
  const addr = emailMatch ? emailMatch[1].trim().toLowerCase() : '';
  const domain = addr.includes('@') ? addr.split('@')[1] : '';
  if (!domain || PUBLIC_WEBMAIL_DOMAINS.has(domain)) {
    return DEFAULT_SENDER;
  }
  return cleaned;
}

function redactSecrets(text: string): string {
  return text.replace(/\bre_[A-Za-z0-9_]+\b/g, '[redacted]');
}

// Lightweight in-memory rate limiting per client IP (5 requests / 10 minutes)
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const rateBuckets = new Map<string, number[]>();

interface ContactRequest {
  method?: string;
  body?: unknown;
  ip?: string;
  headers: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
}

interface ContactResponse {
  status(code: number): ContactResponse;
  json(payload: unknown): void;
  setHeader(name: string, value: string): unknown;
}

function getClientIp(req: ContactRequest): string {
  if (typeof req.ip === 'string' && req.ip.trim()) {
    return req.ip.trim();
  }
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded[0]?.trim()) {
    return forwarded[0].split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowStart = now - RATE_WINDOW_MS;
  const recent = (rateBuckets.get(ip) ?? []).filter((ts) => ts > windowStart);

  if (recent.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, recent);
    return true;
  }

  recent.push(now);
  rateBuckets.set(ip, recent);

  if (rateBuckets.size > 1000) {
    for (const [key, timestamps] of rateBuckets.entries()) {
      const alive = timestamps.filter((ts) => ts > windowStart);
      if (alive.length === 0) {
        rateBuckets.delete(key);
      } else {
        rateBuckets.set(key, alive);
      }
    }
  }

  return false;
}

function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function parseBody(raw: unknown): Record<string, unknown> | null {
  if (typeof raw === 'string') {
    if (raw.length > 16384) return null;
    try {
      const parsed = JSON.parse(raw) as unknown;
      return parsed && typeof parsed === 'object'
        ? (parsed as Record<string, unknown>)
        : null;
    } catch {
      return null;
    }
  }
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    return raw as Record<string, unknown>;
  }
  return null;
}

function buildEmailHtml(params: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): string {
  const safeName = escapeHtml(params.name);
  const safeEmail = escapeHtml(params.email);
  const safeSubject = escapeHtml(params.subject);
  const safeMessage = escapeHtml(params.message).replaceAll('\n', '<br />');

  return `<!doctype html>
<html lang="es">
  <body style="margin:0;padding:24px;background:#f4f4f5;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#18181b;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e4e4e7;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="padding:20px 24px;background:#141923;border-bottom:3px solid #f59e0b;">
          <p style="margin:0;font-size:12px;font-weight:600;color:#fbbf24;">Nuevo mensaje desde el portafolio</p>
          <h1 style="margin:6px 0 0;font-size:18px;font-weight:600;color:#fafafa;">${safeSubject}</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:24px;">
          <p style="margin:0 0 8px;font-size:13px;color:#52525b;"><strong>Remitente:</strong> ${safeName}</p>
          <p style="margin:0 0 20px;font-size:13px;color:#52525b;"><strong>Correo:</strong> <a href="mailto:${safeEmail}" style="color:#d97706;text-decoration:none;">${safeEmail}</a></p>
          <div style="padding:16px;background:#fafafa;border:1px solid #e4e4e7;border-radius:8px;font-size:14px;line-height:1.65;color:#27272a;">
            ${safeMessage}
          </div>
          <p style="margin:20px 0 0;font-size:12px;color:#71717a;">Puedes responder directamente a este correo para contactar a ${safeName}.</p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export default async function handler(
  req: ContactRequest,
  res: ContactResponse,
): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'method_not_allowed' });
    return;
  }

  const body = parseBody(req.body);
  if (!body) {
    res.status(400).json({ error: 'validation_error' });
    return;
  }

  // Honeypot field: silently ignore automated bot submissions
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    res.status(200).json({ ok: true });
    return;
  }

  const clientIp = getClientIp(req);
  if (isRateLimited(clientIp)) {
    res.status(429).json({ error: 'rate_limited' });
    return;
  }

  const rawName = typeof body.name === 'string' ? body.name : '';
  const rawEmail = typeof body.email === 'string' ? body.email : '';
  const rawSubject = typeof body.subject === 'string' ? body.subject : '';
  const rawMessage = typeof body.message === 'string' ? body.message : '';

  const name = stripHeaderBreaks(rawName);
  const email = stripHeaderBreaks(rawEmail).toLowerCase();
  const message = rawMessage.trim();
  const subject =
    stripHeaderBreaks(rawSubject) || `Contacto profesional — ${name}`;

  if (
    name.length < 2 ||
    name.length > 100 ||
    !EMAIL_PATTERN.test(email) ||
    email.length > 160 ||
    subject.length > 160 ||
    message.length < 10 ||
    message.length > 4000
  ) {
    res.status(400).json({ error: 'validation_error' });
    return;
  }

  const apiKey = cleanEnv(process.env.RESEND_API_KEY);
  if (!apiKey) {
    res.status(503).json({ error: 'not_configured' });
    return;
  }

  const fromAddress = resolveSenderAddress(process.env.RESEND_FROM_EMAIL || '');
  const toAddress = cleanEnv(process.env.CONTACT_TO_EMAIL) || DEFAULT_RECIPIENT;

  try {
    const resend = new Resend(apiKey);
    const result = await resend.emails.send({
      from: fromAddress,
      to: [toAddress],
      replyTo: email,
      subject: `[Portafolio] ${subject}`,
      html: buildEmailHtml({ name, email, subject, message }),
      text: `Nuevo mensaje desde el portafolio\n\nRemitente: ${name}\nCorreo: ${email}\nAsunto: ${subject}\n\n${message}`,
    });

    if (result.error) {
      const errName = result.error.name || 'unknown';
      const errMsg = redactSecrets(result.error.message || '');
      const statusCode =
        'statusCode' in result.error && typeof result.error.statusCode === 'number'
          ? result.error.statusCode
          : 502;
      console.error('Resend API returned error:', errName, statusCode, errMsg);

      if (
        errName === 'invalid_api_key' ||
        /api key is invalid|invalid api key|unauthorized/i.test(errMsg) ||
        statusCode === 401
      ) {
        res.status(502).json({ error: 'invalid_api_key' });
        return;
      }

      if (
        /only send testing emails|verify a domain/i.test(errMsg) ||
        statusCode === 403
      ) {
        res.status(502).json({ error: 'domain_restricted', detail: errMsg });
        return;
      }

      if (/from field|invalid.*from|domain is not verified/i.test(errMsg)) {
        res.status(502).json({ error: 'invalid_from', detail: errMsg });
        return;
      }

      if (statusCode === 429 || errName === 'rate_limit_exceeded') {
        res.status(429).json({ error: 'rate_limited' });
        return;
      }

      res.status(502).json({ error: 'send_failed', code: errName });
      return;
    }

    res.status(200).json({ ok: true });
  } catch (err) {
    const msg = redactSecrets(err instanceof Error ? err.message : 'unknown');
    console.error('Failed to send contact email via Resend:', msg);
    res.status(502).json({ error: 'send_failed' });
  }
}
