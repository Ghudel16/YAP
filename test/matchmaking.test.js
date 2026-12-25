'use strict';

/* Smoke test: boots the real server, connects fake users, and checks
   language/region-aware matchmaking, partner country/language info,
   signaling relay, in-call chat, skip, and partner_left behavior. */

const assert = require('assert');
process.env.FRIEND_CODE_DELAY_MS = '800';
process.env.FEEDBACK_INBOX_KEY = 'test-inbox-key-0123456789abcdef';
delete process.env.TELEGRAM_BOT_TOKEN; delete process.env.TELEGRAM_CHAT_ID; // friend codes reveal after 800ms in tests
process.env.TURN_KEY_ID = 'test-key-id';
process.env.TURN_KEY_API_TOKEN = 'test-secret';
// Stub Cloudflare's credential endpoint; everything else uses real fetch.
const realFetch = global.fetch;
let turnCredentialCalls = 0;
global.fetch = async (input, init) => {
  if (String(input).includes('rtc.live.cloudflare.com')) {
    turnCredentialCalls += 1;
    assert.strictEqual(init.headers.Authorization, 'Bearer test-secret');
    return {
      ok: true,
      json: async () => ({
        iceServers: [
          { urls: 'stun:stun.cloudflare.com:3478' },
          { urls: 'turn:turn.cloudflare.com:3478?transport=udp', username: 'u', credential: 'p' },
        ],
      }),
    };
  }
  return realFetch(input, init);
};
const { io: clientIo } = require('socket.io-client');
const { server } = require('../server');

