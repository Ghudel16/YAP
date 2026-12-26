'use strict';

/**
 * YAP — anonymous random voice calls (MVP)
 *
 * What this server does:
 *  - Serves the static frontend in ./public
 *  - Runs a random 1-to-1 matchmaking queue over Socket.IO
 *  - Relays WebRTC signaling (offer / answer / ICE) between matched peers
 *  - Handles skip / end / report and a lightweight anti-spam cooldown
 *
 * What this server deliberately does NOT do:
 *  - No accounts, no usernames, no emails, no phone numbers
 *  - No call recording, no chat history, no database
 *  - Session state lives in memory only and is deleted when a call ends
 *
 * Honest privacy note: like any web service, the hosting provider, network
 * and TURN relay can process IP addresses and connection metadata. With pure
 * STUN (no TURN), matched peers can also see each other's IP address via
 * WebRTC. Configure TURN (see .env.example) and force relay in production
 * if you want to reduce peer IP exposure.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');
const { Server } = require('socket.io');
const OG_IMAGE = require('./og-image');
const APPLE_ICON = require('./apple-touch-icon');
const ICON_192 = require('./icon-192');
const ICON_512 = require('./icon-512');
const ICON_MASKABLE = require('./icon-maskable');
const FAVICON = require('./favicon');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

// ---------------------------------------------------------------------------
// Static file serving (no framework needed for an MVP this small)
// ---------------------------------------------------------------------------
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

function staticIceServers() {
  const servers = [{ urls: 'stun:stun.l.google.com:19302' }];
  if (process.env.TURN_URLS) {
    servers.push({
      urls: process.env.TURN_URLS.split(',').map((u) => u.trim()),
      username: process.env.TURN_USERNAME || undefined,
      credential: process.env.TURN_CREDENTIAL || undefined,
    });
  }
  return servers;
}

// Cloudflare Realtime TURN: without a relay, calls between people on strict
// NAT / mobile carrier networks often connect signaling but carry no audio.
// Credentials are short-lived and generated server-side from TURN_KEY_ID +
// TURN_KEY_API_TOKEN (the long-lived key secret never reaches the browser).
// One shared credential set is cached and reused until shortly before it
// expires, so /config.json cannot be used to mint unlimited credentials.
const TURN_TTL_SECONDS = 3600;
let turnCache = null; // { servers, expiresAt }

async function iceServers() {
  // Metered Open Relay (free, no card): METERED_API_KEY + METERED_APP.
  if (process.env.METERED_API_KEY && process.env.METERED_APP) {
    if (turnCache && turnCache.expiresAt > Date.now()) return turnCache.servers;
    try {
      const res = await fetch(
        `https://${process.env.METERED_APP}.metered.live/api/v1/turn/credentials?apiKey=${encodeURIComponent(process.env.METERED_API_KEY)}`,
        { signal: AbortSignal.timeout(3000) }
      );
      if (!res.ok) throw new Error(`Metered TURN failed: ${res.status}`);
      const servers = await res.json();
      if (!Array.isArray(servers) || !servers.some((s) => String(s.urls).includes('turn'))) throw new Error('no TURN');
      turnCache = { servers, expiresAt: Date.now() + 55 * 60 * 1000 };
      return servers;
    } catch (err) {
      console.error('Metered TURN unavailable, fallback:', err.message);
      return staticIceServers();
    }
  }
  const keyId = process.env.TURN_KEY_ID;
  const apiToken = process.env.TURN_KEY_API_TOKEN;
  if (!keyId || !apiToken) return staticIceServers();
  if (turnCache && turnCache.expiresAt > Date.now()) return turnCache.servers;
  try {
    const res = await fetch(
      `https://rtc.live.cloudflare.com/v1/turn/keys/${encodeURIComponent(keyId)}/credentials/generate-ice-servers`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ttl: TURN_TTL_SECONDS }),
        signal: AbortSignal.timeout(3000),
      }
    );
    if (!res.ok) throw new Error(`TURN credential request failed: ${res.status}`);
    const data = await res.json();
    const servers = Array.isArray(data.iceServers)
      ? data.iceServers.filter((s) => s && (typeof s.urls === 'string' || Array.isArray(s.urls)))
      : [];
    if (!servers.some((s) => String(s.urls).includes('turn'))) {
      throw new Error('TURN credential response had no TURN server');
    }
    turnCache = {
      servers,
      // Refresh 5 minutes before the credential itself expires.
      expiresAt: Date.now() + (TURN_TTL_SECONDS - 300) * 1000,
    };
    return servers;
  } catch (err) {
    // Never let a TURN outage take the site down: fall back to STUN/static.
    console.error('Cloudflare TURN unavailable, serving fallback ICE:', err.message);
    return staticIceServers();
  }
}

// Behind Render's proxy, req.socket.remoteAddress is the proxy, so per-IP
// rate limits keyed on it would be shared by ALL users. The last
// x-forwarded-for entry is the one the proxy observed; earlier entries can
// be spoofed by the client, so never use the first.
function clientIp(req) {
  const xff = req.headers && req.headers['x-forwarded-for'];
  if (xff) { const parts = String(xff).split(','); return parts[parts.length - 1].trim(); }
  return (req.socket && req.socket.remoteAddress) || '?';
}
function ipHash(req) {
  return crypto.createHash('sha256').update(clientIp(req)).digest('hex');
}
function rateHit(map, key, limit, windowMs) {
  const now = Date.now();
  const hits = (map.get(key) || []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) { map.set(key, hits); return true; }
  hits.push(now); map.set(key, hits);
  if (map.size > 5000) { // prune stale instead of wiping everyone's limits
    for (const [k, v] of map) if (!v.some((t) => now - t < windowMs)) map.delete(k);
  }
  return false;
}
// Every 429 carries Retry-After (RFC 9110 §10.2.3 delay-seconds, computed
// from when the oldest hit leaves the sliding window) plus no-store and a
// Content-Length, like the other known-size replies. Without it a throttled
// client cannot tell whether to wait a second or ten minutes (feedback),
// and three of the four 429s also lacked Content-Type/Cache-Control.
function send429(res, map, key, windowMs, body = '{}') {
  const hits = map.get(key) || [];
  const retryAfter = hits.length
    ? Math.max(1, Math.ceil((hits[0] + windowMs - Date.now()) / 1000))
    : Math.ceil(windowMs / 1000);
  res.writeHead(429, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'Retry-After': String(retryAfter), 'Content-Length': Buffer.byteLength(body) });
  return res.end(body);
}
// API JSON replies are per-request and can carry user text (a translated
// chat line, a feedback receipt): no-store so no cache keeps a copy, plus
// Content-Length like the other known-size replies. Every API JSON reply
// goes through here (inbox/ack/stats included: they had no-store but were
// still chunked, so their size was unknown to clients and checkers).
function sendJson(res, obj, status = 200, extraHeaders = {}) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'Content-Length': Buffer.byteLength(body), ...extraHeaders });
  return res.end(body);
}
// Embedded images (og-image, favicons, PWA icons) are cached for a day,
// but carried no validator: once that day expired, browsers and Google's
// favicon crawler re-downloaded the full bytes (140 KB for the maskable
// 512) because there was no ETag to revalidate with, unlike the static
// files. Same weak content-hash ETag + 304 handling as static files.
const embeddedEtags = new WeakMap();
// Embedded bytes only change with a new deploy, which restarts this
// process: process start is their Last-Modified, so If-Modified-Since
// revalidation (favicon/social crawlers that never learned the ETag)
// works for these images like it now does for static files.
const embeddedModifiedMs = Date.now();
const embeddedLastModified = new Date(embeddedModifiedMs).toUTCString();
function sendEmbedded(req, res, type, buf) {
  let etag = embeddedEtags.get(buf);
  if (!etag) {
    etag = 'W/"' + crypto.createHash('sha1').update(buf).digest('base64url').slice(0, 27) + '"';
    embeddedEtags.set(buf, etag);
  }
  const cache = 'public, max-age=86400';
  const ifNoneMatch = req.headers['if-none-match'];
  const ims = !ifNoneMatch && req.headers['if-modified-since'] ? Date.parse(req.headers['if-modified-since']) : NaN;
  if ((ifNoneMatch && ifNoneMatch.split(',').some((t) => { const v = t.trim(); return v === '*' || v === etag || v === etag.slice(2); })) ||
      (!Number.isNaN(ims) && Math.floor(embeddedModifiedMs / 1000) <= Math.floor(ims / 1000))) {
    res.writeHead(304, { ETag: etag, 'Cache-Control': cache, 'Last-Modified': embeddedLastModified });
    return res.end();
  }
  res.writeHead(200, { 'Content-Type': type, 'Cache-Control': cache, ETag: etag, 'Last-Modified': embeddedLastModified, 'Content-Length': buf.length });
  return res.end(req.method === 'HEAD' ? undefined : buf);
}
// Oversized POST bodies used to get req.destroy() with no reply at all:
// the client's fetch rejected with a bare connection reset, indistinguishable
// from the server being down (and /feedback had already burned one of its
// 5-per-10-minutes slots). Answer 413 in the endpoint's usual JSON shape
// (empty for the fire-and-forget stats beacon), close the connection so a
// still-streaming sender cannot hold it open, and never buffer past the cap.
function readBody(req, res, limit, tooLarge, onEnd) {
  // Collect Buffers and decode once at the end: body += chunk decodes each
  // chunk on its own, so a multi-byte character (emoji, Arabic, CJK in
  // feedback/translate text) split across a network chunk boundary came
  // out as irreversible U+FFFD replacement characters. Counting bytes also
  // makes the cap a real byte cap (4000 emoji used to pass a 4000 cap).
  const chunks = [];
  let size = 0;
  let done = false;
  req.on('data', (c) => {
    if (done) return;
    chunks.push(c);
    size += c.length;
    if (size > limit) {
      done = true;
      chunks.length = 0;
      res.on('finish', () => req.destroy());
      if (tooLarge === null) {
        res.writeHead(413, { 'Cache-Control': 'no-store', 'Content-Length': 0, Connection: 'close' });
        res.end();
      } else {
        sendJson(res, tooLarge, 413, { Connection: 'close' });
      }
    }
  });
  req.on('end', () => { if (!done) { done = true; onEnd(Buffer.concat(chunks).toString('utf8')); } });
}
const configHits = new Map();
// Translation cache: chat/caption text is user content and the privacy
// policy says transcripts are not stored, yet this cache kept the plain
// text (as the key) and its translation with no expiry — on a quiet day
// that meant days in server memory. Keys are now hashes (the original
// text is never kept), entries expire after 60s (long enough to absorb
// repeated caption phrases within a call), and the cap evicts oldest
// first instead of clearing everything at 501.
const translateCache = new Map(); // sha256(from|to|text) -> { out, expiresAt }
const TRANSLATE_CACHE_TTL_MS = 60000;
const TRANSLATE_CACHE_MAX = 500;
const translateHits = new Map();
const feedbackHits = new Map(); // hashed IP -> timestamps, anti-spam for feedback
// Fallback feedback inbox, used only when Telegram delivery is not
// configured or fails. In memory only (a restart clears it), capped,
// expires after 14 days, and stores no IP or identity. Reading it needs
// FEEDBACK_INBOX_KEY (at least 24 chars) in the x-feedback-key header;
// without that env var the inbox is disabled entirely.
const feedbackInbox = [];
const FEEDBACK_INBOX_MAX = 200;
const FEEDBACK_INBOX_TTL_MS = 14 * 24 * 60 * 60 * 1000;
const inboxAuthHits = new Map();
function pruneFeedbackInbox() {
  const cutoff = Date.now() - FEEDBACK_INBOX_TTL_MS;
  while (feedbackInbox.length && feedbackInbox[0].atMs < cutoff) feedbackInbox.shift();
  while (feedbackInbox.length > FEEDBACK_INBOX_MAX) feedbackInbox.shift();
}
function inboxAuthorized(req) {
  const expected = process.env.FEEDBACK_INBOX_KEY || '';
  if (expected.length < 24) return false;
  const given = String(req.headers['x-feedback-key'] || '');
  const a = crypto.createHash('sha256').update(given).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}
function inboxAuthRateLimited(req) {
  // Only failed attempts should count, but counting all is simpler and the
  // legitimate collector polls every 10 minutes (6/hour, well under 20/10m).
  return rateHit(inboxAuthHits, ipHash(req), 20, 600000);
}
// Privacy-respecting aggregate stats: counters only, in memory (restart =
// reset). No raw IP, identity, or per-user history is stored; rate-limit
// maps keep salted hashes only, like the rest of the server.
const stats = { since:new Date().toISOString(), visits:0, aboutViews:0, starts:0, callsConnected:0, callSeconds:0, callsEnded:0, returning:0, reports:0, skips:0, countries:{} };
const statsHits = new Map();
function statsSummary(){ const top=Object.entries(stats.countries).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([country,starts])=>({country,starts}));
 return {...stats, countries:undefined, topCountries:top, avgCallSeconds: stats.callsEnded?Math.round(stats.callSeconds/stats.callsEnded):0,
 startRate: stats.visits?+(stats.starts/stats.visits).toFixed(3):0, connectRate: stats.starts?+(stats.callsConnected/Math.max(1,stats.starts)).toFixed(3):0,
 note:'In-memory aggregates since server start; reset on restart. No raw IP or identity stored. Country is self-declared.'}; }
function statsAuthorized(req){ const expected=process.env.STATS_KEY||process.env.FEEDBACK_INBOX_KEY||''; if(expected.length<24)return false;
 const given=String(req.headers['x-stats-key']||req.headers['x-feedback-key']||'');
 return crypto.timingSafeEqual(crypto.createHash('sha256').update(given).digest(),crypto.createHash('sha256').update(expected).digest()); }
const gzipCache = new Map(); // filePath+variant -> { etag, buf } (keyed by content hash: a same-length edit must not serve stale gzip)
const server = http.createServer((req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  // Isolate this browsing context from cross-origin openers/popups; YAP
  // never needs window.opener access to or from another origin.
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  // COEP require-corp pairs with COOP above for cross-origin isolation:
  // every cross-origin subresource must opt in via CORP/CORS. YAP's only
  // cross-origin loads are Google Fonts (verified CORP: cross-origin +
  // ACAO:* on both fonts.googleapis.com CSS and fonts.gstatic.com files)
  // and CORS-mode translate fetches, which COEP does not block.
  res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
  // Origin-keyed agent cluster: ask the browser to isolate this origin from
  // same-site cross-origin pages (no synchronous scripting/document.domain
  // relaxation between subdomains) and hint at dedicated process resources —
  // the web.dev pairing for a realtime voice app. YAP never uses
  // document.domain, so nothing is given up. Sent on every response so the
  // origin's cluster keying stays consistent.
  res.setHeader('Origin-Agent-Cluster', '?1');
  // CORP: other sites may not embed YAP pages/scripts/API replies in no-cors
  // loads (Spectre-style leak defence). Public brand/share assets opt out
  // below so social crawlers and search favicons keep working.
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  const publicAsset = ['/og-image.jpg','/og-image.png','/logo.svg','/logo.png','/favicon.ico','/favicon-48.png','/favicon-96.png','/apple-touch-icon.png','/icon-192.png','/icon-512.png','/icon-maskable-192.png','/icon-maskable-512.png'].includes(String(req.url||'').split('?')[0]);
  if (publicAsset) res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  // HSTS only on HTTPS (direct or behind Render's proxy) so local/plain-HTTP
  // testing is never pinned; no preload (that step is hard to undo).
  const forwardedProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
  if (req.socket.encrypted || forwardedProto === 'https') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  res.setHeader('Content-Security-Policy', [
    "default-src 'self'",
    // Hashes = the pre-paint theme+language scripts inlined in each page's
    // <head> (kills theme/language flash). Two variants exist: the homepage
    // one also adds the html.js progressive-enhancement class, the other
    // pages share the plain one. Listing only the plain hash silently
    // blocked the homepage boot script (theme flash + no html.js). Edit
    // either script => recompute its hash.
    "script-src 'self' 'sha256-eMwgl8IF0YTsq+rupiEw9LUO3ehh7IJ/pPRXRsAzxmA=' 'sha256-hBUVCBLaYazzhkndCl2zc2X0rR2x07A3yFejpjeZOd4='",
    "style-src 'self' https://fonts.googleapis.com",
    "font-src https://fonts.gstatic.com",
    "img-src 'self' data:",
    "media-src 'self' blob:",
    "connect-src 'self' ws: wss: https://api.mymemory.translated.net https://translate.googleapis.com",
    "frame-ancestors 'none'",
    // Strict-CSP baseline (OWASP): YAP embeds no plugin content and uses no
    // <base> element, so block both outright instead of falling back to
    // default-src 'self' / allowing a same-origin base rewrite.
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
  ].join('; '));
  // Permissions-Policy: only what YAP actually uses stays on (microphone for
  // calls, screen wake lock during a call, Web Share for Share YAP/invites);
  // every other powerful feature is switched off so no script on the page can
  // ever prompt for camera/location/payment/USB/sensors YAP never needs.
  res.setHeader(
    'Permissions-Policy',
    'microphone=(self), screen-wake-lock=(self), web-share=(self), ' +
    'camera=(), geolocation=(), payment=(), usb=(), bluetooth=(), serial=(), ' +
    'display-capture=(), accelerometer=(), gyroscope=(), magnetometer=(), ' +
    'midi=(), xr-spatial-tracking=()'
  );

  // Asset/health/API paths match on pathname only: a cache-busting ?v=N
  // (the pattern logo.svg/styles.css already use) used to 404 the embedded
  // icons/og-image, and the same exact-URL match made POST /feedback?v=1
  // (likewise /translate, /stats/event, inbox ack) fall through to 405.
  const reqPath = String(req.url || '').split('?')[0];
  // Embedded assets, /config.json and /healthz are read-only: without a
  // method guard POST/PUT/DELETE were served 200 with the body (config
  // even handed TURN credentials to any method and burned its rate
  // limit), while the 405 handler below claims these paths allow only
  // GET, HEAD. Non-read methods now fall through to that 405.
  const isRead = req.method === 'GET' || req.method === 'HEAD';
  if (isRead && reqPath === '/config.json') {
    // TURN credentials in here cost real relay quota; cap harvesting.
    { const k = ipHash(req); if (rateHit(configHits, k, 60, 60000)) return send429(res, configHits, k, 60000); }
    iceServers().then((servers) => {
      const body = JSON.stringify({
        iceServers: servers,
        // Set ICE_TRANSPORT_POLICY=relay (with TURN configured) to hide
        // peer IP addresses from each other.
        iceTransportPolicy: process.env.ICE_TRANSPORT_POLICY || 'all',
      });
      // Content-Length like every other known-size reply: without it GET
      // falls back to chunked and HEAD (health/link checkers) reports no
      // size at all, unlike the static files and embedded icons.
      res.writeHead(200, { 'Content-Type': MIME['.json'], 'Cache-Control': 'no-store', 'Content-Length': Buffer.byteLength(body) });
      res.end(req.method === 'HEAD' ? undefined : body);
    });
    return;
  }

  if (isRead && reqPath === '/og-image.jpg') return sendEmbedded(req, res, 'image/jpeg', OG_IMAGE);

  // Favicon for Google Search (multiples of 48px; embedded, see favicon.js).
  // Stable URLs without query strings so Google can crawl and cache them.
  const faviconPath = req.url.split('?')[0];
  if (isRead && faviconPath === '/favicon.ico') return sendEmbedded(req, res, 'image/x-icon', FAVICON.ico);
  if (isRead && (faviconPath === '/favicon-48.png' || faviconPath === '/favicon-96.png')) {
    const fav = faviconPath === '/favicon-48.png' ? FAVICON.png48 : FAVICON.png96;
    return sendEmbedded(req, res, 'image/png', fav);
  }

  if (isRead && reqPath === '/apple-touch-icon.png') return sendEmbedded(req, res, 'image/png', APPLE_ICON);

  if (isRead && reqPath === '/icon-192.png') return sendEmbedded(req, res, 'image/png', ICON_192);

  if (isRead && reqPath === '/icon-512.png') return sendEmbedded(req, res, 'image/png', ICON_512);

  if (isRead && (reqPath === '/icon-maskable-192.png' || reqPath === '/icon-maskable-512.png')) {
    const icon = reqPath === '/icon-maskable-512.png' ? ICON_MASKABLE.icon512 : ICON_MASKABLE.icon192;
    return sendEmbedded(req, res, 'image/png', icon);
  }

  if (reqPath === '/translate' && req.method === 'POST') {
    { const k = ipHash(req); if (rateHit(translateHits, k, 60, 60000)) return send429(res, translateHits, k, 60000); }
    readBody(req, res, 4000, { translated: null }, async (body) => {
      try {
        const { text, from, to } = JSON.parse(body);
        // text bukan string (objek/array/angka) jangan di-String()-kan
        // jadi "[object Object]" lalu dikirim ke layanan terjemahan dan
        // di-cache sebagai hasil sah.
        if (typeof text !== 'string' || !text || !LANGUAGES.includes(from) || !LANGUAGES.includes(to) || from === to) throw 0;
        const q = text.slice(0, 500);
        const key = crypto.createHash('sha256').update(from + '|' + to + '|' + q).digest('hex');
        const cached = translateCache.get(key);
        if (cached && cached.expiresAt > Date.now()) {
          return sendJson(res, { translated: cached.out });
        }
        if (cached) translateCache.delete(key);
        let out = null;
        try {
          const g = await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=' + from + '&tl=' + to + '&dt=t&q=' + encodeURIComponent(q), { signal: AbortSignal.timeout(6000) });
          const gj = await g.json();
          out = gj && Array.isArray(gj[0])
            ? gj[0].map((x) => (Array.isArray(x) && typeof x[0] === 'string' ? x[0] : '')).join('') : null;
        } catch {}
        if (!out) {
          const url = 'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(q) + '&langpair=' + from + '|' + to;
          const r = await fetch(url, { signal: AbortSignal.timeout(6000) });
          const j = await r.json();
          out = j && j.responseData && j.responseData.translatedText;
        }
        if (typeof out !== 'string' || !out || /MYMEMORY WARNING|QUERY LENGTH LIMIT|SELECT TWO DISTINCT/i.test(out)) throw 0;
        const now = Date.now();
        for (const [k, v] of translateCache) if (v.expiresAt <= now) translateCache.delete(k);
        while (translateCache.size >= TRANSLATE_CACHE_MAX) translateCache.delete(translateCache.keys().next().value);
        translateCache.set(key, { out, expiresAt: now + TRANSLATE_CACHE_TTL_MS });
        sendJson(res, { translated: out });
      } catch {
        sendJson(res, { translated: null });
      }
    });
    return;
  }

  if (reqPath === '/feedback/inbox' && req.method === 'GET') {
    if (inboxAuthRateLimited(req) || !inboxAuthorized(req)) {
      return sendJson(res, { ok: false }, 404);
    }
    pruneFeedbackInbox();
    return sendJson(res, { ok: true, items: feedbackInbox.map(({ atMs, ...item }) => item) });
  }

  if (reqPath === '/feedback/inbox/ack' && req.method === 'POST') {
    if (inboxAuthRateLimited(req) || !inboxAuthorized(req)) {
      return sendJson(res, { ok: false }, 404);
    }
    readBody(req, res, 20000, { ok: false }, (body) => {
      try {
        const ids = new Set((JSON.parse(body).ids || []).slice(0, FEEDBACK_INBOX_MAX).map(String));
        let removed = 0;
        for (let i = feedbackInbox.length - 1; i >= 0; i--) {
          if (ids.has(feedbackInbox[i].id)) { feedbackInbox.splice(i, 1); removed++; }
        }
        sendJson(res, { ok: true, removed });
      } catch {
        sendJson(res, { ok: false }, 400);
      }
    });
    return;
  }

  if (reqPath === '/feedback' && req.method === 'POST') {
    // Anti-spam: max 5 feedback per 10 minutes per IP (stored hashed, in memory only).
    { const k = ipHash(req); if (rateHit(feedbackHits, k, 5, 600000)) return send429(res, feedbackHits, k, 600000, JSON.stringify({ ok: false, reason: 'rate' })); }
    readBody(req, res, 4000, { ok: false }, async (body) => {
      try {
        const { category, lang, text } = JSON.parse(body);
        const clean = String(text || '').trim().slice(0, 1000);
        if (!clean) throw 0;
        const cats = { suggestion: '💡 Saran', complaint: '😤 Keluhan', bug: '🐞 Bug', report: '🚨 Laporan' };
        // hasOwn, not truthiness (same prototype trap as the country
        // whitelist): cats['toString']/'constructor'/'__proto__' are
        // inherited Object.prototype members, so a truthy lookup stored
        // those as the feedback category and labelled Telegram messages
        // with a function string / [object Object].
        const catKey = typeof category === 'string' && Object.hasOwn(cats, category) ? category : 'suggestion';
        const cat = cats[catKey];
        const langTag = LANGUAGES.includes(lang) ? ' · ' + lang : '';
        const token = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHAT_ID;
        let delivered = false;
        if (token && chat) {
          try {
            const msg = '💬 YAP Feedback [' + cat + langTag + ']\n\n' + clean;
            const r = await fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ chat_id: chat, text: msg, disable_web_page_preview: true }),
              signal: AbortSignal.timeout(8000) });
            delivered = r.ok;
          } catch { delivered = false; }
        }
        if (!delivered) {
          // Telegram not configured or unreachable: hold it in the
          // temporary inbox instead of silently dropping the feedback.
          if ((process.env.FEEDBACK_INBOX_KEY || '').length < 24) throw 0;
          pruneFeedbackInbox();
          feedbackInbox.push({
            id: crypto.randomUUID(),
            at: new Date().toISOString(),
            atMs: Date.now(),
            category: catKey,
            lang: LANGUAGES.includes(lang) ? lang : null,
            text: clean,
          });
          pruneFeedbackInbox();
        }
        sendJson(res, { ok: true, queued: !delivered });
      } catch {
        sendJson(res, { ok: false });
      }
    });
    return;
  }

  if (reqPath === '/stats' && req.method === 'GET') {
    if (rateHit(inboxAuthHits, ipHash(req), 20, 600000) || !statsAuthorized(req)) return sendJson(res, { ok: false }, 404);
    return sendJson(res, { ok: true, stats: statsSummary() });
  }
  if (reqPath === '/stats/event' && req.method === 'POST') {
    { const k = ipHash(req); if (rateHit(statsHits, k, 30, 60000)) return send429(res, statsHits, k, 60000); }
    readBody(req, res, 1000, null, (body)=>{ try{ const d=JSON.parse(body);
      if(d.type==='visit')stats.visits++; else if(d.type==='returning')stats.returning++;
      // hasOwn, not truthiness: COUNTRY_REGION['toString']/'__proto__' are
      // inherited Object.prototype members, so a truthy lookup let those
      // names into topCountries with function-string counts.
      else if(d.type==='start'){stats.starts++; if(typeof d.country==='string'&&Object.hasOwn(COUNTRY_REGION,d.country))stats.countries[d.country]=(stats.countries[d.country]||0)+1;}
    }catch{} res.writeHead(204); res.end(); }); return;
  }
  if (isRead && reqPath === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store', 'Content-Length': 2 });
    res.end(req.method === 'HEAD' ? undefined : 'ok');
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    // RFC 9110 §15.5.6: a 405 MUST carry Allow listing the methods this
    // path actually supports — POST for the POST-only endpoints, GET for
    // the GET-only ones, GET/HEAD for pages and assets. Without it (and
    // without Cache-Control, though 405 is heuristically cacheable) a
    // client or crawler cannot tell what would have worked.
    const allow = ['/translate', '/feedback', '/feedback/inbox/ack', '/stats/event'].includes(reqPath) ? 'POST'
      : ['/feedback/inbox', '/stats'].includes(reqPath) ? 'GET' : 'GET, HEAD';
    res.writeHead(405, { Allow: allow, 'Content-Type': 'text/plain', 'Cache-Control': 'no-store', 'Content-Length': 18 });
    return res.end('Method not allowed');
  }
  let cleanPath = req.url.split('?')[0];
  try { cleanPath = decodeURIComponent(cleanPath); } catch { res.writeHead(400, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store', 'Content-Length': 11 }); return res.end(req.method === 'HEAD' ? undefined : 'Bad request'); }
  // One canonical URL per page: the .html and trailing-slash spellings used
  // to serve the same page with a 200 (or a branded 404 for /about/), so
  // Google had duplicate copies to choose between. 301 them to the form the
  // canonical tags and sitemap already use, keeping the query string
  // (?theme=... links must survive).
  // Percent-encoded spellings of a known page (/%61bout) decoded to the
  // page and served 200, so the same content lived under two URLs; the
  // dot-segment/double-slash spellings (/./about, //about, /about/.)
  // 404'd instead. Normalise those spellings for known pages only and
  // 301 to the one canonical form (query kept); unknown paths and ..
  // segments keep their existing 404/403 handling.
  const rawPath = req.url.split('?')[0];
  const pagePath = cleanPath.replace(/\/{2,}/g, '/').replace(/\/\.\//g, '/').replace(/\/\.$/, '') || '/';
  const canonicalPath = { '/': '/', '/index.html': '/', '/index/': '/', '/about': '/about', '/about.html': '/about', '/about/': '/about', '/anonymous-voice-chat': '/anonymous-voice-chat', '/anonymous-voice-chat.html': '/anonymous-voice-chat', '/anonymous-voice-chat/': '/anonymous-voice-chat' }[pagePath];
  if (canonicalPath && rawPath !== canonicalPath) {
    const qs = req.url.includes('?') ? '?' + req.url.split('?').slice(1).join('?') : '';
    // A friend-invite link (?add=YAP-XXXX) on a non-canonical spelling
    // redirects with the code in Location: a publicly cacheable 301 pins
    // that code in the browser's redirect cache for a day, long after the
    // client scrubs it from the address bar (and the SW no longer stores
    // it). Invite redirects are never stored; plain ones keep their day.
    const hasInvite = new URLSearchParams(qs.slice(1)).has('add');
    res.writeHead(301, { Location: canonicalPath + qs, 'Cache-Control': hasInvite ? 'no-store' : 'public, max-age=86400', 'Content-Length': 0 });
    return res.end();
  }
  // GET only: a HEAD probe (link checker, uptime monitor, crawler) reads
  // headers, not the page, yet it counted as an About view — two HEADs
  // alone made aboutViews 2 with nobody ever seeing the page. The other
  // counters come from real user actions (beacon/queue/pairing); this one
  // must mean a page was actually delivered.
  if (cleanPath === '/about' && req.method === 'GET') stats.aboutViews++;
  const urlPath = cleanPath === '/' ? '/index.html' : cleanPath === '/about' ? '/about.html' : cleanPath === '/anonymous-voice-chat' ? '/anonymous-voice-chat.html' : cleanPath;
  const filePath = path.normalize(path.join(PUBLIC_DIR, urlPath));
  if (filePath !== PUBLIC_DIR && !filePath.startsWith(PUBLIC_DIR + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store', 'Content-Length': 9 });
    res.end(req.method === 'HEAD' ? undefined : 'Forbidden');
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err || cleanPath === '/404' || cleanPath === '/404.html') {
      // Plain asset 404s carry no-store like the branded one: 404 is
      // heuristically cacheable, so a stored asset 404 could keep masking
      // that asset after a later deploy adds it. 400/403/healthz/301 got
      // the same explicit-cache treatment (301 also Content-Length: 0).
      // Branded 404 for page-like URLs so a mistyped or stale link leads
      // back into YAP instead of a dead end; assets keep a plain 404.
      const pageLike = !path.extname(cleanPath) || cleanPath.endsWith('.html');
      if (pageLike) {
        return fs.readFile(path.join(PUBLIC_DIR, '404.html'), (e2, page) => {
          if (e2) { res.writeHead(404, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store', 'Content-Length': 9 }); return res.end(req.method === 'HEAD' ? undefined : 'Not found'); }
          // 404 dwibahasa seperti tiga halaman lain: ?lang=id harus
          // membawa judul/meta Indonesia sejak respons pertama (scraper
          // share tidak menjalankan about.js yang menukarnya di klien),
          // plus header Content-Language. String persis yang dipakai
          // about.js, jadi tidak ada yang berubah sesudah halaman muat.
          const isId = new URLSearchParams(req.url.split('?')[1] || '').get('lang') === 'id';
          if (isId) {
            const idTitle = 'Halaman Tidak Ditemukan — YAP | Chat Suara Anonim Gratis';
            const idDesc = 'Halaman itu tidak ada di YAP. Ngobrol suara dengan orang asing — gratis, anonim, khusus 18+, tanpa daftar, kamera, rekaman, atau unduhan. Suara terenkripsi. 25 bahasa.';
            const setMeta = (html, attr, key, value) =>
              html.replace(new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`), `$1${value}$2`);
            let html = page.toString('utf8')
              .replace('<html lang="en"', '<html lang="id"')
              .replace(/<title>[^<]*<\/title>/, `<title>${idTitle}</title>`);
            html = setMeta(html, 'name', 'description', idDesc);
            html = setMeta(html, 'property', 'og:description', idDesc);
            html = setMeta(html, 'name', 'twitter:description', idDesc);
            html = setMeta(html, 'property', 'og:title', idTitle);
            html = setMeta(html, 'name', 'twitter:title', idTitle);
            html = setMeta(html, 'property', 'og:image:alt', 'Halaman Tidak Ditemukan — YAP | Chat Suara Anonim Gratis. Dua orang asing. Satu suara. Tanpa identitas. Langsung ngobrol.');
            html = setMeta(html, 'name', 'twitter:image:alt', 'Halaman Tidak Ditemukan — YAP | Chat Suara Anonim Gratis. Dua orang asing. Satu suara. Tanpa identitas. Langsung ngobrol.');
            html = setMeta(html, 'property', 'og:locale', 'id_ID');
            html = setMeta(html, 'property', 'og:locale:alternate', 'en_US');
            // Tautan internal varian ID harus tetap ID sejak respons
            // pertama: tanpa ini klik logo/tautan pulang dari 404
            // Indonesia mendarat di Inggris (about.js baru menyinkronkan
            // sesudah JS jalan; crawler/no-JS tidak pernah), pola sama
            // dengan tiga halaman dwibahasa di bawah.
            html = html.replace(/href="(\/|\/about|\/anonymous-voice-chat)(#[^"]*)?"/g, 'href="$1?lang=id$2"');
            page = Buffer.from(html);
          }
          res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Length': page.length, 'Content-Language': isId ? 'id' : 'en' });
          res.end(req.method === 'HEAD' ? undefined : page);
        });
      }
      res.writeHead(404, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store', 'Content-Length': 9 });
      res.end(req.method === 'HEAD' ? undefined : 'Not found');
      return;
    }
    // Manifest PWA punya tipe resmi sendiri: disajikan sebagai
    // application/json biasa, sebagian browser/audit PWA tidak
    // mengenalinya sebagai manifest (installability bisa gagal
    // dikenali), padahal isinya sudah benar.
    const type = path.basename(filePath) === 'manifest.json'
      ? 'application/manifest+json; charset=utf-8'
      : MIME[path.extname(filePath)] || 'application/octet-stream';
    // Home/About/SEO exist in EN and ID (?lang=id). Their hreflang set names
    // the ?lang=id URL as the Indonesian version, so that URL must
    // canonicalize to itself — a canonical pointing back to the English URL
    // makes Google ignore the hreflang pair. Rewrite only the canonical
    // (and og:url) for that variant; everything else serves byte-for-byte.
    let variant = '';
    // Bahasa halaman dinyatakan juga lewat header Content-Language, bukan
    // hanya <html lang> di badan: crawler/proxy yang membaca header saja
    // (tanpa mem-parse HTML) tadinya tidak punya sinyal bahasa sama
    // sekali untuk pasangan EN/ID ini. Hanya tiga halaman dwibahasa;
    // aset lain tidak punya bahasa.
    let pageLang = ['/', '/about', '/anonymous-voice-chat'].includes(cleanPath) ? 'en' : null;
    if (pageLang &&
        new URLSearchParams(req.url.split('?')[1] || '').get('lang') === 'id') {
      variant = '?lang=id';
      pageLang = 'id';
      const self = 'https://globalyap.live' + cleanPath;
      // The ID URL must also carry Indonesian metadata in the first
      // response, not only after app.js/about.js runs: share scrapers
      // (WhatsApp/X/Facebook) never run JS, and a hreflang target whose
      // title/description/lang/og:locale still say English looks like a
      // duplicate of the EN page. Strings are the exact ID strings the
      // client scripts already swap in, so nothing flips after load.
      const idMeta = {
        '/': { title: 'Ngobrol dengan Orang Asing — Chat Suara Anonim Gratis | YAP', desc: 'Ngobrol suara dengan orang asing acak — gratis, anonim, 18+. Tanpa pendaftaran, akun, profil, kamera, rekaman, atau unduhan. Suara terenkripsi. 25 bahasa.', shareTitle: 'Ngobrol dengan Orang Asing — Chat Suara Anonim Gratis | YAP', alt: 'Ngobrol dengan Orang Asing — Chat Suara Anonim Gratis | YAP. Dua orang asing. Satu suara. Tanpa identitas. Langsung ngobrol.' },
        '/about': { title: 'Tentang YAP — Chat Suara Anonim Gratis, Privasi & Keamanan', desc: 'Cara kerja YAP: chat suara anonim, batas privasi jujur, laporan dan kontrol keamanan. Gratis, khusus 18+, tanpa daftar, kamera, rekaman, atau unduhan. Suara terenkripsi. 25 bahasa.', shareTitle: 'Tentang YAP — Chat Suara Anonim Gratis, Privasi & Keamanan', alt: 'Tentang YAP — Chat Suara Anonim Gratis, Privasi & Keamanan. Dua orang asing. Satu suara. Tanpa identitas. Langsung ngobrol.' },
        '/anonymous-voice-chat': { title: 'Chat Suara Anonim dengan Orang Asing — Gratis | YAP', desc: 'Chat suara anonim dengan orang asing acak — alternatif Omegle khusus suara. Gratis, 18+, tanpa daftar, kamera, rekaman, atau unduhan. Suara terenkripsi. 25 bahasa.', shareTitle: 'Chat Suara Anonim dengan Orang Asing — Gratis | YAP', alt: 'Chat Suara Anonim dengan Orang Asing — Gratis | YAP. Dua orang asing. Satu suara. Tanpa identitas. Langsung ngobrol.' },
      }[cleanPath];
      const setMeta = (html, attr, key, value) =>
        html.replace(new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`), `$1${value}$2`);
      let html = data.toString('utf8')
        .replace(`<link rel="canonical" href="${self}" />`, `<link rel="canonical" href="${self}?lang=id" />`)
        .replace(`<meta property="og:url" content="${self}" />`, `<meta property="og:url" content="${self}?lang=id" />`)
        .replace('<html lang="en"', '<html lang="id"')
        .replace(/<title>[^<]*<\/title>/, `<title>${idMeta.title}</title>`);
      html = setMeta(html, 'name', 'description', idMeta.desc);
      html = setMeta(html, 'property', 'og:description', idMeta.shareDesc || idMeta.desc);
      html = setMeta(html, 'name', 'twitter:description', idMeta.shareDesc || idMeta.desc);
      html = setMeta(html, 'property', 'og:title', idMeta.shareTitle);
      html = setMeta(html, 'name', 'twitter:title', idMeta.shareTitle);
      html = setMeta(html, 'property', 'og:image:alt', idMeta.alt);
      html = setMeta(html, 'name', 'twitter:image:alt', idMeta.alt);
      html = setMeta(html, 'property', 'og:locale', 'id_ID');
      html = setMeta(html, 'property', 'og:locale:alternate', 'en_US');
      // Tautan internal varian ID harus tetap ID sejak respons pertama:
      // href polos /about dll. membawa pengunjung tautan ?lang=id (dan
      // crawler yang mengikuti tautan) kembali ke Inggris; sinkronisasi
      // klien about.js tidak menjangkau beranda dan tidak jalan tanpa JS.
      html = html.replace(/href="(\/|\/about|\/anonymous-voice-chat)(#[^"]*)?"/g, 'href="$1?lang=id$2"');
      // JSON-LD varian ID tidak boleh tetap Inggris: judul/meta/tautan
      // sudah Indonesia, tapi data terstruktur (termasuk FAQPage yang
      // menurut syarat Google harus persis sama dengan FAQ terlihat)
      // masih menyebut nama/deskripsi/URL Inggris, jadi crawler membaca
      // halaman Indonesia ini sebagai duplikat Inggris. Terjemahkan
      // string persis yang tampil (FAQ dari kamus ID app.js / blok
      // data-lang="id"), URL halaman ikut ?lang=id, @id entitas
      // WebSite/Organization tetap stabil.
      const idLd = {
        'YAP — Talk to Strangers': 'YAP — Ngobrol dengan Orang Asing',
        'Talk to a random stranger by voice — free, anonymous, 18+. No sign-up, account, profile, camera, recording, or download. Encrypted voice. 25 languages.': idMeta.desc,
        'Requires JavaScript and microphone permission for calls': 'Butuh JavaScript dan izin mikrofon untuk panggilan',
        'Anonymous random voice calls, 1-to-1': 'Panggilan suara acak anonim, 1 lawan 1',
        'Matching by language, region and interests': 'Pencocokan berdasarkan bahasa, wilayah, dan minat',
        'Voice only, no camera': 'Suara saja, tanpa kamera',
        'Calls are not recorded': 'Panggilan tidak direkam',
        'Encrypted voice (WebRTC DTLS-SRTP)': 'Suara terenkripsi (WebRTC DTLS-SRTP)',
        'No app to install, runs in your browser': 'Tanpa install aplikasi, jalan di browser',
        'No sign-up, account, email, phone number or profile': 'Tanpa daftar, akun, email, nomor telepon, atau profil',
        'Optional in-call chat that is not stored': 'Chat opsional dalam panggilan yang tidak disimpan',
        'Mute, skip, end and report controls': 'Kontrol bisukan, lewati, akhiri, dan laporkan',
        'Optional friend codes to call back, without login': 'Kode teman opsional untuk telepon balik, tanpa login',
        'About YAP — Free Anonymous Voice Chat, Privacy & Safety': idMeta.title,
        'About': 'Tentang',
        'Anonymous Voice Chat': 'Chat Suara Anonim',
        'How YAP works: anonymous voice chat, honest privacy limits, reporting and safety controls. Free, 18+, no sign-up, camera, recording, or download. Encrypted voice. 25 languages.': idMeta.desc,
        'Anonymous Voice Chat With Strangers — Free | YAP': idMeta.title,
        'Anonymous voice chat with a random stranger — a voice-only Omegle alternative. Free, 18+, no sign-up, camera, recording, or download. Encrypted voice. 25 languages.': idMeta.desc,
        'Is YAP free?': 'Apakah YAP gratis?',
        'Yes. Basic calls are free — no card, no payment — and will never require holding any token. There is no time limit on a call — talk as long as you both want.': 'Ya. Panggilan dasar gratis — tanpa kartu, tanpa bayar — dan tidak akan pernah mewajibkan memegang token apa pun. Tidak ada batas waktu panggilan — ngobrol selama kalian berdua mau.',
        'Do I need an account?': 'Apakah perlu akun?',
        'No. No sign-up, no email, no phone number, no profile, no camera, no download. Open the site and start talking. When you start, your browser asks only for your microphone — you can revoke that permission anytime in your browser site settings.': 'Tidak. Tanpa daftar, tanpa email, tanpa nomor HP, tanpa profil, tanpa kamera, tanpa unduhan. Buka situsnya dan mulai ngobrol. Saat mulai, browsermu hanya meminta izin mikrofon — izin itu bisa kamu cabut kapan saja di pengaturan situs browser.',
        'Are calls recorded?': 'Apakah panggilan direkam?',
        'No. Calls are not recorded, chat is not stored, and there is no call history. Session data lives only in server memory while you are connected. Voice travels encrypted (WebRTC DTLS-SRTP), so networks in between cannot listen in. YAP cannot stop the other person recording with another device, so don\'t say anything you wouldn\'t want kept.': 'Tidak. Panggilan tidak direkam, chat tidak disimpan, dan tidak ada riwayat panggilan. Data sesi hanya ada di memori server selama kamu terhubung. Suara berjalan terenkripsi (WebRTC DTLS-SRTP), jadi jaringan di tengah tidak bisa ikut mendengarkan. YAP tidak bisa mencegah lawan merekam dengan perangkat lain, jadi jangan ucapkan hal yang tidak ingin kamu simpan.',
        'What does the other person see?': 'Apa yang dilihat lawan bicara?',
        'Only the country flag, language, and interests you picked in Settings — never your name or exact location. If you talk for over a minute, your optional friend code is shared so you can add each other. Like any website, hosting and network providers can process IP addresses and connection metadata; our Privacy Policy explains this honestly. They do hear your voice, though — your accent and background sounds can reveal more than you intend, so keep identifying details out of the conversation.': 'Hanya bendera negara, bahasa, dan minat yang kamu pilih di Pengaturan — tidak pernah nama atau lokasi persismu. Kalau ngobrol lebih dari semenit, kode teman opsionalmu dibagikan supaya bisa saling menambahkan. Seperti situs apa pun, penyedia hosting dan jaringan dapat memproses alamat IP dan metadata koneksi; Kebijakan Privasi kami menjelaskannya dengan jujur. Tapi mereka mendengar suaramu — aksen dan suara latar bisa mengungkap lebih dari yang kamu maksud, jadi jangan sebut detail yang bisa mengenalimu dalam obrolan.',
        'Who will I be matched with?': 'Saya akan dipasangkan dengan siapa?',
        'A random stranger who is online right now. We first look for your language, region, and shared interests, then widen the search so you are not waiting forever. If nobody is online yet, you stay in line and connect as soon as someone arrives — you can cancel anytime. After a call ends, you will not be matched with that same person again right away. YAP does not use bots or fake online numbers to look busier than it is.': 'Orang asing acak yang sedang online sekarang. Kami cari dulu bahasa, wilayah, dan minat yang sama, lalu memperluas pencarian supaya kamu tidak menunggu selamanya. Kalau belum ada yang online, kamu tetap antre dan langsung terhubung begitu ada yang datang — bisa batal kapan saja. Setelah panggilan berakhir, kamu tidak akan langsung dipasangkan lagi dengan orang yang sama. YAP tidak memakai bot atau angka online palsu untuk terlihat lebih ramai daripada aslinya.',
        'What if someone is rude or inappropriate?': 'Kalau ada yang kasar atau tidak pantas?',
        'Tap Report before Skip or End Call — reporting ends the call too, and repeat offenders get limited. You can also skip or end instantly, no explanation needed. YAP is for adults (18+) only, and you should never share personal information. Never send money or share verification codes. The person you report is not told it was you. Once the call ends, that stranger has no way to contact you again — unless you both chose to add each other as friends.': 'Ketuk Lapor sebelum Lewati atau Akhiri — melaporkan juga mengakhiri panggilan, dan pelanggar berulang akan dibatasi. Kamu juga bisa melewati atau mengakhiri seketika, tanpa perlu penjelasan. YAP hanya untuk dewasa (18+), dan jangan pernah bagikan informasi pribadi. Jangan pernah mengirim uang atau membagikan kode verifikasi. Orang yang kamu laporkan tidak diberi tahu bahwa itu kamu. Setelah panggilan berakhir, orang asing itu tidak punya cara menghubungimu lagi — kecuali kalian berdua memilih saling menambahkan sebagai teman.',
        'What is anonymous voice chat?': 'Apa itu chat suara anonim?',
        'It pairs you with a random stranger for a random voice call — live audio, without a public profile — a voice-only Omegle alternative, with no video at all. On YAP there is no account, email, phone number, camera, or download: you open the site, allow your microphone, and talk.': 'Kamu dipasangkan dengan orang asing acak untuk panggilan suara acak — audio langsung, tanpa profil publik — alternatif Omegle khusus suara, tanpa video sama sekali. Di YAP tidak ada akun, email, nomor telepon, kamera, atau unduhan: buka situsnya, izinkan mikrofon, lalu ngobrol.',
        'Is it free?': 'Apakah gratis?',
        'Yes. Basic calls are free — no card, no payment — and will never require holding any token. There is no time limit on a call — talk as long as you both want. YAP is for adults (18+) only.': 'Ya. Panggilan dasar gratis — tanpa kartu, tanpa bayar — dan tidak akan pernah mewajibkan token. Tidak ada batas waktu panggilan — ngobrol selama kalian berdua mau. YAP hanya untuk dewasa (18+).',
        'No. Calls are not recorded, in-call chat is not stored, and there is no call history. Voice travels encrypted (WebRTC DTLS-SRTP), so networks in between cannot listen in. YAP cannot stop the other person recording with another device, so don\'t say anything you wouldn\'t want kept. Honestly, hosting, network, and TURN providers can still process IP addresses and connection metadata, and a direct peer-to-peer call can expose your IP to the other device.': 'Tidak. Panggilan tidak direkam, chat tidak disimpan, dan tidak ada riwayat panggilan. Suara berjalan terenkripsi (WebRTC DTLS-SRTP), jadi jaringan di tengah tidak bisa ikut mendengarkan. YAP tidak bisa mencegah lawan merekam dengan perangkat lain, jadi jangan ucapkan hal yang tidak ingin kamu simpan. Jujur saja, penyedia hosting, jaringan, dan TURN tetap dapat memproses alamat IP dan metadata koneksi, dan panggilan peer-to-peer langsung dapat mengekspos IP-mu ke perangkat lawan.',
        'Can I talk in another language?': 'Bisa ngobrol beda bahasa?',
        'Yes. YAP supports 25 languages and matches first by language, region, and shared interests, then widens the search.': 'Bisa. YAP mendukung 25 bahasa dan mencocokkan dulu berdasarkan bahasa, wilayah, dan minat yang sama, lalu memperluas pencarian.',
      };
      const walkLd = (node) => {
        if (Array.isArray(node)) return node.map(walkLd);
        if (!node || typeof node !== 'object') return typeof node === 'string' && idLd[node] ? idLd[node] : node;
        const out = {};
        for (const [k, v] of Object.entries(node)) {
          if ((k === 'url' || k === 'item') && typeof v === 'string' &&
              ['https://globalyap.live/', 'https://globalyap.live/about', 'https://globalyap.live/anonymous-voice-chat'].includes(v)) out[k] = v + '?lang=id';
          else if (k === '@id' && typeof v === 'string' && (v.endsWith('#webpage') || v.endsWith('#faq') || v.endsWith('#breadcrumb') || v.endsWith('#app'))) out[k] = v.replace(/#(webpage|faq|breadcrumb|app)$/, '?lang=id#$1');
          else if (k === 'inLanguage' && ((Array.isArray(v) && v.length === 2) || v === 'en')) out[k] = 'id';
          else out[k] = walkLd(v);
        }
        return out;
      };
      html = html.replace(/<script type="application\/ld\+json">([^<]*)<\/script>/g, (m, json) => {
        try { return `<script type="application/ld+json">${JSON.stringify(walkLd(JSON.parse(json)))}</script>`; }
        catch { return m; }
      });
      data = Buffer.from(html);
    }
    // Versioned assets (?v=N) never change under that URL: cache hard.
    // Only real assets qualify: the same ?v= on an HTML page, sitemap,
    // robots or manifest (a shared/bookmarked link, a crawler probe) used
    // to pin that document immutable for a year, and sw.js must never be
    // pinned or service-worker updates would stop arriving.
    const assetExt = path.extname(filePath).toLowerCase();
    const versionedAsset = /[?&]v=/.test(req.url) &&
      ['.css', '.js', '.svg', '.png', '.jpg', '.jpeg', '.ico', '.webp', '.woff', '.woff2'].includes(assetExt) &&
      path.basename(filePath) !== 'sw.js';
    const cache = versionedAsset ? 'public, max-age=31536000, immutable' : 'no-cache';
    const compressible = /text|javascript|json|svg|xml/.test(type);
    // Weak ETag from the raw bytes: 'no-cache' pages (HTML, sw.js, manifest)
    // must revalidate on every visit, and without a validator that meant
    // re-downloading the whole file each time. Weak because the gzip and
    // identity encodings of the same bytes share this tag.
    // Content-Length on every known-size body: without it Node falls back
    // to chunked encoding (no size for progress/proxies) and HEAD replies
    // carry no size at all. Gzip variant reports its own encoded length.
    const etag = 'W/"' + crypto.createHash('sha1').update(data).digest('base64url').slice(0, 27) + '"';
    // Last-Modified alongside the ETag: crawlers/proxies that revalidate
    // with If-Modified-Since (and never learned the ETag, e.g. a first
    // crawl from another cache) used to re-download the whole page/
    // sitemap/robots every time. Source mtime also covers the ?lang=id
    // rewrite, which is derived from that same file. IMS is honoured
    // only when If-None-Match is absent (RFC 9110 §13.1.3).
    let lastModified = null, mtimeMs = 0;
    try { mtimeMs = fs.statSync(filePath).mtimeMs; lastModified = new Date(mtimeMs).toUTCString(); } catch {}
    const ifNoneMatch = req.headers['if-none-match'];
    const ims = !ifNoneMatch && req.headers['if-modified-since'] ? Date.parse(req.headers['if-modified-since']) : NaN;
    if ((ifNoneMatch && ifNoneMatch.split(',').some((t) => { const v = t.trim(); return v === '*' || v === etag || v === etag.slice(2); })) ||
        (lastModified && !Number.isNaN(ims) && Math.floor(mtimeMs / 1000) <= Math.floor(ims / 1000))) {
      const headers = { ETag: etag, 'Cache-Control': cache };
      if (lastModified) headers['Last-Modified'] = lastModified;
      if (pageLang) headers['Content-Language'] = pageLang;
      if (compressible) headers.Vary = 'Accept-Encoding';
      res.writeHead(304, headers);
      return res.end();
    }
    // Parse Accept-Encoding as tokens with q-values, not a substring match:
    // 'gzip;q=0' means the client REFUSES gzip and 'xgzip' is not gzip, yet
    // /gzip/ matched both and sent a body the client said it cannot decode.
    // '*' covers an encoding only when it is not listed explicitly.
    // Brotli first when the client accepts it at least as much as gzip:
    // ~11% smaller than gzip on app.js/styles/HTML here, and the result is
    // cached per file version, so quality 9 costs once per deploy, not
    // per visitor. Gzip stays the fallback for clients without br.
    let gzipQ = null, brQ = null, starQ = null;
    for (const part of (req.headers['accept-encoding'] || '').split(',')) {
      const [token, ...params] = part.trim().toLowerCase().split(';');
      if (token !== 'gzip' && token !== 'br' && token !== '*') continue;
      let q = 1;
      for (const p of params) { const m = p.trim().match(/^q=([0-9.]+)$/); if (m) q = parseFloat(m[1]); }
      if (token === 'gzip') gzipQ = q; else if (token === 'br') brQ = q; else starQ = q;
    }
    const effGzipQ = gzipQ !== null ? gzipQ : starQ;
    const effBrQ = brQ !== null ? brQ : starQ;
    const encoding = effBrQ > 0 && effBrQ >= (effGzipQ || 0) ? 'br' : effGzipQ > 0 ? 'gzip' : null;
    if (compressible && encoding && data.length > 1024) {
      const cacheKey = filePath + variant + ':' + encoding;
      let packed = gzipCache.get(cacheKey);
      if (!packed || packed.etag !== etag) {
        const buf = encoding === 'br'
          ? zlib.brotliCompressSync(data, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } })
          : zlib.gzipSync(data);
        packed = { etag, buf }; gzipCache.set(cacheKey, packed);
      }
      const packedHeaders = { 'Content-Type': type, 'Cache-Control': cache, ETag: etag, ...(lastModified ? { 'Last-Modified': lastModified } : {}), 'Content-Encoding': encoding, 'Content-Length': packed.buf.length, Vary: 'Accept-Encoding' };
      if (pageLang) packedHeaders['Content-Language'] = pageLang;
      res.writeHead(200, packedHeaders);
      return res.end(req.method === 'HEAD' ? undefined : packed.buf);
    }
    // Identity variant of a compressible URL carries the same Vary as the
    // gzip/304 variants, so caches key both representations separately.
    const plainHeaders = { 'Content-Type': type, 'Cache-Control': cache, ETag: etag, ...(lastModified ? { 'Last-Modified': lastModified } : {}), 'Content-Length': data.length };
    if (pageLang) plainHeaders['Content-Language'] = pageLang;
    if (compressible) plainHeaders.Vary = 'Accept-Encoding';
    res.writeHead(200, plainHeaders);
    res.end(req.method === 'HEAD' ? undefined : data);
  });
});

// ---------------------------------------------------------------------------
// Matchmaking
// ---------------------------------------------------------------------------
const io = new Server(server, {
  cors: { origin: process.env.CORS_ORIGIN || false },
  maxHttpBufferSize: 1e5, // signaling messages are small; cap abuse
});

const queue = []; // socket ids waiting for a partner
const partnerOf = new Map(); // socket id -> partner socket id
const lastPartnerOf = new Map(); // socket id -> { id, at } (avoid instant rematch after skip)
const joinTimes = new Map(); // socket id -> timestamps of recent queue joins
const prefsOf = new Map(); // socket id -> { language, region, country, countryRegion, joinedAt }
const chatTimes = new Map();
const codeOf = new Map(); // friend code -> socket id (only while that socket is connected)
const inviteTimes = new Map(); // socket id -> timestamps of recent friend invites
const pairStartedAt = new Map(); // socket id -> when the current pairing began
// Friend codes are only revealed after this long talking together, enforced
// server-side so the code truly is not shared before then (Privacy Policy).
const FRIEND_CODE_DELAY_MS = Number(process.env.FRIEND_CODE_DELAY_MS) || 60000;

// Preferences are self-declared by the user (never derived from IP location):
// the country/language a partner sees is exactly what the user picked, and
// nothing more precise than country level is ever shared.
const LANGUAGES = ["ar", "bn", "zh", "nl", "en", "tl", "fr", "de", "hi", "id", "it", "ja", "ko", "ms", "fa", "pl", "pt", "ru", "es", "sw", "th", "tr", "uk", "ur", "vi"];
const REGIONS = ['global', 'asia', 'europe', 'north-america', 'south-america', 'africa', 'oceania', 'middle-east'];
const COUNTRY_REGION = {
  ID: 'asia', MY: 'asia', SG: 'asia', TH: 'asia', VN: 'asia', PH: 'asia', JP: 'asia',
  KR: 'asia', CN: 'asia', TW: 'asia', HK: 'asia', IN: 'asia', PK: 'asia', BD: 'asia',
  LK: 'asia', NP: 'asia', MM: 'asia', KH: 'asia', LA: 'asia', BN: 'asia', MN: 'asia',
  GB: 'europe', IE: 'europe', FR: 'europe', DE: 'europe', ES: 'europe', PT: 'europe',
  IT: 'europe', NL: 'europe', BE: 'europe', CH: 'europe', AT: 'europe', PL: 'europe',
  SE: 'europe', NO: 'europe', DK: 'europe', FI: 'europe', CZ: 'europe', GR: 'europe',
  RO: 'europe', UA: 'europe', RU: 'europe', HU: 'europe',
  US: 'north-america', CA: 'north-america', MX: 'north-america', GT: 'north-america',
  CU: 'north-america', DO: 'north-america', PA: 'north-america', CR: 'north-america',
  BR: 'south-america', AR: 'south-america', CL: 'south-america', CO: 'south-america',
  PE: 'south-america', VE: 'south-america', EC: 'south-america', UY: 'south-america',
  NG: 'africa', ZA: 'africa', KE: 'africa', GH: 'africa', EG: 'africa', MA: 'africa',
  DZ: 'africa', TN: 'africa', ET: 'africa', TZ: 'africa', AO: 'africa',
  AU: 'oceania', NZ: 'oceania', FJ: 'oceania', PG: 'oceania',
  AE: 'middle-east', SA: 'middle-east', QA: 'middle-east', KW: 'middle-east',
  TR: 'middle-east', IQ: 'middle-east', IR: 'middle-east',
  JO: 'middle-east', LB: 'middle-east', OM: 'middle-east', BH: 'middle-east',
};

const INTERESTS = ['music','gaming','movies','sports','tech','travel','food','books','crypto','life'];

function sanitizePrefs(data) {
  const d = data && typeof data === 'object' ? data : {};
  const language = LANGUAGES.includes(d.language) ? d.language : 'en';
  const region = REGIONS.includes(d.region) ? d.region : 'global';
  // hasOwn for the same prototype reason as /stats/event: 'toString' etc.
  // must not pass as a country a partner then sees.
  const country = typeof d.country === 'string' && Object.hasOwn(COUNTRY_REGION, d.country) ? d.country : 'ID';
  const interests = Array.isArray(d.interests)
    ? [...new Set(d.interests.filter((i) => INTERESTS.includes(i)))].slice(0, 5)
    : [];
  return { language, region, country, countryRegion: COUNTRY_REGION[country], interests };
}

// Report handling: counts live in memory only, keyed by a salted hash so we
// never keep raw IPs around. Entries expire on their own.
const reportSalt = crypto.randomBytes(16).toString('hex');
const reports = new Map(); // hash -> { reporters: Set<hash>, cooldownUntil }

function hashId(value) {
  return crypto
    .createHash('sha256')
    .update(reportSalt + String(value))
    .digest('hex')
    .slice(0, 24);
}

function clientHash(socket) {
  const forwarded = socket.handshake.headers['x-forwarded-for'];
  // Last entry is proxy-observed; the first can be spoofed to frame others
  // or dodge a report cooldown.
  const ip = (forwarded ? String(forwarded).split(',').pop() : socket.handshake.address) || socket.id;
  return hashId(String(ip).trim());
}

function broadcastOnline() {
  // Count namespace sockets, not io.engine.clientsCount: inside the
  // disconnect handler the engine count has not dropped yet, so the last
  // person leaving broadcast the stale number and whoever remained saw
  // "2 online" until the next connect/disconnect happened to fix it.
  io.emit('online_count', io.sockets.sockets.size);
}

function clearPendingInvite(socket) {
  if (socket.data.pendingTimer) { clearTimeout(socket.data.pendingTimer); socket.data.pendingTimer = null; }
  // Tell the invitee the ringing is over. Without this their invite box
  // stayed up forever when the caller cancelled, timed out, joined the
  // random queue, or disconnected — and tapping Accept then did nothing
  // at all, silently. Hiding an already-hidden box (accept/decline paths
  // also pass through here) is harmless on the client.
  if (socket.data.pendingFriend) io.to(socket.data.pendingFriend).emit('friend_invite_cancelled');
  socket.data.pendingFriend = null;
}

function removeFromQueue(socketId) {
  const i = queue.indexOf(socketId);
  if (i !== -1) queue.splice(i, 1);
}

function endPairing(socket, { notifyPartner = true, reason = 'partner_left' } = {}) {
  const partnerId = partnerOf.get(socket.id);
  removeFromQueue(socket.id);
  if (!partnerId) return null;
  partnerOf.delete(socket.id);
  partnerOf.delete(partnerId);
  const startedAt = pairStartedAt.get(socket.id);
  if (startedAt) { stats.callSeconds += Math.max(0,(Date.now()-startedAt)/1000); stats.callsEnded++; }
  pairStartedAt.delete(socket.id);
  pairStartedAt.delete(partnerId);
  lastPartnerOf.set(socket.id, { id: partnerId, at: Date.now() });
  lastPartnerOf.set(partnerId, { id: socket.id, at: Date.now() });
  if (notifyPartner) io.to(partnerId).emit(reason);
  return partnerId;
}

function publicPartnerInfo(socketId) {
  const p = prefsOf.get(socketId);
  if (!p) return { country: null, language: null };
  // Country + language only. Never city, address, or precise location.
  return { country: p.country, language: p.language, interests: p.interests || [] };
}

function pairUp(aId, bId) {
  // A random match must settle any friend invite touching either side.
  // The invitee can be queued finding when the invite rings, and the
  // caller can still be queued too: pairing either of them randomly
  // otherwise stranded the other — invite box up over a live call with
  // a dead Accept, or caller stuck on "calling friend" until the 45s
  // timeout, because friend_accept refuses anyone already paired.
  for (const sock of io.sockets.sockets.values()) {
    const target = sock.data.pendingFriend;
    if (!target) continue;
    const callerPaired = sock.id === aId || sock.id === bId;
    const inviteePaired = target === aId || target === bId;
    if (!callerPaired && !inviteePaired) continue;
    // clearPendingInvite tells the invitee to hide the box; a caller who
    // is not the one being paired also needs releasing from their
    // "calling friend" screen, same as a decline.
    clearPendingInvite(sock);
    if (!callerPaired) sock.emit('friend_declined');
  }
  stats.callsConnected++;
  removeFromQueue(aId);
  removeFromQueue(bId);
  partnerOf.set(aId, bId);
  partnerOf.set(bId, aId);
  // aId was waiting first, so aId creates the WebRTC offer.
  io.to(aId).emit('matched', { initiator: true, partner: publicPartnerInfo(bId) });
  io.to(bId).emit('matched', { initiator: false, partner: publicPartnerInfo(aId) });
  // Reveal friend codes only after 60 seconds together, timed by the server
  // (a phone's throttled timer can't lose it, and the code is never sent
  // before then, matching the Privacy Policy).
  pairStartedAt.set(aId, Date.now());
  pairStartedAt.set(bId, Date.now());
  setTimeout(() => {
    if (partnerOf.get(aId) !== bId) return; // already parted
    const aSock = io.sockets.sockets.get(aId), bSock = io.sockets.sockets.get(bId);
    if (aSock?.data.code) io.to(bId).emit('partner_code', { code: aSock.data.code });
    if (bSock?.data.code) io.to(aId).emit('partner_code', { code: bSock.data.code });
  }, FRIEND_CODE_DELAY_MS).unref?.();
}

function matchScore(a, b, now) {
  // Higher is better; -1 means "not compatible yet".
  // Search widens over time so a small user base still finds someone:
  //   0-8s:   same language + preferred region
  //   8-18s:  same language, any region
  //   18s+:   anyone (same language still preferred by score)
  const sameLanguage = a.language === b.language;
  const regionOk =
    (a.region === 'global' || b.countryRegion === a.region) &&
    (b.region === 'global' || a.countryRegion === b.region);
  const waited = Math.max(now - a.joinedAt, now - b.joinedAt);
  const shared = (a.interests || []).filter((i) => (b.interests || []).includes(i)).length;
  const bonus = Math.min(shared, 2) * 0.4;
  if (sameLanguage && regionOk) return 3 + bonus;
  if (sameLanguage && waited > 8000) return 2 + bonus;
  if (waited > 18000) return (sameLanguage ? 2 : 1) + bonus;
  return -1;
}

function findPartnerFor(socketId, now) {
  const me = prefsOf.get(socketId);
  if (!me) return null;
  let best = null;
  for (const id of queue) {
    if (id === socketId || partnerOf.has(id)) continue;
    if (!io.sockets.sockets.has(id)) continue;
    const last = lastPartnerOf.get(socketId);
    if (last && last.id === id && now - last.at < 15000) continue;
    const score = matchScore(me, prefsOf.get(id), now);
    if (score < 0) continue;
    if (!best || score > best.score) best = { id, score };
    if (best.score >= 3.8) break; // queue is oldest-first; first perfect match wins
  }
  return best;
}

function tryMatch(socket) {
  const now = Date.now();
  const prefs = prefsOf.get(socket.id) || { ...sanitizePrefs(null), joinedAt: now };
  if (!queue.includes(socket.id)) prefs.joinedAt = now;
  prefsOf.set(socket.id, prefs);

  const found = findPartnerFor(socket.id, now);
  if (!found) {
    if (!queue.includes(socket.id)) queue.push(socket.id);
    socket.emit('waiting');
    return;
  }
  pairUp(found.id, socket.id);
}

// Periodically re-check the queue: as people wait, their search widens.
setInterval(() => {
  const now = Date.now();
  for (let i = queue.length - 1; i >= 0; i--) {
    if (!io.sockets.sockets.has(queue[i])) queue.splice(i, 1);
  }
  for (const [k, r] of reports) {
    if (now - r.firstAt > 2 * 60 * 60 * 1000 && r.cooldownUntil < now) reports.delete(k);
  }
  for (const id of [...queue]) {
    if (!queue.includes(id) || partnerOf.has(id)) continue;
    const found = findPartnerFor(id, now);
    if (found) pairUp(id, found.id);
  }
}, 1500).unref();

const eventTimes = new Map(); // socket id -> Map(event -> timestamps)
function socketRateLimited(socket, event, limit, windowMs = 60000) {
  let per = eventTimes.get(socket.id);
  if (!per) { per = new Map(); eventTimes.set(socket.id, per); }
  return rateHit(per, event, limit, windowMs);
}
function cooldownUntil(socket) {
  const record = reports.get(clientHash(socket));
  return record && record.cooldownUntil > Date.now() ? record.cooldownUntil : 0;
}
function joinGate(socket) {
  // Shared anti-spam + report-cooldown gate. Skip and friend calls must not
  // bypass what join_queue enforces.
  const now = Date.now();
  const times = (joinTimes.get(socket.id) || []).filter((t) => now - t < 60000);
  if (times.length >= 20) { socket.emit('rate_limited'); return false; }
  times.push(now); joinTimes.set(socket.id, times);
  const until = cooldownUntil(socket);
  if (until) { socket.emit('cooldown', { until }); return false; }
  return true;
}

io.on('connection', (socket) => {
  broadcastOnline();

  socket.on('join_queue', (data) => {
    if (partnerOf.has(socket.id)) return;
    clearPendingInvite(socket);
    const alreadyQueued = queue.includes(socket.id);
    const prev = prefsOf.get(socket.id);
    // Re-joining while queued updates prefs but must not reset the widening
    // clock, or the search never widens for that user.
    prefsOf.set(socket.id, { ...sanitizePrefs(data), joinedAt: alreadyQueued && prev ? prev.joinedAt : Date.now() });
    if (!joinGate(socket)) { removeFromQueue(socket.id); return; }
    tryMatch(socket);
  });

  socket.on('signal', (data) => {
    if (socketRateLimited(socket, 'signal', 240)) return;
    const partnerId = partnerOf.get(socket.id);
    if (!partnerId || !data || typeof data !== 'object') return;
    // Only relay the three WebRTC signaling shapes we expect, rebuilt from
    // whitelisted fields: relaying the client's object as-is let a paired
    // stranger push up to maxHttpBufferSize (100 KB) of arbitrary junk at
    // their partner 240x a minute. Audio SDP is a few KB, an ICE candidate
    // a few hundred bytes, so these caps are generous.
    let clean = null;
    if (data.type === 'offer' || data.type === 'answer') {
      const sdp = data.sdp;
      if (sdp && typeof sdp === 'object' && typeof sdp.sdp === 'string' && sdp.sdp.length <= 16384) {
        clean = { type: data.type, sdp: { type: data.type, sdp: sdp.sdp } };
      }
    } else if (data.type === 'ice') {
      const c = data.candidate;
      if (c && typeof c === 'object' && typeof c.candidate === 'string' && c.candidate.length <= 1024) {
        clean = { type: 'ice', candidate: { candidate: c.candidate } };
        if (typeof c.sdpMid === 'string' && c.sdpMid.length <= 64) clean.candidate.sdpMid = c.sdpMid;
        if (Number.isInteger(c.sdpMLineIndex) && c.sdpMLineIndex >= 0 && c.sdpMLineIndex <= 64) {
          clean.candidate.sdpMLineIndex = c.sdpMLineIndex;
        }
        if (typeof c.usernameFragment === 'string' && c.usernameFragment.length <= 256) {
          clean.candidate.usernameFragment = c.usernameFragment;
        }
      }
    }
    if (clean) io.to(partnerId).emit('signal', clean);
  });

  socket.on('chat', (data) => {
    // Ephemeral in-call text chat: relayed to the partner, never stored.
    const partnerId = partnerOf.get(socket.id);
    if (!partnerId || !data || typeof data.text !== 'string') return;
    const text = data.text.trim().slice(0, 500);
    if (!text) return;
    const now = Date.now();
    const times = (chatTimes.get(socket.id) || []).filter((t) => now - t < 60000);
    if (times.length >= 30) return;
    times.push(now);
    chatTimes.set(socket.id, times);
    io.to(partnerId).emit('chat', { text });
  });

  socket.on('caption', (data) => {
    if (socketRateLimited(socket, 'caption', 90)) return;
    // Live captions: relayed only, never stored.
    const partnerId = partnerOf.get(socket.id);
    if (!partnerId || !data || typeof data.text !== 'string') return;
    const text = data.text.trim().slice(0, 300);
    if (text) io.to(partnerId).emit('caption', { text });
  });

  socket.on('typing', () => {
    if (socketRateLimited(socket, 'typing', 40)) return;
    const partnerId = partnerOf.get(socket.id);
    if (partnerId) io.to(partnerId).emit('typing');
  });

  socket.on('reaction', (data) => {
    if (socketRateLimited(socket, 'reaction', 40)) return;
    const partnerId = partnerOf.get(socket.id);
    if (!partnerId || !data || !['👍','😂','❤️','🔥','👏'].includes(data.emoji)) return;
    io.to(partnerId).emit('reaction', { emoji: data.emoji });
  });

  socket.on('check_friends', (data) => {
    if (socketRateLimited(socket, 'check_friends', 30)) return;
    const codes = Array.isArray(data && data.codes) ? data.codes.slice(0, 20) : [];
    const checked = codes.filter((c) => typeof c === 'string').map((c) => c.toUpperCase());
    const online = checked.filter((c) => codeOf.has(c));
    // Echo daftar yang dicek: klien merotasi halaman tiap 4 detik, jadi
    // jawaban telat halaman lama tidak boleh diterapkan ke halaman baru.
    socket.emit('friends_online', { online, checked });
  });

  socket.on('register_code', (data) => {
    if (socketRateLimited(socket, 'register_code', 10)) return;
    const code = data && typeof data.code === 'string' ? data.code.toUpperCase().slice(0, 12) : '';
    if (!/^YAP-[A-Z0-9]{4}$/.test(code)) return;
    // A code already held by another live socket cannot be taken over.
    const holder = codeOf.get(code);
    if (holder && holder !== socket.id && io.sockets.sockets.has(holder)) return;
    if (socket.data.code && socket.data.code !== code && codeOf.get(socket.data.code) === socket.id) {
      codeOf.delete(socket.data.code);
    }
    codeOf.set(code, socket.id);
    socket.data.code = code;
  });
  socket.on('call_friend', (data) => {
    const record = reports.get(clientHash(socket));
    if (record && record.cooldownUntil > Date.now()) { socket.emit('cooldown', { until: record.cooldownUntil }); return; }
    const code = data && typeof data.code === 'string' ? data.code.toUpperCase() : '';
    // Anti-spam counts every attempt, not only invites that reach someone:
    // friend_offline vs friend_busy otherwise answers "is this 4-character
    // code online right now?" with no limit, so codes could be enumerated.
    // Past 6 attempts a minute the answer is friend_busy either way.
    const now = Date.now();
    const times = (inviteTimes.get(socket.id) || []).filter((t) => now - t < 60000);
    if (times.length >= 6) { socket.emit('friend_busy', { code }); return; }
    times.push(now);
    inviteTimes.set(socket.id, times);
    const targetId = codeOf.get(code);
    if (!targetId || targetId === socket.id || partnerOf.has(socket.id)) {
      socket.emit('friend_offline', { code }); return;
    }
    // A friend in report cooldown must not be rung either: accepting the
    // invite paired them straight past the pause join_queue enforces.
    // Answer busy, not cooldown — the caller does not get to learn why.
    const target = io.sockets.sockets.get(targetId);
    if (target && cooldownUntil(target)) {
      socket.emit('friend_busy', { code }); return;
    }
    // Never stack a second invite on someone who already has one pending
    // or is mid-call.
    const alreadyInvited = [...io.sockets.sockets.values()]
      .some((s) => s.data.pendingFriend === targetId);
    if (partnerOf.has(targetId) || alreadyInvited) {
      socket.emit('friend_busy', { code }); return;
    }
    if (data && data.prefs) prefsOf.set(socket.id, { ...sanitizePrefs(data.prefs), joinedAt: now });
    // Calling a different friend replaces any invite still ringing: clear
    // it first so the previous invitee's box is dismissed too, instead of
    // silently overwriting pendingFriend and stranding them.
    clearPendingInvite(socket);
    io.to(targetId).emit('friend_invite', { from: socket.data.code || 'A friend' });
    socket.data.pendingFriend = targetId;
    // An ignored invite must not block the friend (or the caller) forever.
    socket.data.pendingTimer = setTimeout(() => {
      if (socket.data.pendingFriend === targetId) {
        clearPendingInvite(socket);
        socket.emit('friend_declined');
      }
    }, 45000);
    socket.data.pendingTimer.unref?.();
  });
  socket.on('cancel_invite', () => clearPendingInvite(socket));
  socket.on('friend_accept', (data) => {
    // Same loop-over-all-sockets cost as friend_decline: unrated, a socket
    // with no invite pending could force that scan as fast as it can emit.
    // The real client emits this once per invite tap.
    if (socketRateLimited(socket, 'friend_accept', 30)) return;
    if (data && data.prefs) prefsOf.set(socket.id, { ...sanitizePrefs(data.prefs), joinedAt: Date.now() });
    // find who invited me
    for (const [id, sock] of io.sockets.sockets) {
      if (sock.data.pendingFriend === socket.id && !partnerOf.has(id) && !partnerOf.has(socket.id)) {
        // Second line behind call_friend's check: either side may have
        // entered report cooldown while the invite was ringing, and
        // accepting must not pair past that pause.
        const myUntil = cooldownUntil(socket);
        const callerUntil = cooldownUntil(sock);
        if (myUntil || callerUntil) {
          clearPendingInvite(sock);
          if (myUntil) socket.emit('cooldown', { until: myUntil });
          if (callerUntil) sock.emit('cooldown', { until: callerUntil });
          else sock.emit('friend_declined');
          return;
        }
        clearPendingInvite(sock);
        prefsOf.set(id, prefsOf.get(id) || { ...sanitizePrefs(null), joinedAt: Date.now() });
        prefsOf.set(socket.id, prefsOf.get(socket.id) || { ...sanitizePrefs(null), joinedAt: Date.now() });
        pairUp(id, socket.id);
        return;
      }
    }
  });
  socket.on('friend_decline', () => {
    // Every other relaying handler is rate-limited; this one loops over
    // all connected sockets per emit, so unrated spam is a CPU amplifier.
    if (socketRateLimited(socket, 'friend_decline', 30)) return;
    for (const [, sock] of io.sockets.sockets) {
      if (sock.data.pendingFriend === socket.id) { clearPendingInvite(sock); sock.emit('friend_declined'); }
    }
  });
  socket.on('share_code', () => {
    // The client emits this once per call (after 60s together); unrated,
    // a paired stranger could flood their partner with partner_code
    // events as fast as the socket allows.
    if (socketRateLimited(socket, 'share_code', 5)) return;
    const partnerId = partnerOf.get(socket.id);
    const started = pairStartedAt.get(socket.id);
    if (partnerId && socket.data.code && started && Date.now() - started >= FRIEND_CODE_DELAY_MS) {
      io.to(partnerId).emit('partner_code', { code: socket.data.code });
    }
  });

  socket.on('skip', () => {
    const wasPaired = partnerOf.has(socket.id);
    // Only a skip out of a real pairing is a skip: counting every emit let
    // any unpaired socket inflate the aggregate stats at will.
    if (wasPaired) stats.skips++;
    endPairing(socket, { reason: 'partner_left' });
    // Skip is a queue join: same rate limit and report cooldown, and only
    // meaningful from inside a pairing (not a free queue entry).
    if (wasPaired && joinGate(socket)) tryMatch(socket);
  });

  socket.on('end_call', () => {
    endPairing(socket, { reason: 'partner_left' });
  });

  socket.on('leave_queue', () => {
    removeFromQueue(socket.id);
  });

  socket.on('report', (data) => {
    const partnerId = partnerOf.get(socket.id);
    if (partnerId) {
      const partner = io.sockets.sockets.get(partnerId);
      if (partner) {
        const targetHash = clientHash(partner);
        const reporterHash = clientHash(socket);
        if (targetHash !== reporterHash) {
          // Same rule as skip: only a report against a real partner counts,
          // or any unpaired socket can inflate the aggregate stats.
          stats.reports++;
          const now = Date.now();
          let record = reports.get(targetHash);
          if (!record) {
            record = { reporters: new Set(), cooldownUntil: 0, firstAt: now };
            reports.set(targetHash, record);
          }
          if (now - record.firstAt > 60 * 60 * 1000) {
            record.reporters.clear();
            record.firstAt = now;
          }
          record.reporters.add(reporterHash);
          if (record.reporters.size >= 3) {
            record.cooldownUntil = now + 30 * 60 * 1000;
          }
          // Reason is accepted for future moderation tooling but, by design,
          // nothing about the call itself is stored.
          void (data && data.reason);
        }
      }
    }
    endPairing(socket, { reason: 'partner_left' });
  });

  socket.on('disconnect', () => { clearPendingInvite(socket); eventTimes.delete(socket.id);
    if (socket.data.code && codeOf.get(socket.data.code) === socket.id) codeOf.delete(socket.data.code);
    endPairing(socket, { reason: 'partner_left' });
    removeFromQueue(socket.id);
    joinTimes.delete(socket.id);
    chatTimes.delete(socket.id);
    inviteTimes.delete(socket.id);
    prefsOf.delete(socket.id);
    lastPartnerOf.delete(socket.id);
    broadcastOnline();
  });
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`YAP listening on http://localhost:${PORT}`);
    console.log('Note: browsers only allow microphone access on HTTPS (or localhost).');
  });
}

module.exports = { server, io };
