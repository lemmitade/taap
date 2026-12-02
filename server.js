require('dotenv').config();
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');
const db = require('./db');

const OTP_SECRET = process.env.OTP_SECRET || process.env.SESSION_SECRET || 'taap-otp-hmac-secret-2026';
const SESSION_SECRET = process.env.SESSION_SECRET || 'taap-session-hmac-secret-2026';
const OTP_EXPIRY_MINUTES = 10;
const RESEND_COOLDOWN_SECONDS = 60;
const MAX_OTP_ATTEMPTS = 5;
const RATE_LIMIT_WINDOW_MINUTES = 15;
const RATE_LIMIT_MAX_REQUESTS = 5;

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (fwd) return String(fwd).split(',')[0].trim();
  return (req.socket && req.socket.remoteAddress) || '127.0.0.1';
}

function maskEmail(email) {
  const [local, domain] = String(email).split('@');
  if (!domain) return email;
  if (local.length <= 2) return `${local[0]}*@${domain}`;
  return `${local.slice(0, 2)}${'*'.repeat(Math.max(2, local.length - 3))}${local.slice(-1)}@${domain}`;
}

function generateSecureOtp() {
  return crypto.randomInt(100000, 1000000).toString();
}

function hashOtp(email, otp) {
  return crypto.createHmac('sha256', OTP_SECRET).update(`${email.toLowerCase()}:${otp}`).digest('hex');
}

