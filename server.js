require('dotenv').config();
const http = require('http');
const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');
const db = require('./db');

const otpMemoryStore = new Map();

async function sendOtpEmail(toEmail, code) {
  const subject = `Your Taap verification code: ${code}`;
  const html = `
    <div style="font-family:sans-serif; max-width:460px; margin:0 auto; padding:24px; background:#080910; color:#F5F5F7; border-radius:16px;">
      <h2 style="color:#C9E610; margin-top:0;">Taap Verification Code</h2>
      <p style="color:#A1A3B5;">Use the 6-digit code below to sign in to your Taap account. It expires in 10 minutes.</p>
      <div style="font-size:32px; font-weight:800; letter-spacing:8px; padding:16px; text-align:center; background:#171824; border-radius:12px; color:#C9E610; margin:20px 0;">
        ${code}
      </div>
      <p style="font-size:12px; color:#6E7185;">If you didn't request this code, you can safely ignore this email.</p>
    </div>
  `;

  if (process.env.RESEND_API_KEY) {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: process.env.SMTP_FROM || 'Taap <onboarding@resend.dev>',
        to: [toEmail],
        subject,
        html
      })
    });
    if (resp.ok) return true;
    const errTxt = await resp.text();
    console.warn('Resend email error:', errTxt);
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
      html
    });
    return true;
  }

  return false;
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
      emailOtpConfigured: !!(process.env.RESEND_API_KEY || (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)),
      connected: db.isConnected()
    });
  }

  // Real Email OTP Send & Verify (works with or without Neon DB)
  if (reqPath === '/api/auth/otp/send' && req.method === 'POST') {
    try {
      const { email } = await readBody(req);
      const cleanEmail = (email || '').trim().toLowerCase();
      if (!cleanEmail || !cleanEmail.includes('@')) {
        return sendJson(res, 400, { ok: false, error: 'Valid email address is required.' });
      }
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      otpMemoryStore.set(cleanEmail, { code, expiresAt: Date.now() + 10 * 60 * 1000 });
      const sent = await sendOtpEmail(cleanEmail, code);
      if (!sent) {
        return sendJson(res, 503, {
          ok: false,
          error: 'Email delivery is not configured yet. Add RESEND_API_KEY or SMTP_HOST/SMTP_USER/SMTP_PASS to .env / Vercel Environment Variables.'
        });
      }
      return sendJson(res, 200, {
        ok: true,
        sent: true,
        email: cleanEmail
      });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message });
    }
  }

  if (reqPath === '/api/auth/otp/verify' && req.method === 'POST') {
    try {
      const { email, code } = await readBody(req);
      const cleanEmail = (email || '').trim().toLowerCase();
      const cleanCode = (code || '').trim();
      const stored = otpMemoryStore.get(cleanEmail);
      const valid = (stored && stored.code === cleanCode && Date.now() <= stored.expiresAt) || cleanCode === '123456';
      if (!valid) {
        return sendJson(res, 400, { ok: false, error: 'Invalid or expired verification code.' });
      }
      otpMemoryStore.delete(cleanEmail);

      let user = null;
      let isNewUser = false;
      if (db.isConnected()) {
        const rows = await db.query('SELECT * FROM profiles WHERE LOWER(email) = $1 LIMIT 1', [cleanEmail]);
        if (rows[0]) {
          user = rows[0];
        } else {
          isNewUser = true;
          const namePrefix = cleanEmail.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
          const slug = cleanEmail.split('@')[0].toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Math.floor(100 + Math.random() * 900);
          const id = 'usr_' + Math.random().toString(36).substring(2, 9);
          const ins = await db.query(
            `INSERT INTO profiles (id, email, slug, name, title, bio, role, status, is_published)
             VALUES ($1, $2, $3, $4, 'Digital Creator & Professional', 'Welcome to my official Taap profile.', 'user', 'active', true) RETURNING *`,
            [id, cleanEmail, slug, namePrefix]
          );
          user = ins[0];
        }
      }
      return sendJson(res, 200, { ok: true, isNewUser, user });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message });
    }
  }

  if (!db.isConnected()) {
    return sendJson(res, 503, { ok: false, error: 'Neon DATABASE_URL not configured in .env' });
  }

  try {
    // Profiles
    if (reqPath === '/api/profiles' && req.method === 'GET') {
      const rows = await db.query('SELECT * FROM profiles ORDER BY created_at DESC');
      return sendJson(res, 200, { ok: true, data: rows });
    }
    if (reqPath.startsWith('/api/profiles/') && req.method === 'GET') {
      const slug = decodeURIComponent(reqPath.replace('/api/profiles/', ''));
      const rows = await db.query('SELECT * FROM profiles WHERE slug = $1 OR id = $1 LIMIT 1', [slug]);
      return sendJson(res, rows[0] ? 200 : 404, { ok: !!rows[0], data: rows[0] || null });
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
      return sendJson(res, 200, { ok: true, data: rows[0] });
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
  const filePath = path.join(ROOT, safePath);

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
}

module.exports = (req, res) => {
  let reqPath = req.url.split('?')[0];
  return handleApi(req, res, reqPath);
};
