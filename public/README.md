# YAP — Anonymous Voice Call

**Two strangers. One voice. No identity.**

YAP matches two strangers at random for a live voice call. No account, no
profile, no recording, no history. Open the website, find a stranger, start
talking.

This repo is the **Phase 1 MVP** plus the first Phase 3 features: landing
page, microphone permission, random 1-to-1 matchmaking, WebRTC voice call,
mute / skip / end / report, online count, 18+ gate, and a mobile-friendly UI.
Users pick a **language** (Bahasa Indonesia, English, 日本語, 한국어, and
more; the UI itself is localized for ID/EN/JA/KO), a preferred **region**
(Global, Asia, Europe, North America, …), and their own **country**. When a
call connects, each side sees the partner's country flag, country, and
language at the top — self-declared, country-level only, never precise
location. There is also an ephemeral **in-call text chat** that disappears
when the call ends. Basic calls are free and never require holding any token.

Matchmaking widens over time so a small user base still finds someone:
0–8s same language + preferred region, 8–18s same language anywhere,
18s+ anyone. The finding screen tells the user when the search expands.

## Run locally

```bash
npm install
npm start
# open http://localhost:3000 in two browser windows (or phone + laptop)
```

Browsers only allow microphone access on **HTTPS** or `localhost`, so local
testing works, and production must be behind HTTPS.

Run the smoke test (matchmaking + signaling + skip):

```bash
npm test
```

## How it works

```
Browser A ──Socket.IO──┐                ┌──Socket.IO── Browser B
                       ▼                ▼
                 Node.js server (matchmaking queue
                 + WebRTC signaling relay only)
Browser A ═══════════ WebRTC audio (P2P / TURN) ═══════════ Browser B
```

- `server.js` — static hosting, matchmaking queue, signaling relay,
  skip/end/report, anti-spam rate limit, report cooldown. In-memory only,
  no database.
- `public/` — the whole frontend (vanilla JS, no build step).
- Audio never touches the server; it flows peer-to-peer via WebRTC, or
  through a TURN relay if you configure one.

### Why WebRTC + Socket.IO instead of LiveKit (for now)?

For 1-to-1 calls, plain WebRTC is the simplest thing that works and keeps
audio off your servers entirely, which fits the privacy story. LiveKit (SFU)
becomes attractive later for group rooms, recording-free moderation tooling,
or more reliable connections at scale — the matchmaking layer here can stay
the same if you swap the media layer.

## Deploy (so strangers can actually meet)

You need any host that runs a long-lived Node process with WebSockets and
HTTPS. Options: Render, Railway, Fly.io, or a small VPS behind Caddy/Nginx.

A `Dockerfile` and `render.yaml` are included. On Render: New → Blueprint →
point at this repo. On Railway/Fly: deploy the Dockerfile and set `PORT`
(they usually inject it automatically).

### TURN server (important for real users)

STUN alone fails for many users behind strict NATs (a lot of mobile
networks), and peer-to-peer connections expose each user's IP address to the
other. For production, configure TURN:

```bash
TURN_URLS=turn:your-turn-host:3478,turns:your-turn-host:5349
TURN_USERNAME=...
TURN_CREDENTIAL=...
ICE_TRANSPORT_POLICY=relay   # forces relay, hides peer IPs
```

Providers: Cloudflare TURN, Twilio Network Traversal, Metered, or self-host
[coturn](https://github.com/coturn/coturn). Note the static credentials in
`/config.json` are visible to visitors — fine for an MVP, but switch to
short-lived ephemeral TURN credentials before scaling.

## Privacy & safety notes

- No accounts, usernames, emails, or phone numbers are collected.
- No call recording, no transcripts, no call history, no database.
- Session state lives in server memory and is deleted when a call ends.
- Reports are counted in memory against a salted hash (never raw IPs);
  3 reports from different people within an hour triggers a 30-minute queue
  cooldown. Nothing about call content is stored.
- Honest limit: hosting/network/TURN providers can process IP addresses and
  connection metadata, and without TURN relay the two peers can see each
  other's IP. The in-app Privacy Policy says this plainly — keep it that way.
- 18+ gate is a checkbox in the MVP; it is not age verification. Before a
  public launch, get proper Terms/Privacy reviewed for your jurisdiction and
  think through moderation, abuse handling, and app-store/payment rules if
  token features are added later.

## Roadmap

- **Phase 1 — MVP** ✅ landing, matchmaking, voice call, mute/skip/end, responsive UI
- **Phase 2 — Privacy & safety**: TURN relay enforced, ephemeral TURN
  credentials, stronger anti-spam/bot checks, report review tooling
- **Phase 3 — Global** 🟡 language + region preference matching, partner
  country flag/language, in-call chat done; better audio quality and
  waiting-room polish still to come
- **Phase 4 — YAP ecosystem**: optional token integration and community
  rewards. Basic calls stay free and never require holding YAP.

## Project structure

```
yap/
├── server.js          # matchmaking + signaling + static hosting
├── public/
│   ├── index.html     # home / finding / call screens + modals
│   ├── styles.css
│   └── app.js         # WebRTC client
├── test/
│   └── matchmaking.test.js
├── Dockerfile
├── render.yaml
└── .env.example
```

**TWO STRANGERS. ONE VOICE. NO IDENTITY. YAP — JUST TALK.**

## Features (2026-12-18)
- 25 languages, RTL, interests matchmaking, friends with codes (shared only after 60s, server-held)
- Auto-translate chat + live captions with translation (CC toggle)
- Icebreakers, topic spinner, would-you-rather, reactions, typing indicator
- Animated 3D particle globe, dark/light, connect sound, PWA installable
- Local-only stats, friend presence dots, volume + mic test, wake lock, ICE restart
- TURN: Cloudflare (`TURN_KEY_ID`/`TURN_KEY_API_TOKEN`) or Metered Open Relay (`METERED_API_KEY`/`METERED_APP`), STUN fallback
