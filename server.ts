import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resend } from 'resend';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const DEFAULT_RECIPIENT = 'rugetta999@gmail.com';
const DEFAULT_SENDER = 'Portafolio Ángel Rodríguez <onboarding@resend.dev>';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Lightweight in-memory rate limiting per client IP (5 requests / 10 minutes)
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const rateBuckets = new Map<string, number[]>();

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

  // Periodic cleanup to avoid unbounded map growth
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

async function createServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/contact', async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'validation_error' });
      return;
    }

    // Honeypot field: silently ignore automated bot submissions
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      res.status(200).json({ ok: true });
      return;
    }

    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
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

    const apiKey = process.env.RESEND_API_KEY?.trim();
    if (!apiKey) {
      res.status(503).json({ error: 'not_configured' });
      return;
    }

    const fromAddress =
      process.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_SENDER;
    const toAddress =
      process.env.CONTACT_TO_EMAIL?.trim() || DEFAULT_RECIPIENT;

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
        const errMsg = result.error.message || '';
        console.error('Resend API returned error:', errName, errMsg);
        const isDomainRestriction =
          /verify a domain|only send testing emails/i.test(errMsg);
        res.status(502).json({
          error: isDomainRestriction ? 'domain_restricted' : 'send_failed',
        });
        return;
      }

      res.status(200).json({ ok: true });
    } catch (err) {
      console.error('Failed to send contact email via Resend:', err instanceof Error ? err.message : 'unknown');
      res.status(502).json({ error: 'send_failed' });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Server startup error:', err);
  process.exit(1);
});
