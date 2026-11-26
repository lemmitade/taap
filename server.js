const http = require('http');
const fs = require('fs');
const path = require('path');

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

const server = http.createServer((req, res) => {
  // Normalize URL and remove query string
  let reqPath = req.url.split('?')[0];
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

server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Taap Local Server running at:`);
  console.log(`   ➜ Local:   http://localhost:${PORT}/`);
  console.log(`   ➜ Admin:   http://localhost:${PORT}/admin.html`);
  console.log(`   ➜ Dashboard: http://localhost:${PORT}/dashboard.html`);
  console.log(`   ➜ Checkout:  http://localhost:${PORT}/checkout.html`);
  console.log(`   ➜ Profile:   http://localhost:${PORT}/profile.html?u=sofia-chen`);
});

