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
const configHits = new Map();
const translateCache = new Map();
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
const gzipCache = new Map(); // filePath -> { mtime: byteLength, buf }
const server = http.createServer((req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Content-Security-Policy', [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' https://fonts.googleapis.com",
    "font-src https://fonts.gstatic.com",
    "img-src 'self' data:",
    "media-src 'self' blob:",
    "connect-src 'self' ws: wss: https://api.mymemory.translated.net https://translate.googleapis.com",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; '));
  res.setHeader(
    'Permissions-Policy',
    'microphone=(self), camera=(), geolocation=()'
  );

  if (req.url === '/config.json') {
    // TURN credentials in here cost real relay quota; cap harvesting.
    if (rateHit(configHits, ipHash(req), 60, 60000)) { res.writeHead(429); return res.end('{}'); }
    iceServers().then((servers) => {
      res.writeHead(200, { 'Content-Type': MIME['.json'], 'Cache-Control': 'no-store' });
      res.end(
        JSON.stringify({
          iceServers: servers,
        // Set ICE_TRANSPORT_POLICY=relay (with TURN configured) to hide
        // peer IP addresses from each other.
          iceTransportPolicy: process.env.ICE_TRANSPORT_POLICY || 'all',
        })
      );
    });
    return;
  }

  if (req.url === '/og-image.jpg') {
    res.writeHead(200, {
      'Content-Type': 'image/jpeg',
      'Cache-Control': 'public, max-age=86400',
    });
    res.end(OG_IMAGE);
    return;
  }

  // Favicon for Google Search (multiples of 48px; embedded, see favicon.js).
  // Stable URLs without query strings so Google can crawl and cache them.
  const faviconPath = req.url.split('?')[0];
  if (faviconPath === '/favicon.ico') {
    res.writeHead(200, { 'Content-Type': 'image/x-icon', 'Cache-Control': 'public, max-age=86400' });
    res.end(FAVICON.ico);
    return;
  }
  if (faviconPath === '/favicon-48.png' || faviconPath === '/favicon-96.png') {
    res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=86400' });
    res.end(faviconPath === '/favicon-48.png' ? FAVICON.png48 : FAVICON.png96);
    return;
  }

  if (req.url === '/apple-touch-icon.png') {
    res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=86400' });
    res.end(APPLE_ICON);
    return;
  }

  if (req.url === '/icon-192.png') {
    res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=86400' });
    res.end(ICON_192);
    return;
  }

  if (req.url === '/translate' && req.method === 'POST') {
    if (rateHit(translateHits, ipHash(req), 60, 60000)) { res.writeHead(429); return res.end('{}'); }
    let body = '';
    req.on('data', (c) => { body += c; if (body.length > 4000) req.destroy(); });
    req.on('end', async () => {
      try {
        const { text, from, to } = JSON.parse(body);
        if (!text || !LANGUAGES.includes(from) || !LANGUAGES.includes(to) || from === to) throw 0;
        const q = String(text).slice(0, 500);
        const key = from + '|' + to + '|' + q;
        if (translateCache.has(key)) {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ translated: translateCache.get(key) }));
        }
        let out = null;
        try {
          const g = await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=' + from + '&tl=' + to + '&dt=t&q=' + encodeURIComponent(q), { signal: AbortSignal.timeout(6000) });
          const gj = await g.json();
          out = gj && gj[0] && gj[0].map((x) => x[0]).join('');
        } catch {}
        if (!out) {
          const url = 'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(q) + '&langpair=' + from + '|' + to;
          const r = await fetch(url, { signal: AbortSignal.timeout(6000) });
          const j = await r.json();
          out = j && j.responseData && j.responseData.translatedText;
        }
        if (!out || /MYMEMORY WARNING|QUERY LENGTH LIMIT|SELECT TWO DISTINCT/i.test(out)) throw 0;
        if (translateCache.size > 500) translateCache.clear();
        translateCache.set(key, out);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ translated: out }));
      } catch {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ translated: null }));
      }
    });
    return;
  }

  if (req.url.split('?')[0] === '/feedback/inbox' && req.method === 'GET') {
    if (inboxAuthRateLimited(req) || !inboxAuthorized(req)) {
      res.writeHead(404, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      return res.end(JSON.stringify({ ok: false }));
    }
    pruneFeedbackInbox();
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify({ ok: true, items: feedbackInbox.map(({ atMs, ...item }) => item) }));
  }

  if (req.url === '/feedback/inbox/ack' && req.method === 'POST') {
    if (inboxAuthRateLimited(req) || !inboxAuthorized(req)) {
      res.writeHead(404, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      return res.end(JSON.stringify({ ok: false }));
    }
    let body = '';
    req.on('data', (c) => { body += c; if (body.length > 20000) req.destroy(); });
    req.on('end', () => {
      try {
        const ids = new Set((JSON.parse(body).ids || []).slice(0, FEEDBACK_INBOX_MAX).map(String));
        let removed = 0;
        for (let i = feedbackInbox.length - 1; i >= 0; i--) {
          if (ids.has(feedbackInbox[i].id)) { feedbackInbox.splice(i, 1); removed++; }
        }
        res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
        res.end(JSON.stringify({ ok: true, removed }));
      } catch {
        res.writeHead(400, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
        res.end(JSON.stringify({ ok: false }));
      }
    });
    return;
  }

  if (req.url === '/feedback' && req.method === 'POST') {
    // Anti-spam: max 5 feedback per 10 minutes per IP (stored hashed, in memory only).
    if (rateHit(feedbackHits, ipHash(req), 5, 600000)) {
      res.writeHead(429, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ ok: false, reason: 'rate' }));
    }
    let body = '';
    req.on('data', (c) => { body += c; if (body.length > 4000) req.destroy(); });
    req.on('end', async () => {
      try {
        const { category, lang, text } = JSON.parse(body);
        const clean = String(text || '').trim().slice(0, 1000);
        if (!clean) throw 0;
        const cats = { suggestion: '💡 Saran', complaint: '😤 Keluhan', bug: '🐞 Bug', report: '🚨 Laporan' };
        const catKey = cats[category] ? category : 'suggestion';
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
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, queued: !delivered }));
      } catch {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false }));
      }
    });
    return;
  }

  if (req.url.split('?')[0] === '/stats' && req.method === 'GET') {
    if (rateHit(inboxAuthHits, ipHash(req), 20, 600000) || !statsAuthorized(req)) { res.writeHead(404,{'Content-Type':'application/json','Cache-Control':'no-store'}); return res.end('{"ok":false}'); }
    res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'}); return res.end(JSON.stringify({ok:true,stats:statsSummary()}));
  }
  if (req.url === '/stats/event' && req.method === 'POST') {
    if (rateHit(statsHits, ipHash(req), 30, 60000)) { res.writeHead(429); return res.end('{}'); }
    let body=''; req.on('data',c=>{body+=c; if(body.length>1000)req.destroy();});
    req.on('end',()=>{ try{ const d=JSON.parse(body);
      if(d.type==='visit')stats.visits++; else if(d.type==='returning')stats.returning++;
      else if(d.type==='start'){stats.starts++; if(typeof d.country==='string'&&COUNTRY_REGION[d.country])stats.countries[d.country]=(stats.countries[d.country]||0)+1;}
    }catch{} res.writeHead(204); res.end(); }); return;
  }
  if (req.url === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('ok');
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405); return res.end('Method not allowed');
  }
  let cleanPath = req.url.split('?')[0];
  try { cleanPath = decodeURIComponent(cleanPath); } catch { res.writeHead(400); return res.end('Bad request'); }
  if (cleanPath === '/about') stats.aboutViews++;
  const urlPath = cleanPath === '/' ? '/index.html' : cleanPath === '/about' ? '/about.html' : cleanPath === '/anonymous-voice-chat' ? '/anonymous-voice-chat.html' : cleanPath;
  const filePath = path.normalize(path.join(PUBLIC_DIR, urlPath));
  if (filePath !== PUBLIC_DIR && !filePath.startsWith(PUBLIC_DIR + path.sep)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err || cleanPath === '/404' || cleanPath === '/404.html') {
      // Branded 404 for page-like URLs so a mistyped or stale link leads
      // back into YAP instead of a dead end; assets keep a plain 404.
      const pageLike = !path.extname(cleanPath) || cleanPath.endsWith('.html');
      if (pageLike) {
        return fs.readFile(path.join(PUBLIC_DIR, '404.html'), (e2, page) => {
          if (e2) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
          res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
          res.end(req.method === 'HEAD' ? undefined : page);
        });
      }
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found');
      return;
    }
    const type = MIME[path.extname(filePath)] || 'application/octet-stream';
    // Versioned assets (?v=N) never change under that URL: cache hard.
    const cache = /[?&]v=/.test(req.url) ? 'public, max-age=31536000, immutable' : 'no-cache';
    const compressible = /text|javascript|json|svg|xml/.test(type);
    if (compressible && /gzip/.test(req.headers['accept-encoding'] || '') && data.length > 1024) {
      let gz = gzipCache.get(filePath);
      if (!gz || gz.mtime !== data.length) { gz = { mtime: data.length, buf: zlib.gzipSync(data) }; gzipCache.set(filePath, gz); }
      res.writeHead(200, { 'Content-Type': type, 'Cache-Control': cache, 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding' });
      return res.end(req.method === 'HEAD' ? undefined : gz.buf);
    }
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': cache });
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
  const country = typeof d.country === 'string' && COUNTRY_REGION[d.country] ? d.country : 'ID';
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
  io.emit('online_count', io.engine.clientsCount);
}

function clearPendingInvite(socket) {
  if (socket.data.pendingTimer) { clearTimeout(socket.data.pendingTimer); socket.data.pendingTimer = null; }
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
function joinGate(socket) {
  // Shared anti-spam + report-cooldown gate. Skip and friend calls must not
  // bypass what join_queue enforces.
  const now = Date.now();
  const times = (joinTimes.get(socket.id) || []).filter((t) => now - t < 60000);
  if (times.length >= 20) { socket.emit('rate_limited'); return false; }
  times.push(now); joinTimes.set(socket.id, times);
  const record = reports.get(clientHash(socket));
  if (record && record.cooldownUntil > now) { socket.emit('cooldown', { until: record.cooldownUntil }); return false; }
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
    // Only relay the three WebRTC signaling shapes we expect.
    if (!['offer', 'answer', 'ice'].includes(data.type)) return;
    io.to(partnerId).emit('signal', data);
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
    const online = codes.filter((c) => typeof c === 'string' && codeOf.has(c.toUpperCase()));
    socket.emit('friends_online', { online });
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
    const targetId = codeOf.get(code);
    if (!targetId || targetId === socket.id || partnerOf.has(socket.id)) {
      socket.emit('friend_offline', { code }); return;
    }
    // Anti-spam: at most 6 friend invites per minute per connection, and
    // never stack a second invite on someone who already has one pending
    // or is mid-call.
    const now = Date.now();
    const times = (inviteTimes.get(socket.id) || []).filter((t) => now - t < 60000);
    if (times.length >= 6) { socket.emit('friend_busy', { code }); return; }
    const alreadyInvited = [...io.sockets.sockets.values()]
      .some((s) => s.data.pendingFriend === targetId);
    if (partnerOf.has(targetId) || alreadyInvited) {
      socket.emit('friend_busy', { code }); return;
    }
    times.push(now);
    inviteTimes.set(socket.id, times);
    if (data && data.prefs) prefsOf.set(socket.id, { ...sanitizePrefs(data.prefs), joinedAt: now });
    io.to(targetId).emit('friend_invite', { from: socket.data.code || 'A friend' });
    socket.data.pendingFriend = targetId;
    // An ignored invite must not block the friend (or the caller) forever.
    clearTimeout(socket.data.pendingTimer);
    socket.data.pendingTimer = setTimeout(() => {
      if (socket.data.pendingFriend === targetId) {
        socket.data.pendingFriend = null;
        socket.emit('friend_declined');
      }
    }, 45000);
    socket.data.pendingTimer.unref?.();
  });
  socket.on('cancel_invite', () => clearPendingInvite(socket));
  socket.on('friend_accept', (data) => {
    if (data && data.prefs) prefsOf.set(socket.id, { ...sanitizePrefs(data.prefs), joinedAt: Date.now() });
    // find who invited me
    for (const [id, sock] of io.sockets.sockets) {
      if (sock.data.pendingFriend === socket.id && !partnerOf.has(id) && !partnerOf.has(socket.id)) {
        clearPendingInvite(sock);
        prefsOf.set(id, prefsOf.get(id) || { ...sanitizePrefs(null), joinedAt: Date.now() });
        prefsOf.set(socket.id, prefsOf.get(socket.id) || { ...sanitizePrefs(null), joinedAt: Date.now() });
        pairUp(id, socket.id);
        return;
      }
    }
  });
  socket.on('friend_decline', () => {
    for (const [, sock] of io.sockets.sockets) {
      if (sock.data.pendingFriend === socket.id) { clearPendingInvite(sock); sock.emit('friend_declined'); }
    }
  });
  socket.on('share_code', () => {
    const partnerId = partnerOf.get(socket.id);
    const started = pairStartedAt.get(socket.id);
    if (partnerId && socket.data.code && started && Date.now() - started >= FRIEND_CODE_DELAY_MS) {
      io.to(partnerId).emit('partner_code', { code: socket.data.code });
    }
  });

  socket.on('skip', () => { stats.skips++;
    const wasPaired = partnerOf.has(socket.id);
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

  socket.on('report', (data) => { stats.reports++;
    const partnerId = partnerOf.get(socket.id);
    if (partnerId) {
      const partner = io.sockets.sockets.get(partnerId);
      if (partner) {
        const targetHash = clientHash(partner);
        const reporterHash = clientHash(socket);
        if (targetHash !== reporterHash) {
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