function once(socket, event, timeoutMs = 3000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`timeout waiting for ${event}`)), timeoutMs);
    socket.once(event, (data) => { clearTimeout(timer); resolve(data); });
  });
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  await new Promise((r) => server.listen(0, r));
  const port = server.address().port;
  const url = `http://localhost:${port}`;

  const res = await fetch(url + '/');
  assert.strictEqual(res.status, 200);
  const homeHtml = await res.text();
  assert.ok(homeHtml.includes('prefLanguage'), 'homepage should have language picker');

  // The service worker precache must name the exact versioned assets the
  // homepage loads; a stale entry precaches a build nobody requests and
  // leaves the current one out of the offline shell.
  const swText = await (await fetch(url + '/sw.js')).text();
  for (const asset of ['styles.css', 'app.js', 'globe.js']) {
    const ref = homeHtml.match(new RegExp('/' + asset.replace('.', '\\.') + '\\?v=\\d+'));
    assert.ok(ref, `homepage should reference a versioned ${asset}`);
    assert.ok(swText.includes(`'${ref[0]}'`), `sw.js precache should include ${ref[0]}`);
  }

  // /config.json serves Cloudflare TURN credentials generated server-side,
  // and caches them instead of minting a new set per request.
  const cfg1 = await (await fetch(url + '/config.json')).json();
  assert.ok(
    cfg1.iceServers.some((s) => String(s.urls).includes('turn:turn.cloudflare.com')),
    'config should include a TURN relay'
  );
  const cfg2 = await (await fetch(url + '/config.json')).json();
  assert.deepStrictEqual(cfg2.iceServers, cfg1.iceServers);
  assert.strictEqual(turnCredentialCalls, 1, 'TURN credentials should be cached');
  console.log('✓ Cloudflare TURN credentials served + cached');

  const a = clientIo(url); // Indonesian, Asia, Indonesia
  const b = clientIo(url); // Japanese, Asia, Japan
  const c = clientIo(url); // Indonesian, Global, Malaysia
  const d = clientIo(url); // Indonesian, Asia, Singapore
  await Promise.all([a, b, c, d].map((s) => once(s, 'connect')));

  a.emit('register_code', { code: 'YAP-1111' });
  c.emit('register_code', { code: 'YAP-2222' });

  // A waits; B (different language) joins and must NOT match A yet.
  a.emit('join_queue', { language: 'id', region: 'asia', country: 'ID' });
  await once(a, 'waiting');
  let bMatchedEarly = false;
  b.once('matched', () => { bMatchedEarly = true; });
  b.emit('join_queue', { language: 'ja', region: 'asia', country: 'JP' });
  await once(b, 'waiting');
  await sleep(400);
  assert.strictEqual(bMatchedEarly, false, 'different language should not match immediately');
  console.log('✓ language preference respected');

  // C (same language as A) joins -> A and C match, with partner info.
  const aMatched = once(a, 'matched');
  const cMatched = once(c, 'matched');
  c.emit('join_queue', { language: 'id', region: 'global', country: 'MY' });
  const aInfo = await aMatched;
  const cInfo = await cMatched;
  assert.strictEqual(aInfo.initiator, true);
  assert.deepStrictEqual(aInfo.partner, { country: 'MY', language: 'id', interests: [] });
  assert.deepStrictEqual(cInfo.partner, { country: 'ID', language: 'id', interests: [] });
  console.log('✓ matching + partner country/language info works');

  // Friend codes must NOT arrive at match time, only after the delay.
  let earlyCode = false;
  a.once('partner_code', () => { earlyCode = true; });
  await sleep(300);
  assert.strictEqual(earlyCode, false, 'friend code must not be shared before the delay');
  const aCode = once(a, 'partner_code', 2000);
  const cCode = once(c, 'partner_code', 2000);
  assert.strictEqual((await aCode).code, 'YAP-2222');
  assert.strictEqual((await cCode).code, 'YAP-1111');
  console.log('✓ friend codes revealed only after the delay, by the server');

  // Signaling relay A -> C
  const gotSignal = once(c, 'signal');
  a.emit('signal', { type: 'offer', sdp: { type: 'offer', sdp: 'fake' } });
  assert.strictEqual((await gotSignal).type, 'offer');
  console.log('✓ WebRTC signaling relay works');

  // In-call chat A -> C and C -> A
  const cChat = once(c, 'chat');
  a.emit('chat', { text: 'halo dari Indonesia!' });
  assert.strictEqual((await cChat).text, 'halo dari Indonesia!');
  const aChat = once(a, 'chat');
  c.emit('chat', { text: 'halo juga!' });
  assert.strictEqual((await aChat).text, 'halo juga!');
  console.log('✓ in-call chat relay works');

  // D waits (Indonesian/Asia). A skips C -> C gets partner_left, A matches D
  // (not B, whose language differs).
  d.emit('join_queue', { language: 'id', region: 'asia', country: 'SG' });
  await once(d, 'waiting');
  const cLeft = once(c, 'partner_left');
  const aRematched = once(a, 'matched');
  const dMatched = once(d, 'matched');
  a.emit('skip');
  await cLeft;
  assert.strictEqual((await aRematched).partner.country, 'SG');
  await dMatched;
  console.log('✓ skip + rematch within language works');

  // A ends call -> D gets partner_left
  const dLeft = once(d, 'partner_left');
  a.emit('end_call');
  await dLeft;
  console.log('✓ end call works');

  // Friends: E and F register codes, a third socket cannot steal E's code,
  // F invites E, E accepts, and they are paired directly.
  const e = clientIo(url);
  const f = clientIo(url);
  const g = clientIo(url);
  await Promise.all([e, f, g].map((s) => once(s, 'connect')));
  e.emit('register_code', { code: 'YAP-AAAA' });
  f.emit('register_code', { code: 'YAP-BBBB' });
  await sleep(100);
  g.emit('register_code', { code: 'YAP-AAAA' }); // hijack attempt, must be ignored
  await sleep(100);
  const eInvite = once(e, 'friend_invite');
  let gInvited = false;
  g.once('friend_invite', () => { gInvited = true; });
  f.emit('call_friend', { code: 'YAP-AAAA' });
  assert.strictEqual((await eInvite).from, 'YAP-BBBB');
  assert.strictEqual(gInvited, false, 'invite must go to the real code holder');
  // A second invite while one is pending gets friend_busy, not a stacked popup.
  const gBusy = once(g, 'friend_busy');
  g.emit('call_friend', { code: 'YAP-AAAA' });
  await gBusy;
  const eMatched = once(e, 'matched');
  const fMatched = once(f, 'matched');
  e.emit('friend_accept');
  await Promise.all([eMatched, fMatched]);
  console.log('✓ friend invite + accept + code-hijack guard works');
  [e, f, g].forEach((s) => s.disconnect());

  // Presence: registered code shows online, unknown code does not.
  const h = clientIo(url); await once(h, 'connect');
  h.emit('register_code', { code: 'YAP-HHHH' }); await sleep(100);
  const pres = once(h, 'friends_online');
  h.emit('check_friends', { codes: ['YAP-HHHH', 'YAP-ZZZZ'] });
  assert.deepStrictEqual((await pres).online, ['YAP-HHHH']);
  console.log('✓ friend presence works');
  h.disconnect();

  // Feedback fallback inbox: without Telegram configured, feedback is
  // queued (not silently dropped), readable only with the inbox key,
  // and removable via ack.
  const fb = await (await fetch(url + '/feedback', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ category: 'bug', lang: 'id', text: 'tombol CC susah ditemukan' }),
  })).json();
  assert.deepStrictEqual(fb, { ok: true, queued: true });
  const noKey = await fetch(url + '/feedback/inbox');
  assert.strictEqual(noKey.status, 404, 'inbox must hide without key');
  const wrongKey = await fetch(url + '/feedback/inbox', { headers: { 'x-feedback-key': 'salah-salah-salah-salah' } });
  assert.strictEqual(wrongKey.status, 404, 'inbox must hide with wrong key');
  const inbox = await (await fetch(url + '/feedback/inbox', {
    headers: { 'x-feedback-key': process.env.FEEDBACK_INBOX_KEY },
  })).json();
  assert.strictEqual(inbox.items.length, 1);
  assert.strictEqual(inbox.items[0].category, 'bug');
  assert.strictEqual(inbox.items[0].lang, 'id');
  assert.ok(!('ip' in inbox.items[0]) && !('atMs' in inbox.items[0]), 'inbox item must not expose ip/internal fields');
  const ack = await (await fetch(url + '/feedback/inbox/ack', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-feedback-key': process.env.FEEDBACK_INBOX_KEY },
    body: JSON.stringify({ ids: [inbox.items[0].id] }),
  })).json();
  assert.deepStrictEqual(ack, { ok: true, removed: 1 });
  const inbox2 = await (await fetch(url + '/feedback/inbox', {
    headers: { 'x-feedback-key': process.env.FEEDBACK_INBOX_KEY },
  })).json();
  assert.strictEqual(inbox2.items.length, 0);
  console.log('✓ feedback fallback inbox queues, requires key, and acks');

  // Skip from outside a pairing must not be a free queue entry (it would
  // bypass join rate limits and report cooldowns).
  const sk1 = clientIo(url); await once(sk1, 'connect');
  const sk2 = clientIo(url); await once(sk2, 'connect');
  let skMatched = false;
  sk1.on('matched', () => { skMatched = true; });
  sk2.emit('join_queue', { language: 'sw', region: 'africa', country: 'KE' });
  await sleep(150);
  sk1.emit('skip');
  await sleep(400);
  assert.strictEqual(skMatched, false, 'skip outside a pairing must not match');
  console.log('✓ skip outside pairing does not bypass queue gate');
  [sk1, sk2].forEach((x) => x.disconnect());

  // Cancelled friend invite frees the target for another caller.
  const ci1 = clientIo(url); await once(ci1, 'connect');
  const ci2 = clientIo(url); await once(ci2, 'connect');
  const ci3 = clientIo(url); await once(ci3, 'connect');
  ci2.emit('register_code', { code: 'YAP-CI22' }); await sleep(100);
  ci1.emit('call_friend', { code: 'YAP-CI22' }); await sleep(150);
  ci1.emit('cancel_invite'); await sleep(150);
  const ciInvited = once(ci2, 'friend_invite');
  ci3.emit('call_friend', { code: 'YAP-CI22' });
  await ciInvited;
  console.log('✓ cancelled invite frees the friend');
  [ci1, ci2, ci3].forEach((x) => x.disconnect());

  // Path traversal and encoded traversal are refused.
  for (const path of ['/../server.js', '/%2e%2e/server.js', '/..%2fserver.js']) {
    const r = await fetch(url + path);
    assert.ok(r.status === 403 || r.status === 404, path + ' must not serve files, got ' + r.status);
    assert.ok(!(await r.text()).includes('matchmaking'), path + ' leaked server source');
  }
  console.log('✓ static path traversal refused');

  // About page + locked aggregate stats (no identity stored).
  const about = await fetch(url + '/about');
  assert.strictEqual(about.status, 200);
  assert.ok((await about.text()).includes('peer-to-peer'), 'about must explain privacy honestly');
  await fetch(url + '/stats/event', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({type:'visit'}) });
  await fetch(url + '/stats/event', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({type:'start', country:'ID'}) });
  const locked = await fetch(url + '/stats');
  assert.strictEqual(locked.status, 404, 'stats must be locked without key');
  const statsRes = await fetch(url + '/stats', { headers:{'x-feedback-key': process.env.FEEDBACK_INBOX_KEY} });
  const statsJson = await statsRes.json();
  assert.ok(statsJson.ok && statsJson.stats.visits >= 1 && statsJson.stats.starts >= 1, 'stats counters');
  assert.ok(statsJson.stats.callsConnected >= 1, 'connected calls counted');
  assert.ok(statsJson.stats.topCountries.some((c) => c.country === 'ID'), 'self-declared country counted');
  console.log('✓ about page + locked aggregate stats');

  // Unknown page URLs get the branded, noindex 404 with a way back in;
  // missing assets stay a plain 404.
  const missing = await fetch(url + '/halaman-tidak-ada');
  assert.strictEqual(missing.status, 404);
  const missingBody = await missing.text();
  assert.ok(missingBody.includes('noindex') && missingBody.includes('href="/"'), 'branded 404 links home');
  const missingAsset = await fetch(url + '/tidak-ada.css');
  assert.strictEqual(missingAsset.status, 404);
  assert.ok(!(await missingAsset.text()).includes('<html'), 'asset 404 stays plain');
  console.log('✓ branded 404 for unknown pages');

  [a, b, c, d].forEach((s) => s.disconnect());
  server.close();
  console.log('\nAll tests passed.');
  process.exit(0);
})().catch((err) => {
  console.error('TEST FAILED:', err.message);
  process.exit(1);
});