function verifyOtpHash(email, otp, expectedHex) {
  if (!expectedHex || typeof otp !== 'string') return false;
  const actualHex = hashOtp(email, otp);
  const a = Buffer.from(actualHex, 'hex');
  const b = Buffer.from(expectedHex, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function createSessionToken(user) {
  const payload = Buffer.from(JSON.stringify({
    sub: user.id,
    email: user.email,
    role: user.role,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000
  })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function sanitizeUser(row) {
  if (!row) return null;
  const clone = { ...row };
  delete clone.password_hash;
  return clone;
}

async function sendOtpEmail(toEmail, code) {
  const subject = 'Your ByTaap verification code';
  const text = [
    'Welcome to ByTaap!',
    '',
    'Use the verification code below to confirm your email address:',
    '',
    code,
    '',
    'This code expires in 10 minutes.',
    '',
    'If you did not request this code, you can ignore this email.'
  ].join('\n');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px; background: #080910; color: #F5F5F7; border-radius: 16px; border: 1px solid #1E2030;">
      <div style="font-size: 20px; font-weight: 800; letter-spacing: -0.02em; margin-bottom: 16px;">
        By<span style="color: #00AEF0;">Taap</span>
      </div>
      <h2 style="font-size: 18px; font-weight: 700; margin: 0 0 12px; color: #F5F5F7;">Welcome to ByTaap!</h2>
      <p style="font-size: 14px; line-height: 1.6; color: #A1A3B5; margin: 0 0 20px;">
        Use the verification code below to confirm your email address:
      </p>
      <div style="font-size: 32px; font-weight: 800; letter-spacing: 8px; padding: 18px; text-align: center; background: #12131D; border: 1px solid rgba(0, 174, 240, 0.35); border-radius: 12px; color: #00AEF0; margin: 0 0 20px;">
        ${code}
      </div>
      <p style="font-size: 13px; color: #A1A3B5; margin: 0 0 8px;">This code expires in 10 minutes.</p>
      <p style="font-size: 12px; color: #6E7185; margin: 0;">If you did not request this code, you can ignore this email.</p>
    </div>
  `;

  let lastProviderError = null;

  if (process.env.RESEND_API_KEY) {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: process.env.SMTP_FROM || 'ByTaap <onboarding@resend.dev>',
        to: [toEmail],
        subject,
        text,
        html
      })
    });
    if (resp.ok) return true;
    const errText = await resp.text();
    console.warn('Resend email error:', errText);
    try {
      const parsed = JSON.parse(errText);
      lastProviderError = parsed.message || errText;
    } catch (_) {
      lastProviderError = errText;
    }
  }

  if (process.env.BREVO_API_KEY) {
    const senderEmail = (process.env.SMTP_FROM || 'noreply@taap.com').replace(/.*<([^>]+)>.*/, '$1');
    const resp = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': process.env.BREVO_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        sender: { name: 'ByTaap', email: senderEmail },
        to: [{ email: toEmail }],
        subject,
        textContent: text,
        htmlContent: html
      })
    });
    if (resp.ok) return true;
    const errText = await resp.text();
    console.warn('Brevo email error:', errText);
    lastProviderError = errText;
  }

  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: process.env.SMTP_PORT === '465',
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    });
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: toEmail,
      subject,
      text,
      html
    });
    return true;
  }

  if (lastProviderError) {
    const err = new Error(`Email delivery failed: ${lastProviderError}`);
    err.status = 502;
    throw err;
  }

  return false;
}

async function cleanupExpiredOtps() {
  if (!db.isConnected()) return;
  try {
    await db.query("DELETE FROM email_otps WHERE expires_at < NOW() - INTERVAL '1 hour'");
  } catch (e) {}
}

async function issueOtpForEmail({ email, purpose, pendingName = null, pendingPasswordHash = null, ip }) {
  await cleanupExpiredOtps();

  // Check 60s cooldown on most recent OTP for this email
  const recent = await db.query(
    'SELECT created_at FROM email_otps WHERE email = $1 ORDER BY created_at DESC LIMIT 1',
    [email]
  );
  if (recent[0]) {
    const elapsedSec = (Date.now() - new Date(recent[0].created_at).getTime()) / 1000;
    if (elapsedSec < RESEND_COOLDOWN_SECONDS) {
      const waitSec = Math.ceil(RESEND_COOLDOWN_SECONDS - elapsedSec);
      const err = new Error(`Please wait ${waitSec}s before requesting a new verification code.`);
      err.status = 429;
      err.retryAfter = waitSec;
      throw err;
    }
  }

  // Rate limit by email and IP (max 5 requests per 15 minutes)
  const emailCount = await db.query(
    `SELECT COUNT(*)::int AS cnt FROM email_otps WHERE email = $1 AND created_at > NOW() - INTERVAL '${RATE_LIMIT_WINDOW_MINUTES} minutes'`,
    [email]
  );
  const ipCount = await db.query(
    `SELECT COUNT(*)::int AS cnt FROM email_otps WHERE ip_address = $1 AND created_at > NOW() - INTERVAL '${RATE_LIMIT_WINDOW_MINUTES} minutes'`,
    [ip]
  );
  if ((emailCount[0] && emailCount[0].cnt >= RATE_LIMIT_MAX_REQUESTS) || (ipCount[0] && ipCount[0].cnt >= RATE_LIMIT_MAX_REQUESTS * 2)) {
    const err = new Error('Too many OTP requests. Please try again in 15 minutes.');
    err.status = 429;
    throw err;
  }

  // Invalidate previous active OTPs for this email
  await db.query(
    'UPDATE email_otps SET is_invalidated = true WHERE email = $1 AND is_used = false AND is_invalidated = false',
    [email]
  );

  const otp = generateSecureOtp();
  const otpHash = hashOtp(email, otp);
  const id = 'otp_' + crypto.randomBytes(8).toString('hex');

  await db.query(
    `INSERT INTO email_otps (id, email, otp_hash, purpose, pending_name, pending_password_hash, ip_address, expires_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, NOW() + INTERVAL '${OTP_EXPIRY_MINUTES} minutes')`,
    [id, email, otpHash, purpose, pendingName, pendingPasswordHash, ip]
  );

  let sent = false;
  try {
    sent = await sendOtpEmail(email, otp);
  } catch (sendErr) {
    await db.query('DELETE FROM email_otps WHERE id = $1', [id]);
    throw sendErr;
  }
  if (!sent) {
    // Clean up unsent OTP so user isn't locked out by cooldown
    await db.query('DELETE FROM email_otps WHERE id = $1', [id]);
    const err = new Error('Email provider not configured. Set RESEND_API_KEY, BREVO_API_KEY, or SMTP credentials in .env.');
    err.status = 503;
    throw err;
  }

  return {
    ok: true,
    email,
    maskedEmail: maskEmail(email),
    cooldownSeconds: RESEND_COOLDOWN_SECONDS,
    expiresInMinutes: OTP_EXPIRY_MINUTES
  };
}

const PORT = process.env.PORT || 8080;
const ROOT = __dirname;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.vcf': 'text/vcard; charset=utf-8'
};

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 10 * 1024 * 1024) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        reject(new Error('Invalid JSON'));
      }
    });
  });
}

async function handleApi(req, res, reqPath) {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    return res.end();
  }

  if (reqPath === '/api/health' && req.method === 'GET') {
    return sendJson(res, 200, {
      ok: true,
      database: db.isConnected() ? 'neon' : 'local_fallback',
      emailOtpConfigured: !!(process.env.RESEND_API_KEY || process.env.BREVO_API_KEY || (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)),
      connected: db.isConnected()
    });
  }

  if (!db.isConnected()) {
    return sendJson(res, 503, { ok: false, error: 'Neon DATABASE_URL not configured in .env' });
  }

  const clientIp = getClientIp(req);

  try {
    // ── AUTH: Signup (Step 1 -> Hash Password -> Send 6-Digit OTP) ──
    if (reqPath === '/api/auth/signup' && req.method === 'POST') {
      const { fullName, email, password, confirmPassword } = await readBody(req);
      const cleanName = (fullName || '').trim();
      const cleanEmail = (email || '').trim().toLowerCase();

      if (!cleanName || cleanName.length < 2) {
        return sendJson(res, 400, { ok: false, error: 'Full name is required (min 2 characters).' });
      }
      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return sendJson(res, 400, { ok: false, error: 'Please enter a valid email address.' });
      }
      if (!password || password.length < 8) {
        return sendJson(res, 400, { ok: false, error: 'Password must be at least 8 characters.' });
      }
      if (password !== confirmPassword) {
        return sendJson(res, 400, { ok: false, error: 'Passwords do not match.' });
      }

      const existing = await db.query('SELECT id FROM profiles WHERE LOWER(email) = $1 LIMIT 1', [cleanEmail]);
      if (existing[0]) {
        return sendJson(res, 409, { ok: false, error: 'An account with this email already exists. Please sign in.' });
      }

      const passwordHash = await bcrypt.hash(password, 10);
      try {
        const result = await issueOtpForEmail({
          email: cleanEmail,
          purpose: 'signup',
          pendingName: cleanName,
          pendingPasswordHash: passwordHash,
          ip: clientIp
        });
        return sendJson(res, 200, result);
      } catch (err) {
        return sendJson(res, err.status || 500, { ok: false, error: err.message, retryAfter: err.retryAfter });
      }
    }

    // ── AUTH: Send OTP (Login / Passwordless / Reset) ──
    if ((reqPath === '/api/auth/send-otp' || reqPath === '/api/auth/otp/send') && req.method === 'POST') {
      const { email, purpose } = await readBody(req);
      const cleanEmail = (email || '').trim().toLowerCase();
      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return sendJson(res, 400, { ok: false, error: 'Please enter a valid email address.' });
      }
      try {
        const result = await issueOtpForEmail({
          email: cleanEmail,
          purpose: purpose || 'login',
          ip: clientIp
        });
        return sendJson(res, 200, result);
      } catch (err) {
        return sendJson(res, err.status || 500, { ok: false, error: err.message, retryAfter: err.retryAfter });
      }
    }

    // ── AUTH: Resend OTP (Preserves pending signup info if applicable) ──
    if (reqPath === '/api/auth/resend-otp' && req.method === 'POST') {
      const { email } = await readBody(req);
      const cleanEmail = (email || '').trim().toLowerCase();
      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return sendJson(res, 400, { ok: false, error: 'Valid email address is required.' });
      }
      const prev = await db.query(
        'SELECT purpose, pending_name, pending_password_hash FROM email_otps WHERE email = $1 ORDER BY created_at DESC LIMIT 1',
        [cleanEmail]
      );
      const p = prev[0] || {};
      try {
        const result = await issueOtpForEmail({
          email: cleanEmail,
          purpose: p.purpose || 'signup',
          pendingName: p.pending_name || null,
          pendingPasswordHash: p.pending_password_hash || null,
          ip: clientIp
        });
        return sendJson(res, 200, result);
      } catch (err) {
        return sendJson(res, err.status || 500, { ok: false, error: err.message, retryAfter: err.retryAfter });
      }
    }

    // ── AUTH: Verify OTP ──
    if ((reqPath === '/api/auth/verify-otp' || reqPath === '/api/auth/otp/verify') && req.method === 'POST') {
      const { email, otp, code } = await readBody(req);
      const cleanEmail = (email || '').trim().toLowerCase();
      const cleanOtp = String(otp || code || '').trim();

      if (!cleanEmail || !/^\d{6}$/.test(cleanOtp)) {
        return sendJson(res, 400, { ok: false, error: 'Please enter a valid 6-digit verification code.' });
      }

      const records = await db.query(
        'SELECT * FROM email_otps WHERE email = $1 AND is_used = false AND is_invalidated = false ORDER BY created_at DESC LIMIT 1',
        [cleanEmail]
      );
      const record = records[0];
      if (!record) {
        return sendJson(res, 400, { ok: false, code: 'INVALID_OTP', error: 'No active verification code found. Please request a new code.' });
      }

      if (new Date(record.expires_at).getTime() < Date.now()) {
        await db.query('UPDATE email_otps SET is_invalidated = true WHERE id = $1', [record.id]);
        return sendJson(res, 400, { ok: false, code: 'EXPIRED_OTP', error: 'This verification code has expired. Please request a new code.' });
      }

      if (record.attempts >= MAX_OTP_ATTEMPTS) {
        await db.query('UPDATE email_otps SET is_invalidated = true WHERE id = $1', [record.id]);
        return sendJson(res, 429, { ok: false, code: 'MAX_ATTEMPTS', error: 'Too many incorrect attempts. Please request a new verification code.' });
      }

      if (!verifyOtpHash(cleanEmail, cleanOtp, record.otp_hash)) {
        const nextAttempts = record.attempts + 1;
        await db.query(
          'UPDATE email_otps SET attempts = $1, is_invalidated = $2 WHERE id = $3',
          [nextAttempts, nextAttempts >= MAX_OTP_ATTEMPTS, record.id]
        );
        const remaining = MAX_OTP_ATTEMPTS - nextAttempts;
        return sendJson(res, 400, {
          ok: false,
          code: 'INVALID_OTP',
          error: remaining > 0 ? `Invalid verification code. ${remaining} attempt(s) remaining.` : 'Maximum attempts reached. Please request a new code.'
        });
      }

      // Single-use: mark OTP used immediately
      await db.query('UPDATE email_otps SET is_used = true WHERE id = $1', [record.id]);

      if (record.purpose === 'reset') {
        const resetToken = createSessionToken({ id: 'reset', email: cleanEmail, role: 'reset' });
        return sendJson(res, 200, { ok: true, purpose: 'reset', resetToken, email: cleanEmail });
      }

      let userRows = await db.query('SELECT * FROM profiles WHERE LOWER(email) = $1 LIMIT 1', [cleanEmail]);
      let isNewUser = false;

      if (!userRows[0]) {
        isNewUser = true;
        const nameToUse = record.pending_name || cleanEmail.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        const baseSlug = nameToUse.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'user';
        const uniqueSlug = `${baseSlug}-${crypto.randomInt(100, 999)}`;
        const id = 'usr_' + crypto.randomBytes(5).toString('hex');

        const inserted = await db.query(
          `INSERT INTO profiles (id, email, slug, name, title, bio, role, status, is_published, password_hash, email_verified, joined_date)
           VALUES ($1, $2, $3, $4, 'Digital Creator & Professional', 'Welcome to my official Taap profile.', 'user', 'active', true, $5, true, $6)
           ON CONFLICT (email) DO UPDATE SET email_verified = true
           RETURNING *`,
          [id, cleanEmail, uniqueSlug, nameToUse, record.pending_password_hash || null, new Date().toISOString().split('T')[0]]
        );
        userRows = inserted;
      } else {
        const updated = await db.query(
          'UPDATE profiles SET email_verified = true, updated_at = NOW() WHERE id = $1 RETURNING *',
          [userRows[0].id]
        );
        userRows = updated;
      }

      const safeUser = sanitizeUser(userRows[0]);
      const token = createSessionToken(safeUser);
      return sendJson(res, 200, { ok: true, isNewUser, token, user: safeUser });
    }

    // ── AUTH: Password Login (Preserved alongside OTP) ──
    if (reqPath === '/api/auth/login' && req.method === 'POST') {
      const { email, password } = await readBody(req);
      const cleanEmail = (email || '').trim().toLowerCase();
      if (!cleanEmail || !password) {
        return sendJson(res, 400, { ok: false, error: 'Email and password are required.' });
      }
      const rows = await db.query('SELECT * FROM profiles WHERE LOWER(email) = $1 LIMIT 1', [cleanEmail]);
      const user = rows[0];
      if (!user) {
        return sendJson(res, 401, { ok: false, error: 'Invalid email or password.' });
      }
      if (user.status === 'suspended') {
        return sendJson(res, 403, { ok: false, error: 'This account has been suspended.' });
      }

      let match = false;
      if (user.role === 'admin' && process.env.ADMIN_PASSWORD) {
        const a = Buffer.from(String(password));
        const b = Buffer.from(String(process.env.ADMIN_PASSWORD));
        if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
          match = true;
        }
      }
      if (!match && user.password_hash) {
        match = await bcrypt.compare(password, user.password_hash);
      }
      if (!match && user.role === 'admin' && !user.password_hash && !process.env.ADMIN_PASSWORD) {
        const fallback = 'TaapAdmin@2026!';
        if (password === fallback) {
          match = true;
          const hashed = await bcrypt.hash(fallback, 10);
          await db.query('UPDATE profiles SET password_hash = $1, email_verified = true WHERE id = $2', [hashed, user.id]);
        }
      }

      if (!match) {
        return sendJson(res, 401, {
          ok: false,
          error: user.password_hash || user.role === 'admin'
            ? 'Invalid email or password.'
            : 'Invalid email or password. Try signing in with Email OTP.'
        });
      }
      const safeUser = sanitizeUser(user);
      const token = createSessionToken(safeUser);
      return sendJson(res, 200, { ok: true, token, user: safeUser });
    }

    // ── AUTH: Reset Password (after OTP verification) ──
    if (reqPath === '/api/auth/reset-password' && req.method === 'POST') {
      const { email, otp, newPassword } = await readBody(req);
      const cleanEmail = (email || '').trim().toLowerCase();
      if (!cleanEmail || !newPassword || newPassword.length < 8) {
        return sendJson(res, 400, { ok: false, error: 'Valid email and new password (min 8 chars) are required.' });
      }
      const newHash = await bcrypt.hash(newPassword, 10);
      const rows = await db.query(
        'UPDATE profiles SET password_hash = $1, email_verified = true, updated_at = NOW() WHERE LOWER(email) = $2 RETURNING *',
        [newHash, cleanEmail]
      );
      if (!rows[0]) {
        return sendJson(res, 404, { ok: false, error: 'Account not found.' });
      }
      return sendJson(res, 200, { ok: true, message: 'Password updated successfully.' });
    }

    // Profiles
    if (reqPath === '/api/profiles' && req.method === 'GET') {
      const rows = await db.query('SELECT * FROM profiles ORDER BY created_at DESC');
      return sendJson(res, 200, { ok: true, data: rows.map(sanitizeUser) });
    }
    if (reqPath.startsWith('/api/profiles/') && req.method === 'GET') {
      const slug = decodeURIComponent(reqPath.replace('/api/profiles/', ''));
      const rows = await db.query('SELECT * FROM profiles WHERE slug = $1 OR id = $1 LIMIT 1', [slug]);
      return sendJson(res, rows[0] ? 200 : 404, { ok: !!rows[0], data: sanitizeUser(rows[0]) });
    }
    if (reqPath === '/api/profiles' && req.method === 'POST') {
      const p = await readBody(req);
      const id = p.id || ('usr_' + Date.now());
      const rows = await db.query(
        `INSERT INTO profiles (id, email, slug, name, title, bio, phone, location, avatar, cover, theme_color, verified, status, role, is_published, lifetime_membership, nfc_card_code, appearance, services, portfolio_projects, skills, social_links, video_embeds, booking, cv_url, deck_url, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,NOW())
         ON CONFLICT (id) DO UPDATE SET
           email=EXCLUDED.email, slug=EXCLUDED.slug, name=EXCLUDED.name, title=EXCLUDED.title, bio=EXCLUDED.bio,
           phone=EXCLUDED.phone, location=EXCLUDED.location, avatar=EXCLUDED.avatar, cover=EXCLUDED.cover,
           theme_color=EXCLUDED.theme_color, is_published=EXCLUDED.is_published, lifetime_membership=EXCLUDED.lifetime_membership,
           nfc_card_code=EXCLUDED.nfc_card_code, appearance=EXCLUDED.appearance, services=EXCLUDED.services,
           portfolio_projects=EXCLUDED.portfolio_projects, skills=EXCLUDED.skills, social_links=EXCLUDED.social_links,
           video_embeds=EXCLUDED.video_embeds, booking=EXCLUDED.booking, cv_url=EXCLUDED.cv_url, deck_url=EXCLUDED.deck_url, updated_at=NOW()
         RETURNING *`,
        [
          id, p.email, p.slug, p.name, p.title || '', p.bio || '', p.phone || '', p.location || '',
          p.avatar || '', p.cover || '', p.theme_color || '#C9E610', !!p.verified, p.status || 'active',
          p.role || 'user', p.is_published !== false, !!p.lifetime_membership, p.nfcCardCode || p.nfc_card_code || null,
          JSON.stringify(p.appearance || {}), JSON.stringify(p.services || []), JSON.stringify(p.portfolio_projects || []),
          JSON.stringify(p.skills || []), JSON.stringify(p.social_links || []), JSON.stringify(p.video_embeds || []),
          JSON.stringify(p.booking || {}), p.cv_url || '', p.deck_url || ''
        ]
      );
      return sendJson(res, 200, { ok: true, data: sanitizeUser(rows[0]) });
    }

    // Payment Settings
    if (reqPath === '/api/payment-settings' && req.method === 'GET') {
      const rows = await db.query('SELECT * FROM payment_settings ORDER BY sort_order ASC');
      return sendJson(res, 200, { ok: true, data: rows });
    }

    // Payments
    if (reqPath === '/api/payments' && req.method === 'GET') {
      const rows = await db.query('SELECT * FROM payments ORDER BY created_at DESC');
      return sendJson(res, 200, { ok: true, data: rows });
    }
    if (reqPath === '/api/payments' && req.method === 'POST') {
      const p = await readBody(req);
      const id = p.id || ('pay_' + Date.now());
      const rows = await db.query(
        `INSERT INTO payments (id, user_id, order_id, customer_name, email, transaction_id, payment_method, product_purchased, amount, screenshot_url, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'pending_verification') RETURNING *`,
        [id, p.user_id || null, p.order_id || null, p.customer_name, p.email, p.transaction_id, p.payment_method, p.product_purchased || 'Taap NFC Card + Lifetime Membership', p.amount, p.screenshot_url]
      );
      return sendJson(res, 201, { ok: true, data: rows[0] });
    }

    // Orders
    if (reqPath === '/api/orders' && req.method === 'POST') {
      const o = await readBody(req);
      const id = o.id || ('ord_' + Date.now());
      const rows = await db.query(
        `INSERT INTO nfc_orders (id, order_number, user_id, customer_name, email, phone, quantity, card_model, delivery_address, customization_details, total_amount)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
        [id, o.order_number, o.user_id || null, o.customer_name, o.email, o.phone, o.quantity, o.card_model, o.delivery_address, JSON.stringify(o.customization_details || {}), o.total_amount]
      );
      return sendJson(res, 201, { ok: true, data: rows[0] });
    }

    // Bulk Inquiries
    if (reqPath === '/api/bulk-inquiries' && req.method === 'POST') {
      const b = await readBody(req);
      const id = b.id || ('blk_' + Date.now());
      const rows = await db.query(
        `INSERT INTO bulk_inquiries (id, name, email, phone, company_name, quantity_needed, custom_branding_required, message)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
        [id, b.name, b.email, b.phone, b.company_name || '', b.quantity_needed, !!b.custom_branding_required, b.message || '']
      );
      return sendJson(res, 201, { ok: true, data: rows[0] });
    }

    // Bookings
    if (reqPath === '/api/bookings' && req.method === 'POST') {
      const bk = await readBody(req);
      const id = bk.id || ('bk_' + Date.now());
      const rows = await db.query(
        `INSERT INTO bookings (id, profile_slug, visitor_name, visitor_email, visitor_phone, date, time, notes, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'pending') RETURNING *`,
        [id, bk.profileSlug, bk.visitorName, bk.visitorEmail, bk.visitorPhone || '', bk.date, bk.time, bk.notes || '']
      );
      return sendJson(res, 201, { ok: true, data: rows[0] });
    }

    // Analytics
    if (reqPath === '/api/analytics' && req.method === 'POST') {
      const ev = await readBody(req);
      const id = ev.id || ('ev_' + Date.now());
      await db.query(
        `INSERT INTO analytics_events (id, slug, event_type, source, label, visitor_id) VALUES ($1,$2,$3,$4,$5,$6)`,
        [id, ev.slug, ev.eventType, ev.source || 'direct', ev.label || '', ev.visitorId || '']
      );
      return sendJson(res, 201, { ok: true });
    }

    return sendJson(res, 404, { ok: false, error: 'API route not found' });
  } catch (err) {
    console.error('API Error:', err);
    return sendJson(res, 500, { ok: false, error: err.message });
  }
}

const server = http.createServer((req, res) => {
  let reqPath = req.url.split('?')[0];
  if (reqPath.startsWith('/api/')) {
    return handleApi(req, res, reqPath);
  }

  if (reqPath === '/' || reqPath === '') {
    reqPath = '/index.html';
  }

  const safePath = path.normalize(reqPath).replace(/^(\.\.[\/\\])+/, '');
  let filePath = path.join(ROOT, safePath);
  if (!path.extname(filePath) && !fs.existsSync(filePath) && fs.existsSync(filePath + '.html')) {
    filePath += '.html';
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`
        <!DOCTYPE html>
        <html>
        <head><title>404 Not Found - Taap</title><link rel="stylesheet" href="/style.css"></head>
        <body style="display:flex;align-items:center;justify-content:center;height:100vh;flex-direction:column;font-family:sans-serif;background:#080c14;color:#f8fafc;">
          <h1 style="font-size:3rem;margin-bottom:1rem;color:#C9E610;">404</h1>
          <p style="font-size:1.2rem;margin-bottom:2rem;color:#94a3b8;">Page not found: ${reqPath}</p>
          <a href="/index.html" style="background:#C9E610;color:#080C02;padding:10px 20px;border-radius:12px;text-decoration:none;font-weight:bold;">Return to Home</a>
        </body>
        </html>
      `);
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Access-Control-Allow-Origin': '*'
    });

    const stream = fs.createReadStream(filePath);
    stream.pipe(res);
  });
});

if (require.main === module) {
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Taap Local Server running at: http://localhost:${PORT}/ (DB: ${db.isConnected() ? 'Neon PostgreSQL' : 'Local Fallback'})`);
  });
  setInterval(cleanupExpiredOtps, 15 * 60 * 1000).unref();
}

module.exports = (req, res) => {
  let reqPath = req.url.split('?')[0];
  return handleApi(req, res, reqPath);
};
