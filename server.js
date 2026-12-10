import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, 'public');
const PROFILES_DIR = path.join(PUBLIC_DIR, 'profiles');
const INDEX_HTML_PATH = path.join(PUBLIC_DIR, 'index.html');
const NOT_FOUND_HTML_PATH = path.join(PUBLIC_DIR, '404.html');
const DATA_DIR = path.resolve(__dirname, 'data');
const EVENTS_LOG = path.join(DATA_DIR, 'events.jsonl');
const HOST_HEADER_RE = /^(?:\[[0-9a-fA-F:]+\]|[a-zA-Z0-9.-]+)(?::\d{1,5})?$/;
const PROFILE_SLUG_RE = /^[a-z0-9-]+$/;

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const MAX_BODY_BYTES = 16 * 1024;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

const ALLOWED_EVENTS = new Set([
  'opened',
  'vibe',
  'perks_claimed',
  'no_attempt',
  'said_yes',
  'activity_selected',
  'plan_confirmed',
  'whatsapp_clicked',
  'reply_copied',
]);

// Simple per-IP sliding window to prevent accidental or abusive log flooding.
const rateWindow = new Map();
const RATE_LIMIT_MAX = 60;
const RATE_WINDOW_MS = 60_000;

function isRateLimited(ip) {
  const now = Date.now();
  const entry = rateWindow.get(ip);
  if (!entry || now - entry.start > RATE_WINDOW_MS) {
    rateWindow.set(ip, { start: now, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT_MAX;
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

async function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('Payload too large'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(Object.assign(new Error('Invalid JSON'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

async function handleEvent(req, res) {
  const clientIp =
    String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
    req.socket.remoteAddress ||
    'unknown';

  if (isRateLimited(clientIp)) {
    return sendJson(res, 429, { ok: false, error: 'Too many requests' });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return sendJson(res, err.status || 400, { ok: false, error: err.message });
  }

  const type = typeof body?.type === 'string' ? body.type.trim() : '';
  if (!ALLOWED_EVENTS.has(type)) {
    return sendJson(res, 400, { ok: false, error: 'Unsupported event type' });
  }

  const rawProfile = typeof body?.profile === 'string' ? body.profile.trim().toLowerCase() : '';
  const profile = PROFILE_SLUG_RE.test(rawProfile) ? rawProfile : '';

  const event = {
    ts: new Date().toISOString(),
    ...(profile ? { profile } : {}),
    type,
    data: typeof body.data === 'object' && body.data !== null ? body.data : {},
    ua: String(req.headers['user-agent'] || '').slice(0, 180),
  };

  try {
    await fsp.mkdir(DATA_DIR, { recursive: true });
    await fsp.appendFile(EVENTS_LOG, `${JSON.stringify(event)}\n`, 'utf8');
  } catch (err) {
    console.error('[events-log]', err.message);
  }

  return sendJson(res, 200, { ok: true });
}

function resolveOrigin(req) {
  const configured = process.env.PUBLIC_URL?.trim().replace(/\/+$/, '');
  if (configured) return configured;

  const rawProto = String(req.headers['x-forwarded-proto'] || 'http')
    .split(',')[0]
    .trim()
    .toLowerCase();
  const cfVisitor = String(req.headers['cf-visitor'] || '').toLowerCase();
  const isHttps = rawProto === 'https' || cfVisitor.includes('"https"');
  const proto = isHttps ? 'https' : 'http';
  const rawHost = String(req.headers['x-forwarded-host'] || req.headers.host || '')
    .split(',')[0]
    .trim();
  if (!HOST_HEADER_RE.test(rawHost)) return '';
  return `${proto}://${rawHost}`;
}

async function serveNotFound(req, res) {
  try {
    const html = await fsp.readFile(NOT_FOUND_HTML_PATH, 'utf8');
    res.writeHead(404, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Length': Buffer.byteLength(html),
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store',
    });
    if (req.method === 'HEAD') res.end();
    else res.end(html);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  }
}

async function serveProfilePage(req, res, slug) {
  const profilePath = path.join(PROFILES_DIR, `${slug}.js`);
  try {
    const stat = await fsp.stat(profilePath);
    if (!stat.isFile()) return void serveNotFound(req, res);
  } catch {
    return void serveNotFound(req, res);
  }

  try {
    const origin = resolveOrigin(req);
    const ogUrl = origin ? `${origin}/${slug}` : `/${slug}`;
    const template = await fsp.readFile(INDEX_HTML_PATH, 'utf8');
    const body = template
      .replaceAll('__ORIGIN__', origin)
      .replaceAll('__OG_URL__', ogUrl)
      .replaceAll('__PROFILE__', slug)
      .replaceAll('__CONFIG_SRC__', `/profiles/${slug}.js`);

    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Length': Buffer.byteLength(body),
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-cache',
    });
    if (req.method === 'HEAD') res.end();
    else res.end(body);
  } catch {
    return void serveNotFound(req, res);
  }
}

async function serveStatic(req, res, urlPath) {
  let cleanPath;
  try {
    cleanPath = decodeURIComponent(urlPath.split('?')[0]);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad request');
    return;
  }

  // Keep root and raw /index.html private so neither profile leaks at /
  if (cleanPath === '/' || cleanPath === '/index.html') {
    return void serveNotFound(req, res);
  }

  // Route /<slug> and /<slug>/ to matching profile config under public/profiles/<slug>.js
  if (!path.posix.extname(cleanPath)) {
    const slug = cleanPath.replace(/^\/+|\/+$/g, '').toLowerCase();
    if (PROFILE_SLUG_RE.test(slug)) {
      return void serveProfilePage(req, res, slug);
    }
    return void serveNotFound(req, res);
  }

  const resolved = path.resolve(PUBLIC_DIR, `.${cleanPath}`);
  if (!resolved.startsWith(PUBLIC_DIR + path.sep) && resolved !== PUBLIC_DIR) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  try {
    const stat = await fsp.stat(resolved);
    if (!stat.isFile()) return void serveNotFound(req, res);

    const ext = path.extname(resolved).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': stat.size,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': ext === '.js' ? 'no-cache' : 'public, max-age=86400',
    });

    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    fs.createReadStream(resolved).pipe(res);
  } catch {
    return void serveNotFound(req, res);
  }
}

const server = http.createServer((req, res) => {
  const urlPath = req.url || '/';

  if (req.method === 'GET' && urlPath === '/health') {
    return sendJson(res, 200, { ok: true });
  }

  if (req.method === 'POST' && urlPath === '/api/event') {
    return void handleEvent(req, res);
  }

  if (req.method === 'GET' || req.method === 'HEAD') {
    return void serveStatic(req, res, urlPath);
  }

  res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Method not allowed');
});

server.listen(PORT, HOST, () => {
  console.log(`date-page listening on http://${HOST}:${PORT}`);
});
