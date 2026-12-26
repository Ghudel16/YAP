'use strict';

/* YAP frontend: random anonymous voice matching over WebRTC.
   Audio flows peer-to-peer (or via TURN relay if configured);
   the server only relays signaling + ephemeral chat, never audio. */

const $ = (id) => document.getElementById(id);
const screens = { home: $('screen-home'), finding: $('screen-finding'), call: $('screen-call'), ended: $('screen-ended') };

// ---------------------------------------------------------------------------
// Data: languages, regions, countries (country is self-declared by the user)
// ---------------------------------------------------------------------------
const LANGUAGE_NAMES = { ar: 'Arabic', bn: 'Bengali', zh: 'Chinese', nl: 'Dutch', en: 'English', tl: 'Filipino', fr: 'French', de: 'German', hi: 'Hindi', id: 'Indonesian', it: 'Italian', ja: 'Japanese', ko: 'Korean', ms: 'Malay', fa: 'Persian', pl: 'Polish', pt: 'Portuguese', ru: 'Russian', es: 'Spanish', sw: 'Swahili', th: 'Thai', tr: 'Turkish', uk: 'Ukrainian', ur: 'Urdu', vi: 'Vietnamese' };
const COUNTRIES = [
  'ID','MY','SG','TH','VN','PH','JP','KR','CN','TW','HK','IN','PK','BD','LK','NP',
  'MM','KH','LA','BN','MN','GB','IE','FR','DE','ES','PT','IT','NL','BE','CH','AT',
  'PL','SE','NO','DK','FI','CZ','GR','RO','UA','RU','HU','US','CA','MX','GT','CU',
  'DO','PA','CR','BR','AR','CL','CO','PE','VE','EC','UY','NG','ZA','KE','GH','EG',
  'MA','DZ','TN','ET','TZ','AO','AU','NZ','FJ','PG','AE','SA','QA','KW','TR',
  'IQ','IR','JO','LB','OM','BH',
];
const REGION_KEYS = ['global','asia','europe','north-america','south-america','africa','oceania','middle-east'];

const I18N = {
  en: {
    skipToContent: "Skip to content",
    pageTitle: "Talk to Strangers — Free Anonymous Random Voice Chat | YAP",
    metaDescription: "Talk to a random stranger by voice — free, anonymous, 18+. No sign-up, account, profile, camera, recording, or download. Encrypted voice. 25 languages.",
    darkTheme: "Dark theme",
    liveCaptions: "Live captions",
    goodCall: "Good call", badCall: "Bad call",
    sendReaction: "Send reaction",
    primaryNav: "Primary",
    footerNav: "Footer",
    footerMoreNav: "More about YAP",
    menuNav: "Menu",
    callControls: "Call controls",
    icebreakersLabel: "Conversation starters",
    reactionsLabel: "Captions and reactions",
    chatLabel: "Chat message",
    partnerTyping: "Partner is typing",
    partnerReaction: "Partner reacted",
    connectionPing: "Connection ping {ms} milliseconds", connectionUnknown: "Connection quality unknown",
    renameFriend: "Rename {code}", saveName: "Save",
    helloBtn: "👋 Hello",
    helloBtnLabel: "Hello",
    fromWhereBtn: "🌍 From where?",
    fromWhereBtnLabel: "From where?",
    hobbiesBtn: "🎉 Hobbies?",
    hobbiesBtnLabel: "Hobbies?",
    topicBtn: "🎲 Topic",
    topicBtnLabel: "Topic",
    wyrBtn: "🃏 Would you rather",
    wyrBtnLabel: "Would you rather",
    partnerVolume: "🔊 Partner volume", partnerVolumeLabel: "Partner volume",
    micTestLabel: "🎙️ Microphone test", micTestText: "Microphone test",
    testMic: "Test mic",
    stopTest: "Stop test",
    micBlocked: "Mic blocked",
    installApp: "📲 Install YAP app", installAppLabel: "Install YAP app",
    statsLine: "🎙️ {calls} calls · {mins} min talked · {countries} countries met",
    tip1: "Tip: pick interests to meet people into the same things.",
    tip2: "Tip: YAP matches first by language, region, and shared interests.",
    tip3: "Tip: optional chat and reactions help when it gets quiet.",
    tip4: "Tip: talk 1 minute to add someone as a friend.",
    tip5: "Tip: 🎲 Topic breaks the ice when it gets quiet.",
    ccHint: "🎙 Live captions on — captions appear here",
    ccUnsupported: "🎙 Live captions aren't supported in this browser — try Chrome or Edge",
    online: 'online', offline: 'offline', eyebrow: 'Two strangers. One voice. No identity.',
    title: 'TALK TO<br />A <span class="accent">STRANGER.</span>',
    sub: 'Open the site. Get matched by language and interests. Start talking.<br />No account. No profile. No camera. No recording.',
    heroTrust: 'Free. Anonymous. No sign-up. No camera. No recording. Encrypted voice. No download. 25 languages. 18+ only. Just your voice.',
    captionTitle: "Different country. Same language. <span class=\"accent\">Same conversation.</span>",
    captionSub: "YAP matches first by language, region, and shared interests — so the conversation starts in a language you share.",
    footerAnonLink: "Anonymous voice chat with strangers", footerHowLink: "How YAP, privacy & safety work",
    menuHowTitle: "How YAP <span class=\"accent\">works</span>", menuSafetyTitle: "Anonymous, with <span class=\"accent\">your hand on the exit.</span>",
    howStep1Title: "1. Open YAP", howStep1Desc: "No sign-up, email, phone number, or profile. Free, right in your browser — nothing to download. Works on phone or computer.", howStep2Title: "2. Press Start Talking", howStep2Desc: "Allow your microphone. Your camera is never asked for. We match you with a stranger who is online now — first by language, region, and shared interests, then wider so you are not waiting forever. Voice uses far less data than video, so ordinary Wi-Fi or mobile data is enough — a weak signal can make the audio drop, though. Your microphone is only asked for after you press Start — never just for opening this page. Silence your notifications before you start — alert sounds carry to the stranger and can cut into the call.", howStep3Title: "3. Just talk", howStep3Desc: "Voice first, with optional chat, reactions, and icebreakers. Skip, end, or report anytime. Headphones help avoid echo and keep people nearby from hearing the stranger. A quiet spot helps your voice come through clearly. Background voices and sounds can give away more than you mean to share. Mute gives you a moment to think before you decide. Decide beforehand how vaguely you'll answer if asked where you live — a country or region is plenty. Say hello when you connect — staying silent is the fastest way to get skipped. React out loud as you listen — they can't see you nod, so a short 'really?' keeps the conversation alive. If you both start talking at once because of the delay, pause and say 'go ahead' — taking turns beats talking over each other. Ask open questions — 'what was that like?' beats yes-or-no — and answer them yourself too, so it feels like a swap, not an interview. Match their energy — joke back if they're joking, and slow down if they're telling you something real. If you mute to deal with noise around you, unmute before you answer — a muted reply sounds like you vanished. If there's a language barrier, slow down and keep sentences short — simple words travel better than fast ones. Don't put the stranger on speaker for friends to listen in, or blast music or TV over them, without asking first. When a good chat has to end, a short 'nice chatting, take care' before you tap End beats vanishing mid-sentence — but if it feels off, just leave; no goodbye is owed. Don't open with flirting or sexual comments — it's the fastest way to get skipped and reported. A few seconds of silence is normal, too — they're probably thinking, not bored, so don't rush to fill every pause. Pick a spot where people nearby won't call out your real name, either — the stranger hears that too.",
    howDiff: "Why YAP is different: no followers, no likes, no profile to perform for. Two strangers, one voice, no identity — and basic calls stay free, never token-gated. <a href=\"/about\">Read how YAP, privacy, and safety work</a>.", howOmegle: "Looking for an Omegle alternative built for voice instead of video? YAP is <a href=\"/anonymous-voice-chat\">anonymous random voice chat</a>: a random voice call with a stranger, without a profile, camera, or sign-up.", howHonest: "Honestly: calls are not recorded and chat is not stored, but no website is traceless. Hosting, network, and TURN providers can process IP and connection metadata, and a direct peer-to-peer call can expose your IP to the other device.",
    safety1Title: "Leave in one tap", safety1Desc: "To report someone, tap Report before Skip or End — reporting ends the call too. Skip or end any call instantly, no explanation needed. Report anyone rude or inappropriate; repeat offenders get limited. If someone seems under 18, leave and report them. If you ever feel genuinely threatened, contact your local authorities. If a call feels off, trust that feeling and leave — you don't need proof. The person you report is not told it was you. If you're tired, drunk, or emotionally raw, wait until you're clearer — it's easier to share too much or miss a warning sign. If a stranger threatens you with a recording, don't pay or send more — leave, report, and contact your local authorities. Removing a friend only clears them from your list — anyone who knows your code can still try to call while YAP is open, so decline anyone you don't want to talk to. If a stranger guilts you or threatens to report you unless you stay, you owe them nothing — leave anyway.", safety2Title: "Keep the anonymity yours", safety2Desc: "Never share your real name, address, city or neighbourhood, school, workplace, social accounts, passwords, or money details with a stranger. Never send money or share verification codes. If someone pushes you to move to another app, leave — that's a warning sign. Don't arrange to meet someone from here in person. Don't click links a stranger sends you. Keep your phone number and email to yourself too. YAP automatically hides links and contact details a stranger sends in chat. Gift-card codes and crypto are money too — never send them to a stranger, however urgent the story sounds. Keep your daily routine private too — when you leave home, where you usually go, or whether you are home alone can piece together who you are. If you want to introduce yourself, use a nickname — never your full name. Never send a photo of yourself, your room, or any document either — a photo can reveal more than you meant and can't be taken back. Never install an app, share your screen, or give remote access because a stranger asks — that's how accounts get taken over. If you ever do meet someone from here anyway, never go alone — choose a busy public place and tell a friend where you'll be. If a stranger asks you to keep your chats secret from people close to you, that's a warning sign — leave. People near you can give you away too — if someone might call your real name, move somewhere quieter before you start. Watch your keyboard's suggestions too — one tap can insert your email or address into the chat, so glance before you send.", safety3Title: "Voice only, 18+ only", safety3Desc: "No camera, no recording, and in-call chat is not stored. YAP is for adults only, so stay careful even when a conversation feels friendly. We can't verify anyone's age. A stranger could still record with another device, so don't say anything you wouldn't want kept. Don't read out sentences or numbers just because a stranger asks — a short clip of your voice can be copied. Agree on a family question only the real you could answer, so a fake emergency call in your voice falls apart. And don't record the stranger yourself without their clear permission — in many places that is illegal, not just rude. <a href=\"/about\">Read the honest privacy and safety details</a>.",
    strangerLeftToast: "Stranger left. Finding someone new…", strangerLeftTitle: "Stranger left the call.", strangerLeftSub: "No hard feelings. Someone new is one tap away.",
    prefLanguage: 'Language', prefRegion: 'Region', prefCountry: 'Your country',
    prefsNote: 'Your partner only sees your country flag and language — never your exact location.',
    start: 'START TALKING', consent: "By tapping Start, you confirm you're 18+ and agree to our",
    terms: 'Terms', and: 'and', privacy: 'Privacy Policy',
    free: 'Free', noSignup: 'No sign-up', voiceOnly: 'Voice + chat', noHistory: 'No history',
    finding: 'FINDING SOMEONE…', cancel: 'CANCEL', connected: 'CONNECTED',
    skip: 'SKIP', endCall: 'END CALL', report: 'REPORT', mute: 'MUTE', unmute: 'UNMUTE',
    hint: 'Say hi. Be kind. Skip anytime.', connecting: 'Connecting…',
    chatNote: 'Chat disappears when the call ends. Nothing is stored.',
    chatPlaceholder: 'Type a message…', send: 'SEND',
    chatEmpty: 'Say hi in chat, too 👋',
    stranger: 'Stranger', privacyShort: 'Privacy', termsShort: 'Terms',
    regions: { global: '🌍 Global', asia: 'Asia', europe: 'Europe', 'north-america': 'North America',
      'south-america': 'South America', africa: 'Africa', oceania: 'Oceania', 'middle-east': 'Middle East' },
    scopeStrict: 'Looking for {lang} speakers in {region}…',
    scopeGlobal: 'Looking for {lang} speakers worldwide…',
    scopeAny: 'Expanding search to any language…',
    micError: 'Microphone access is needed to talk. Please allow it and try again. If you blocked it before, turn the mic on in your browser site settings, then reload. If you opened YAP inside another app like Instagram or TikTok, open globalyap.live in your regular browser instead — in-app browsers often block the microphone.',
    rateLimited: 'Slow down a little — try again in a minute.',
    cooldown: 'You are temporarily paused after multiple reports. Please try again later.',
    disconnected: 'Connection lost. Please try again.',
    reported: 'Thanks for reporting. That call has ended.',
    hiccup: 'Connection hiccup — try Skip if you cannot hear them.',
    settingsTitle: "Settings",
    setMatch: "Matching", setAudio: "Audio",
    interestsLabel: "Interests — meet people who like the same things",
    appearance: "Appearance",
    soundLabel: "Sound when connected",
    friendsLabel: "Friends",
    pickTitle: "Pick your interests",
    footerTag: "YAP · be kind to the person on the other side.",
    rateQ: "How was that call?",
    findAnother: "FIND ANOTHER STRANGER",
    backHome: "Back to home",
    done: "Done",
    faqTitle: "Questions, answered",
    faq1q: "Is YAP free?",
    faq1a: "Yes. Basic calls are free — no card, no payment — and will never require holding any token. There is no time limit on a call — talk as long as you both want.",
    faq2q: "Do I need an account?",
    faq2a: "No. No sign-up, no email, no phone number, no profile, no camera, no download. Open the site and start talking. When you start, your browser asks only for your microphone — you can revoke that permission anytime in your browser site settings.",
    faq3q: "Are calls recorded?",
    faq3a: "No. Calls are not recorded, chat is not stored, and there is no call history. Session data lives only in server memory while you are connected. Voice travels encrypted (WebRTC DTLS-SRTP), so networks in between cannot listen in. YAP cannot stop the other person recording with another device, so don't say anything you wouldn't want kept.",
    faq4q: "What does the other person see?",
    faq4a: "Only the country flag, language, and interests you picked in Settings — never your name or exact location. If you talk for over a minute, your optional friend code is shared so you can add each other. Like any website, hosting and network providers can process IP addresses and connection metadata; our Privacy Policy explains this honestly. They do hear your voice, though — your accent and background sounds can reveal more than you intend, so keep identifying details out of the conversation.",
    faq5q: "Who will I be matched with?",
    faq5a: "A random stranger who is online right now. We first look for your language, region, and shared interests, then widen the search so you are not waiting forever. If nobody is online yet, you stay in line and connect as soon as someone arrives — you can cancel anytime. After a call ends, you will not be matched with that same person again right away. YAP does not use bots or fake online numbers to look busier than it is.",
    faq6q: "What if someone is rude or inappropriate?",
    faq6a: "Tap Report before Skip or End Call — reporting ends the call too, and repeat offenders get limited. You can also skip or end instantly, no explanation needed. YAP is for adults (18+) only, and you should never share personal information. Never send money or share verification codes. The person you report is not told it was you. Once the call ends, that stranger has no way to contact you again — unless you both chose to add each other as friends.",
    footerAbout: "YAP is a free anonymous voice chat with real strangers. No account, no profile, no camera, no recording. Just talk.",
    shareYAP: "Share YAP", shareInvite: "Share invite", shareTitle: "YAP — Talk to a Stranger", shareText: "Two strangers. One voice. No identity. Just talk.", addMeOnYap: "Add me on YAP: {code}", aboutLink: "About YAP", termsOfUse: "Terms of Use",
    pickNote: "We will try to match you with strangers who like the same things. Pick up to five.",
    dark: "🌙 Dark", light: "☀️ Light", soundOn: "🔔 On", soundOnLabel: "On", soundOff: "🔕 Off", soundOffLabel: "Off",
    yourCode: "Your code:", copy: "Copy", copiedMsg: "Copied", copyFailedMsg: "Copy failed", add: "Add",
    friendCodePlaceholder: "Friend code, e.g. YAP-8K2P",
    friendsNote: "Talk with someone for over a minute and you can add each other as friends, then call back whenever they have YAP open. Your code and friend list stay in this browser only. Only share your code with people you want to hear from — anyone who has it can try to call you while YAP is open.",
    reportTitle: "Report this stranger?",
    reportBody: "The call will end. We don't store recordings or transcripts — your report only helps us limit repeat abuse. The person you report is not told it was you.",
    reasonHarassment: "Harassment / abuse", reasonSpam: "Spam / scam",
    reasonSexual: "Unwanted sexual content", reasonOther: "Something else",
    keepTalking: "Keep talking",
    privacyTitle: "Privacy, honestly",
    privacyP1: "YAP does not ask for your name, email, phone number, or profile. Calls are not recorded, in-call chat is not stored, and there is no call history. Session data exists only in server memory while you are connected and is deleted when the call ends. Voice travels encrypted (WebRTC DTLS-SRTP), so networks in between cannot listen in.",
    privacyP2: "Friends are optional: your friend code and friend list are stored only in your own browser. Your code is shared with the other person only after you have talked for over a minute, and the server keeps it in memory only while you have YAP open so a friend can call you back. Anyone who knows your code can try to call you while YAP is open — you can always decline.",
    privacyP3: "The country flag and language your partner sees are the ones you picked yourself — we do not detect or share your precise location. That said, you do not leave no trace at all: our hosting provider, your network, and any TURN relay we use can process IP addresses and connection metadata, as with any website. If a call connects directly (peer-to-peer), the other person's device can see your IP address. We minimize what we collect and never sell data.",
 privacyP4: "Auto-translate and live captions are optional helpers: chat text and caption text may be sent to a translation service, and your browser may use its built-in speech recognition to create captions. Turn captions off anytime with the CC button. We do not store transcripts.",
    termsBody: "YAP is for adults (18+) only. You are matched with strangers at random; we cannot control what they say. Do not share personal information. Harassment, threats, spam, scams, and illegal content are prohibited and may lead to being blocked from the service. Use Skip, End Call, and Report whenever you need them. The service is provided as-is, without guarantees.",
    close: "Close", rateThanks: "Thanks for the feedback.",
    statDuration: "Duration", statCountry: "Country", statLanguage: "Language",
    addFriend: "＋ Add as friend", addFriendLabel: "Add as friend", friendAdded: "✓ Friend added", friendAddedLabel: "Friend added", invalidFriendCode: "That code doesn't look right. Use the format YAP-XXXX.",
    accept: "Accept", decline: "Decline",
    inviteCalling: "{code} is calling you…",
    friendOffline: "Your friend is not online right now. They need YAP open to receive your call.",
    friendBusy: "Your friend is busy right now. Try again in a bit.",
    friendDeclined: "Your friend declined the call.",
    linkCopied: "Link copied: ",
    noFriends: "No friends yet. Talk for over a minute to add one.",
    callBtn: "Call", remove: "Remove", callingFriend: "Calling your friend…",
    you: "You", endedTitle: "Call Ended",
    endedSub: "Thanks for chatting. Ready to meet someone new?",
    interests: { music: "🎵 Music", gaming: "🎮 Gaming", movies: "🎬 Movies", sports: "⚽ Sports", tech: "💻 Tech", travel: "✈️ Travel", food: "🍜 Food", books: "📚 Books", crypto: "🪙 Crypto", life: "💬 Life" },
    feedbackBtn: "💬 Feedback",
    feedbackLabel: "Feedback",
    feedbackNote: "Suggestions, complaints, or bug reports — anonymous, no login. Please don't include personal information.",
    fbSuggestion: "💡 Suggestion",
    fbSuggestionLabel: "Suggestion",
    fbComplaint: "😤 Complaint",
    fbComplaintLabel: "Complaint",
    fbBug: "🐞 Bug",
    fbBugLabel: "Bug",
    fbReport: "🚨 Report",
    fbReportLabel: "Report",
    feedbackPlaceholder: "Write here…",
    feedbackWriteFirst: "Write something first.",
    feedbackSending: "Sending…",
    feedbackSent: "✅ Sent, thank you!",
    feedbackFailed: "⚠️ Couldn't send yet, try again later.",
    privacyP5: "Feedback is optional. If you send it, your message is delivered to the YAP team through Telegram, or held temporarily on the YAP server until we read it and then deleted (it also expires automatically). Please don't include personal information; we don't attach call or chat content to feedback. We count anonymous aggregate usage (visits, starts, connected calls, average duration, self-declared country) in server memory to improve YAP; no identity or raw IP is stored in these statistics.",
  },
  id: {
    skipToContent: "Lewati ke konten",
    pageTitle: "Ngobrol dengan Orang Asing — Chat Suara Anonim Gratis | YAP",
    metaDescription: "Ngobrol suara dengan orang asing acak — gratis, anonim, 18+. Tanpa pendaftaran, akun, profil, kamera, rekaman, atau unduhan. Suara terenkripsi. 25 bahasa.",
    darkTheme: "Tema gelap",
    liveCaptions: "Caption langsung",
    goodCall: "Panggilan bagus", badCall: "Panggilan buruk",
    sendReaction: "Kirim reaksi",
    primaryNav: "Utama",
    footerNav: "Kaki halaman",
    footerMoreNav: "Lainnya tentang YAP",
    menuNav: "Menu",
    callControls: "Kontrol panggilan",
    icebreakersLabel: "Pembuka obrolan",
    reactionsLabel: "Caption dan reaksi",
    chatLabel: "Pesan chat",
    partnerTyping: "Lawan sedang mengetik",
    partnerReaction: "Lawan memberi reaksi",
    connectionPing: "Ping koneksi {ms} milidetik", connectionUnknown: "Kualitas koneksi belum diketahui",
    renameFriend: "Ganti nama {code}", saveName: "Simpan",
    helloBtn: "👋 Halo",
    helloBtnLabel: "Halo",
    fromWhereBtn: "🌍 Dari mana?",
    fromWhereBtnLabel: "Dari mana?",
    hobbiesBtn: "🎉 Hobinya?",
    hobbiesBtnLabel: "Hobinya?",
    topicBtn: "🎲 Topik",
    topicBtnLabel: "Topik",
    wyrBtn: "🃏 Pilih mana",
    wyrBtnLabel: "Pilih mana",
    partnerVolume: "🔊 Volume lawan", partnerVolumeLabel: "Volume lawan",
    micTestLabel: "🎙️ Tes mikrofon", micTestText: "Tes mikrofon",
    testMic: "Tes mic",
    stopTest: "Stop tes",
    micBlocked: "Mic diblokir",
    installApp: "📲 Pasang app YAP", installAppLabel: "Pasang app YAP",
    statsLine: "🎙️ {calls} panggilan · {mins} menit ngobrol · {countries} negara ditemui",
    tip1: "Tips: pilih minat biar ketemu orang yang suka hal yang sama.",
    tip2: "Tips: YAP mencocokkan dulu berdasarkan bahasa, wilayah, dan minat yang sama.",
    tip3: "Tips: chat opsional dan reaksi membantu saat suasana sepi.",
    tip4: "Tips: ngobrol 1 menit untuk menambahkan seseorang jadi teman.",
    tip5: "Tips: 🎲 Topik mencairkan suasana kalau mulai sepi.",
    ccHint: "🎙 Caption langsung aktif — caption muncul di sini",
    ccUnsupported: "🎙 Caption langsung tidak didukung browser ini — coba Chrome atau Edge",
    online: 'online', offline: 'offline', eyebrow: 'Dua orang asing. Satu suara. Tanpa identitas.',
    title: 'NGOBROL DENGAN<br />ORANG ASING.',
    sub: 'Buka situsnya. Dicocokkan berdasarkan bahasa dan minat. Mulai ngobrol.<br />Tanpa akun. Tanpa profil. Tanpa kamera. Tanpa rekaman.',
    heroTrust: 'Gratis. Anonim. Tanpa daftar. Tanpa kamera. Tanpa rekaman. Suara terenkripsi. Tanpa unduh. 25 bahasa. Khusus 18+. Cukup suaramu.',
    captionTitle: "Negara berbeda. Bahasa yang sama. <span class=\"accent\">Obrolan yang sama.</span>",
    captionSub: "YAP mencocokkan dulu berdasarkan bahasa, wilayah, dan minat yang sama — jadi obrolan mulai dalam bahasa yang sama-sama kamu pahami.",
    footerAnonLink: "Chat suara anonim dengan orang asing", footerHowLink: "Cara kerja YAP, privasi & keamanan",
    menuHowTitle: "Bagaimana YAP <span class=\"accent\">bekerja</span>", menuSafetyTitle: "Anonim, dengan <span class=\"accent\">tanganmu di pintu keluar.</span>",
    howStep1Title: "1. Buka YAP", howStep1Desc: "Tanpa daftar, email, nomor HP, atau profil. Gratis, langsung di browser — tanpa unduhan. Bisa di HP atau komputer.", howStep2Title: "2. Tekan Mulai Ngobrol", howStep2Desc: "Izinkan mikrofonmu. Kameramu tidak pernah diminta. Kami mencarikan orang asing yang sedang online — pertama berdasarkan bahasa, wilayah, dan minat yang sama, lalu lebih luas agar kamu tidak menunggu selamanya. Suara memakai data jauh lebih sedikit daripada video, jadi Wi-Fi atau data seluler biasa sudah cukup — tapi sinyal lemah bisa membuat suara putus-putus. Mikrofonmu hanya diminta setelah kamu menekan Mulai — tidak pernah hanya karena membuka halaman ini. Senyapkan notifikasimu sebelum mulai — bunyi peringatan terdengar oleh orang asing itu dan bisa memotong panggilan.", howStep3Title: "3. Langsung ngobrol", howStep3Desc: "Utama suara, dengan chat opsional, reaksi, dan icebreaker. Lewati, akhiri, atau laporkan kapan saja. Headset membantu menghindari gema dan menjaga orang di sekitarmu tidak ikut mendengar lawan bicaramu. Tempat yang tenang membuat suaramu terdengar lebih jelas. Suara orang dan bunyi di sekitarmu bisa membocorkan lebih dari yang ingin kamu bagikan. Bisukan memberi waktu sejenak untuk berpikir sebelum memutuskan. Tentukan sebelumnya seberapa samar jawabanmu kalau ditanya tinggal di mana — negara atau wilayah saja sudah cukup. Sapa duluan saat tersambung — diam saja adalah cara tercepat untuk di-skip. Bereaksilah dengan suara saat mendengarkan — lawan tidak bisa melihat anggukanmu, jadi sahutan singkat seperti 'serius?' membuat obrolan tetap hidup. Kalau kalian mulai bicara bersamaan karena delay, berhenti sejenak dan bilang 'silakan duluan' — bergiliran lebih enak daripada saling menimpa suara. Ajukan pertanyaan terbuka — 'gimana rasanya?' lebih enak daripada ya-atau-tidak — dan jawab juga pertanyaanmu sendiri, supaya terasa saling bertukar cerita, bukan wawancara. Samai energinya — balas bercanda kalau dia bercanda, dan perlambat kalau dia sedang bercerita hal yang serius. Kalau kamu membisukan mic karena suara di sekitarmu, nyalakan lagi sebelum menjawab — jawaban saat mic mati terdengar seperti kamu menghilang. Kalau ada kendala bahasa, pelankan bicaramu dan buat kalimat pendek-pendek — kata sederhana lebih mudah sampai daripada bicara cepat. Jangan menaruh orang asing itu di speaker agar teman-temanmu ikut mendengar, atau memutar musik/TV keras-keras menimpa suaranya, tanpa izin dulu. Kalau obrolan yang enak harus berakhir, ucapan singkat 'senang ngobrol, jaga diri ya' sebelum menekan Akhiri lebih enak daripada menghilang di tengah kalimat — tapi kalau terasa janggal, pergi saja; tidak ada kewajiban berpamitan. Jangan membuka dengan rayuan atau komentar seksual — itu cara tercepat untuk di-skip dan dilaporkan. Diam beberapa detik juga normal — kemungkinan dia sedang berpikir, bukan bosan, jadi jangan buru-buru mengisi setiap jeda. Pilih tempat di mana orang di dekatmu tidak akan memanggil nama aslimu juga — orang asing itu akan mendengarnya juga.",
    howDiff: "Kenapa YAP berbeda: tanpa pengikut, tanpa suka, tanpa profil untuk tampil. Dua orang asing, satu suara, tanpa identitas — dan panggilan dasar tetap gratis, tidak pernah dikunci token. <a href=\"/about\">Baca cara kerja YAP, privasi, dan keamanan</a>.", howOmegle: "Mencari alternatif Omegle yang dibuat untuk suara, bukan video? YAP adalah <a href=\"/anonymous-voice-chat\">chat suara acak anonim</a>: panggilan suara acak dengan orang asing, tanpa profil, kamera, atau daftar.", howHonest: "Jujur saja: panggilan tidak direkam dan chat tidak disimpan, tetapi tidak ada situs yang tanpa jejak. Penyedia hosting, jaringan, dan TURN dapat memproses IP dan metadata koneksi, dan panggilan peer-to-peer langsung dapat mengekspos IP-mu ke perangkat lawan.",
    safety1Title: "Keluar sekali ketuk", safety1Desc: "Untuk melaporkan seseorang, ketuk Lapor sebelum Lewati atau Akhiri — melaporkan juga mengakhiri panggilan. Lewati atau akhiri panggilan apa pun seketika, tanpa perlu penjelasan. Laporkan siapa pun yang kasar atau tidak pantas; pelanggar berulang dibatasi. Jika seseorang tampak di bawah 18 tahun, keluar dan laporkan. Kalau kamu merasa benar-benar terancam, hubungi pihak berwenang setempat. Kalau panggilan terasa janggal, percaya instingmu dan keluar — kamu tidak butuh bukti. Orang yang kamu laporkan tidak diberi tahu bahwa itu kamu. Kalau kamu lelah, mabuk, atau sedang rapuh secara emosi, tunggu sampai pikiranmu lebih jernih — lebih mudah kebablasan berbagi atau melewatkan tanda bahaya. Jika orang asing mengancammu dengan rekaman, jangan membayar atau mengirim apa pun lagi — keluar, laporkan, dan hubungi pihak berwenang setempat. Menghapus teman hanya membersihkannya dari daftarmu — siapa pun yang tahu kodemu tetap bisa mencoba menelepon saat YAP terbuka, jadi tolak siapa pun yang tidak ingin kamu ajak bicara. Kalau orang asing membuatmu merasa bersalah atau mengancam akan melaporkanmu kalau kamu pergi, kamu tidak berutang apa pun padanya — pergi saja.", safety2Title: "Jaga anonimitasmu tetap milikmu", safety2Desc: "Jangan pernah membagikan nama asli, alamat, kota atau lingkungan tempat tinggalmu, sekolah, tempat kerja, akun sosial, kata sandi, atau detail uangmu ke orang asing. Jangan pernah mengirim uang atau membagikan kode verifikasi. Kalau seseorang memaksamu pindah ke aplikasi lain, keluar — itu tanda bahaya. Jangan janjian bertemu langsung dengan orang dari sini. Jangan klik tautan yang dikirim orang asing. Simpan juga nomor HP dan emailmu untuk dirimu sendiri. YAP menyembunyikan otomatis tautan dan detail kontak yang dikirim orang asing di chat. Kode gift card dan kripto juga uang — jangan pernah mengirimnya ke orang asing, seberapa mendesak pun ceritanya. Jaga juga rutinitas harianmu tetap pribadi — kapan kamu keluar rumah, ke mana biasanya kamu pergi, atau apakah kamu sendirian di rumah bisa dirangkai menjadi siapa dirimu. Jika ingin memperkenalkan diri, pakai nama panggilan saja — jangan pernah nama lengkapmu. Jangan pula mengirim foto dirimu, kamarmu, atau dokumen apa pun — foto bisa membocorkan lebih dari yang kamu maksud dan tidak bisa ditarik kembali. Jangan pernah memasang aplikasi, membagikan layar, atau memberi akses jarak jauh karena diminta orang asing — begitu cara akun diambil alih. Kalau kamu tetap bertemu seseorang dari sini, jangan pernah pergi sendirian — pilih tempat umum yang ramai dan beri tahu temanmu di mana kamu berada. Jika orang asing memintamu merahasiakan obrolan kalian dari orang-orang terdekatmu, itu tanda bahaya — keluar. Orang di sekitarmu juga bisa membocorkan identitasmu — kalau ada yang mungkin memanggil nama aslimu, pindah ke tempat yang lebih tenang sebelum mulai. Perhatikan juga saran keyboardmu — sekali ketuk bisa memasukkan email atau alamatmu ke chat, jadi lihat dulu sebelum mengirim.", safety3Title: "Hanya suara, khusus 18+", safety3Desc: "Tanpa kamera, tanpa rekaman, dan chat saat teleponan tidak disimpan. YAP khusus dewasa, jadi tetap hati-hati meski obrolan terasa ramah. Kami tidak bisa memverifikasi umur siapa pun. Orang asing tetap bisa merekam dengan perangkat lain, jadi jangan ucapkan hal yang tidak ingin kamu simpan. Jangan membacakan kalimat atau angka hanya karena diminta orang asing — potongan singkat suaramu bisa ditiru. Sepakati pertanyaan keluarga yang hanya kamu asli yang bisa menjawabnya, agar telepon darurat palsu dengan suaramu langsung ketahuan. Dan jangan merekam orang asing itu sendiri tanpa izin jelasnya — di banyak tempat itu ilegal, bukan sekadar tidak sopan. <a href=\"/about\">Baca detail privasi dan keamanan yang jujur</a>.",
    strangerLeftToast: "Orang asing pergi. Mencari yang baru…", strangerLeftTitle: "Orang asing keluar dari panggilan.", strangerLeftSub: "Tidak apa-apa. Orang baru tinggal satu ketukan.",
    prefLanguage: 'Bahasa', prefRegion: 'Wilayah', prefCountry: 'Negaramu',
    prefsNote: 'Lawan bicaramu hanya melihat bendera negara dan bahasamu — tidak pernah lokasi persismu.',
    start: 'MULAI NGOBROL', consent: 'Dengan mengetuk Mulai, kamu menyatakan berusia 18+ dan menyetujui',
    terms: 'Ketentuan', and: 'dan', privacy: 'Kebijakan Privasi',
    free: 'Gratis', noSignup: 'Tanpa daftar', voiceOnly: 'Suara + chat', noHistory: 'Tanpa riwayat',
    finding: 'MENCARI SESEORANG…', cancel: 'BATAL', connected: 'TERHUBUNG',
    skip: 'LEWATI', endCall: 'AKHIRI', report: 'LAPOR', mute: 'BISU', unmute: 'SUARA',
    hint: 'Sapa dia. Bersikap baik. Lewati kapan saja.', connecting: 'Menghubungkan…',
    chatNote: 'Chat hilang saat panggilan berakhir. Tidak ada yang disimpan.',
    chatPlaceholder: 'Ketik pesan…', send: 'KIRIM',
    chatEmpty: 'Sapa juga lewat chat 👋',
    stranger: 'Orang asing', privacyShort: 'Privasi', termsShort: 'Ketentuan',
    regions: { global: '🌍 Global', asia: 'Asia', europe: 'Eropa', 'north-america': 'Amerika Utara',
      'south-america': 'Amerika Selatan', africa: 'Afrika', oceania: 'Oseania', 'middle-east': 'Timur Tengah' },
    scopeStrict: 'Mencari penutur {lang} di {region}…',
    scopeGlobal: 'Mencari penutur {lang} di seluruh dunia…',
    scopeAny: 'Memperluas pencarian ke bahasa apa pun…',
    micError: 'Akses mikrofon diperlukan untuk ngobrol. Izinkan lalu coba lagi. Kalau sebelumnya kamu blokir, nyalakan mic di pengaturan situs browser lalu muat ulang halaman. Kalau kamu membuka YAP di dalam aplikasi lain seperti Instagram atau TikTok, buka globalyap.live di browser biasa saja — browser di dalam aplikasi sering memblokir mikrofon.',
    rateLimited: 'Pelan-pelan sedikit — coba lagi semenit lagi.',
    cooldown: 'Kamu dijeda sementara setelah beberapa laporan. Coba lagi nanti.',
    disconnected: 'Koneksi terputus. Coba lagi.',
    reported: 'Terima kasih atas laporannya. Panggilan itu sudah berakhir.',
    hiccup: 'Koneksi tersendat — coba Lewati kalau tidak terdengar.',
    settingsTitle: "Pengaturan",
    setMatch: "Pencocokan", setAudio: "Audio",
    interestsLabel: "Minat — temui orang yang suka hal yang sama",
    appearance: "Tampilan",
    soundLabel: "Bunyi saat terhubung",
    friendsLabel: "Teman",
    pickTitle: "Pilih minatmu",
    footerTag: "YAP · bersikap baiklah kepada orang di seberang sana.",
    rateQ: "Gimana panggilan tadi?",
    findAnother: "CARI ORANG ASING LAIN",
    backHome: "Kembali ke beranda",
    done: "Selesai",
    faqTitle: "Pertanyaan, terjawab",
    faq1q: "Apakah YAP gratis?",
    faq1a: "Ya. Panggilan dasar gratis — tanpa kartu, tanpa bayar — dan tidak akan pernah mewajibkan memegang token apa pun. Tidak ada batas waktu panggilan — ngobrol selama kalian berdua mau.",
    faq2q: "Apakah perlu akun?",
    faq2a: "Tidak. Tanpa daftar, tanpa email, tanpa nomor HP, tanpa profil, tanpa kamera, tanpa unduhan. Buka situsnya dan mulai ngobrol. Saat mulai, browsermu hanya meminta izin mikrofon — izin itu bisa kamu cabut kapan saja di pengaturan situs browser.",
    faq3q: "Apakah panggilan direkam?",
    faq3a: "Tidak. Panggilan tidak direkam, chat tidak disimpan, dan tidak ada riwayat panggilan. Data sesi hanya ada di memori server selama kamu terhubung. Suara berjalan terenkripsi (WebRTC DTLS-SRTP), jadi jaringan di tengah tidak bisa ikut mendengarkan. YAP tidak bisa mencegah lawan merekam dengan perangkat lain, jadi jangan ucapkan hal yang tidak ingin kamu simpan.",
    faq4q: "Apa yang dilihat lawan bicara?",
    faq4a: "Hanya bendera negara, bahasa, dan minat yang kamu pilih di Pengaturan — tidak pernah nama atau lokasi persismu. Kalau ngobrol lebih dari semenit, kode teman opsionalmu dibagikan supaya bisa saling menambahkan. Seperti situs apa pun, penyedia hosting dan jaringan dapat memproses alamat IP dan metadata koneksi; Kebijakan Privasi kami menjelaskannya dengan jujur. Tapi mereka mendengar suaramu — aksen dan suara latar bisa mengungkap lebih dari yang kamu maksud, jadi jangan sebut detail yang bisa mengenalimu dalam obrolan.",
    faq5q: "Saya akan dipasangkan dengan siapa?",
    faq5a: "Orang asing acak yang sedang online sekarang. Kami cari dulu bahasa, wilayah, dan minat yang sama, lalu memperluas pencarian supaya kamu tidak menunggu selamanya. Kalau belum ada yang online, kamu tetap antre dan langsung terhubung begitu ada yang datang — bisa batal kapan saja. Setelah panggilan berakhir, kamu tidak akan langsung dipasangkan lagi dengan orang yang sama. YAP tidak memakai bot atau angka online palsu untuk terlihat lebih ramai daripada aslinya.",
    faq6q: "Kalau ada yang kasar atau tidak pantas?",
    faq6a: "Ketuk Lapor sebelum Lewati atau Akhiri — melaporkan juga mengakhiri panggilan, dan pelanggar berulang akan dibatasi. Kamu juga bisa melewati atau mengakhiri seketika, tanpa perlu penjelasan. YAP hanya untuk dewasa (18+), dan jangan pernah bagikan informasi pribadi. Jangan pernah mengirim uang atau membagikan kode verifikasi. Orang yang kamu laporkan tidak diberi tahu bahwa itu kamu. Setelah panggilan berakhir, orang asing itu tidak punya cara menghubungimu lagi — kecuali kalian berdua memilih saling menambahkan sebagai teman.",
    footerAbout: "YAP adalah obrolan suara anonim gratis dengan orang asing sungguhan. Tanpa akun, tanpa profil, tanpa kamera, tanpa rekaman. Ngobrol aja.",
    shareYAP: "Bagikan YAP", shareInvite: "Bagikan undangan", shareTitle: "YAP — Ngobrol dengan Orang Asing", shareText: "Dua orang asing. Satu suara. Tanpa identitas. Langsung ngobrol.", addMeOnYap: "Tambahkan aku di YAP: {code}", aboutLink: "Tentang YAP", termsOfUse: "Ketentuan Penggunaan",
    pickNote: "Kami akan mencarikan orang asing yang suka hal yang sama denganmu. Pilih sampai lima.",
    dark: "🌙 Gelap", light: "☀️ Terang", soundOn: "🔔 Nyala", soundOnLabel: "Nyala", soundOff: "🔕 Mati", soundOffLabel: "Mati",
    yourCode: "Kodemu:", copy: "Salin", copiedMsg: "Tersalin", copyFailedMsg: "Gagal menyalin", add: "Tambah",
    friendCodePlaceholder: "Kode teman, mis. YAP-8K2P",
    friendsNote: "Ngobrol dengan seseorang lebih dari semenit dan kalian bisa saling menambahkan sebagai teman, lalu telepon balik kapan pun dia membuka YAP. Kodemu dan daftar temanmu hanya tersimpan di browser ini. Bagikan kodemu hanya ke orang yang memang ingin kamu dengar kabarnya — siapa pun yang punya kode itu bisa mencoba meneleponmu saat YAP terbuka.",
    reportTitle: "Laporkan orang asing ini?",
    reportBody: "Panggilan akan berakhir. Kami tidak menyimpan rekaman atau transkrip — laporanmu hanya membantu kami membatasi pelanggaran berulang. Orang yang kamu laporkan tidak diberi tahu bahwa itu kamu.",
    reasonHarassment: "Pelecehan / kekerasan", reasonSpam: "Spam / penipuan",
    reasonSexual: "Konten seksual yang tidak diinginkan", reasonOther: "Lainnya",
    keepTalking: "Lanjut ngobrol",
    privacyTitle: "Privasi, dengan jujur",
    privacyP1: "YAP tidak meminta nama, email, nomor HP, atau profilmu. Panggilan tidak direkam, chat selama panggilan tidak disimpan, dan tidak ada riwayat panggilan. Data sesi hanya ada di memori server selama kamu terhubung dan dihapus saat panggilan berakhir. Suara berjalan terenkripsi (WebRTC DTLS-SRTP), jadi jaringan di tengah tidak bisa ikut mendengarkan.",
    privacyP2: "Fitur teman itu opsional: kode teman dan daftar temanmu hanya tersimpan di browsermu sendiri. Kodemu dibagikan ke lawan bicara hanya setelah kalian ngobrol lebih dari semenit, dan server menyimpannya di memori hanya selama kamu membuka YAP supaya teman bisa menelepon balik. Siapa pun yang tahu kodemu bisa mencoba meneleponmu saat YAP terbuka — kamu selalu bisa menolak.",
    privacyP3: "Bendera negara dan bahasa yang dilihat lawan bicaramu adalah pilihanmu sendiri — kami tidak mendeteksi atau membagikan lokasi persismu. Meski begitu, kamu tidak benar-benar tanpa jejak: penyedia hosting kami, jaringanmu, dan relay TURN yang kami pakai dapat memproses alamat IP dan metadata koneksi, seperti situs apa pun. Kalau panggilan terhubung langsung (peer-to-peer), perangkat lawan bicara bisa melihat alamat IP-mu. Kami meminimalkan data yang dikumpulkan dan tidak pernah menjual data.",
 privacyP4: "Auto-translate dan live caption adalah bantuan opsional: teks chat dan caption dapat dikirim ke layanan terjemahan, dan browser-mu dapat memakai pengenal suara bawaannya untuk membuat caption. Matikan caption kapan saja lewat tombol CC. Kami tidak menyimpan transkrip.",
    termsBody: "YAP hanya untuk dewasa (18+). Kamu dipasangkan dengan orang asing secara acak; kami tidak bisa mengendalikan ucapan mereka. Jangan bagikan informasi pribadi. Pelecehan, ancaman, spam, penipuan, dan konten ilegal dilarang dan bisa membuatmu diblokir dari layanan. Gunakan Lewati, Akhiri, dan Laporkan kapan pun perlu. Layanan disediakan apa adanya, tanpa jaminan.",
    close: "Tutup", rateThanks: "Makasih masukannya.",
    statDuration: "Durasi", statCountry: "Negara", statLanguage: "Bahasa",
    addFriend: "＋ Tambah sebagai teman", addFriendLabel: "Tambah sebagai teman", friendAdded: "✓ Teman ditambahkan", friendAddedLabel: "Teman ditambahkan", invalidFriendCode: "Kode itu sepertinya salah. Pakai format YAP-XXXX.",
    accept: "Terima", decline: "Tolak",
    inviteCalling: "{code} sedang meneleponmu…",
    friendOffline: "Temanmu sedang tidak online. Dia harus membuka YAP untuk menerima teleponmu.",
    friendBusy: "Temanmu sedang sibuk. Coba lagi sebentar lagi.",
    friendDeclined: "Temanmu menolak panggilan itu.",
    linkCopied: "Link tersalin: ",
    noFriends: "Belum ada teman. Ngobrol lebih dari semenit untuk menambahkan.",
    callBtn: "Telepon", remove: "Hapus", callingFriend: "Menelepon temanmu…",
    you: "Kamu", endedTitle: "Panggilan Berakhir",
    endedSub: "Makasih sudah ngobrol. Siap ketemu orang baru?",
    interests: { music: "🎵 Musik", gaming: "🎮 Game", movies: "🎬 Film", sports: "⚽ Olahraga", tech: "💻 Teknologi", travel: "✈️ Traveling", food: "🍜 Makanan", books: "📚 Buku", crypto: "🪙 Kripto", life: "💬 Kehidupan" },
    feedbackBtn: "💬 Feedback",
    feedbackLabel: "Feedback",
    feedbackNote: "Saran, keluhan, atau laporan bug — anonim, tanpa login. Jangan sertakan info pribadi ya.",
    fbSuggestion: "💡 Saran",
    fbSuggestionLabel: "Saran",
    fbComplaint: "😤 Keluhan",
    fbComplaintLabel: "Keluhan",
    fbBug: "🐞 Bug",
    fbBugLabel: "Bug",
    fbReport: "🚨 Laporan",
    fbReportLabel: "Laporan",
    feedbackPlaceholder: "Tulis di sini…",
    feedbackWriteFirst: "Tulis dulu ya.",
    feedbackSending: "Mengirim…",
    feedbackSent: "✅ Terkirim, terima kasih!",
    feedbackFailed: "⚠️ Belum bisa terkirim, coba lagi nanti.",
    privacyP5: "Feedback bersifat opsional. Kalau kamu mengirimnya, pesanmu diteruskan ke tim YAP lewat Telegram, atau ditampung sementara di server YAP sampai kami membacanya lalu dihapus (dan kedaluwarsa otomatis). Jangan sertakan info pribadi; kami tidak melampirkan isi panggilan atau chat ke feedback. Kami menghitung penggunaan agregat anonim (kunjungan, mulai ngobrol, panggilan terhubung, durasi rata-rata, negara pilihan sendiri) di memori server untuk memperbaiki YAP; tidak ada identitas atau IP mentah yang disimpan dalam statistik ini.",
  },
  ja: {
    skipToContent: "コンテンツへスキップ",
    pageTitle: "YAP — 知らない人と話そう | 無料の匿名ランダム音声チャット",
    metaDescription: "知らない人と音声で話そう。無料で匿名。登録もアカウントもプロフィールもカメラも録音もダウンロードもなし。25言語。18+.音声は暗号化。",
    darkTheme: "ダークテーマ",
    liveCaptions: "ライブ字幕",
    goodCall: "良い通話", badCall: "悪い通話",
    sendReaction: "リアクションを送信",
    primaryNav: "メイン",
    footerNav: "フッター",
    footerMoreNav: "YAPについてもっと知る",
    menuNav: "メニュー",
    callControls: "通話コントロール",
    icebreakersLabel: "会話のきっかけ",
    reactionsLabel: "字幕とリアクション",
    chatLabel: "チャットメッセージ",
    partnerTyping: "相手が入力中",
    partnerReaction: "相手がリアクションしました",
    connectionPing: "接続のping {ms}ミリ秒", connectionUnknown: "接続品質は不明",
    renameFriend: "{code} の名前を変更", saveName: "保存",
    helloBtn: "👋 こんにちは",
    helloBtnLabel: "こんにちは",
    fromWhereBtn: "🌍 どこから？",
    fromWhereBtnLabel: "どこから？",
    hobbiesBtn: "🎉 趣味は？",
    hobbiesBtnLabel: "趣味は？",
    topicBtn: "🎲 トピック",
    topicBtnLabel: "トピック",
    wyrBtn: "🃏 どっちがいい？",
    wyrBtnLabel: "どっちがいい？",
    partnerVolume: "🔊 相手の音量", partnerVolumeLabel: "相手の音量",
    micTestLabel: "🎙️ マイクテスト", micTestText: "マイクテスト",
    testMic: "マイクをテスト",
    stopTest: "テスト停止",
    micBlocked: "マイクがブロックされました",
    installApp: "📲 YAPアプリをインストール", installAppLabel: "YAPアプリをインストール",
    statsLine: "🎙️ 通話{calls}回 · {mins}分会話 · {countries}か国と出会いました",
    tip1: "ヒント：興味を選ぶと同じ趣味の人と出会えます。",
    tip2: "ヒント：YAPはまず言語・地域・共通の興味でマッチングします。",
    tip3: "ヒント：静かになったら、任意のチャットやリアクションが役立ちます。",
    tip4: "ヒント：1分話すと友だちに追加できます。",
    tip5: "ヒント：🎲 トピックで沈黙を破れます。",
    ccHint: "🎙 ライブ字幕オン — 字幕はここに表示されます",
    ccUnsupported: "🎙 このブラウザはライブ字幕に未対応です — ChromeかEdgeをお試しください",
 privacyP4: "自動翻訳とライブ字幕は任意の補助機能です：チャットと字幕のテキストが翻訳サービスに送信される場合があり、ブラウザの音声認識で字幕が作られる場合があります。CCボタンでいつでも字幕をオフにできます。文字起こしは保存しません。",
    online: 'オンライン', offline: 'オフライン', eyebrow: '二人の他人。一つの声。身元なし。',
    title: '知らない人と<br />話そう。',
    sub: 'サイトを開いて、言語と興味でマッチング。話し始めよう。<br />アカウントなし。プロフィールなし。カメラなし。録音なし。',
    heroTrust: '無料。匿名。登録なし。カメラなし。録音なし。音声は暗号化。ダウンロードなし。25言語。18歳以上のみ。声だけ。',
    captionTitle: "国が違っても。言葉は同じ。 <span class=\"accent\">会話はひとつ。</span>",
    captionSub: "YAPはまず言語・地域・共通の興味でマッチング — お互い分かる言葉で会話が始まります。",
    footerAnonLink: "知らない人との匿名ボイスチャット", footerHowLink: "YAP・プライバシー・安全の仕組み",
    menuHowTitle: "YAPの<span class=\"accent\">仕組み</span>", menuSafetyTitle: "匿名で、<span class=\"accent\">いつでも退出できます。</span>",
    howStep1Title: "1. YAPを開く", howStep1Desc: "登録、メール、電話番号、プロフィールは不要です。 無料で、ブラウザですぐ使えます。ダウンロード不要です。 スマホでもパソコンでも使えます。", howStep2Title: "2. 「話し始める」を押す", howStep2Desc: "マイクを許可してください。カメラの許可を求めることはありません。今オンラインの見知らぬ人とマッチングします — まず言語・地域・共通の興味、次に範囲を広げて長く待たせません。 音声は動画よりはるかに少ないデータしか使わないので、通常のWi-Fiやモバイルデータで十分です。ただし電波が弱いと音声が途切れることがあります。 マイクの許可を求めるのは「話し始める」を押した後だけです。このページを開いただけでは求めません。 始める前に通知を消音にしましょう。通知音は相手にも聞こえ、通話を妨げることがあります。", howStep3Title: "3. あとは話すだけ", howStep3Desc: "音声が中心で、任意のチャット、リアクション、アイスブレーカー付き。いつでもスキップ、終了、報告できます。 ヘッドホンを使うとエコーを防げ、近くの人に相手の声を聞かれずに済みます。 静かな場所だと声がはっきり届きます。周りの人の声や音から、共有するつもりのないことまで伝わることがあります。 ミュートすれば、決める前に少し考える時間ができます。 どこに住んでいるか聞かれたら、どれくらいぼかして答えるか先に決めておこう。国や地域だけで十分。 つながったらまず挨拶しましょう — 黙っていると一番早くスキップされます。 聞いているときは声で反応しましょう。相手にはうなずきが見えないので、「本当に？」のような短い相づちが会話を続けます。 遅延で同時に話し始めてしまったら、一呼吸置いて「どうぞ」と譲りましょう。声を重ねるより、順番に話す方がずっと聞き取りやすいです。 「それ、どんな感じだった？」のような開かれた質問をしましょう。はい・いいえで終わる質問より話が広がります。自分でも答えると、インタビューではなく会話の交換になります。相手の雰囲気に合わせましょう。冗談には冗談で返し、本気の話をしているときはゆっくり聞きましょう。 周りの音のためにミュートしたら、答える前に解除しましょう。ミュートのまま話すと、消えてしまったように聞こえます。 言葉の壁があるときは、ゆっくり短い文で話しましょう。速く話すより、簡単な言葉の方が伝わります。 友だちに聞かせるために相手をスピーカーにしたり、許可なく音楽やテレビを大音量で流して声をかき消したりしないでください。 楽しい会話を終えるときは、「話せてよかった、元気でね」と一言添えてから終了を押す方が、文の途中で消えるよりずっと気持ちがいいです。ただし違和感があれば、そのまま離れて大丈夫。挨拶の義務はありません。 口説き文句や性的なコメントで始めないでください。スキップされ、通報される最速の方法です。 数秒の沈黙も普通です。相手は退屈しているのではなく考えているだけのことが多いので、間を慌てて埋めなくて大丈夫です。 近くの人があなたの本名を呼ばない場所も選びましょう — 相手にも聞こえてしまいます。",
    howDiff: "YAPが違う理由：フォロワーも、いいねも、見せるためのプロフィールもありません。見知らぬ二人、一つの声、身元なし — 基本通話は無料で、トークンで制限されません。<a href=\"/about\">YAP・プライバシー・安全の仕組みを読む</a>。", howOmegle: "動画ではなく音声のために作られたOmegleの代替を探していますか？YAPは<a href=\"/anonymous-voice-chat\">匿名ランダム音声チャット</a>です。プロフィール、カメラ、登録なしで世界中の見知らぬ人と話せます。", howHonest: "正直に言うと、通話は録音されずチャットも保存されませんが、痕跡ゼロのウェブサイトはありません。ホスティング、ネットワーク、TURN提供者はIPや接続メタデータを処理でき、直接のピアツーピア通話では相手の端末にIPが見える場合があります。",
    safety1Title: "ワンタップで退出", safety1Desc: "報告する場合は、スキップや終了の前に「報告」をタップしてください。報告すると通話も終了します。 説明不要で、通話をすぐにスキップまたは終了できます。失礼・不適切な相手は報告してください。繰り返す人は制限されます。相手が18歳未満に見えたら、退出して報告してください。本当に身の危険を感じたら、地元の当局に連絡してください。通話に違和感を覚えたら、その感覚を信じて退出してください。証拠は必要ありません。報告された相手に、あなたが報告したことは伝えられません。 疲れているとき、酔っているとき、気持ちが不安定なときは、落ち着くまで待ってください。話しすぎたり、危険な兆候を見逃したりしやすくなります。見知らぬ人に録音で脅されたら、支払ったり追加で何かを送ったりしないでください。退出して報告し、地元の当局に連絡してください。 友だちを削除しても、自分のリストから消えるだけです。コードを知っている人は、YAPを開いている間はまだ電話をかけてこられます。話したくない相手は拒否してください。 知らない人が罪悪感を抱かせたり、残らなければ通報すると脅したりしても、あなたに借りはありません — そのまま離れてください。", safety2Title: "匿名性は自分のものに", safety2Desc: "本名、住所、住んでいる市や地域、学校、職場、SNSアカウント、パスワード、お金の詳細を見知らぬ人に決して共有しないでください。 お金を送ったり、認証コードを共有したりしないでください。別のアプリへ移るよう迫られたら、退出してください。それは危険信号です。 ここで知り合った人と直接会う約束をしないでください。見知らぬ人が送るリンクをクリックしないでください。 電話番号とメールアドレスも自分だけのものにしてください。 YAPは、相手がチャットで送るリンクや連絡先を自動で隠します。 ギフトカードのコードや暗号資産もお金です。どんなに切迫した話でも、見知らぬ人に送らないでください。 日常の行動パターンも伏せてください。自宅を出る時間、普段行く場所、一人で家にいるかどうかから、あなたが誰か組み立てられてしまいます。 自己紹介するなら、ニックネームだけにしましょう — フルネームは決して教えないでください。 自分や部屋、書類の写真も送らないでください — 写真は思った以上を明かしてしまい、取り戻せません。 見知らぬ人に頼まれてアプリを入れたり、画面を共有したり、遠隔操作を許可したりしないでください — アカウントを乗っ取られる手口です。 それでもここで知り合った人に会う場合は、決して一人で行かず、人の多い公共の場所を選び、友人に居場所を伝えてください。 見知らぬ人に、身近な人には会話を秘密にするよう言われたら、それは危険信号です — 退出してください。 周りの人も手がかりになります。本名で呼ばれる可能性があるなら、始める前に静かな場所へ移動しましょう。 キーボードの候補にも注意しましょう。ワンタップでメールアドレスや住所がチャットに入ってしまうことがあるので、送信前に確認を。", safety3Title: "音声のみ、18歳以上のみ", safety3Desc: "カメラなし、録音なし、通話中チャットは保存されません。YAPは大人専用です。会話が親しげでも注意してください。年齢を確認することはできません。相手が別の機器で録音する可能性はあります。残ってほしくないことは言わないでください。 見知らぬ人に頼まれたからといって、文章や数字を読み上げないでください。短い音声でも声を真似されることがあります。 家族だけが答えられる質問を決めておけば、あなたの声を真似た偽の緊急電話もすぐに見破れます。 そして、相手の明確な許可なく自分で録音しないでください。多くの場所では、失礼なだけでなく違法です。 <a href=\"/about\">正直なプライバシーと安全の詳細を読む</a>。",
    strangerLeftToast: "相手が退出しました。新しい相手を探しています…", strangerLeftTitle: "相手が通話を退出しました。", strangerLeftSub: "大丈夫。次の相手はワンタップです。",
    prefLanguage: '言語', prefRegion: '地域', prefCountry: 'あなたの国',
    prefsNote: '相手に見えるのはあなたの国の旗と言語だけです。正確な場所は表示されません。',
    start: '話し始める', consent: '開始をタップすると、18歳以上であることと以下への同意を確認したことになります：',
    terms: '利用規約', and: 'と', privacy: 'プライバシーポリシー',
    free: '無料', noSignup: '登録不要', voiceOnly: '音声＋チャット', noHistory: '履歴なし',
    finding: '相手を探しています…', cancel: 'キャンセル', connected: '接続中',
    skip: 'スキップ', endCall: '終了', report: '報告', mute: 'ミュート', unmute: '解除',
    hint: '挨拶しよう。優しく。いつでもスキップOK。', connecting: '接続しています…',
    chatNote: 'チャットは通話終了時に消えます。保存されません。',
    chatPlaceholder: 'メッセージを入力…', send: '送信',
    chatEmpty: 'チャットでも挨拶しよう 👋',
    stranger: '知らない人', privacyShort: 'プライバシー', termsShort: '規約',
    regions: { global: '🌍 世界中', asia: 'アジア', europe: 'ヨーロッパ', 'north-america': '北米',
      'south-america': '南米', africa: 'アフリカ', oceania: 'オセアニア', 'middle-east': '中東' },
    scopeStrict: '{region}で{lang}を話す人を探しています…',
    scopeGlobal: '世界中で{lang}を話す人を探しています…',
    scopeAny: '検索をすべての言語に広げています…',
    micError: '話すにはマイクの許可が必要です。許可して再試行してください。 以前にブロックした場合は、ブラウザのサイト設定でマイクをオンにして再読み込みしてください。 InstagramやTikTokなど別のアプリ内でYAPを開いた場合は、通常のブラウザで globalyap.live を開いてください。アプリ内ブラウザはマイクをブロックすることがよくあります。',
    rateLimited: '少しゆっくり — 1分後に再試行してください。',
    cooldown: '複数の報告のため一時停止中です。後でもう一度お試しください。',
    disconnected: '接続が切れました。再試行してください。',
    reported: '報告ありがとうございました。通話は終了しました。',
    hiccup: '接続が不安定です — 聞こえない場合はスキップしてください。',
    settingsTitle: "設定",
    setMatch: "マッチング", setAudio: "オーディオ",
    interestsLabel: "興味 — 同じものが好きな人と出会おう",
    appearance: "外観",
    soundLabel: "接続時のサウンド",
    friendsLabel: "友達",
    pickTitle: "興味を選ぼう",
    footerTag: "YAP · 向こう側の人に優しくしよう。",
    rateQ: "通話はどうでしたか？",
    findAnother: "次の相手を探す",
    backHome: "ホームに戻る",
    done: "完了",
    faqTitle: "よくある質問",
    faq1q: "YAPは無料ですか？",
    faq1a: "はい。基本の通話は無料で、カードも支払いも不要、トークンの保有が必要になることはありません。 通話に時間制限はありません。お互いが望むだけ話せます。",
    faq2q: "アカウントは必要ですか？",
    faq2a: "不要です。登録、メール、電話番号、プロフィール、カメラ、ダウンロードなし。サイトを開いて話し始めましょう。 開始すると、ブラウザはマイクの許可だけを求めます。その許可はブラウザのサイト設定でいつでも取り消せます。",
    faq3q: "通話は録音されますか？",
    faq3a: "いいえ。録音されず、チャットも保存されず、履歴もありません。セッションデータは接続中のみサーバーメモリに存在します。音声は暗号化されて流れます（WebRTC DTLS-SRTP）ため、途中のネットワークが盗み聞きできません。 YAPでは、相手が別の機器で録音することを止められません。残ってほしくないことは言わないでください。",
    faq4q: "相手には何が見えますか？",
    faq4a: "設定で選んだ国の旗、言語、興味だけです。名前や正確な場所は見えません。1分以上話すと、任意の友達コードが共有されます。他のサイト同様、ホスティングやネットワーク事業者はIPアドレス等を処理する場合があります。プライバシーポリシーで正直に説明しています。ただし声は聞こえます。訛りや周囲の音から意図以上に伝わることがあるので、身元が分かる話は避けてください。",
    faq5q: "誰とマッチしますか？",
    faq5a: "今オンラインのランダムな相手です。まず言語・地域・共通の興味で探し、待ち時間が長くならないよう検索を広げます。誰もオンラインでなければ順番待ちのまま、誰か来たらすぐつながります。いつでもキャンセルできます。 通話が終わった直後に、同じ相手と再びマッチングすることはありません。 YAPは、実際より賑わって見せるためのボットや偽のオンライン人数を使いません。",
    faq6q: "失礼な人がいたら？",
    faq6a: "スキップや終了の前に「報告」をタップしてください。報告すると通話も終了し、繰り返す人は制限されます。説明不要で、すぐにスキップまたは終了もできます。YAPは18歳以上専用です。個人情報は共有しないでください。お金を送ったり、認証コードを共有したりしないでください。 報告された相手に、あなたが報告したことは伝えられません。通話が終われば、その相手があなたに再び連絡する方法はありません。お互いに友だちとして追加した場合を除きます。",
    footerAbout: "YAPは、実際の知らない人と話せる無料の匿名ボイスチャットです。アカウントなし、プロフィールなし、カメラなし、録音なし。ただ話そう。",
    shareYAP: "YAPを共有", shareInvite: "招待を共有", shareTitle: "YAP — 知らない人と話そう", shareText: "知らない二人。一つの声。身元なし。ただ話そう。", addMeOnYap: "YAPで友達追加して：{code}", aboutLink: "YAPについて", termsOfUse: "利用規約",
    pickNote: "同じものが好きな相手とマッチするよう努めます。最大5つまで選べます。",
    dark: "🌙 ダーク", light: "☀️ ライト", soundOn: "🔔 オン", soundOnLabel: "オン", soundOff: "🔕 オフ", soundOffLabel: "オフ",
    yourCode: "あなたのコード:", copy: "コピー", copiedMsg: "コピーしました", copyFailedMsg: "コピーに失敗しました", add: "追加",
    friendCodePlaceholder: "友達コード（例: YAP-8K2P）",
    friendsNote: "1分以上話すと互いに友達として追加でき、相手がYAPを開いているときにいつでもかけ直せます。コードと友達リストはこのブラウザだけに保存されます。 コードは、連絡を取りたい相手にだけ教えてください。コードを知っている人は、YAPを開いている間にあなたに電話をかけようとできます。",
    reportTitle: "この相手を報告しますか？",
    reportBody: "通話は終了します。録音や文字起こしは保存しません。報告は繰り返しの悪用を制限するためだけに使われます。報告された相手に、あなたが報告したことは伝えられません。",
    reasonHarassment: "嫌がらせ / 暴言", reasonSpam: "スパム / 詐欺",
    reasonSexual: "望まない性的コンテンツ", reasonOther: "その他",
    keepTalking: "話を続ける",
    privacyTitle: "プライバシーについて、正直に",
    privacyP1: "YAPは名前、メール、電話番号、プロフィールを求めません。通話は録音されず、通話中のチャットも保存されず、履歴もありません。セッションデータは接続中のみサーバーメモリに存在し、通話終了時に削除されます。 音声は暗号化されて流れます（WebRTC DTLS-SRTP）ため、途中のネットワークが盗み聞きできません。",
    privacyP2: "友達機能は任意です。友達コードと友達リストはあなたのブラウザだけに保存されます。コードが相手に共有されるのは1分以上話した後だけで、サーバーはあなたがYAPを開いている間だけメモリに保持し、友達がかけ直せるようにします。コードを知っている人は、YAPを開いている間に電話をかけてくる可能性があります。いつでも拒否できます。",
    privacyP3: "相手に見える国の旗と言語はあなた自身が選んだものです。正確な場所を検出したり共有したりしません。とはいえ、痕跡がまったくないわけではありません。他のサイト同様、ホスティング事業者、あなたのネットワーク、使用するTURNリレーはIPアドレスや接続メタデータを処理する場合があります。直接接続（ピアツーピア）の場合、相手の端末にあなたのIPアドレスが見えることがあります。収集は最小限にし、データを販売することは決してありません。",
    termsBody: "YAPは18歳以上専用です。相手はランダムにマッチし、その発言を管理することはできません。個人情報を共有しないでください。嫌がらせ、脅迫、スパム、詐欺、違法コンテンツは禁止され、サービスからブロックされる場合があります。必要に応じてスキップ、終了、報告を使ってください。サービスは保証なしの現状有姿で提供されます。",
    close: "閉じる", rateThanks: "フィードバックありがとうございます。",
    statDuration: "時間", statCountry: "国", statLanguage: "言語",
    addFriend: "＋ 友達として追加", addFriendLabel: "友達として追加", friendAdded: "✓ 友達に追加しました", friendAddedLabel: "友達に追加しました", invalidFriendCode: "そのコードは正しくないようです。YAP-XXXX の形式で入力してください。",
    accept: "応答", decline: "拒否",
    inviteCalling: "{code} から電話がかかっています…",
    friendOffline: "友達は今オンラインではありません。電話を受けるにはYAPを開いている必要があります。",
    friendBusy: "友達は今話し中です。少ししてから再試行してください。",
    friendDeclined: "友達が通話を拒否しました。",
    linkCopied: "リンクをコピーしました: ",
    noFriends: "まだ友達がいません。1分以上話して追加しましょう。",
    callBtn: "電話", remove: "削除", callingFriend: "友達に電話しています…",
    you: "あなた", endedTitle: "通話終了",
    endedSub: "話してくれてありがとう。次の相手に会う準備はいいですか？",
    interests: { music: "🎵 音楽", gaming: "🎮 ゲーム", movies: "🎬 映画", sports: "⚽ スポーツ", tech: "💻 テクノロジー", travel: "✈️ 旅行", food: "🍜 食べ物", books: "📚 本", crypto: "🪙 暗号資産", life: "💬 日常" },
    feedbackBtn: "💬 フィードバック",
    feedbackLabel: "フィードバック",
    feedbackNote: "提案・苦情・バグ報告 — 匿名、ログイン不要。個人情報は書かないでください。",
    fbSuggestion: "💡 提案",
    fbSuggestionLabel: "提案",
    fbComplaint: "😤 苦情",
    fbComplaintLabel: "苦情",
    fbBug: "🐞 バグ",
    fbBugLabel: "バグ",
    fbReport: "🚨 報告",
    fbReportLabel: "報告",
    feedbackPlaceholder: "ここに書いてください…",
    feedbackWriteFirst: "まず何か書いてください。",
    feedbackSending: "送信中…",
    feedbackSent: "✅ 送信しました。ありがとうございます！",
    feedbackFailed: "⚠️ まだ送信できません。後でもう一度お試しください。",
    privacyP5: "フィードバックは任意です。送信すると、メッセージはTelegramでYAPチームに届くか、私たちが読んで削除するまでYAPサーバーに一時的に保管されます（自動的に期限切れにもなります）。個人情報は書かないでください。通話やチャットの内容は添付されません。 YAPの改善のため、匿名の集計利用状況（訪問、開始、接続した通話、平均時間、自己申告の国）をサーバーメモリで数えます。この統計に身元や生のIPは保存されません。",
  },
  ko: {
    skipToContent: "콘텐츠로 건너뛰기",
    pageTitle: "YAP — 낯선 사람과 대화하기 | 무료 익명 랜덤 음성 채팅",
    metaDescription: "낯선 사람과 음성으로 대화하세요. 무료이고 익명입니다. 가입도, 계정도, 프로필도, 카메라도, 녹음도, 다운로드도 없습니다. 25개 언어. 18+. 음성은 암호화됩니다.",
    darkTheme: "다크 테마",
    liveCaptions: "실시간 자막",
    goodCall: "좋은 통화", badCall: "나쁜 통화",
    sendReaction: "반응 보내기",
    primaryNav: "기본",
    footerNav: "푸터",
    footerMoreNav: "YAP에 대해 더 알아보기",
    menuNav: "메뉴",
    callControls: "통화 컨트롤",
    icebreakersLabel: "대화 시작하기",
    reactionsLabel: "자막 및 반응",
    chatLabel: "채팅 메시지",
    partnerTyping: "상대방이 입력 중",
    partnerReaction: "상대방이 반응했습니다",
    connectionPing: "연결 핑 {ms}밀리초", connectionUnknown: "연결 품질을 알 수 없음",
    renameFriend: "{code} 이름 변경", saveName: "저장",
    helloBtn: "👋 안녕",
    helloBtnLabel: "안녕",
    fromWhereBtn: "🌍 어디서 왔어요?",
    fromWhereBtnLabel: "어디서 왔어요?",
    hobbiesBtn: "🎉 취미는?",
    hobbiesBtnLabel: "취미는?",
    topicBtn: "🎲 주제",
    topicBtnLabel: "주제",
    wyrBtn: "🃏 어느 쪽이 좋아요?",
    wyrBtnLabel: "어느 쪽이 좋아요?",
    partnerVolume: "🔊 상대 볼륨", partnerVolumeLabel: "상대 볼륨",
    micTestLabel: "🎙️ 마이크 테스트", micTestText: "마이크 테스트",
    testMic: "마이크 테스트",
    stopTest: "테스트 중지",
    micBlocked: "마이크 차단됨",
    installApp: "📲 YAP 앱 설치", installAppLabel: "YAP 앱 설치",
    statsLine: "🎙️ 통화 {calls}회 · {mins}분 대화 · {countries}개국 만남",
    tip1: "팁: 관심사를 고르면 같은 취향의 사람을 만나요.",
    tip2: "팁: YAP은 먼저 언어·지역·공통 관심사로 매칭해요.",
    tip3: "팁: 조용해지면 선택 채팅과 반응이 도움이 돼요.",
    tip4: "팁: 1분 대화하면 친구로 추가할 수 있어요.",
    tip5: "팁: 조용해지면 🎲 주제로 분위기를 깨세요.",
    ccHint: "🎙 실시간 자막 켜짐 — 자막이 여기에 표시돼요",
    ccUnsupported: "🎙 이 브라우저는 실시간 자막을 지원하지 않아요 — Chrome이나 Edge를 써 보세요",
 privacyP4: "자동 번역과 실시간 자막은 선택 기능입니다. 채팅과 자막 텍스트가 번역 서비스로 전송될 수 있고, 브라우저의 음성 인식으로 자막이 만들어질 수 있습니다. CC 버튼으로 언제든 자막을 끌 수 있습니다. 대화 기록은 저장하지 않습니다.",
    online: '온라인', offline: '오프라인', eyebrow: '두 명의 낯선 사람. 하나의 목소리. 신원 없음.',
    title: '낯선 사람과<br />이야기하세요.',
    sub: '사이트를 열고, 언어와 관심사로 연결되세요. 대화를 시작하세요.<br />계정 없음. 프로필 없음. 카메라 없음. 녹음 없음.',
    heroTrust: '무료. 익명. 가입 없음. 카메라 없음. 녹음 없음. 음성은 암호화됩니다. 다운로드 없음. 25개 언어. 18세 이상만. 목소리만.',
    captionTitle: "나라가 달라도. 같은 언어. <span class=\"accent\">대화는 하나.</span>",
    captionSub: "YAP은 먼저 언어·지역·공통 관심사로 매칭해요 — 서로 아는 언어로 대화가 시작돼요.",
    footerAnonLink: "낯선 사람과의 익명 음성 채팅", footerHowLink: "YAP·개인정보·안전 작동 방식",
    menuHowTitle: "YAP <span class=\"accent\">작동 방식</span>", menuSafetyTitle: "익명으로, <span class=\"accent\">언제든 나갈 수 있어요.</span>",
    howStep1Title: "1. YAP 열기", howStep1Desc: "가입, 이메일, 전화번호, 프로필이 필요 없어요. 무료이고 브라우저에서 바로 돼요. 다운로드할 게 없어요. 휴대폰이나 컴퓨터에서 돼요.", howStep2Title: "2. 말하기 시작 누르기", howStep2Desc: "마이크를 허용하세요. 카메라는 절대 요청하지 않아요. 지금 온라인인 낯선 사람과 연결해 드려요 — 먼저 언어, 지역, 공통 관심사, 그다음 더 넓게 찾아 오래 기다리지 않게 해요. 음성은 영상보다 데이터를 훨씬 적게 써서 일반 Wi-Fi나 모바일 데이터로 충분해요. 다만 신호가 약하면 소리가 끊길 수 있어요. 마이크 권한은 시작을 누른 뒤에만 요청해요 — 이 페이지를 열었다고 요청하지 않아요. 시작하기 전에 알림을 무음으로 하세요. 알림 소리는 상대에게도 들리고 통화를 방해할 수 있습니다.", howStep3Title: "3. 그냥 대화하세요", howStep3Desc: "음성이 중심이고 선택 채팅, 반응, 아이스브레이커가 있어요. 언제든 건너뛰기, 종료, 신고할 수 있어요. 헤드폰을 쓰면 울림을 줄이고 주변 사람이 상대 목소리를 듣지 않게 할 수 있어요. 조용한 곳이면 목소리가 더 또렷하게 들려요. 주변 사람들의 목소리와 소리가 공유하려던 것보다 더 많은 것을 드러낼 수 있어요. 음소거하면 결정하기 전에 잠시 생각할 시간을 벌 수 있어요. 어디 사는지 물으면 얼마나 모호하게 답할지 미리 정해 두세요. 나라나 지역 정도면 충분해요. 연결되면 먼저 인사하세요 — 가만히 있으면 가장 빨리 건너뛰어져요. 들을 때는 소리 내어 반응하세요. 상대는 고개를 끄덕이는 모습을 볼 수 없으니 '정말요?' 같은 짧은 반응이 대화를 이어 줍니다. 지연 때문에 동시에 말하기 시작하면 잠시 멈추고 '먼저 말씀하세요'라고 양보하세요. 서로 말을 겹치는 것보다 번갈아 말하는 게 훨씬 나아요. '그건 어땠어?'처럼 열린 질문을 해보세요. 예·아니오로 끝나는 질문보다 이야기가 이어집니다. 본인도 함께 답하면 인터뷰가 아니라 서로 주고받는 대화가 됩니다. 상대의 분위기에 맞춰보세요. 농담하면 농담으로 받아주고, 진지한 이야기를 하면 천천히 들어주세요. 주변 소음 때문에 음소거했다면 답하기 전에 음소거를 푸세요. 음소거 상태로 말하면 사라진 것처럼 들려요. 언어 장벽이 있으면 천천히, 짧은 문장으로 말하세요 — 빠르게 말하는 것보다 쉬운 단어가 더 잘 전달돼요. 친구들이 듣도록 상대를 스피커폰으로 틀거나, 허락 없이 음악이나 TV를 크게 틀어 목소리를 덮지 마세요. 좋은 대화가 끝나야 할 때는 문장 중간에 사라지는 것보다 '이야기 즐거웠어요, 잘 지내세요'라고 짧게 인사하고 종료를 누르는 편이 훨씬 낫습니다. 하지만 뭔가 불편하면 그냥 나가세요. 작별 인사는 의무가 아닙니다. 추파나 성적인 말로 시작하지 마세요. 건너뛰어지고 신고당하는 가장 빠른 길입니다. 몇 초간의 침묵도 정상이에요. 상대는 지루한 게 아니라 생각 중일 가능성이 크니, 모든 공백을 서둘러 채우려 하지 마세요. 근처 사람들이 당신의 실명을 부르지 않을 장소도 고르세요 — 상대방도 그 소리를 듣습니다.",
    howDiff: "YAP이 다른 이유: 팔로워도, 좋아요도, 보여줄 프로필도 없어요. 두 낯선 사람, 하나의 목소리, 신원 없음 — 기본 통화는 무료이며 토큰으로 막지 않아요. <a href=\"/about\">YAP, 개인정보, 안전이 어떻게 작동하는지 읽기</a>.", howOmegle: "비디오가 아닌 음성을 위해 만든 Omegle 대안을 찾고 있나요? YAP은 <a href=\"/anonymous-voice-chat\">익명 랜덤 음성 채팅</a>이에요. 프로필, 카메라, 가입 없이 전 세계 낯선 사람과 대화하세요.", howHonest: "솔직히 통화는 녹음되지 않고 채팅도 저장되지 않지만, 흔적이 전혀 없는 웹사이트는 없어요. 호스팅, 네트워크, TURN 제공자는 IP와 연결 메타데이터를 처리할 수 있고, 직접 피어투피어 통화는 상대 기기에 IP가 노출될 수 있어요.",
    safety1Title: "한 번 탭으로 나가기", safety1Desc: "신고하려면 건너뛰기나 종료 전에 신고를 누르세요. 신고하면 통화도 종료돼요. 설명 없이 어떤 통화든 즉시 건너뛰거나 종료하세요. 무례하거나 부적절한 사람은 신고하세요. 반복 위반자는 제한됩니다. 상대가 18세 미만으로 보이면 나가서 신고하세요. 정말 위협을 느낀다면 현지 당국에 연락하세요. 통화가 이상하게 느껴지면 그 느낌을 믿고 나가세요. 증거는 필요 없어요. 신고당한 사람에게는 당신이 신고했다는 사실이 알려지지 않습니다. 피곤하거나, 술에 취했거나, 감정적으로 힘든 상태라면 머리가 맑아질 때까지 기다리세요. 너무 많이 말하거나 경고 신호를 놓치기 쉽습니다. 낯선 사람이 녹음을 빌미로 협박하면 돈을 보내거나 추가로 무언가를 보내지 마세요. 나가서 신고하고 현지 당국에 연락하세요. 친구를 삭제해도 내 목록에서만 지워집니다. 코드를 아는 사람은 YAP이 열려 있는 동안 여전히 전화를 걸 수 있으니, 통화하고 싶지 않은 사람은 거절하세요. 낯선 사람이 죄책감을 주거나, 떠나면 신고하겠다고 협박해도 당신은 빚진 것이 없습니다 — 그냥 떠나세요.", safety2Title: "익명성은 내 것으로 지키세요", safety2Desc: "실명, 주소, 사는 도시나 동네, 학교, 직장, 소셜 계정, 비밀번호, 돈 관련 정보를 낯선 사람에게 절대 공유하지 마세요. 돈을 보내거나 인증 코드를 공유하지 마세요. 다른 앱으로 옮기자고 재촉하면 나가세요. 위험 신호입니다. 여기서 만난 사람과 직접 만나기로 약속하지 마세요. 낯선 사람이 보낸 링크를 클릭하지 마세요. 전화번호와 이메일도 혼자만 알고 계세요. YAP은 상대가 채팅으로 보내는 링크와 연락처를 자동으로 숨깁니다. 기프트카드 코드와 암호화폐도 돈이에요. 아무리 급한 사연이라도 낯선 사람에게 보내지 마세요. 일상 루틴도 비밀로 하세요. 집을 나서는 시간, 평소 가는 곳, 혼자 집에 있는지 여부가 모이면 당신이 누구인지 맞춰질 수 있어요. 자기소개를 하고 싶다면 별명만 사용하세요 — 전체 이름은 절대 알려주지 마세요. 자신이나 방, 어떤 문서의 사진도 보내지 마세요 — 사진은 의도한 것보다 많은 것을 드러낼 수 있고 되돌릴 수 없습니다. 낯선 사람이 시킨다고 앱을 설치하거나 화면을 공유하거나 원격 접속을 허용하지 마세요 — 계정을 빼앗기는 수법입니다. 그래도 여기서 만난 사람을 직접 만나게 된다면 절대 혼자 가지 말고, 사람이 많은 공공장소를 고르고 친구에게 어디에 있을지 알려주세요. 낯선 사람이 가까운 사람들에게 대화를 비밀로 하라고 하면 위험 신호입니다 — 나가세요. 주변 사람도 단서가 될 수 있어요. 누군가 실명을 부를 수 있다면 시작하기 전에 더 조용한 곳으로 옮기세요. 키보드 추천 단어도 조심하세요. 한 번 탭하면 이메일이나 주소가 채팅에 들어갈 수 있으니 보내기 전에 확인하세요.", safety3Title: "음성만, 18세 이상만", safety3Desc: "카메라 없음, 녹음 없음, 통화 중 채팅은 저장되지 않아요. YAP은 성인 전용이니 대화가 친근하게 느껴져도 조심하세요. 누구의 나이도 확인할 수 없어요. 상대가 다른 기기로 녹음할 수도 있으니, 남기고 싶지 않은 말은 하지 마세요. 낯선 사람이 부탁한다고 문장이나 숫자를 읽어 주지 마세요. 짧은 음성만으로도 목소리가 복제될 수 있어요. 진짜 당신만 답할 수 있는 가족 질문을 정해 두면, 당신 목소리를 흉내 낸 가짜 긴급 전화도 바로 들통나요. 그리고 상대의 분명한 허락 없이 직접 녹음하지 마세요. 많은 곳에서는 무례할 뿐 아니라 불법입니다. <a href=\"/about\">솔직한 개인정보 및 안전 세부정보 읽기</a>.",
    strangerLeftToast: "상대방이 나갔어요. 새로운 사람을 찾는 중…", strangerLeftTitle: "상대방이 통화를 나갔어요.", strangerLeftSub: "괜찮아요. 다음 사람은 한 번의 탭으로 만나요.",
    prefLanguage: '언어', prefRegion: '지역', prefCountry: '내 국가',
    prefsNote: '상대에게는 국가 국기와 언어만 보입니다. 정확한 위치는 절대 보이지 않습니다.',
    start: '대화 시작', consent: '시작을 누르면 18세 이상이며 다음에 동의함을 확인합니다:',
    terms: '이용약관', and: '및', privacy: '개인정보 처리방침',
    free: '무료', noSignup: '가입 불필요', voiceOnly: '음성 + 채팅', noHistory: '기록 없음',
    finding: '상대를 찾는 중…', cancel: '취소', connected: '연결됨',
    skip: '건너뛰기', endCall: '종료', report: '신고', mute: '음소거', unmute: '해제',
    hint: '인사해 보세요. 친절하게. 언제든 건너뛸 수 있어요.', connecting: '연결 중…',
    chatNote: '채팅은 통화가 끝나면 사라집니다. 아무것도 저장되지 않습니다.',
    chatPlaceholder: '메시지를 입력하세요…', send: '보내기',
    chatEmpty: '채팅으로도 인사해 보세요 👋',
    stranger: '낯선 사람', privacyShort: '개인정보', termsShort: '약관',
    regions: { global: '🌍 전 세계', asia: '아시아', europe: '유럽', 'north-america': '북미',
      'south-america': '남미', africa: '아프리카', oceania: '오세아니아', 'middle-east': '중동' },
    scopeStrict: '{region}에서 {lang} 사용자를 찾는 중…',
    scopeGlobal: '전 세계에서 {lang} 사용자를 찾는 중…',
    scopeAny: '모든 언어로 검색을 넓히는 중…',
    micError: '대화하려면 마이크 권한이 필요합니다. 허용 후 다시 시도하세요. 이전에 차단했다면 브라우저 사이트 설정에서 마이크를 켠 뒤 새로고침하세요. Instagram이나 TikTok 같은 다른 앱 안에서 YAP을 열었다면 일반 브라우저에서 globalyap.live를 여세요. 앱 내 브라우저는 마이크를 막는 경우가 많습니다.',
    rateLimited: '조금 천천히 — 1분 후 다시 시도하세요.',
    cooldown: '여러 신고로 인해 일시 정지되었습니다. 나중에 다시 시도하세요.',
    disconnected: '연결이 끊겼습니다. 다시 시도하세요.',
    reported: '신고해 주셔서 감사합니다. 통화가 종료되었습니다.',
    hiccup: '연결이 불안정합니다 — 들리지 않으면 건너뛰기를 눌러보세요.',
    settingsTitle: "설정",
    setMatch: "매칭", setAudio: "오디오",
    interestsLabel: "관심사 — 같은 것을 좋아하는 사람을 만나세요",
    appearance: "화면 모드",
    soundLabel: "연결 시 소리",
    friendsLabel: "친구",
    pickTitle: "관심사를 선택하세요",
    footerTag: "YAP · 건너편 사람에게 친절하게 대해주세요.",
    rateQ: "통화는 어땠나요?",
    findAnother: "다른 낯선 사람 찾기",
    backHome: "홈으로 돌아가기",
    done: "완료",
    faqTitle: "자주 묻는 질문",
    faq1q: "YAP은 무료인가요?",
    faq1a: "네. 기본 통화는 무료이며 카드도 결제도 필요 없고 토큰 보유도 필요하지 않습니다. 통화 시간 제한이 없습니다. 두 사람이 원하는 만큼 이야기하세요.",
    faq2q: "계정이 필요한가요?",
    faq2a: "아니요. 가입, 이메일, 전화번호, 프로필, 카메라, 다운로드가 필요 없습니다. 사이트를 열고 바로 대화를 시작하세요. 시작하면 브라우저가 마이크 권한만 요청해요. 그 권한은 브라우저 사이트 설정에서 언제든 취소할 수 있어요.",
    faq3q: "통화가 녹음되나요?",
    faq3a: "아니요. 녹음되지 않고, 채팅도 저장되지 않으며, 통화 기록도 없습니다. 세션 데이터는 연결 중에만 서버 메모리에 있습니다. 음성은 암호화되어 전송되므로(WebRTC DTLS-SRTP) 중간 네트워크가 엿들을 수 없습니다. YAP은 상대가 다른 기기로 녹음하는 것을 막을 수 없으니, 남기고 싶지 않은 말은 하지 마세요.",
    faq4q: "상대에게 무엇이 보이나요?",
    faq4a: "설정에서 선택한 국가 국기, 언어, 관심사만 보입니다. 이름이나 정확한 위치는 보이지 않습니다. 1분 넘게 대화하면 선택적 친구 코드가 공유됩니다. 다른 사이트처럼 호스팅·네트워크 제공자는 IP 주소 등을 처리할 수 있으며, 개인정보 처리방침에 솔직히 설명되어 있습니다. 다만 목소리는 들립니다. 억양과 배경 소리가 의도보다 많은 것을 드러낼 수 있으니, 신원이 드러나는 이야기는 피하세요.",
    faq5q: "누구와 매칭되나요?",
    faq5a: "지금 온라인인 무작위 낯선 사람입니다. 먼저 언어·지역·공통 관심사로 찾고, 오래 기다리지 않도록 검색을 넓힙니다. 아무도 온라인이 아니면 대기 상태로 남아 누군가 오면 바로 연결됩니다. 언제든 취소할 수 있습니다. 통화가 끝난 직후에는 같은 사람과 다시 매칭되지 않습니다. YAP은 실제보다 붐비는 것처럼 보이게 하려고 봇이나 가짜 온라인 숫자를 사용하지 않습니다.",
    faq6q: "무례한 사람이 있으면요?",
    faq6a: "건너뛰기나 종료 전에 신고를 누르세요. 신고하면 통화도 종료되고, 반복 위반자는 제한됩니다. 설명 없이 즉시 건너뛰거나 종료할 수도 있어요. YAP은 성인(18+) 전용이며 개인정보를 공유하지 마세요. 돈을 보내거나 인증 코드를 공유하지 마세요. 신고당한 사람에게는 당신이 신고했다는 사실이 알려지지 않습니다. 통화가 끝나면 그 상대가 다시 연락할 방법은 없습니다. 서로 친구로 추가한 경우만 예외입니다.",
    footerAbout: "YAP은 실제 낯선 사람과 이야기하는 무료 익명 음성 채팅입니다. 계정 없음, 프로필 없음, 카메라 없음, 녹음 없음. 그냥 이야기하세요.",
    shareYAP: "YAP 공유", shareInvite: "초대 공유", shareTitle: "YAP — 낯선 사람과 대화하기", shareText: "낯선 두 사람. 하나의 목소리. 신원 없음. 그냥 대화하세요.", addMeOnYap: "YAP에서 저를 추가하세요: {code}", aboutLink: "YAP 소개", termsOfUse: "이용약관",
    pickNote: "같은 것을 좋아하는 낯선 사람과 매칭해 드릴게요. 최대 다섯 개까지 고르세요.",
    dark: "🌙 다크", light: "☀️ 라이트", soundOn: "🔔 켜짐", soundOnLabel: "켜짐", soundOff: "🔕 꺼짐", soundOffLabel: "꺼짐",
    yourCode: "내 코드:", copy: "복사", copiedMsg: "복사됨", copyFailedMsg: "복사에 실패했습니다", add: "추가",
    friendCodePlaceholder: "친구 코드, 예: YAP-8K2P",
    friendsNote: "누군가와 1분 넘게 이야기하면 서로 친구로 추가할 수 있고, 상대가 YAP을 열어 둘 때 언제든 다시 전화할 수 있어요. 코드와 친구 목록은 이 브라우저에만 저장됩니다. 코드는 연락받고 싶은 사람에게만 알려 주세요. 코드를 아는 사람은 YAP이 열려 있는 동안 당신에게 전화를 걸려고 할 수 있어요.",
    reportTitle: "이 낯선 사람을 신고할까요?",
    reportBody: "통화가 종료됩니다. 녹음이나 기록은 저장하지 않으며, 신고는 반복적인 악용을 제한하는 데만 사용됩니다. 신고당한 사람에게는 당신이 신고했다는 사실이 알려지지 않습니다.",
    reasonHarassment: "괴롭힘 / 폭언", reasonSpam: "스팸 / 사기",
    reasonSexual: "원치 않는 성적 콘텐츠", reasonOther: "기타",
    keepTalking: "계속 이야기하기",
    privacyTitle: "개인정보, 솔직하게",
    privacyP1: "YAP은 이름, 이메일, 전화번호, 프로필을 묻지 않습니다. 통화는 녹음되지 않고, 통화 중 채팅도 저장되지 않으며, 통화 기록도 없습니다. 세션 데이터는 연결 중에만 서버 메모리에 존재하고 통화가 끝나면 삭제됩니다. 음성은 암호화되어 전송되므로(WebRTC DTLS-SRTP) 중간 네트워크가 엿들을 수 없습니다.",
    privacyP2: "친구 기능은 선택 사항입니다. 친구 코드와 친구 목록은 본인 브라우저에만 저장됩니다. 코드는 1분 넘게 이야기한 뒤에만 상대에게 공유되며, 서버는 YAP을 열어 둔 동안에만 메모리에 보관해 친구가 다시 전화할 수 있게 합니다. 코드를 아는 사람은 YAP이 열려 있는 동안 전화를 시도할 수 있으며, 언제든 거절할 수 있습니다.",
    privacyP3: "상대에게 보이는 국가 국기와 언어는 직접 고른 것입니다. 정확한 위치를 감지하거나 공유하지 않습니다. 그래도 흔적이 전혀 없는 것은 아닙니다. 다른 사이트처럼 호스팅 제공자, 사용 중인 네트워크, TURN 릴레이는 IP 주소와 연결 메타데이터를 처리할 수 있습니다. 직접 연결(피어 투 피어)인 경우 상대 기기에서 IP 주소가 보일 수 있습니다. 수집은 최소화하며 데이터를 절대 판매하지 않습니다.",
    termsBody: "YAP은 성인(18+) 전용입니다. 낯선 사람과 무작위로 매칭되며, 상대의 발언을 통제할 수 없습니다. 개인정보를 공유하지 마세요. 괴롭힘, 협박, 스팸, 사기, 불법 콘텐츠는 금지되며 서비스 이용이 차단될 수 있습니다. 필요할 때 건너뛰기, 종료, 신고를 사용하세요. 서비스는 보증 없이 있는 그대로 제공됩니다.",
    close: "닫기", rateThanks: "피드백 감사합니다.",
    statDuration: "시간", statCountry: "국가", statLanguage: "언어",
    addFriend: "＋ 친구로 추가", addFriendLabel: "친구로 추가", friendAdded: "✓ 친구 추가됨", friendAddedLabel: "친구 추가됨", invalidFriendCode: "그 코드는 올바르지 않은 것 같아요. YAP-XXXX 형식으로 입력하세요.",
    accept: "받기", decline: "거절",
    inviteCalling: "{code}님이 전화 중이에요…",
    friendOffline: "친구가 지금 온라인이 아니에요. 전화를 받으려면 YAP을 열어 두어야 해요.",
    friendBusy: "친구가 지금 통화 중이에요. 잠시 후 다시 시도하세요.",
    friendDeclined: "친구가 전화를 거절했어요.",
    linkCopied: "링크가 복사됐어요: ",
    noFriends: "아직 친구가 없어요. 1분 넘게 이야기해서 추가해 보세요.",
    callBtn: "전화", remove: "삭제", callingFriend: "친구에게 전화 중…",
    you: "나", endedTitle: "통화 종료",
    endedSub: "이야기해 줘서 고마워요. 새로운 사람을 만날 준비됐나요?",
    interests: { music: "🎵 음악", gaming: "🎮 게임", movies: "🎬 영화", sports: "⚽ 스포츠", tech: "💻 기술", travel: "✈️ 여행", food: "🍜 음식", books: "📚 책", crypto: "🪙 크립토", life: "💬 일상" },
    feedbackBtn: "💬 피드백",
    feedbackLabel: "피드백",
    feedbackNote: "제안, 불만, 버그 신고 — 익명, 로그인 없음. 개인정보는 적지 마세요.",
    fbSuggestion: "💡 제안",
    fbSuggestionLabel: "제안",
    fbComplaint: "😤 불만",
    fbComplaintLabel: "불만",
    fbBug: "🐞 버그",
    fbBugLabel: "버그",
    fbReport: "🚨 신고",
    fbReportLabel: "신고",
    feedbackPlaceholder: "여기에 적어 주세요…",
    feedbackWriteFirst: "먼저 내용을 적어 주세요.",
    feedbackSending: "보내는 중…",
    feedbackSent: "✅ 전송됐어요. 감사합니다!",
    feedbackFailed: "⚠️ 아직 보낼 수 없어요. 나중에 다시 시도해 주세요.",
    privacyP5: "피드백은 선택 사항입니다. 보내면 메시지가 Telegram으로 YAP 팀에 전달되거나, 저희가 읽고 삭제할 때까지 YAP 서버에 임시로 보관됩니다(자동으로 만료되기도 합니다). 개인정보는 적지 마세요. 통화나 채팅 내용은 첨부되지 않습니다. YAP 개선을 위해 익명 집계 사용량(방문, 시작, 연결된 통화, 평균 시간, 직접 선택한 국가)을 서버 메모리에 집계합니다. 이 통계에는 신원이나 원본 IP가 저장되지 않습니다.",
  },
  ru: {
    skipToContent: "Перейти к содержимому",
    pageTitle: "YAP — Поговори с незнакомцем | Бесплатный анонимный случайный голосовой чат",
    metaDescription: "Поговори голосом со случайным незнакомцем — бесплатно и анонимно. Без регистрации, аккаунта, профиля, камеры, записи и загрузки. 25 языков. 18+. Голос зашифрован.",
    darkTheme: "Тёмная тема",
    liveCaptions: "Живые субтитры",
    goodCall: "Хороший звонок", badCall: "Плохой звонок",
    sendReaction: "Отправить реакцию",
    primaryNav: "Основная",
    footerNav: "Подвал",
    footerMoreNav: "Подробнее о YAP",
    menuNav: "Меню",
    callControls: "Элементы управления звонком",
    icebreakersLabel: "Темы для разговора",
    reactionsLabel: "Субтитры и реакции",
    chatLabel: "Сообщение чата",
    partnerTyping: "Собеседник печатает",
    partnerReaction: "Собеседник отреагировал",
    connectionPing: "Пинг соединения {ms} миллисекунд", connectionUnknown: "Качество соединения неизвестно",
    renameFriend: "Переименовать {code}", saveName: "Сохранить",
    helloBtn: "👋 Привет",
    helloBtnLabel: "Привет",
    fromWhereBtn: "🌍 Откуда ты?",
    fromWhereBtnLabel: "Откуда ты?",
    hobbiesBtn: "🎉 Хобби?",
    hobbiesBtnLabel: "Хобби?",
    topicBtn: "🎲 Тема",
    topicBtnLabel: "Тема",
    wyrBtn: "🃏 Что выберешь?",
    wyrBtnLabel: "Что выберешь?",
    partnerVolume: "🔊 Громкость собеседника", partnerVolumeLabel: "Громкость собеседника",
    micTestLabel: "🎙️ Проверка микрофона", micTestText: "Проверка микрофона",
    testMic: "Проверить микрофон",
    stopTest: "Остановить проверку",
    micBlocked: "Микрофон заблокирован",
    installApp: "📲 Установить приложение YAP", installAppLabel: "Установить приложение YAP",
    statsLine: "🎙️ Звонков: {calls} · минут разговора: {mins} · стран встречено: {countries}",
    tip1: "Совет: выберите интересы, чтобы встречать людей с теми же увлечениями.",
    tip2: "Совет: YAP сначала подбирает по языку, региону и общим интересам.",
    tip3: "Совет: необязательный чат и реакции помогут, когда станет тихо.",
    tip4: "Совет: поговорите 1 минуту, чтобы добавить человека в друзья.",
    tip5: "Совет: 🎲 Тема разрядит тишину.",
    ccHint: "🎙 Субтитры включены — субтитры появятся здесь",
    ccUnsupported: "🎙 Субтитры не поддерживаются в этом браузере — попробуйте Chrome или Edge",
 privacyP4: "Автоперевод и живые субтитры — необязательные помощники: текст чата и субтитров может отправляться в сервис перевода, а браузер может использовать встроенное распознавание речи для создания субтитров. Отключите субтитры в любой момент кнопкой CC. Мы не храним расшифровки.",
    consent: "Нажимая «Начать», ты подтверждаешь, что тебе 18+, и соглашаешься с", terms: "Условиями", and: "и", privacy: "Политикой конфиденциальности",
    online: "онлайн", offline: 'офлайн',
    eyebrow: "Два незнакомца. Один голос. Без личности.",
    title: "ПОГОВОРИ С<br />НЕЗНАКОМЦЕМ.",
    sub: "Открой сайт. Подбор по языку и интересам. Начни говорить.<br />Без аккаунта. Без профиля. Без камеры. Без записи.",
    heroTrust: 'Бесплатно. Анонимно. Без регистрации. Без камеры. Без записи. Голос зашифрован. Без загрузок. 25 языков. Только 18+. Только твой голос.',
    captionTitle: "Разные страны. Один язык. <span class=\"accent\">Один разговор.</span>",
    captionSub: "YAP сначала подбирает по языку, региону и общим интересам — разговор начинается на понятном обоим языке.",
    footerAnonLink: "Анонимный голосовой чат с незнакомцами", footerHowLink: "Как работают YAP, приватность и безопасность",
    menuHowTitle: "Как <span class=\"accent\">работает YAP</span>", menuSafetyTitle: "Анонимно, <span class=\"accent\">выход всегда под рукой.</span>",
    howStep1Title: "1. Откройте YAP", howStep1Desc: "Без регистрации, почты, номера телефона и профиля. Бесплатно, прямо в браузере — скачивать ничего не нужно. Работает на телефоне и компьютере.", howStep2Title: "2. Нажмите «Начать разговор»", howStep2Desc: "Разрешите микрофон. Доступ к камере никогда не запрашивается. Мы подберём незнакомца, который сейчас онлайн, — сначала по языку, региону и общим интересам, затем шире, чтобы не ждать вечно. Голос расходует гораздо меньше трафика, чем видео, поэтому обычного Wi-Fi или мобильного интернета достаточно — но слабый сигнал может прерывать звук. Доступ к микрофону запрашивается только после нажатия «Начать» — никогда просто за открытие этой страницы. Отключите уведомления перед началом — звуки оповещений слышны собеседнику и могут прерывать разговор.", howStep3Title: "3. Просто говорите", howStep3Desc: "Голос в первую очередь, плюс необязательный чат, реакции и айсбрейкеры. Пропускайте, завершайте или жалуйтесь в любой момент. Наушники помогают избежать эха и не дают людям рядом услышать собеседника. Тихое место поможет вашему голосу звучать чётче. Голоса и звуки вокруг могут выдать больше, чем вы собирались рассказать. Отключение микрофона даёт минуту подумать, прежде чем решать. Заранее реши, насколько расплывчато отвечать, если спросят, где ты живёшь, — страны или региона вполне достаточно. Поздоровайтесь при подключении — молчание быстрее всего приводит к пропуску. Реагируйте вслух, пока слушаете, — собеседник не видит, как вы киваете, поэтому короткое «правда?» поддерживает разговор. Если из-за задержки вы начали говорить одновременно, остановитесь и скажите «пожалуйста, продолжайте» — говорить по очереди лучше, чем перебивать друг друга. Задавай открытые вопросы — «и как это было?» лучше, чем да-или-нет, — и сам отвечай на них тоже, чтобы это был обмен, а не интервью. Подстраивайся под собеседника: на шутку отвечай шуткой, а если он рассказывает что-то настоящее — замедлись и слушай. Если вы отключили микрофон из-за шума вокруг, включите его перед ответом — ответ с выключенным микрофоном звучит так, будто вы исчезли. Если есть языковой барьер, говорите медленнее и короткими предложениями — простые слова доходят лучше, чем быстрая речь. Не включайте собеседника на громкую связь, чтобы слушали друзья, и не заглушайте его громкой музыкой или телевизором без разрешения. Когда хороший разговор нужно завершить, короткое «было приятно поболтать, береги себя» перед нажатием «Завершить» лучше, чем исчезнуть на полуслове, — но если что-то не так, просто уходите: прощаться вы не обязаны. Не начинайте с флирта или сексуальных комментариев — это самый быстрый способ получить пропуск и жалобу. Несколько секунд тишины — это тоже нормально: собеседник, скорее всего, думает, а не скучает, поэтому не спешите заполнять каждую паузу. Также выбирайте место, где люди рядом не будут называть ваше настоящее имя, — незнакомец это тоже услышит.",
    howDiff: "Чем YAP отличается: никаких подписчиков, лайков и профиля напоказ. Два незнакомца, один голос, никакой личности — а базовые звонки бесплатны и никогда не закрыты токеном. <a href=\"/about\">Читать, как работают YAP, приватность и безопасность</a>.", howOmegle: "Ищете альтернативу Omegle, созданную для голоса, а не видео? YAP — это <a href=\"/anonymous-voice-chat\">анонимный случайный голосовой чат</a>: говорите с незнакомцами по всему миру без профиля, камеры и регистрации.", howHonest: "Честно: звонки не записываются, а чат не сохраняется, но ни один сайт не бывает без следов. Хостинг, сеть и провайдеры TURN могут обрабатывать IP и метаданные соединения, а прямой звонок peer-to-peer может показать ваш IP другому устройству.",
    safety1Title: "Выход в одно касание", safety1Desc: "Чтобы пожаловаться, нажмите «Жалоба» до «Пропустить» или завершения — жалоба тоже завершает звонок. Пропускайте или завершайте любой звонок мгновенно, без объяснений. Жалуйтесь на грубых или неуместных людей; повторных нарушителей ограничивают. Если собеседник кажется младше 18 лет, выйдите и пожалуйтесь на него. Если вы почувствуете настоящую угрозу, обратитесь в местные органы власти. Если звонок кажется странным, доверьтесь этому чувству и уходите — доказательства не нужны. Человеку, на которого вы пожаловались, не сообщают, что это были вы. Если вы устали, пьяны или эмоционально уязвимы, подождите, пока голова не прояснится, — так легче сказать лишнее или пропустить тревожный знак. Если незнакомец угрожает вам записью, не платите и не отправляйте ничего ещё — выйдите, пожалуйтесь и обратитесь в местные органы власти. Удаление друга убирает его только из вашего списка — любой, кто знает ваш код, всё ещё может позвонить, пока YAP открыт, поэтому отклоняйте тех, с кем не хотите говорить. Если незнакомец давит на чувство вины или угрожает пожаловаться, если вы уйдёте, вы ему ничего не должны — уходите всё равно.", safety2Title: "Сохраняйте анонимность своей", safety2Desc: "Никогда не сообщайте незнакомцу настоящее имя, адрес, город или район, школу, место работы, соцсети, пароли или денежные детали. Никогда не отправляйте деньги и не сообщайте коды подтверждения. Если вас уговаривают перейти в другое приложение, уходите — это тревожный знак. Не договаривайтесь о личной встрече с человеком отсюда. Не переходите по ссылкам, которые присылает незнакомец. Номер телефона и электронную почту тоже держите при себе. YAP автоматически скрывает ссылки и контактные данные, которые незнакомец присылает в чате. Коды подарочных карт и криптовалюта — тоже деньги: никогда не отправляйте их незнакомцу, какой бы срочной ни была история. Держите в тайне и свой распорядок дня: когда вы уходите из дома, куда обычно ходите и одни ли вы дома — из этого можно собрать, кто вы. Если хотите представиться, используйте только прозвище — никогда не называйте полное имя. Не отправляйте также фото себя, своей комнаты или любых документов — фото может выдать больше, чем вы хотели, и его нельзя вернуть. Никогда не устанавливайте приложение, не делитесь экраном и не давайте удалённый доступ по просьбе незнакомца — так угоняют аккаунты. Если вы всё же решите встретиться с кем-то отсюда, никогда не идите в одиночку — выберите людное общественное место и скажите другу, где будете. Если незнакомец просит держать ваши разговоры в тайне от близких, это тревожный знак — уходите. Люди рядом тоже могут вас выдать: если кто-то может позвать вас по настоящему имени, перейдите в более тихое место перед началом. Следите и за подсказками клавиатуры: одно касание может вставить вашу почту или адрес в чат, поэтому проверяйте перед отправкой.", safety3Title: "Только голос, только 18+", safety3Desc: "Без камеры, без записи, чат во время звонка не сохраняется. YAP только для взрослых, поэтому будьте осторожны, даже если разговор кажется дружелюбным. Мы не можем проверить ничей возраст. Незнакомец всё равно может записать разговор на другое устройство, поэтому не говорите того, что не хотели бы сохранить. Не читайте вслух предложения или числа по просьбе незнакомца — короткий фрагмент вашего голоса можно скопировать. Договоритесь о семейном вопросе, на который ответите только настоящий вы, — тогда фальшивый тревожный звонок вашим голосом сразу развалится. И не записывайте незнакомца сами без его явного разрешения — во многих местах это незаконно, а не просто невежливо. <a href=\"/about\">Читать честные детали о приватности и безопасности</a>.",
    strangerLeftToast: "Собеседник ушёл. Ищем нового…", strangerLeftTitle: "Собеседник покинул звонок.", strangerLeftSub: "Ничего страшного. Новый собеседник — в одно касание.",
    prefLanguage: "Язык",
    prefRegion: "Регион",
    prefCountry: "Твоя страна",
    start: "НАЧАТЬ РАЗГОВОР",
    finding: "ИЩЕМ КОГО-НИБУДЬ…",
    cancel: "ОТМЕНА",
    connected: "ПОДКЛЮЧЕНО",
    skip: "ПРОПУСТИТЬ",
    endCall: "ЗАВЕРШИТЬ",
    report: "ЖАЛОБА",
    mute: "ВЫКЛ. МИК",
    unmute: "ВКЛ. МИК",
    hint: "Поздоровайся. Будь добр. Пропускай в любой момент.",
    connecting: "Подключение…",
    chatPlaceholder: "Напиши сообщение…",
    send: "ОТПРАВИТЬ",
    stranger: "Незнакомец",
    settingsTitle: "Настройки",
    setMatch: "Подбор", setAudio: "Аудио",
    pickTitle: "Выбери интересы",
    done: "Готово",
    faqTitle: "Вопросы и ответы",
    faq1q: "YAP бесплатный?",
    faq1a: "Да. Базовые звонки бесплатны — без карты и оплаты — и никогда не потребуют токенов. Ограничения по времени звонка нет — общайтесь столько, сколько хотите оба.",
    faq2q: "Нужен ли аккаунт?",
    faq2a: "Нет. Без регистрации, почты, телефона, профиля, камеры и загрузок. Открой сайт и говори. При старте браузер попросит только микрофон — это разрешение можно в любой момент отозвать в настройках сайта в браузере.",
    faq3q: "Звонки записываются?",
    faq3a: "Нет. Звонки не записываются, чат не сохраняется, истории нет. Данные сессии хранятся только в памяти сервера, пока вы подключены. Голос идёт в зашифрованном виде (WebRTC DTLS-SRTP), поэтому сеть посередине не может подслушать. YAP не может помешать собеседнику записать разговор на другое устройство, поэтому не говорите того, что не хотели бы сохранить.",
    faq4q: "Что видит собеседник?",
    faq4a: "Только флаг страны, язык и выбранные интересы — никогда имя или точное место. Если поговорите дольше минуты, будет показан твой необязательный код друга. Как и любой сайт, хостинг и сетевые провайдеры могут обрабатывать IP-адреса; наша Политика конфиденциальности честно это объясняет. Но твой голос слышно: акцент и фоновые звуки могут выдать больше, чем ты хочешь, поэтому не упоминай детали, по которым тебя можно узнать.",
    faq5q: "С кем меня соединят?",
    faq5a: "Со случайным незнакомцем онлайн. Сначала ищем по языку, региону и общим интересам, затем расширяем поиск. Если никого онлайн ещё нет, вы остаётесь в очереди и подключитесь, как только кто-то появится, — отменить можно в любой момент. Сразу после завершения звонка вас не соединят снова с тем же человеком. YAP не использует ботов или поддельные цифры онлайна, чтобы казаться оживлённее, чем есть.",
    faq6q: "Если кто-то груб?",
    faq6a: "Нажмите «Жалоба» до «Пропустить» или завершения — жалоба тоже завершает звонок, а нарушителей-рецидивистов ограничивают. Можно также сразу пропустить или завершить, без объяснений. YAP только для взрослых (18+). Никогда не делитесь личной информацией. Никогда не отправляйте деньги и не сообщайте коды подтверждения. Человеку, на которого вы пожаловались, не сообщают, что это были вы. Когда звонок заканчивается, у этого незнакомца нет способа связаться с вами снова — если только вы оба не решили добавить друг друга в друзья.",
    appearance: "Оформление",
    soundLabel: "Звук при подключении",
    friendsLabel: "Друзья",
    interestsLabel: "Интересы — встречай людей с похожими вкусами",
    findAnother: "НАЙТИ ДРУГОГО",
    backHome: "На главную",
    rateQ: "Как прошёл звонок?",
    prefsNote: "Собеседник видит только флаг твоей страны и язык — никогда твоё точное местоположение.",
    free: "Бесплатно",
    noSignup: "Без регистрации",
    voiceOnly: "Голос + чат",
    noHistory: "Без истории",
    chatNote: "Чат исчезает, когда звонок заканчивается. Ничего не сохраняется.",
    chatEmpty: "Поздоровайся и в чате 👋",
    privacyShort: "Конфиденциальность",
    termsShort: "Условия",
    scopeStrict: "Ищем собеседников на языке {lang} в регионе: {region}…",
    scopeGlobal: "Ищем собеседников на языке {lang} по всему миру…",
    scopeAny: "Расширяем поиск на любой язык…",
    micError: "Чтобы говорить, нужен доступ к микрофону. Разреши его и попробуй снова. Если ты блокировал его раньше, включи микрофон в настройках сайта в браузере и перезагрузи страницу. Если ты открыл YAP внутри другого приложения, например Instagram или TikTok, открой globalyap.live в обычном браузере — встроенные браузеры часто блокируют микрофон.",
    rateLimited: "Чуть помедленнее — попробуй снова через минуту.",
    cooldown: "Тебя временно поставили на паузу после нескольких жалоб. Попробуй позже.",
    disconnected: "Соединение потеряно. Попробуй снова.",
    reported: "Спасибо за жалобу. Этот звонок завершён.",
    hiccup: "Сбой соединения — попробуй «Пропустить», если не слышишь собеседника.",
    footerTag: "YAP · будь добр к человеку на другом конце.",
    footerAbout: "YAP — бесплатный анонимный голосовой чат с настоящими незнакомцами. Без аккаунта, без профиля, без камеры, без записи. Просто говори.",
    shareYAP: "Поделиться YAP", shareInvite: "Поделиться приглашением", shareTitle: "YAP — поговори с незнакомцем", shareText: "Два незнакомца. Один голос. Без личности. Просто поговори.", addMeOnYap: "Добавь меня в YAP: {code}", aboutLink: "О YAP",
    termsOfUse: "Условия использования",
    pickNote: "Мы постараемся соединить тебя с незнакомцами, которым нравится то же, что и тебе. Выбери до пяти.",
    dark: "🌙 Тёмная",
    light: "☀️ Светлая",
    soundOn: "🔔 Вкл.", soundOnLabel: "Вкл.",
    soundOff: "🔕 Выкл.", soundOffLabel: "Выкл.",
    yourCode: "Твой код:",
    copy: "Копировать", copiedMsg: "Скопировано", copyFailedMsg: "Не удалось скопировать",
    add: "Добавить",
    friendCodePlaceholder: "Код друга, напр. YAP-8K2P",
    friendsNote: "Поговори с кем-нибудь дольше минуты — и вы сможете добавить друг друга в друзья, а потом перезваниваться, когда у друга открыт YAP. Твой код и список друзей хранятся только в этом браузере. Делись кодом только с теми, от кого хочешь получать звонки, — любой, у кого он есть, может попытаться позвонить тебе, пока YAP открыт.",
    reportTitle: "Пожаловаться на этого незнакомца?",
    reportBody: "Звонок завершится. Мы не храним записи или расшифровки — твоя жалоба лишь помогает нам ограничивать повторные нарушения. Человеку, на которого вы пожаловались, не сообщают, что это были вы.",
    reasonHarassment: "Травля / оскорбления",
    reasonSpam: "Спам / мошенничество",
    reasonSexual: "Нежелательный сексуальный контент",
    reasonOther: "Что-то другое",
    keepTalking: "Продолжить разговор",
    privacyTitle: "Конфиденциальность, честно",
    privacyP1: "YAP не спрашивает твоё имя, почту, номер телефона или профиль. Звонки не записываются, чат во время звонка не сохраняется, истории звонков нет. Данные сессии существуют только в памяти сервера, пока ты подключён, и удаляются, когда звонок заканчивается. Голос идёт в зашифрованном виде (WebRTC DTLS-SRTP), поэтому сеть посередине не может подслушать.",
    privacyP2: "Друзья — по желанию: твой код друга и список друзей хранятся только в твоём собственном браузере. Твой код показывается собеседнику только после того, как вы поговорили дольше минуты, а сервер держит его в памяти только пока у тебя открыт YAP, чтобы друг мог тебе перезвонить. Любой, кто знает твой код, может попытаться позвонить тебе, пока YAP открыт, — ты всегда можешь отклонить звонок.",
    privacyP3: "Флаг страны и язык, которые видит собеседник, — те, что ты выбрал сам: мы не определяем и не передаём твоё точное местоположение. При этом нельзя сказать, что ты совсем не оставляешь следов: наш хостинг-провайдер, твоя сеть и любой TURN-ретранслятор, который мы используем, могут обрабатывать IP-адреса и метаданные соединения, как и на любом сайте. Если звонок соединяется напрямую (peer-to-peer), устройство собеседника может видеть твой IP-адрес. Мы сводим сбор данных к минимуму и никогда не продаём данные.",
    termsBody: "YAP — только для взрослых (18+). Тебя соединяют со случайными незнакомцами; мы не можем контролировать, что они говорят. Не делись личной информацией. Травля, угрозы, спам, мошенничество и незаконный контент запрещены и могут привести к блокировке в сервисе. Используй «Пропустить», «Завершить» и «Жалоба», когда это нужно. Сервис предоставляется как есть, без гарантий.",
    close: "Закрыть",
    rateThanks: "Спасибо за отзыв.",
    statDuration: "Длительность",
    statCountry: "Страна",
    statLanguage: "Язык",
    addFriend: "＋ Добавить в друзья", addFriendLabel: "Добавить в друзья",
    friendAdded: "✓ Друг добавлен", friendAddedLabel: "Друг добавлен", invalidFriendCode: "Этот код выглядит неверно. Используй формат YAP-XXXX.",
    accept: "Принять",
    decline: "Отклонить",
    inviteCalling: "{code} звонит тебе…",
    friendOffline: "Твой друг сейчас не онлайн. Чтобы принять твой звонок, у него должен быть открыт YAP.",
    friendBusy: "Твой друг сейчас занят. Попробуй чуть позже.",
    friendDeclined: "Твой друг отклонил звонок.",
    linkCopied: "Ссылка скопирована: ",
    noFriends: "Пока нет друзей. Поговори дольше минуты, чтобы кого-нибудь добавить.",
    callBtn: "Позвонить",
    remove: "Удалить",
    callingFriend: "Звоним твоему другу…",
    you: "Ты",
    endedTitle: "Звонок завершён",
    endedSub: "Спасибо за разговор. Готов познакомиться с кем-то новым?",
    regions: { "global": "🌍 Весь мир", "asia": "Азия", "europe": "Европа", "north-america": "Северная Америка", "south-america": "Южная Америка", "africa": "Африка", "oceania": "Океания", "middle-east": "Ближний Восток" },
    interests: { music: "🎵 Музыка", gaming: "🎮 Игры", movies: "🎬 Кино", sports: "⚽ Спорт", tech: "💻 Технологии", travel: "✈️ Путешествия", food: "🍜 Еда", books: "📚 Книги", crypto: "🪙 Крипта", life: "💬 Жизнь" },
    feedbackBtn: "💬 Обратная связь",
    feedbackLabel: "Обратная связь",
    feedbackNote: "Предложения, жалобы или сообщения об ошибках — анонимно, без входа. Не указывайте личные данные.",
    fbSuggestion: "💡 Предложение",
    fbSuggestionLabel: "Предложение",
    fbComplaint: "😤 Жалоба",
    fbComplaintLabel: "Жалоба",
    fbBug: "🐞 Ошибка",
    fbBugLabel: "Ошибка",
    fbReport: "🚨 Нарушение",
    fbReportLabel: "Нарушение",
    feedbackPlaceholder: "Напишите здесь…",
    feedbackWriteFirst: "Сначала что-нибудь напишите.",
    feedbackSending: "Отправка…",
    feedbackSent: "✅ Отправлено, спасибо!",
    feedbackFailed: "⚠️ Пока не удалось отправить, попробуйте позже.",
    privacyP5: "Обратная связь необязательна. Если вы отправите сообщение, оно поступит команде YAP через Telegram или временно сохранится на сервере YAP, пока мы его не прочитаем и не удалим (оно также истекает автоматически). Не указывайте личные данные; содержание звонков и чата не прилагается. Мы считаем анонимную агрегированную статистику использования (визиты, старты, соединённые звонки, средняя длительность, указанная вами страна) в памяти сервера, чтобы улучшать YAP; в этой статистике не хранятся личность или исходный IP.",
  },
  es: {
    skipToContent: "Saltar al contenido",
    pageTitle: "YAP — Habla con un desconocido | Chat de voz aleatorio, anónimo y gratuito",
    metaDescription: "Habla por voz con un desconocido al azar, gratis y anónimo. Sin registro, sin cuenta, sin perfil, sin cámara, sin grabaciones, sin descargas. 25 idiomas. 18+. Voz cifrada.",
    darkTheme: "Tema oscuro",
    liveCaptions: "Subtítulos en vivo",
    goodCall: "Buena llamada", badCall: "Mala llamada",
    sendReaction: "Enviar reacción",
    primaryNav: "Principal",
    footerNav: "Pie de página",
    footerMoreNav: "Más sobre YAP",
    menuNav: "Menú",
    callControls: "Controles de llamada",
    icebreakersLabel: "Temas para empezar",
    reactionsLabel: "Subtítulos y reacciones",
    chatLabel: "Mensaje de chat",
    partnerTyping: "La otra persona está escribiendo",
    partnerReaction: "La otra persona reaccionó",
    connectionPing: "Ping de conexión {ms} milisegundos", connectionUnknown: "Calidad de conexión desconocida",
    renameFriend: "Cambiar nombre de {code}", saveName: "Guardar",
    helloBtn: "👋 Hola",
    helloBtnLabel: "Hola",
    fromWhereBtn: "🌍 ¿De dónde eres?",
    fromWhereBtnLabel: "¿De dónde eres?",
    hobbiesBtn: "🎉 ¿Aficiones?",
    hobbiesBtnLabel: "¿Aficiones?",
    topicBtn: "🎲 Tema",
    topicBtnLabel: "Tema",
    wyrBtn: "🃏 ¿Qué prefieres?",
    wyrBtnLabel: "¿Qué prefieres?",
    partnerVolume: "🔊 Volumen del otro", partnerVolumeLabel: "Volumen del otro",
    micTestLabel: "🎙️ Prueba de micrófono", micTestText: "Prueba de micrófono",
    testMic: "Probar micrófono",
    stopTest: "Detener prueba",
    micBlocked: "Micrófono bloqueado",
    installApp: "📲 Instalar la app YAP", installAppLabel: "Instalar la app YAP",
    statsLine: "🎙️ {calls} llamadas · {mins} min hablando · {countries} países conocidos",
    tip1: "Consejo: elige intereses para conocer gente con tus mismos gustos.",
    tip2: "Consejo: YAP empareja primero por idioma, región e intereses compartidos.",
    tip3: "Consejo: el chat opcional y las reacciones ayudan cuando hay silencio.",
    tip4: "Consejo: habla 1 minuto para agregar a alguien como amigo.",
    tip5: "Consejo: 🎲 Tema rompe el hielo cuando hay silencio.",
    ccHint: "🎙 Subtítulos en vivo activados: los subtítulos aparecen aquí",
    ccUnsupported: "🎙 Los subtítulos en vivo no funcionan en este navegador: prueba Chrome o Edge",
 privacyP4: "La traducción automática y los subtítulos en vivo son ayudas opcionales: el texto del chat y de los subtítulos puede enviarse a un servicio de traducción, y tu navegador puede usar su reconocimiento de voz integrado para crear subtítulos. Desactiva los subtítulos cuando quieras con el botón CC. No guardamos transcripciones.",
    consent: "Al tocar Empezar, confirmas que tienes 18+ y aceptas nuestros", terms: "Términos", and: "y", privacy: "Política de privacidad",
    online: "en línea", offline: 'sin conexión',
    eyebrow: "Dos extraños. Una voz. Sin identidad.",
    title: "HABLA CON<br />UN EXTRAÑO.",
    sub: "Abre el sitio. Emparejamiento por idioma e intereses. Empieza a hablar.<br />Sin cuenta. Sin perfil. Sin cámara. Sin grabación.",
    heroTrust: 'Gratis. Anónimo. Sin registro. Sin cámara. Sin grabación. Voz cifrada. Sin descargas. 25 idiomas. Solo 18+. Solo tu voz.',
    captionTitle: "Otro país. El mismo idioma. <span class=\"accent\">La misma conversación.</span>",
    captionSub: "YAP empareja primero por idioma, región e intereses compartidos: la conversación empieza en un idioma que ambos entienden.",
    footerAnonLink: "Chat de voz anónimo con desconocidos", footerHowLink: "Cómo funcionan YAP, la privacidad y la seguridad",
    menuHowTitle: "Cómo <span class=\"accent\">funciona YAP</span>", menuSafetyTitle: "Anónimo, con <span class=\"accent\">la salida en tu mano.</span>",
    howStep1Title: "1. Abre YAP", howStep1Desc: "Sin registro, correo, número de teléfono ni perfil. Gratis, directamente en tu navegador, sin descargar nada. Funciona en el móvil o el ordenador.", howStep2Title: "2. Pulsa Empezar a hablar", howStep2Desc: "Permite tu micrófono. Nunca se te pedirá la cámara. Te emparejamos con un desconocido que esté en línea ahora, primero por idioma, región e intereses compartidos, luego más amplio para que no esperes eternamente. La voz usa muchos menos datos que el video, así que basta un Wi-Fi o datos móviles normales, aunque una señal débil puede cortar el audio. Tu micrófono solo se pide después de pulsar Empezar, nunca solo por abrir esta página. Silencia tus notificaciones antes de empezar: los sonidos de aviso llegan al desconocido y pueden cortar la llamada.", howStep3Title: "3. Solo habla", howStep3Desc: "Voz primero, con chat opcional, reacciones e icebreakers. Salta, termina o reporta cuando quieras. Los auriculares ayudan a evitar el eco y a que las personas cercanas no escuchen a tu interlocutor. Un lugar tranquilo ayuda a que tu voz se escuche con claridad. Las voces y sonidos de fondo pueden revelar más de lo que quieres compartir. Silenciarte te da un momento para pensar antes de decidir. Decide de antemano qué tan vagamente responderás si te preguntan dónde vives: un país o una región basta. Saluda al conectarte: quedarte en silencio es la forma más rápida de que te salten. Reacciona en voz alta mientras escuchas: la otra persona no puede ver que asientes, así que un breve «¿en serio?» mantiene viva la conversación. Si por el retraso empiezan a hablar a la vez, pausa y di «adelante» — turnarse es mejor que hablar uno encima del otro. Haz preguntas abiertas — «¿y eso cómo fue?» funciona mejor que un sí o un no — y respóndelas tú también, para que sea un intercambio, no una entrevista. Sigue su energía: si bromea, bromea tú también; si te cuenta algo de verdad, baja el ritmo. Si silencias el micrófono por el ruido a tu alrededor, actívalo antes de responder: responder en silencio suena como si hubieras desaparecido. Si hay una barrera de idioma, habla más despacio y con frases cortas: las palabras sencillas llegan mejor que hablar rápido. No pongas al desconocido en altavoz para que escuchen tus amigos ni lo tapes con música o TV a todo volumen sin pedir permiso. Cuando una buena conversación tiene que terminar, un breve «un placer hablar, cuídate» antes de tocar Finalizar es mejor que desaparecer a mitad de frase; pero si algo no te encaja, vete sin más: no debes ninguna despedida. No empieces con coqueteos ni comentarios sexuales: es la forma más rápida de que te salten y te denuncien. Unos segundos de silencio también son normales: probablemente está pensando, no aburrido, así que no te apresures a llenar cada pausa. Elige también un lugar donde las personas cercanas no digan tu nombre real en voz alta: el desconocido también lo oirá.",
    howDiff: "Por qué YAP es diferente: sin seguidores, sin me gusta, sin perfil para lucirte. Dos desconocidos, una voz, sin identidad, y las llamadas básicas siguen gratis, nunca bloqueadas por tokens. <a href=\"/about\">Lee cómo funcionan YAP, la privacidad y la seguridad</a>.", howOmegle: "¿Buscas una alternativa a Omegle hecha para voz en vez de video? YAP es <a href=\"/anonymous-voice-chat\">chat de voz aleatorio y anónimo</a>: habla con desconocidos de todo el mundo sin perfil, cámara ni registro.", howHonest: "Con honestidad: las llamadas no se graban y el chat no se guarda, pero ningún sitio web es sin rastro. Los proveedores de hosting, red y TURN pueden procesar tu IP y metadatos de conexión, y una llamada directa entre pares puede exponer tu IP al otro dispositivo.",
    safety1Title: "Sal con un toque", safety1Desc: "Para reportar a alguien, toca Reportar antes de Saltar o Terminar: reportar también termina la llamada. Salta o termina cualquier llamada al instante, sin dar explicaciones. Reporta a quien sea grosero o inapropiado; los reincidentes se limitan. Si alguien parece menor de 18 años, sal y repórtalo. Si alguna vez te sientes realmente amenazado, contacta a las autoridades locales. Si una llamada te resulta extraña, confía en esa sensación y sal: no necesitas pruebas. A la persona que denuncias no se le dice que fuiste tú. Si estás cansado, borracho o emocionalmente vulnerable, espera hasta estar más despejado: es más fácil compartir de más o pasar por alto una señal de alerta. Si un desconocido te amenaza con una grabación, no pagues ni envíes nada más: sal, repórtalo y contacta a las autoridades locales. Eliminar a un amigo solo lo quita de tu lista: cualquiera que conozca tu código aún puede intentar llamarte mientras YAP esté abierto, así que rechaza a quien no quieras hablar. Si un desconocido te hace sentir culpable o amenaza con reportarte si te vas, no le debes nada: vete de todos modos.", safety2Title: "Mantén tu anonimato", safety2Desc: "Nunca compartas tu nombre real, dirección, ciudad o barrio, escuela, trabajo, cuentas sociales, contraseñas ni datos de dinero con un desconocido. Nunca envíes dinero ni compartas códigos de verificación. Si alguien te presiona para pasar a otra app, sal: es una señal de alerta. No quedes en persona con alguien de aquí. No hagas clic en enlaces que te envíe un desconocido. Guarda también tu número de teléfono y tu correo solo para ti. YAP oculta automáticamente los enlaces y datos de contacto que un desconocido envía en el chat. Los códigos de tarjetas regalo y las criptomonedas también son dinero: nunca se los envíes a un desconocido, por urgente que suene la historia. Mantén también en privado tu rutina diaria: a qué hora sales de casa, adónde sueles ir o si estás solo en casa puede revelar quién eres pieza a pieza. Si quieres presentarte, usa solo un apodo — nunca tu nombre completo. Tampoco envíes una foto tuya, de tu habitación o de ningún documento: una foto puede revelar más de lo que pretendías y no se puede recuperar. Nunca instales una app, compartas tu pantalla ni des acceso remoto porque un extraño te lo pida: así te roban la cuenta. Si aun así quedas con alguien de aquí, nunca vayas a solas: elige un lugar público concurrido y dile a un amigo dónde estarás. Si un desconocido te pide mantener vuestras conversaciones en secreto frente a tus personas cercanas, es una señal de alerta: sal. La gente cercana también puede delatarte: si alguien puede llamarte por tu nombre real, muévete a un lugar más tranquilo antes de empezar. Cuidado también con las sugerencias del teclado: un toque puede insertar tu correo o tu dirección en el chat, así que revisa antes de enviar.", safety3Title: "Solo voz, solo 18+", safety3Desc: "Sin cámara, sin grabación y el chat de la llamada no se guarda. YAP es solo para adultos, así que ten cuidado aunque la conversación parezca amistosa. No podemos verificar la edad de nadie. Un desconocido aún podría grabar con otro dispositivo, así que no digas nada que no quieras que se guarde. No leas en voz alta frases ni números solo porque un desconocido te lo pida: un clip corto de tu voz puede copiarse. Acuerda una pregunta familiar que solo tú de verdad puedas responder, para que una llamada de emergencia falsa con tu voz se descubra enseguida. Y no grabes tú al desconocido sin su permiso claro: en muchos lugares es ilegal, no solo de mala educación. <a href=\"/about\">Lee los detalles honestos de privacidad y seguridad</a>.",
    strangerLeftToast: "La otra persona se fue. Buscando a alguien nuevo…", strangerLeftTitle: "La otra persona salió de la llamada.", strangerLeftSub: "Sin problema. Alguien nuevo está a un toque.",
    prefLanguage: "Idioma",
    prefRegion: "Región",
    prefCountry: "Tu país",
    start: "EMPEZAR A HABLAR",
    finding: "BUSCANDO A ALGUIEN…",
    cancel: "CANCELAR",
    connected: "CONECTADO",
    skip: "SALTAR",
    endCall: "TERMINAR",
    report: "REPORTAR",
    mute: "SILENCIAR",
    unmute: "ACTIVAR",
    hint: "Saluda. Sé amable. Salta cuando quieras.",
    connecting: "Conectando…",
    chatPlaceholder: "Escribe un mensaje…",
    send: "ENVIAR",
    stranger: "Extraño",
    settingsTitle: "Ajustes",
    setMatch: "Coincidencias", setAudio: "Audio",
    pickTitle: "Elige tus intereses",
    done: "Listo",
    faqTitle: "Preguntas frecuentes",
    faq1q: "¿YAP es gratis?",
    faq1a: "Sí. Las llamadas básicas son gratis —sin tarjeta ni pago— y nunca requerirán tokens. No hay límite de tiempo en la llamada: hablad todo lo que queráis.",
    faq2q: "¿Necesito una cuenta?",
    faq2a: "No. Sin registro, correo, teléfono, perfil, cámara ni descarga. Abre el sitio y habla. Al empezar, tu navegador solo pedirá tu micrófono: puedes revocar ese permiso cuando quieras en los ajustes del sitio de tu navegador.",
    faq3q: "¿Se graban las llamadas?",
    faq3a: "No. No se graban, el chat no se guarda y no hay historial. Los datos de sesión viven solo en la memoria del servidor mientras estás conectado. La voz viaja cifrada (WebRTC DTLS-SRTP), así que las redes intermedias no pueden escuchar. YAP no puede impedir que la otra persona grabe con otro dispositivo, así que no digas nada que no quieras que se conserve.",
    faq4q: "¿Qué ve la otra persona?",
    faq4a: "Solo tu bandera, idioma e intereses elegidos — nunca tu nombre ni ubicación exacta. Si hablas más de un minuto, se comparte tu código de amigo opcional. Como cualquier sitio, el hosting y los proveedores de red pueden procesar direcciones IP; nuestra Política de Privacidad lo explica con honestidad. Pero sí escuchan tu voz: tu acento y los sonidos de fondo pueden revelar más de lo que pretendes, así que evita detalles que te identifiquen.",
    faq5q: "¿Con quién me emparejan?",
    faq5a: "Con un extraño aleatorio en línea. Primero buscamos tu idioma, región e intereses compartidos, luego ampliamos. Si aún no hay nadie en línea, sigues en la cola y te conectas en cuanto llegue alguien; puedes cancelar cuando quieras. Cuando termina una llamada, no te volveremos a emparejar con esa misma persona de inmediato. YAP no usa bots ni cifras de conexión falsas para parecer más concurrido de lo que está.",
    faq6q: "¿Y si alguien es grosero?",
    faq6a: "Toca Reportar antes de Saltar o Terminar: reportar también termina la llamada, y a quienes reinciden se les limita. También puedes saltar o terminar al instante, sin dar explicaciones. YAP es solo para adultos (18+). Nunca compartas información personal. Nunca envíes dinero ni compartas códigos de verificación. A la persona que denuncias no se le dice que fuiste tú. Cuando termina la llamada, esa persona no tiene forma de volver a contactarte, salvo que ambos hayan decidido agregarse como amigos.",
    appearance: "Apariencia",
    soundLabel: "Sonido al conectar",
    friendsLabel: "Amigos",
    interestsLabel: "Intereses — conoce gente con gustos similares",
    findAnother: "BUSCAR OTRO EXTRAÑO",
    backHome: "Volver al inicio",
    rateQ: "¿Cómo fue la llamada?",
    prefsNote: "La otra persona solo ve la bandera de tu país y tu idioma, nunca tu ubicación exacta.",
    free: "Gratis",
    noSignup: "Sin registro",
    voiceOnly: "Voz + chat",
    noHistory: "Sin historial",
    chatNote: "El chat desaparece cuando termina la llamada. No se guarda nada.",
    chatEmpty: "Saluda también por el chat 👋",
    privacyShort: "Privacidad",
    termsShort: "Términos",
    scopeStrict: "Buscando hablantes de {lang} en {region}…",
    scopeGlobal: "Buscando hablantes de {lang} en todo el mundo…",
    scopeAny: "Ampliando la búsqueda a cualquier idioma…",
    micError: "Necesitamos acceso al micrófono para hablar. Permítelo e inténtalo de nuevo. Si lo bloqueaste antes, activa el micrófono en los ajustes del sitio de tu navegador y recarga la página. Si abriste YAP dentro de otra app como Instagram o TikTok, abre globalyap.live en tu navegador normal: los navegadores dentro de apps suelen bloquear el micrófono.",
    rateLimited: "Baja un poco el ritmo: inténtalo de nuevo en un minuto.",
    cooldown: "Tienes una pausa temporal tras varias denuncias. Inténtalo de nuevo más tarde.",
    disconnected: "Se perdió la conexión. Inténtalo de nuevo.",
    reported: "Gracias por reportar. Esa llamada ha terminado.",
    hiccup: "Pequeño fallo de conexión: prueba Saltar si no escuchas a la otra persona.",
    footerTag: "YAP · sé amable con la persona del otro lado.",
    footerAbout: "YAP es un chat de voz anónimo y gratuito con extraños de verdad. Sin cuenta, sin perfil, sin cámara, sin grabaciones. Solo habla.",
    shareYAP: "Compartir YAP", shareInvite: "Compartir invitación", shareTitle: "YAP — Habla con un desconocido", shareText: "Dos desconocidos. Una voz. Sin identidad. Solo habla.", addMeOnYap: "Agrégame en YAP: {code}", aboutLink: "Acerca de YAP",
    termsOfUse: "Términos de uso",
    pickNote: "Intentaremos emparejarte con extraños a los que les guste lo mismo que a ti. Elige hasta cinco.",
    dark: "🌙 Oscuro",
    light: "☀️ Claro",
    soundOn: "🔔 Activado", soundOnLabel: "Activado",
    soundOff: "🔕 Desactivado", soundOffLabel: "Desactivado",
    yourCode: "Tu código:",
    copy: "Copiar", copiedMsg: "Copiado", copyFailedMsg: "No se pudo copiar",
    add: "Añadir",
    friendCodePlaceholder: "Código de amigo, ej. YAP-8K2P",
    friendsNote: "Habla con alguien más de un minuto y podrán añadirse como amigos, para llamarse de nuevo cuando la otra persona tenga YAP abierto. Tu código y tu lista de amigos se quedan solo en este navegador. Comparte tu código solo con personas de las que quieras recibir llamadas: cualquiera que lo tenga puede intentar llamarte mientras YAP esté abierto.",
    reportTitle: "¿Reportar a este extraño?",
    reportBody: "La llamada terminará. No guardamos grabaciones ni transcripciones: tu reporte solo nos ayuda a limitar el abuso repetido. A la persona que denuncias no se le dice que fuiste tú.",
    reasonHarassment: "Acoso / abuso",
    reasonSpam: "Spam / estafa",
    reasonSexual: "Contenido sexual no deseado",
    reasonOther: "Otra cosa",
    keepTalking: "Seguir hablando",
    privacyTitle: "Privacidad, con honestidad",
    privacyP1: "YAP no te pide tu nombre, correo, teléfono ni perfil. Las llamadas no se graban, el chat durante la llamada no se guarda y no hay historial de llamadas. Los datos de la sesión existen solo en la memoria del servidor mientras estás conectado y se borran cuando termina la llamada. La voz viaja cifrada (WebRTC DTLS-SRTP), así que las redes intermedias no pueden escuchar.",
    privacyP2: "Los amigos son opcionales: tu código de amigo y tu lista de amigos se guardan solo en tu propio navegador. Tu código se comparte con la otra persona solo después de que hayan hablado más de un minuto, y el servidor lo mantiene en memoria solo mientras tienes YAP abierto, para que un amigo pueda devolverte la llamada. Cualquiera que sepa tu código puede intentar llamarte mientras YAP esté abierto: siempre puedes rechazar.",
    privacyP3: "La bandera y el idioma que ve la otra persona son los que tú mismo elegiste: no detectamos ni compartimos tu ubicación precisa. Dicho esto, no es que no dejes ningún rastro: nuestro proveedor de alojamiento, tu red y cualquier relé TURN que usemos pueden procesar direcciones IP y metadatos de conexión, como en cualquier sitio web. Si una llamada se conecta directamente (peer-to-peer), el dispositivo de la otra persona puede ver tu dirección IP. Minimizamos lo que recopilamos y nunca vendemos datos.",
    termsBody: "YAP es solo para adultos (18+). Te emparejamos con extraños al azar; no podemos controlar lo que dicen. No compartas información personal. El acoso, las amenazas, el spam, las estafas y el contenido ilegal están prohibidos y pueden hacer que te bloqueemos del servicio. Usa Saltar, Terminar y Reportar siempre que lo necesites. El servicio se ofrece tal cual, sin garantías.",
    close: "Cerrar",
    rateThanks: "Gracias por tu opinión.",
    statDuration: "Duración",
    statCountry: "País",
    statLanguage: "Idioma",
    addFriend: "＋ Añadir como amigo", addFriendLabel: "Añadir como amigo",
    friendAdded: "✓ Amigo añadido", friendAddedLabel: "Amigo añadido", invalidFriendCode: "Ese código no parece correcto. Usa el formato YAP-XXXX.",
    accept: "Aceptar",
    decline: "Rechazar",
    inviteCalling: "{code} te está llamando…",
    friendOffline: "Tu amigo no está en línea ahora mismo. Necesita tener YAP abierto para recibir tu llamada.",
    friendBusy: "Tu amigo está ocupado ahora mismo. Inténtalo en un ratito.",
    friendDeclined: "Tu amigo rechazó la llamada.",
    linkCopied: "Enlace copiado: ",
    noFriends: "Aún no tienes amigos. Habla más de un minuto para añadir uno.",
    callBtn: "Llamar",
    remove: "Eliminar",
    callingFriend: "Llamando a tu amigo…",
    you: "Tú",
    endedTitle: "Llamada terminada",
    endedSub: "Gracias por charlar. ¿Listo para conocer a alguien nuevo?",
    regions: { "global": "🌍 Global", "asia": "Asia", "europe": "Europa", "north-america": "Norteamérica", "south-america": "Sudamérica", "africa": "África", "oceania": "Oceanía", "middle-east": "Oriente Medio" },
    interests: { music: "🎵 Música", gaming: "🎮 Videojuegos", movies: "🎬 Cine", sports: "⚽ Deportes", tech: "💻 Tecnología", travel: "✈️ Viajes", food: "🍜 Comida", books: "📚 Libros", crypto: "🪙 Cripto", life: "💬 Vida" },
    feedbackBtn: "💬 Comentarios",
    feedbackLabel: "Comentarios",
    feedbackNote: "Sugerencias, quejas o errores — anónimo, sin iniciar sesión. No incluyas información personal.",
    fbSuggestion: "💡 Sugerencia",
    fbSuggestionLabel: "Sugerencia",
    fbComplaint: "😤 Queja",
    fbComplaintLabel: "Queja",
    fbBug: "🐞 Error",
    fbBugLabel: "Error",
    fbReport: "🚨 Denuncia",
    fbReportLabel: "Denuncia",
    feedbackPlaceholder: "Escribe aquí…",
    feedbackWriteFirst: "Escribe algo primero.",
    feedbackSending: "Enviando…",
    feedbackSent: "✅ Enviado, ¡gracias!",
    feedbackFailed: "⚠️ Aún no se pudo enviar, inténtalo más tarde.",
    privacyP5: "Los comentarios son opcionales. Si los envías, tu mensaje llega al equipo de YAP por Telegram o se guarda temporalmente en el servidor de YAP hasta que lo leamos y lo eliminemos (también caduca automáticamente). No incluyas información personal; no adjuntamos el contenido de llamadas ni chats. Contamos el uso agregado anónimo (visitas, inicios, llamadas conectadas, duración media, país declarado) en la memoria del servidor para mejorar YAP; en estas estadísticas no se guarda identidad ni IP en bruto.",
  },
  fr: {
    skipToContent: "Aller au contenu",
    pageTitle: "YAP — Parle à un inconnu | Chat vocal aléatoire, anonyme et gratuit",
    metaDescription: "Parle en vocal à un inconnu au hasard, gratuitement et anonymement. Sans inscription, sans compte, sans profil, sans caméra, sans enregistrement, sans téléchargement. 25 langues. 18+. Voix chiffrée.",
    darkTheme: "Thème sombre",
    liveCaptions: "Sous-titres en direct",
    goodCall: "Bon appel", badCall: "Mauvais appel",
    sendReaction: "Envoyer une réaction",
    primaryNav: "Principal",
    footerNav: "Pied de page",
    footerMoreNav: "En savoir plus sur YAP",
    menuNav: "Menu",
    callControls: "Contrôles de l'appel",
    icebreakersLabel: "Pour lancer la conversation",
    reactionsLabel: "Sous-titres et réactions",
    chatLabel: "Message de chat",
    partnerTyping: "L'autre personne écrit",
    partnerReaction: "L'autre personne a réagi",
    connectionPing: "Ping de connexion {ms} millisecondes", connectionUnknown: "Qualité de connexion inconnue",
    renameFriend: "Renommer {code}", saveName: "Enregistrer",
    helloBtn: "👋 Salut",
    helloBtnLabel: "Salut",
    fromWhereBtn: "🌍 D'où viens-tu ?",
    fromWhereBtnLabel: "D'où viens-tu ?",
    hobbiesBtn: "🎉 Tes passions ?",
    hobbiesBtnLabel: "Tes passions ?",
    topicBtn: "🎲 Sujet",
    topicBtnLabel: "Sujet",
    wyrBtn: "🃏 Tu préfères ?",
    wyrBtnLabel: "Tu préfères ?",
    partnerVolume: "🔊 Volume de l'autre", partnerVolumeLabel: "Volume de l'autre",
    micTestLabel: "🎙️ Test du micro", micTestText: "Test du micro",
    testMic: "Tester le micro",
    stopTest: "Arrêter le test",
    micBlocked: "Micro bloqué",
    installApp: "📲 Installer l'app YAP", installAppLabel: "Installer l'app YAP",
    statsLine: "🎙️ {calls} appels · {mins} min de conversation · {countries} pays rencontrés",
    tip1: "Astuce : choisis tes centres d'intérêt pour rencontrer des gens qui aiment les mêmes choses.",
    tip2: "Astuce : YAP associe d’abord par langue, région et centres d’intérêt communs.",
    tip3: "Astuce : le chat facultatif et les réactions aident quand c’est calme.",
    tip4: "Astuce : parle 1 minute pour ajouter quelqu'un en ami.",
    tip5: "Astuce : 🎲 Sujet brise la glace quand ça devient silencieux.",
    ccHint: "🎙 Sous-titres en direct activés — les sous-titres s'affichent ici",
    ccUnsupported: "🎙 Les sous-titres en direct ne sont pas pris en charge par ce navigateur — essaie Chrome ou Edge",
 privacyP4: "La traduction automatique et les sous-titres en direct sont des aides facultatives : le texte du chat et des sous-titres peut être envoyé à un service de traduction, et ton navigateur peut utiliser sa reconnaissance vocale intégrée pour créer les sous-titres. Désactive les sous-titres à tout moment avec le bouton CC. Nous ne conservons aucune transcription.",
    consent: "En touchant Commencer, tu confirmes avoir 18+ et acceptes nos", terms: "Conditions", and: "et", privacy: "Politique de confidentialité",
    online: "en ligne", offline: 'hors ligne',
    eyebrow: "Deux inconnus. Une voix. Aucune identité.",
    title: "PARLE À<br />UN INCONNU.",
    sub: "Ouvre le site. Mise en relation par langue et centres d’intérêt. Commence à parler.<br />Sans compte. Sans profil. Pas de caméra. Sans enregistrement.",
    heroTrust: 'Gratuit. Anonyme. Sans inscription. Pas de caméra. Pas d’enregistrement. Voix chiffrée. Pas de téléchargement. 25 langues. 18+ uniquement. Juste ta voix.',
    captionTitle: "Un autre pays. La même langue. <span class=\"accent\">La même conversation.</span>",
    captionSub: "YAP associe d’abord par langue, région et centres d’intérêt communs — la conversation commence dans une langue que vous partagez.",
    footerAnonLink: "Discussion vocale anonyme avec des inconnus", footerHowLink: "Comment fonctionnent YAP, la confidentialité et la sécurité",
    menuHowTitle: "Comment <span class=\"accent\">fonctionne YAP</span>", menuSafetyTitle: "Anonyme, avec <span class=\"accent\">la sortie à portée de main.</span>",
    howStep1Title: "1. Ouvrez YAP", howStep1Desc: "Sans inscription, e-mail, numéro de téléphone ni profil. Gratuit, directement dans votre navigateur, rien à télécharger. Fonctionne sur téléphone ou ordinateur.", howStep2Title: "2. Appuyez sur Commencer à parler", howStep2Desc: "Autorisez votre micro. L'accès à votre caméra ne sera jamais demandé. Nous vous mettons en relation avec un inconnu en ligne maintenant — d'abord par langue, région et centres d'intérêt communs, puis plus largement pour ne pas attendre éternellement. La voix utilise bien moins de données que la vidéo, donc un Wi-Fi ou des données mobiles ordinaires suffisent — un signal faible peut toutefois couper le son. Votre micro n'est demandé qu'après avoir appuyé sur Commencer — jamais simplement pour ouvrir cette page. Coupez vos notifications avant de commencer : les sons d'alerte s'entendent chez l'inconnu et peuvent interrompre l'appel.", howStep3Title: "3. Parlez, tout simplement", howStep3Desc: "La voix d'abord, avec chat optionnel, réactions et des brise-glaces. Passez, terminez ou signalez à tout moment. Un casque aide à éviter l'écho et empêche les personnes à proximité d'entendre ton interlocuteur. Un endroit calme aide votre voix à passer clairement. Les voix et bruits autour de vous peuvent révéler plus que ce que vous voulez partager. Couper le micro vous laisse un instant pour réfléchir avant de décider. Décide à l'avance à quel point tu resteras vague si on te demande où tu habites — un pays ou une région suffit. Dis bonjour dès la connexion — rester silencieux est le moyen le plus rapide d’être passé. Réagis à voix haute pendant que tu écoutes : l'autre ne peut pas te voir hocher la tête, alors un petit « vraiment ? » garde la conversation vivante. Si à cause du délai vous commencez à parler en même temps, faites une pause et dites « vas-y » — parler à tour de rôle vaut mieux que se couper la parole. Pose des questions ouvertes — « et c'était comment ? » vaut mieux qu'un oui-non — et réponds-y aussi toi-même, pour que ce soit un échange, pas un interrogatoire. Accorde-toi à son énergie : réponds en plaisantant s'il plaisante, et ralentis s'il te raconte quelque chose de vrai. Si tu coupes le micro à cause du bruit autour de toi, réactive-le avant de répondre — répondre micro coupé donne l'impression que tu as disparu. S'il y a une barrière de la langue, ralentis et fais des phrases courtes — les mots simples passent mieux que la vitesse. Ne mettez pas l'inconnu sur haut-parleur pour que vos amis écoutent, et ne couvrez pas sa voix avec de la musique ou la TV à fond sans demander. Quand une bonne conversation doit se terminer, un bref « ravi d'avoir discuté, prends soin de toi » avant de toucher Terminer vaut mieux que disparaître au milieu d'une phrase — mais si quelque chose cloche, pars simplement : tu ne dois aucun au revoir. Ne commence pas par de la drague ou des commentaires sexuels : c'est le moyen le plus rapide de te faire passer et signaler. Quelques secondes de silence, c'est normal aussi : l'autre réfléchit probablement, il ne s'ennuie pas, alors ne vous précipitez pas pour combler chaque pause. Choisissez aussi un endroit où les personnes à proximité ne prononceront pas votre vrai nom — l'inconnu l'entendra aussi.",
    howDiff: "Pourquoi YAP est différent : pas d'abonnés, pas de likes, pas de profil à montrer. Deux inconnus, une voix, aucune identité — et les appels de base restent gratuits, jamais bloqués par des tokens. <a href=\"/about\">Lire comment fonctionnent YAP, la vie privée et la sécurité</a>.", howOmegle: "Vous cherchez une alternative à Omegle pensée pour la voix plutôt que la vidéo ? YAP est un <a href=\"/anonymous-voice-chat\">chat vocal aléatoire anonyme</a> : parlez à des inconnus du monde entier sans profil, caméra ni inscription.", howHonest: "En toute honnêteté : les appels ne sont pas enregistrés et le chat n'est pas conservé, mais aucun site n'est sans trace. L'hébergement, le réseau et les fournisseurs TURN peuvent traiter l'IP et les métadonnées de connexion, et un appel direct pair-à-pair peut exposer votre IP à l'autre appareil.",
    safety1Title: "Partez en un toucher", safety1Desc: "Pour signaler quelqu’un, touchez Signaler avant Passer ou Terminer — signaler met aussi fin à l’appel. Passez ou terminez tout appel instantanément, sans explication. Signalez toute personne grossière ou inappropriée ; les récidivistes sont limités. Si une personne semble avoir moins de 18 ans, partez et signalez-la. Si vous vous sentez vraiment menacé, contactez les autorités locales. Si un appel vous semble bizarre, faites confiance à ce sentiment et partez — aucune preuve n'est nécessaire. La personne que vous signalez n'est pas informée que c'est vous. Si tu es fatigué, ivre ou émotionnellement fragile, attends d'avoir l'esprit plus clair : il est plus facile d'en dire trop ou de manquer un signal d'alerte. Si un inconnu vous menace avec un enregistrement, ne payez pas et n'envoyez rien de plus : partez, signalez-le et contactez les autorités locales. Supprimer un ami le retire seulement de ta liste — toute personne connaissant ton code peut encore essayer de t'appeler tant que YAP est ouvert, alors refuse ceux à qui tu ne veux pas parler. Si un inconnu te culpabilise ou menace de te signaler si tu pars, tu ne lui dois rien — pars quand même.", safety2Title: "Gardez votre anonymat", safety2Desc: "Ne partagez jamais votre vrai nom, adresse, ville ou quartier, école, lieu de travail, comptes sociaux, mots de passe ou détails d'argent avec un inconnu. N'envoyez jamais d'argent et ne partagez jamais de codes de vérification. Si on vous pousse à passer sur une autre appli, partez : c'est un signal d'alerte. Ne donnez pas rendez-vous en personne à quelqu'un d'ici. Ne cliquez pas sur les liens qu'un inconnu vous envoie. Gardez aussi votre numéro de téléphone et votre e-mail pour vous. YAP masque automatiquement les liens et coordonnées qu'un inconnu envoie dans le chat. Les codes de cartes cadeaux et les cryptomonnaies, c’est aussi de l’argent : ne les envoie jamais à un inconnu, aussi urgente que semble l’histoire. Gardez aussi votre routine quotidienne pour vous : l'heure à laquelle vous partez de chez vous, les endroits où vous allez d'habitude ou le fait d'être seul à la maison peuvent reconstituer qui vous êtes. Si vous voulez vous présenter, utilisez seulement un surnom — jamais votre nom complet. N'envoie pas non plus de photo de toi, de ta chambre ou d'un document — une photo peut révéler plus que prévu et ne se récupère pas. N'installe jamais d'application, ne partage jamais ton écran et ne donne jamais d'accès à distance à la demande d'un inconnu : c'est ainsi qu'on vole les comptes. Si vous rencontrez quand même quelqu'un d'ici, n'y allez jamais seul : choisissez un lieu public fréquenté et dites à un ami où vous serez. Si un inconnu vous demande de garder vos conversations secrètes vis-à-vis de vos proches, c'est un signal d'alerte — partez. Les gens près de toi peuvent aussi te trahir : si quelqu'un risque de t'appeler par ton vrai nom, va dans un endroit plus calme avant de commencer. Attention aussi aux suggestions du clavier : un appui peut insérer ton e-mail ou ton adresse dans le chat, alors vérifie avant d'envoyer.", safety3Title: "Voix uniquement, 18+ uniquement", safety3Desc: "Pas de caméra, pas d'enregistrement, et le chat pendant l'appel n'est pas conservé. YAP est réservé aux adultes, alors restez prudent même si la conversation semble amicale. Nous ne pouvons vérifier l'âge de personne. Un inconnu pourrait quand même enregistrer avec un autre appareil, alors ne dites rien que vous ne voudriez pas conserver. Ne lisez pas à voix haute des phrases ou des chiffres parce qu’un inconnu le demande : un court extrait de votre voix peut être copié. Convenez d’une question familiale à laquelle seul le vrai vous peut répondre, pour qu’un faux appel d’urgence avec votre voix s’effondre aussitôt. Et n’enregistrez pas vous-même l’inconnu sans son autorisation claire : dans de nombreux endroits, c’est illégal, pas seulement impoli. <a href=\"/about\">Lire les détails honnêtes sur la vie privée et la sécurité</a>.",
    strangerLeftToast: "L’inconnu est parti. Recherche d’une nouvelle personne…", strangerLeftTitle: "L’inconnu a quitté l’appel.", strangerLeftSub: "Pas de souci. Une nouvelle personne est à un toucher.",
    prefLanguage: "Langue",
    prefRegion: "Région",
    prefCountry: "Ton pays",
    start: "COMMENCER À PARLER",
    finding: "RECHERCHE EN COURS…",
    cancel: "ANNULER",
    connected: "CONNECTÉ",
    skip: "PASSER",
    endCall: "TERMINER",
    report: "SIGNALER",
    mute: "MUET",
    unmute: "ACTIVER",
    hint: "Dis bonjour. Sois gentil. Passe quand tu veux.",
    connecting: "Connexion…",
    chatPlaceholder: "Écris un message…",
    send: "ENVOYER",
    stranger: "Inconnu",
    settingsTitle: "Paramètres",
    setMatch: "Correspondance", setAudio: "Audio",
    pickTitle: "Choisis tes centres d’intérêt",
    done: "Terminé",
    faqTitle: "Questions fréquentes",
    faq1q: "YAP est-il gratuit ?",
    faq1a: "Oui. Les appels de base sont gratuits — sans carte ni paiement — et ne demanderont jamais de jetons. Il n'y a pas de limite de durée d'appel : parlez aussi longtemps que vous le souhaitez tous les deux.",
    faq2q: "Faut-il un compte ?",
    faq2a: "Non. Ni inscription, ni e-mail, ni téléphone, ni profil, ni caméra, ni téléchargement. Ouvre le site et parle. Au démarrage, ton navigateur ne demande que ton micro : tu peux révoquer cette autorisation à tout moment dans les paramètres du site de ton navigateur.",
    faq3q: "Les appels sont-ils enregistrés ?",
    faq3a: "Non. Aucun enregistrement, aucun chat conservé, aucun historique. Les données de session ne vivent que dans la mémoire du serveur pendant ta connexion. La voix circule chiffrée (WebRTC DTLS-SRTP) : les réseaux intermédiaires ne peuvent pas écouter. YAP ne peut pas empêcher l'autre personne d'enregistrer avec un autre appareil, alors ne dites rien que vous ne voudriez pas conserver.",
    faq4q: "Que voit l’autre personne ?",
    faq4a: "Seulement ton drapeau, ta langue et tes intérêts choisis — jamais ton nom ni ta position exacte. Si vous parlez plus d'une minute, ton code ami facultatif est partagé. Comme tout site, l'hébergeur et les fournisseurs réseau peuvent traiter les adresses IP ; notre Politique de confidentialité l'explique honnêtement. Mais ils entendent ta voix : ton accent et les bruits de fond peuvent en révéler plus que tu ne le souhaites, évite donc les détails qui t'identifient.",
    faq5q: "Avec qui serai-je jumelé ?",
    faq5a: "Un inconnu aléatoire en ligne. D’abord ta langue, ta région et vos centres d’intérêt communs, puis on élargit. Si personne n’est encore en ligne, vous restez en file et vous êtes connecté dès que quelqu’un arrive — annulation possible à tout moment. Après la fin d’un appel, vous ne serez pas remis en relation avec la même personne immédiatement. YAP n’utilise ni robots ni faux chiffres de présence pour paraître plus fréquenté qu’il ne l’est.",
    faq6q: "Si quelqu’un est grossier ?",
    faq6a: "Touche Signaler avant Passer ou Terminer — signaler met aussi fin à l’appel, et les récidivistes sont limités. Tu peux aussi passer ou terminer instantanément, sans explication. YAP est réservé aux adultes (18+). Ne partage jamais d'informations personnelles. N'envoie jamais d'argent et ne partage jamais de codes de vérification. La personne que vous signalez n'est pas informée que c'est vous. Une fois l’appel terminé, cette personne n’a aucun moyen de te recontacter — sauf si vous avez tous les deux choisi de vous ajouter comme amis.",
    appearance: "Apparence",
    soundLabel: "Son à la connexion",
    friendsLabel: "Amis",
    interestsLabel: "Intérêts — rencontre des gens aux goûts similaires",
    findAnother: "TROUVER UN AUTRE",
    backHome: "Retour à l’accueil",
    rateQ: "Comment était l’appel ?",
    prefsNote: "L’autre personne ne voit que le drapeau de ton pays et ta langue — jamais ta position exacte.",
    free: "Gratuit",
    noSignup: "Sans inscription",
    voiceOnly: "Voix + chat",
    noHistory: "Sans historique",
    chatNote: "Le chat disparaît à la fin de l’appel. Rien n’est conservé.",
    chatEmpty: "Dis bonjour dans le chat aussi 👋",
    privacyShort: "Confidentialité",
    termsShort: "Conditions",
    scopeStrict: "Recherche de personnes parlant {lang} en {region}…",
    scopeGlobal: "Recherche de personnes parlant {lang} dans le monde entier…",
    scopeAny: "Élargissement de la recherche à toutes les langues…",
    micError: "L’accès au micro est nécessaire pour parler. Autorise-le et réessaie. Si tu l’avais bloqué, active le micro dans les réglages du site de ton navigateur, puis recharge la page. Si tu as ouvert YAP dans une autre appli comme Instagram ou TikTok, ouvre globalyap.live dans ton navigateur habituel — les navigateurs intégrés bloquent souvent le micro.",
    rateLimited: "Doucement — réessaie dans une minute.",
    cooldown: "Tu es en pause temporaire après plusieurs signalements. Réessaie plus tard.",
    disconnected: "Connexion perdue. Réessaie.",
    reported: "Merci pour ton signalement. Cet appel est terminé.",
    hiccup: "Petit souci de connexion — essaie Passer si tu n’entends pas l’autre personne.",
    footerTag: "YAP · sois gentil avec la personne de l’autre côté.",
    footerAbout: "YAP, c’est un chat vocal anonyme et gratuit avec de vrais inconnus. Sans compte, sans profil, sans caméra, sans enregistrement. Juste parler.",
    shareYAP: "Partager YAP", shareInvite: "Partager l'invitation", shareTitle: "YAP — Parle à un inconnu", shareText: "Deux inconnus. Une voix. Aucune identité. Parle, tout simplement.", addMeOnYap: "Ajoute-moi sur YAP : {code}", aboutLink: "À propos de YAP",
    termsOfUse: "Conditions d’utilisation",
    pickNote: "On essaiera de te jumeler avec des inconnus qui aiment les mêmes choses que toi. Choisis-en jusqu’à cinq.",
    dark: "🌙 Sombre",
    light: "☀️ Clair",
    soundOn: "🔔 Activé", soundOnLabel: "Activé",
    soundOff: "🔕 Désactivé", soundOffLabel: "Désactivé",
    yourCode: "Ton code :",
    copy: "Copier", copiedMsg: "Copié", copyFailedMsg: "Échec de la copie",
    add: "Ajouter",
    friendCodePlaceholder: "Code d’ami, ex. YAP-8K2P",
    friendsNote: "Parle avec quelqu’un plus d’une minute et vous pourrez vous ajouter en amis, puis vous rappeler quand l’autre a YAP ouvert. Ton code et ta liste d’amis restent uniquement dans ce navigateur. Ne partage ton code qu’avec des personnes dont tu veux recevoir des appels : toute personne qui l’a peut essayer de t’appeler pendant que YAP est ouvert.",
    reportTitle: "Signaler cet inconnu ?",
    reportBody: "L’appel va se terminer. On ne conserve ni enregistrements ni transcriptions — ton signalement nous aide seulement à limiter les abus répétés. La personne que vous signalez n'est pas informée que c'est vous.",
    reasonHarassment: "Harcèlement / abus",
    reasonSpam: "Spam / arnaque",
    reasonSexual: "Contenu sexuel non désiré",
    reasonOther: "Autre chose",
    keepTalking: "Continuer à parler",
    privacyTitle: "La confidentialité, en toute honnêteté",
    privacyP1: "YAP ne te demande ni ton nom, ni ton e-mail, ni ton téléphone, ni de profil. Les appels ne sont pas enregistrés, le chat pendant l’appel n’est pas conservé et il n’y a aucun historique d’appels. Les données de session n’existent que dans la mémoire du serveur pendant que tu es connecté et sont supprimées à la fin de l’appel. La voix circule chiffrée (WebRTC DTLS-SRTP) : les réseaux intermédiaires ne peuvent pas écouter.",
    privacyP2: "Les amis, c’est optionnel : ton code d’ami et ta liste d’amis sont stockés uniquement dans ton propre navigateur. Ton code n’est partagé avec l’autre personne qu’après plus d’une minute de conversation, et le serveur ne le garde en mémoire que tant que YAP est ouvert chez toi, pour qu’un ami puisse te rappeler. Toute personne qui connaît ton code peut essayer de t’appeler pendant que YAP est ouvert — tu peux toujours refuser.",
    privacyP3: "Le drapeau et la langue que voit l’autre personne sont ceux que tu as choisis toi-même — on ne détecte ni ne partage ta position précise. Cela dit, tu ne laisses pas zéro trace : notre hébergeur, ton réseau et tout relais TURN que nous utilisons peuvent traiter des adresses IP et des métadonnées de connexion, comme sur n’importe quel site. Si un appel se connecte directement (peer-to-peer), l’appareil de l’autre personne peut voir ton adresse IP. On minimise ce qu’on collecte et on ne vend jamais de données.",
    termsBody: "YAP est réservé aux adultes (18+). Tu es jumelé avec des inconnus au hasard ; on ne peut pas contrôler ce qu’ils disent. Ne partage pas d’informations personnelles. Le harcèlement, les menaces, le spam, les arnaques et les contenus illégaux sont interdits et peuvent entraîner un blocage du service. Utilise Passer, Terminer et Signaler dès que tu en as besoin. Le service est fourni tel quel, sans garanties.",
    close: "Fermer",
    rateThanks: "Merci pour ton retour.",
    statDuration: "Durée",
    statCountry: "Pays",
    statLanguage: "Langue",
    addFriend: "＋ Ajouter en ami", addFriendLabel: "Ajouter en ami",
    friendAdded: "✓ Ami ajouté", friendAddedLabel: "Ami ajouté", invalidFriendCode: "Ce code ne semble pas correct. Utilise le format YAP-XXXX.",
    accept: "Accepter",
    decline: "Refuser",
    inviteCalling: "{code} t’appelle…",
    friendOffline: "Ton ami n’est pas en ligne pour le moment. Il doit avoir YAP ouvert pour recevoir ton appel.",
    friendBusy: "Ton ami est occupé pour le moment. Réessaie dans un petit moment.",
    friendDeclined: "Ton ami a refusé l’appel.",
    linkCopied: "Lien copié : ",
    noFriends: "Pas encore d’amis. Parle plus d’une minute pour en ajouter un.",
    callBtn: "Appeler",
    remove: "Retirer",
    callingFriend: "Appel de ton ami…",
    you: "Toi",
    endedTitle: "Appel terminé",
    endedSub: "Merci pour la discussion. Prêt à rencontrer quelqu’un de nouveau ?",
    regions: { "global": "🌍 Mondial", "asia": "Asie", "europe": "Europe", "north-america": "Amérique du Nord", "south-america": "Amérique du Sud", "africa": "Afrique", "oceania": "Océanie", "middle-east": "Moyen-Orient" },
    interests: { music: "🎵 Musique", gaming: "🎮 Jeux vidéo", movies: "🎬 Films", sports: "⚽ Sport", tech: "💻 Tech", travel: "✈️ Voyages", food: "🍜 Cuisine", books: "📚 Livres", crypto: "🪙 Crypto", life: "💬 Vie" },
    feedbackBtn: "💬 Avis",
    feedbackLabel: "Avis",
    feedbackNote: "Suggestions, plaintes ou bugs — anonyme, sans connexion. N'incluez pas d'informations personnelles.",
    fbSuggestion: "💡 Suggestion",
    fbSuggestionLabel: "Suggestion",
    fbComplaint: "😤 Plainte",
    fbComplaintLabel: "Plainte",
    fbBug: "🐞 Bug",
    fbBugLabel: "Bug",
    fbReport: "🚨 Signalement",
    fbReportLabel: "Signalement",
    feedbackPlaceholder: "Écrivez ici…",
    feedbackWriteFirst: "Écrivez d'abord quelque chose.",
    feedbackSending: "Envoi…",
    feedbackSent: "✅ Envoyé, merci !",
    feedbackFailed: "⚠️ Envoi impossible pour le moment, réessayez plus tard.",
    privacyP5: "Les avis sont facultatifs. Si vous en envoyez un, votre message est transmis à l'équipe YAP via Telegram ou conservé temporairement sur le serveur YAP jusqu'à ce que nous le lisions puis le supprimions (il expire aussi automatiquement). N'incluez pas d'informations personnelles ; le contenu des appels et des chats n'est pas joint. Nous comptons l'utilisation agrégée anonyme (visites, démarrages, appels connectés, durée moyenne, pays déclaré) dans la mémoire du serveur pour améliorer YAP ; aucune identité ni IP brute n'est conservée dans ces statistiques.",
  },
  de: {
    skipToContent: "Zum Inhalt springen",
    pageTitle: "YAP — Sprich mit einem Fremden | Kostenloser anonymer Zufalls-Sprachchat",
    metaDescription: "Sprich per Stimme mit einem zufälligen Fremden, kostenlos und anonym. Keine Anmeldung, kein Konto, kein Profil, keine Kamera, keine Aufnahme, kein Download. 25 Sprachen. 18+. Stimme verschlüsselt.",
    darkTheme: "Dunkles Thema",
    liveCaptions: "Live-Untertitel",
    goodCall: "Guter Anruf", badCall: "Schlechter Anruf",
    sendReaction: "Reaktion senden",
    primaryNav: "Hauptnavigation",
    footerNav: "Fußzeile",
    footerMoreNav: "Mehr über YAP",
    menuNav: "Menü",
    callControls: "Anrufsteuerung",
    icebreakersLabel: "Gesprächseinstiege",
    reactionsLabel: "Untertitel und Reaktionen",
    chatLabel: "Chatnachricht",
    partnerTyping: "Gegenüber schreibt",
    partnerReaction: "Gegenüber hat reagiert",
    connectionPing: "Verbindungsping {ms} Millisekunden", connectionUnknown: "Verbindungsqualität unbekannt",
    renameFriend: "{code} umbenennen", saveName: "Speichern",
    helloBtn: "👋 Hallo",
    helloBtnLabel: "Hallo",
    fromWhereBtn: "🌍 Woher kommst du?",
    fromWhereBtnLabel: "Woher kommst du?",
    hobbiesBtn: "🎉 Hobbys?",
    hobbiesBtnLabel: "Hobbys?",
    topicBtn: "🎲 Thema",
    topicBtnLabel: "Thema",
    wyrBtn: "🃏 Was wäre dir lieber?",
    wyrBtnLabel: "Was wäre dir lieber?",
    partnerVolume: "🔊 Lautstärke des anderen", partnerVolumeLabel: "Lautstärke des anderen",
    micTestLabel: "🎙️ Mikrofontest", micTestText: "Mikrofontest",
    testMic: "Mikrofon testen",
    stopTest: "Test stoppen",
    micBlocked: "Mikrofon blockiert",
    installApp: "📲 YAP-App installieren", installAppLabel: "YAP-App installieren",
    statsLine: "🎙️ {calls} Anrufe · {mins} Min. gesprochen · {countries} Länder getroffen",
    tip1: "Tipp: Wähle Interessen, um Leute mit denselben Vorlieben zu treffen.",
    tip2: "Tipp: YAP matcht zuerst nach Sprache, Region und gemeinsamen Interessen.",
    tip3: "Tipp: Optionaler Chat und Reaktionen helfen, wenn es ruhig wird.",
    tip4: "Tipp: Sprich 1 Minute, um jemanden als Freund hinzuzufügen.",
    tip5: "Tipp: 🎲 Thema bricht das Eis, wenn es still wird.",
    ccHint: "🎙 Live-Untertitel an — die Untertitel erscheinen hier",
    ccUnsupported: "🎙 Live-Untertitel werden in diesem Browser nicht unterstützt — versuch Chrome oder Edge",
 privacyP4: "Automatische Übersetzung und Live-Untertitel sind optionale Hilfen: Chat- und Untertiteltext kann an einen Übersetzungsdienst gesendet werden, und dein Browser kann seine eingebaute Spracherkennung zum Erstellen von Untertiteln nutzen. Schalte Untertitel jederzeit mit der CC-Taste aus. Wir speichern keine Transkripte.",
    consent: "Mit Tippen auf Start bestätigst du, dass du 18+ bist und stimmst unseren", terms: "Bedingungen", and: "und", privacy: "Datenschutzrichtlinie zu",
    online: "online", offline: 'offline',
    eyebrow: "Zwei Fremde. Eine Stimme. Keine Identität.",
    title: "SPRICH MIT<br />EINEM FREMDEN.",
    sub: "Öffne die Seite. Matching nach Sprache und Interessen. Fang an zu reden.<br />Kein Konto. Kein Profil. Keine Kamera. Keine Aufnahme.",
    heroTrust: 'Kostenlos. Anonym. Keine Anmeldung. Keine Kamera. Keine Aufnahme. Stimme verschlüsselt. Kein Download. 25 Sprachen. Nur 18+. Nur deine Stimme.',
    captionTitle: "Anderes Land. Dieselbe Sprache. <span class=\"accent\">Dasselbe Gespräch.</span>",
    captionSub: "YAP matcht zuerst nach Sprache, Region und gemeinsamen Interessen — das Gespräch beginnt in einer Sprache, die ihr beide versteht.",
    footerAnonLink: "Anonymer Sprachchat mit Fremden", footerHowLink: "So funktionieren YAP, Privatsphäre und Sicherheit",
    menuHowTitle: "So <span class=\"accent\">funktioniert YAP</span>", menuSafetyTitle: "Anonym, mit <span class=\"accent\">dem Ausgang in deiner Hand.</span>",
    howStep1Title: "1. YAP öffnen", howStep1Desc: "Keine Anmeldung, E-Mail, Telefonnummer oder Profil. Kostenlos, direkt im Browser — nichts herunterzuladen. Funktioniert auf Handy oder Computer.", howStep2Title: "2. Auf „Gespräch starten“ tippen", howStep2Desc: "Erlaube dein Mikrofon. Deine Kamera wird nie angefragt. Wir verbinden dich mit einem Fremden, der gerade online ist — zuerst nach Sprache, Region und gemeinsamen Interessen, dann weiter, damit du nicht ewig wartest. Sprache verbraucht weit weniger Daten als Video, normales WLAN oder mobile Daten reichen also — ein schwaches Signal kann den Ton aber abreißen lassen. Dein Mikrofon wird erst nach dem Drücken von Start angefragt — nie nur für das Öffnen dieser Seite. Schalte deine Benachrichtigungen stumm, bevor du startest — Hinweistöne hört auch der Fremde, und sie können das Gespräch unterbrechen.", howStep3Title: "3. Einfach reden", howStep3Desc: "Stimme zuerst, mit optionalem Chat, Reaktionen und Icebreakern. Jederzeit überspringen, beenden oder melden. Kopfhörer helfen, Echo zu vermeiden, und verhindern, dass Menschen in der Nähe deinen Gesprächspartner hören. Ein ruhiger Ort hilft, dass deine Stimme klar rüberkommt. Stimmen und Geräusche im Hintergrund können mehr verraten, als du teilen möchtest. Stummschalten gibt dir einen Moment zum Nachdenken, bevor du entscheidest. Entscheide vorher, wie vage du antwortest, wenn man dich fragt, wo du wohnst – Land oder Region genügt. Sag Hallo, wenn du verbunden bist — Schweigen ist der schnellste Weg, übersprungen zu werden. Reagiere laut, während du zuhörst — die andere Person kann dein Nicken nicht sehen, ein kurzes „Echt?“ hält das Gespräch am Leben. Wenn ihr wegen der Verzögerung gleichzeitig zu sprechen beginnt, halt kurz inne und sag „du zuerst“ — abwechselnd zu sprechen ist besser, als einander zu übertönen. Stell offene Fragen — „Und wie war das?“ ist besser als Ja-oder-Nein — und beantworte sie auch selbst, damit es ein Austausch ist, kein Interview. Geh auf die Stimmung deines Gegenübers ein: Scherze zurück, wenn es scherzt, und werde langsamer, wenn es etwas Echtes erzählt. Wenn du dich wegen Geräuschen um dich herum stummschaltest, schalte den Ton vor dem Antworten wieder ein — eine stumme Antwort klingt, als wärst du verschwunden. Bei einer Sprachbarriere sprich langsamer und in kurzen Sätzen — einfache Worte kommen besser an als schnelles Reden. Stell den Fremden nicht auf Lautsprecher, damit Freunde mithören, und übertöne ihn nicht ohne Erlaubnis mit lauter Musik oder TV. Wenn ein gutes Gespräch enden muss, ist ein kurzes „Schön, mit dir zu reden, pass auf dich auf“ vor dem Tippen auf Beenden besser, als mitten im Satz zu verschwinden — aber wenn sich etwas falsch anfühlt, geh einfach: Du schuldest keinen Abschied. Beginne nicht mit Flirten oder sexuellen Kommentaren – das ist der schnellste Weg, übersprungen und gemeldet zu werden. Ein paar Sekunden Stille sind auch normal – die andere Person denkt wahrscheinlich nach und langweilt sich nicht, also füll nicht jede Pause hastig. Wähle auch einen Ort, an dem Menschen in der Nähe nicht deinen echten Namen rufen — der Fremde hört das auch.",
    howDiff: "Warum YAP anders ist: keine Follower, keine Likes, kein Profil zum Vorzeigen. Zwei Fremde, eine Stimme, keine Identität — und Basisanrufe bleiben kostenlos, nie durch Token gesperrt. <a href=\"/about\">Lies, wie YAP, Privatsphäre und Sicherheit funktionieren</a>.", howOmegle: "Suchst du eine Omegle-Alternative, die für Stimme statt Video gebaut ist? YAP ist <a href=\"/anonymous-voice-chat\">anonymer Zufalls-Sprachchat</a>: Sprich mit Fremden weltweit, ohne Profil, Kamera oder Anmeldung.", howHonest: "Ehrlich: Anrufe werden nicht aufgenommen und Chat wird nicht gespeichert, aber keine Website ist spurlos. Hosting-, Netzwerk- und TURN-Anbieter können IP- und Verbindungsmetadaten verarbeiten, und ein direkter Peer-to-Peer-Anruf kann deine IP dem anderen Gerät zeigen.",
    safety1Title: "Mit einem Tipp raus", safety1Desc: "Um jemanden zu melden, tippe auf Melden, bevor du überspringst oder beendest — Melden beendet den Anruf ebenfalls. Überspringe oder beende jeden Anruf sofort, ohne Erklärung. Melde unhöfliche oder unangemessene Personen; Wiederholungstäter werden eingeschränkt. Wenn jemand unter 18 zu sein scheint, verlasse das Gespräch und melde die Person. Wenn du dich wirklich bedroht fühlst, wende dich an die örtlichen Behörden. Wenn sich ein Anruf seltsam anfühlt, vertraue diesem Gefühl und geh — du brauchst keinen Beweis. Der gemeldeten Person wird nicht gesagt, dass du es warst. Wenn du müde, betrunken oder emotional angeschlagen bist, warte, bis du klarer bist — dann sagt man leichter zu viel oder übersieht ein Warnsignal. Wenn ein Fremder dich mit einer Aufnahme bedroht, zahle nichts und sende nichts weiter — verlasse das Gespräch, melde ihn und wende dich an die örtlichen Behörden. Einen Freund zu entfernen löscht ihn nur aus deiner Liste — wer deinen Code kennt, kann weiterhin anrufen, solange YAP geöffnet ist. Lehne also jeden ab, mit dem du nicht sprechen willst. Wenn ein Fremder dir Schuldgefühle macht oder droht, dich zu melden, falls du gehst, schuldest du ihm nichts — geh trotzdem.", safety2Title: "Behalte deine Anonymität", safety2Desc: "Teile nie deinen echten Namen, Adresse, Stadt oder Viertel, Schule, Arbeitsplatz, Social-Media-Konten, Passwörter oder Gelddetails mit einem Fremden. Sende nie Geld und teile keine Bestätigungscodes. Wenn dich jemand in eine andere App drängt, geh — das ist ein Warnsignal. Verabrede dich nicht persönlich mit jemandem von hier. Klicke nicht auf Links, die ein Fremder dir schickt. Behalte auch deine Telefonnummer und E-Mail für dich. YAP verbirgt automatisch Links und Kontaktdaten, die ein Fremder im Chat schickt. Geschenkkarten-Codes und Krypto sind auch Geld — schicke sie nie an einen Fremden, wie dringend die Geschichte auch klingt. Behalte auch deinen Tagesablauf für dich: wann du das Haus verlässt, wohin du üblicherweise gehst oder ob du allein zu Hause bist, kann Stück für Stück verraten, wer du bist. Wenn du dich vorstellen möchtest, nutze nur einen Spitznamen — niemals deinen vollen Namen. Sende auch kein Foto von dir, deinem Zimmer oder irgendwelchen Dokumenten — ein Foto kann mehr verraten als beabsichtigt und lässt sich nicht zurückholen. Installiere nie eine App, teile nie deinen Bildschirm und gib nie Fernzugriff, weil ein Fremder es verlangt – so werden Konten übernommen. Wenn du dich doch mit jemandem von hier triffst, geh niemals allein — wähle einen belebten öffentlichen Ort und sag einem Freund, wo du sein wirst. Wenn ein Fremder dich bittet, eure Gespräche vor deinen Vertrauten geheim zu halten, ist das ein Warnsignal — geh. Menschen in deiner Nähe können dich auch verraten – wenn jemand deinen echten Namen rufen könnte, geh vor dem Start an einen ruhigeren Ort. Achte auch auf die Vorschläge deiner Tastatur – ein Tipp kann deine E-Mail oder Adresse in den Chat einfügen, also schau vor dem Senden kurz hin.", safety3Title: "Nur Stimme, nur 18+", safety3Desc: "Keine Kamera, keine Aufnahme, und der Chat im Anruf wird nicht gespeichert. YAP ist nur für Erwachsene, also bleib vorsichtig, auch wenn ein Gespräch freundlich wirkt. Wir können niemandes Alter überprüfen. Ein Fremder könnte trotzdem mit einem anderen Gerät aufnehmen, also sage nichts, was nicht aufbewahrt werden soll. Lies keine Sätze oder Zahlen vor, nur weil ein Fremder darum bittet — ein kurzer Ausschnitt deiner Stimme kann kopiert werden. Vereinbare eine Familienfrage, die nur du wirklich beantworten kannst, damit ein falscher Notanruf mit deiner Stimme sofort auffliegt. Und nimm den Fremden nicht selbst ohne seine klare Erlaubnis auf — an vielen Orten ist das illegal, nicht nur unhöflich. <a href=\"/about\">Die ehrlichen Datenschutz- und Sicherheitsdetails lesen</a>.",
    strangerLeftToast: "Die andere Person ist gegangen. Wir suchen jemanden Neues…", strangerLeftTitle: "Die andere Person hat den Anruf verlassen.", strangerLeftSub: "Kein Problem. Jemand Neues ist nur einen Tipp entfernt.",
    prefLanguage: "Sprache",
    prefRegion: "Region",
    prefCountry: "Dein Land",
    start: "LOSREDEN",
    finding: "SUCHE JEMANDEN…",
    cancel: "ABBRECHEN",
    connected: "VERBUNDEN",
    skip: "WEITER",
    endCall: "BEENDEN",
    report: "MELDEN",
    mute: "STUMM",
    unmute: "TON AN",
    hint: "Sag Hallo. Sei nett. Weiter jederzeit.",
    connecting: "Verbinde…",
    chatPlaceholder: "Nachricht schreiben…",
    send: "SENDEN",
    stranger: "Fremder",
    settingsTitle: "Einstellungen",
    setMatch: "Matching", setAudio: "Audio",
    pickTitle: "Wähle deine Interessen",
    done: "Fertig",
    faqTitle: "Fragen & Antworten",
    faq1q: "Ist YAP kostenlos?",
    faq1a: "Ja. Basisanrufe sind kostenlos — keine Karte, keine Zahlung — und erfordern nie Token. Es gibt kein Zeitlimit für Anrufe — sprecht so lange, wie ihr beide wollt.",
    faq2q: "Brauche ich ein Konto?",
    faq2a: "Nein. Keine Anmeldung, E-Mail, Telefonnummer, Profil, Kamera oder Download. Seite öffnen und reden. Beim Start fragt dein Browser nur nach deinem Mikrofon – diese Erlaubnis kannst du jederzeit in den Website-Einstellungen deines Browsers widerrufen.",
    faq3q: "Werden Anrufe aufgezeichnet?",
    faq3a: "Nein. Keine Aufzeichnung, kein gespeicherter Chat, kein Verlauf. Sitzungsdaten existieren nur im Serverspeicher, solange du verbunden bist. Die Stimme wird verschlüsselt übertragen (WebRTC DTLS-SRTP), sodass Netzwerke dazwischen nicht mithören können. YAP kann nicht verhindern, dass die andere Person mit einem anderen Gerät aufnimmt – sagen Sie also nichts, das nicht aufbewahrt werden soll.",
    faq4q: "Was sieht die andere Person?",
    faq4a: "Nur Flagge, Sprache und gewählte Interessen — nie Name oder genauer Ort. Sprichst du länger als eine Minute, wird dein optionaler Freundescode geteilt. Wie jede Website können Hosting- und Netzwerkanbieter IP-Adressen verarbeiten; unsere Datenschutzerklärung erklärt das ehrlich. Deine Stimme hören sie aber: Akzent und Hintergrundgeräusche können mehr verraten, als du willst — lass Details weg, die dich identifizieren.",
    faq5q: "Mit wem werde ich verbunden?",
    faq5a: "Mit einem zufälligen Fremden online. Erst Sprache, Region und gemeinsame Interessen, dann weiter. Wenn noch niemand online ist, bleibst du in der Warteschlange und wirst verbunden, sobald jemand kommt — abbrechen geht jederzeit. Nach dem Ende eines Anrufs wirst du nicht sofort wieder mit derselben Person verbunden. YAP nutzt keine Bots oder gefälschten Online-Zahlen, um belebter zu wirken, als es ist.",
    faq6q: "Wenn jemand unhöflich ist?",
    faq6a: "Tippe auf Melden, bevor du überspringst oder beendest — Melden beendet den Anruf ebenfalls, und Wiederholungstäter werden eingeschränkt. Du kannst auch sofort überspringen oder beenden, ohne Erklärung. YAP ist nur für Erwachsene (18+). Teile niemals persönliche Informationen. Sende nie Geld und teile keine Bestätigungscodes. Der gemeldeten Person wird nicht gesagt, dass du es warst. Wenn das Gespräch endet, hat diese Person keine Möglichkeit, dich wieder zu kontaktieren — es sei denn, ihr habt euch beide als Freunde hinzugefügt.",
    appearance: "Darstellung",
    soundLabel: "Ton bei Verbindung",
    friendsLabel: "Freunde",
    interestsLabel: "Interessen — triff Leute mit ähnlichen Vorlieben",
    findAnother: "NÄCHSTEN FINDEN",
    backHome: "Zur Startseite",
    rateQ: "Wie war der Anruf?",
    prefsNote: "Dein Gegenüber sieht nur deine Länderflagge und Sprache — niemals deinen genauen Standort.",
    free: "Kostenlos",
    noSignup: "Keine Anmeldung",
    voiceOnly: "Sprache + Chat",
    noHistory: "Kein Verlauf",
    chatNote: "Der Chat verschwindet, wenn der Anruf endet. Nichts wird gespeichert.",
    chatEmpty: "Sag auch im Chat Hallo 👋",
    privacyShort: "Datenschutz",
    termsShort: "Bedingungen",
    scopeStrict: "Suche nach {lang}-Sprechern in {region}…",
    scopeGlobal: "Suche nach {lang}-Sprechern weltweit…",
    scopeAny: "Suche wird auf jede Sprache erweitert…",
    micError: "Zum Reden ist Zugriff auf dein Mikrofon nötig. Bitte erlaube ihn und versuch es noch einmal. Falls du es früher blockiert hast, schalte das Mikrofon in den Website-Einstellungen deines Browsers ein und lade die Seite neu. Wenn du YAP in einer anderen App wie Instagram oder TikTok geöffnet hast, öffne globalyap.live in deinem normalen Browser — In-App-Browser blockieren oft das Mikrofon.",
    rateLimited: "Etwas langsamer — versuch es in einer Minute noch einmal.",
    cooldown: "Nach mehreren Meldungen bist du vorübergehend pausiert. Bitte versuch es später noch einmal.",
    disconnected: "Verbindung verloren. Bitte versuch es noch einmal.",
    reported: "Danke für deine Meldung. Dieser Anruf wurde beendet.",
    hiccup: "Verbindungsproblem — versuch es mit „Weiter“, wenn du die andere Person nicht hören kannst.",
    footerTag: "YAP · sei nett zu der Person am anderen Ende.",
    footerAbout: "YAP ist ein kostenloser anonymer Sprachchat mit echten Fremden. Kein Konto, kein Profil, keine Kamera, keine Aufnahme. Einfach reden.",
    shareYAP: "YAP teilen", shareInvite: "Einladung teilen", shareTitle: "YAP — Sprich mit einem Fremden", shareText: "Zwei Fremde. Eine Stimme. Keine Identität. Sprich einfach.", addMeOnYap: "Füge mich auf YAP hinzu: {code}", aboutLink: "Über YAP",
    termsOfUse: "Nutzungsbedingungen",
    pickNote: "Wir versuchen, dich mit Fremden zu verbinden, die dasselbe mögen wie du. Wähle bis zu fünf.",
    dark: "🌙 Dunkel",
    light: "☀️ Hell",
    soundOn: "🔔 An", soundOnLabel: "An",
    soundOff: "🔕 Aus", soundOffLabel: "Aus",
    yourCode: "Dein Code:",
    copy: "Kopieren", copiedMsg: "Kopiert", copyFailedMsg: "Kopieren fehlgeschlagen",
    add: "Hinzufügen",
    friendCodePlaceholder: "Freundescode, z. B. YAP-8K2P",
    friendsNote: "Sprich länger als eine Minute mit jemandem und ihr könnt euch gegenseitig als Freunde hinzufügen und euch zurückrufen, solange die andere Person YAP geöffnet hat. Dein Code und deine Freundesliste bleiben nur in diesem Browser. Teile deinen Code nur mit Menschen, von denen du angerufen werden möchtest — jeder, der ihn hat, kann versuchen, dich anzurufen, solange YAP geöffnet ist.",
    reportTitle: "Diesen Fremden melden?",
    reportBody: "Der Anruf wird beendet. Wir speichern keine Aufnahmen oder Transkripte — deine Meldung hilft uns nur, wiederholten Missbrauch einzuschränken. Der gemeldeten Person wird nicht gesagt, dass du es warst.",
    reasonHarassment: "Belästigung / Beleidigungen",
    reasonSpam: "Spam / Betrug",
    reasonSexual: "Unerwünschte sexuelle Inhalte",
    reasonOther: "Etwas anderes",
    keepTalking: "Weiterreden",
    privacyTitle: "Datenschutz, ehrlich",
    privacyP1: "YAP fragt nicht nach deinem Namen, deiner E-Mail, deiner Telefonnummer oder einem Profil. Anrufe werden nicht aufgezeichnet, der Chat während des Anrufs wird nicht gespeichert und es gibt keinen Anrufverlauf. Sitzungsdaten existieren nur im Server-Speicher, solange du verbunden bist, und werden gelöscht, wenn der Anruf endet. Die Stimme wird verschlüsselt übertragen (WebRTC DTLS-SRTP), sodass Netzwerke dazwischen nicht mithören können.",
    privacyP2: "Freunde sind optional: Dein Freundescode und deine Freundesliste werden nur in deinem eigenen Browser gespeichert. Dein Code wird der anderen Person erst gezeigt, nachdem ihr länger als eine Minute gesprochen habt, und der Server behält ihn nur im Speicher, solange du YAP geöffnet hast, damit ein Freund dich zurückrufen kann. Jeder, der deinen Code kennt, kann versuchen, dich anzurufen, solange YAP geöffnet ist — du kannst immer ablehnen.",
    privacyP3: "Die Länderflagge und Sprache, die dein Gegenüber sieht, sind die, die du selbst ausgewählt hast — wir erkennen oder teilen deinen genauen Standort nicht. Trotzdem hinterlässt du nicht gar keine Spuren: Unser Hosting-Anbieter, dein Netzwerk und jedes TURN-Relay, das wir nutzen, können IP-Adressen und Verbindungsmetadaten verarbeiten, wie bei jeder Website. Wenn ein Anruf direkt verbunden wird (Peer-to-Peer), kann das Gerät der anderen Person deine IP-Adresse sehen. Wir minimieren, was wir sammeln, und verkaufen niemals Daten.",
    termsBody: "YAP ist nur für Erwachsene (18+). Du wirst zufällig mit Fremden verbunden; wir können nicht kontrollieren, was sie sagen. Teile keine persönlichen Informationen. Belästigung, Drohungen, Spam, Betrug und illegale Inhalte sind verboten und können dazu führen, dass du vom Dienst gesperrt wirst. Nutze „Weiter“, „Beenden“ und „Melden“, wann immer du sie brauchst. Der Dienst wird wie besehen, ohne Garantien, bereitgestellt.",
    close: "Schließen",
    rateThanks: "Danke für dein Feedback.",
    statDuration: "Dauer",
    statCountry: "Land",
    statLanguage: "Sprache",
    addFriend: "＋ Als Freund hinzufügen", addFriendLabel: "Als Freund hinzufügen",
    friendAdded: "✓ Freund hinzugefügt", friendAddedLabel: "Freund hinzugefügt", invalidFriendCode: "Dieser Code scheint nicht zu stimmen. Nutze das Format YAP-XXXX.",
    accept: "Annehmen",
    decline: "Ablehnen",
    inviteCalling: "{code} ruft dich an…",
    friendOffline: "Dein Freund ist gerade nicht online. Er braucht YAP geöffnet, um deinen Anruf zu erhalten.",
    friendBusy: "Dein Freund ist gerade beschäftigt. Versuch es in Kürze noch einmal.",
    friendDeclined: "Dein Freund hat den Anruf abgelehnt.",
    linkCopied: "Link kopiert: ",
    noFriends: "Noch keine Freunde. Sprich länger als eine Minute, um jemanden hinzuzufügen.",
    callBtn: "Anrufen",
    remove: "Entfernen",
    callingFriend: "Dein Freund wird angerufen…",
    you: "Du",
    endedTitle: "Anruf beendet",
    endedSub: "Danke fürs Reden. Bereit, jemanden Neuen kennenzulernen?",
    regions: { "global": "🌍 Weltweit", "asia": "Asien", "europe": "Europa", "north-america": "Nordamerika", "south-america": "Südamerika", "africa": "Afrika", "oceania": "Ozeanien", "middle-east": "Naher Osten" },
    interests: { music: "🎵 Musik", gaming: "🎮 Gaming", movies: "🎬 Filme", sports: "⚽ Sport", tech: "💻 Technik", travel: "✈️ Reisen", food: "🍜 Essen", books: "📚 Bücher", crypto: "🪙 Krypto", life: "💬 Leben" },
    feedbackBtn: "💬 Feedback",
    feedbackLabel: "Feedback",
    feedbackNote: "Vorschläge, Beschwerden oder Fehler — anonym, ohne Anmeldung. Bitte keine persönlichen Daten angeben.",
    fbSuggestion: "💡 Vorschlag",
    fbSuggestionLabel: "Vorschlag",
    fbComplaint: "😤 Beschwerde",
    fbComplaintLabel: "Beschwerde",
    fbBug: "🐞 Fehler",
    fbBugLabel: "Fehler",
    fbReport: "🚨 Meldung",
    fbReportLabel: "Meldung",
    feedbackPlaceholder: "Hier schreiben…",
    feedbackWriteFirst: "Bitte zuerst etwas schreiben.",
    feedbackSending: "Senden…",
    feedbackSent: "✅ Gesendet, danke!",
    feedbackFailed: "⚠️ Noch nicht gesendet, bitte später erneut versuchen.",
    privacyP5: "Feedback ist freiwillig. Wenn du es sendest, wird deine Nachricht über Telegram an das YAP-Team übermittelt oder vorübergehend auf dem YAP-Server gespeichert, bis wir sie lesen und löschen (sie läuft auch automatisch ab). Bitte keine persönlichen Daten angeben; Anruf- oder Chatinhalte werden nicht angehängt. Wir zählen anonyme aggregierte Nutzung (Besuche, Starts, verbundene Anrufe, durchschnittliche Dauer, selbst angegebenes Land) im Serverspeicher, um YAP zu verbessern; in diesen Statistiken werden weder Identität noch rohe IP gespeichert.",
  },
  pt: {
    skipToContent: "Pular para o conteúdo",
    pageTitle: "YAP — Fale com um estranho | Chat de voz aleatório, anônimo e gratuito",
    metaDescription: "Fale por voz com um estranho aleatório, grátis e anônimo. Sem cadastro, sem conta, sem perfil, sem câmera, sem gravação, sem download. 25 idiomas. 18+. Voz criptografada.",
    darkTheme: "Tema escuro",
    liveCaptions: "Legendas ao vivo",
    goodCall: "Boa chamada", badCall: "Má chamada",
    sendReaction: "Enviar reação",
    primaryNav: "Principal",
    footerNav: "Rodapé",
    footerMoreNav: "Mais sobre o YAP",
    menuNav: "Menu",
    callControls: "Controles da chamada",
    icebreakersLabel: "Temas para começar",
    reactionsLabel: "Legendas e reações",
    chatLabel: "Mensagem de chat",
    partnerTyping: "A outra pessoa está digitando",
    partnerReaction: "A outra pessoa reagiu",
    connectionPing: "Ping da conexão {ms} milissegundos", connectionUnknown: "Qualidade da conexão desconhecida",
    renameFriend: "Renomear {code}", saveName: "Salvar",
    helloBtn: "👋 Olá",
    helloBtnLabel: "Olá",
    fromWhereBtn: "🌍 De onde você é?",
    fromWhereBtnLabel: "De onde você é?",
    hobbiesBtn: "🎉 Hobbies?",
    hobbiesBtnLabel: "Hobbies?",
    topicBtn: "🎲 Tópico",
    topicBtnLabel: "Tópico",
    wyrBtn: "🃏 O que você prefere?",
    wyrBtnLabel: "O que você prefere?",
    partnerVolume: "🔊 Volume do outro", partnerVolumeLabel: "Volume do outro",
    micTestLabel: "🎙️ Teste de microfone", micTestText: "Teste de microfone",
    testMic: "Testar microfone",
    stopTest: "Parar teste",
    micBlocked: "Microfone bloqueado",
    installApp: "📲 Instalar o app YAP", installAppLabel: "Instalar o app YAP",
    statsLine: "🎙️ {calls} chamadas · {mins} min conversando · {countries} países conhecidos",
    tip1: "Dica: escolha interesses para conhecer pessoas com os mesmos gostos.",
    tip2: "Dica: o YAP combina primeiro por idioma, região e interesses em comum.",
    tip3: "Dica: o chat opcional e as reações ajudam quando fica silencioso.",
    tip4: "Dica: converse 1 minuto para adicionar alguém como amigo.",
    tip5: "Dica: 🎲 Tópico quebra o gelo quando fica quieto.",
    ccHint: "🎙 Legendas ao vivo ativadas — as legendas aparecem aqui",
    ccUnsupported: "🎙 As legendas ao vivo não são suportadas neste navegador — tente o Chrome ou o Edge",
 privacyP4: "A tradução automática e as legendas ao vivo são ajudas opcionais: o texto do chat e das legendas pode ser enviado a um serviço de tradução, e seu navegador pode usar o reconhecimento de voz integrado para criar legendas. Desative as legendas quando quiser com o botão CC. Não guardamos transcrições.",
    consent: "Ao tocar em Começar, você confirma que tem 18+ e concorda com nossos", terms: "Termos", and: "e", privacy: "Política de privacidade",
    online: "online", offline: 'offline',
    eyebrow: "Dois estranhos. Uma voz. Sem identidade.",
    title: "FALE COM<br />UM ESTRANHO.",
    sub: "Abra o site. Combinação por idioma e interesses. Comece a falar.<br />Sem conta. Sem perfil. Sem câmera. Sem gravação.",
    heroTrust: 'Grátis. Anônimo. Sem cadastro. Sem câmera. Sem gravação. Voz criptografada. Sem download. 25 idiomas. Só 18+. Só a sua voz.',
    captionTitle: "Outro país. O mesmo idioma. <span class=\"accent\">A mesma conversa.</span>",
    captionSub: "O YAP combina primeiro por idioma, região e interesses em comum — a conversa começa num idioma que vocês dois entendem.",
    footerAnonLink: "Chat de voz anônimo com estranhos", footerHowLink: "Como funcionam o YAP, a privacidade e a segurança",
    menuHowTitle: "Como o YAP <span class=\"accent\">funciona</span>", menuSafetyTitle: "Anônimo, com <span class=\"accent\">a saída na sua mão.</span>",
    howStep1Title: "1. Abra o YAP", howStep1Desc: "Sem cadastro, e-mail, número de telefone ou perfil. Grátis, direto no navegador, sem baixar nada. Funciona no celular ou no computador.", howStep2Title: "2. Toque em Começar a falar", howStep2Desc: "Permita seu microfone. Sua câmera nunca será solicitada. Combinamos você com um estranho que está online agora — primeiro por idioma, região e interesses em comum, depois mais amplo para você não esperar para sempre. A voz usa muito menos dados que o vídeo, então Wi-Fi ou dados móveis comuns bastam — mas um sinal fraco pode fazer o áudio falhar. Seu microfone só é pedido depois de tocar em Começar — nunca só por abrir esta página. Silencie suas notificações antes de começar — os sons de aviso chegam ao estranho e podem interromper a chamada.", howStep3Title: "3. É só falar", howStep3Desc: "Voz primeiro, com chat opcional, reações e quebra-gelos. Pule, encerre ou denuncie quando quiser. Fones de ouvido ajudam a evitar eco e impedem que pessoas por perto ouçam a outra pessoa. Um lugar tranquilo ajuda sua voz a chegar com clareza. Vozes e sons ao fundo podem revelar mais do que você quer compartilhar. Silenciar dá um momento para pensar antes de decidir. Decide antes o quanto serás vago se perguntarem onde moras — país ou região basta. Diga olá ao conectar — ficar em silêncio é a forma mais rápida de ser pulado. Reaja em voz alta enquanto ouves — a outra pessoa não consegue ver-te a acenar, por isso um breve «a sério?» mantém a conversa viva. Se por causa do atraso vocês começarem a falar ao mesmo tempo, faça uma pausa e diga «pode falar» — revezar é melhor do que falar um por cima do outro. Faça perguntas abertas — “e como foi isso?” é melhor que sim-ou-não — e responda você também, para ser uma troca, não uma entrevista. Entre na energia da pessoa: brinque de volta se ela estiver brincando e desacelere se ela estiver contando algo de verdade. Se silenciares o microfone por causa do ruído à tua volta, volta a ligá-lo antes de responder — responder em silêncio parece que desapareceste. Se houver barreira de idioma, fala mais devagar e com frases curtas — palavras simples chegam melhor do que falar rápido. Não coloque o estranho no viva-voz para amigos ouvirem nem cubra a voz dele com música ou TV altos sem pedir permissão. Quando uma boa conversa precisa terminar, um breve «foi bom conversar, cuida-te» antes de tocar em Terminar é melhor do que desaparecer a meio de uma frase — mas se algo parecer errado, sai simplesmente: não deves nenhuma despedida. Não comeces com flerte nem comentários sexuais — é a forma mais rápida de seres ignorado e denunciado. Alguns segundos de silêncio também são normais: a pessoa provavelmente está pensando, não entediada, então não tenha pressa de preencher cada pausa. Escolha também um lugar onde as pessoas por perto não chamem seu nome verdadeiro — o estranho também vai ouvir.",
    howDiff: "Por que o YAP é diferente: sem seguidores, sem curtidas, sem perfil para exibir. Dois estranhos, uma voz, sem identidade — e as chamadas básicas continuam grátis, nunca bloqueadas por token. <a href=\"/about\">Leia como funcionam o YAP, a privacidade e a segurança</a>.", howOmegle: "Procurando uma alternativa ao Omegle feita para voz em vez de vídeo? O YAP é <a href=\"/anonymous-voice-chat\">chat de voz aleatório e anônimo</a>: fale com estranhos do mundo todo sem perfil, câmera ou cadastro.", howHonest: "Com honestidade: as chamadas não são gravadas e o chat não é guardado, mas nenhum site é sem rastro. Provedores de hospedagem, rede e TURN podem processar IP e metadados de conexão, e uma chamada direta ponto a ponto pode expor seu IP ao outro aparelho.",
    safety1Title: "Saia com um toque", safety1Desc: "Para denunciar alguém, toque em Denunciar antes de Pular ou Encerrar — denunciar também encerra a chamada. Pule ou encerre qualquer chamada instantaneamente, sem explicação. Denuncie quem for rude ou inadequado; reincidentes são limitados. Se alguém parecer ter menos de 18 anos, saia e denuncie. Se você se sentir realmente ameaçado, contate as autoridades locais. Se uma chamada parecer estranha, confie nessa sensação e saia — você não precisa de provas. A pessoa que você denuncia não é informada de que foi você. Se você estiver cansado, bêbado ou emocionalmente fragilizado, espere até estar mais lúcido — é mais fácil falar demais ou não perceber um sinal de alerta. Se um estranho ameaçar você com uma gravação, não pague nem envie mais nada — saia, denuncie e contate as autoridades locais. Remover um amigo só o tira da tua lista — quem souber o teu código ainda pode tentar ligar enquanto o YAP estiver aberto, por isso recusa quem não queres atender. Se um estranho te fizer sentir culpa ou ameaçar denunciar-te se saíres, não lhe deves nada — sai mesmo assim.", safety2Title: "Mantenha seu anonimato", safety2Desc: "Nunca compartilhe seu nome real, endereço, cidade ou bairro, escola, trabalho, contas sociais, senhas ou detalhes de dinheiro com um estranho. Nunca envie dinheiro nem compartilhe códigos de verificação. Se alguém te pressionar a ir para outro app, saia — é um sinal de alerta. Não combine de encontrar pessoalmente alguém daqui. Não clique em links que um estranho te enviar. Guarde também seu número de telefone e e-mail só para você. O YAP oculta automaticamente links e dados de contato que um estranho envia no chat. Códigos de vale-presente e criptomoedas também são dinheiro — nunca os envie a um estranho, por mais urgente que a história pareça. Mantenha também a sua rotina diária em privado: a que horas sai de casa, onde costuma ir ou se está sozinho em casa pode montar quem você é, peça a peça. Se quiser se apresentar, use apenas um apelido — nunca o seu nome completo. Também não envie foto sua, do seu quarto ou de qualquer documento — uma foto pode revelar mais do que você pretendia e não pode ser recuperada. Nunca instales uma app, partilhes o ecrã nem dês acesso remoto porque um estranho pediu — é assim que as contas são roubadas. Se mesmo assim encontrar alguém daqui, nunca vá sozinho — escolha um lugar público movimentado e diga a um amigo onde você estará. Se um estranho pedir para manter as conversas em segredo das pessoas próximas, é um sinal de alerta — saia. As pessoas por perto também podem te entregar: se alguém pode chamar seu nome real, vá para um lugar mais silencioso antes de começar. Cuidado também com as sugestões do teclado: um toque pode inserir seu e-mail ou endereço no chat, então confira antes de enviar.", safety3Title: "Só voz, só 18+", safety3Desc: "Sem câmera, sem gravação e o chat da chamada não é guardado. O YAP é só para adultos, então tenha cuidado mesmo quando a conversa parecer amigável. Não podemos verificar a idade de ninguém. Um estranho ainda pode gravar com outro dispositivo, então não diga nada que você não queira que seja guardado. Não leia em voz alta frases ou números só porque um estranho pediu — um trecho curto da sua voz pode ser copiado. Combine uma pergunta de família que só você de verdade saiba responder, para uma ligação de emergência falsa com a sua voz cair por terra. E não grave o estranho sem a permissão clara dele — em muitos lugares isso é ilegal, não apenas falta de educação. <a href=\"/about\">Leia os detalhes honestos de privacidade e segurança</a>.",
    strangerLeftToast: "A outra pessoa saiu. Procurando alguém novo…", strangerLeftTitle: "A outra pessoa saiu da chamada.", strangerLeftSub: "Sem problema. Alguém novo está a um toque.",
    prefLanguage: "Idioma",
    prefRegion: "Região",
    prefCountry: "Seu país",
    start: "COMEÇAR A FALAR",
    finding: "PROCURANDO ALGUÉM…",
    cancel: "CANCELAR",
    connected: "CONECTADO",
    skip: "PULAR",
    endCall: "ENCERRAR",
    report: "DENUNCIAR",
    mute: "MUDO",
    unmute: "ATIVAR",
    hint: "Diga oi. Seja gentil. Pule quando quiser.",
    connecting: "Conectando…",
    chatPlaceholder: "Digite uma mensagem…",
    send: "ENVIAR",
    stranger: "Estranho",
    settingsTitle: "Configurações",
    setMatch: "Correspondência", setAudio: "Áudio",
    pickTitle: "Escolha seus interesses",
    done: "Pronto",
    faqTitle: "Perguntas frequentes",
    faq1q: "O YAP é grátis?",
    faq1a: "Sim. Chamadas básicas são grátis — sem cartão, sem pagamento — e nunca exigirão tokens. Não há limite de tempo na chamada — conversem pelo tempo que quiserem.",
    faq2q: "Preciso de conta?",
    faq2a: "Não. Sem cadastro, e-mail, telefone, perfil, câmera ou download. Abra o site e fale. Ao começar, seu navegador pede apenas seu microfone — você pode revogar essa permissão a qualquer momento nas configurações do site do navegador.",
    faq3q: "As chamadas são gravadas?",
    faq3a: "Não. Sem gravação, sem chat salvo, sem histórico. Os dados da sessão ficam só na memória do servidor enquanto você está conectado. A voz viaja criptografada (WebRTC DTLS-SRTP), então as redes no caminho não conseguem ouvir. O YAP não pode impedir a outra pessoa de gravar com outro dispositivo, por isso não diga nada que não queira que seja guardado.",
    faq4q: "O que a outra pessoa vê?",
    faq4a: "Só sua bandeira, idioma e interesses escolhidos — nunca nome ou localização exata. Se conversar por mais de um minuto, seu código de amigo opcional é compartilhado. Como qualquer site, hospedagem e provedores de rede podem processar endereços IP; nossa Política de Privacidade explica isso com honestidade. Mas eles ouvem sua voz: seu sotaque e os sons de fundo podem revelar mais do que você pretende, então evite detalhes que te identifiquem.",
    faq5q: "Com quem serei conectado?",
    faq5a: "Um estranho aleatório online. Primeiro idioma, região e interesses em comum, depois ampliamos. Se ainda não houver ninguém online, você fica na fila e conecta assim que alguém chegar — pode cancelar a qualquer momento. Depois que uma chamada termina, você não será pareado de novo com a mesma pessoa de imediato. O YAP não usa bots nem números falsos de pessoas online para parecer mais movimentado do que está.",
    faq6q: "E se alguém for rude?",
    faq6a: "Toque em Denunciar antes de Pular ou Encerrar — denunciar também encerra a chamada, e quem reincide é limitado. Você também pode pular ou encerrar na hora, sem explicação. YAP é só para adultos (18+). Nunca compartilhe informações pessoais. Nunca envie dinheiro nem compartilhe códigos de verificação. A pessoa que você denuncia não é informada de que foi você. Quando a chamada termina, essa pessoa não tem como entrar em contato com você de novo — a menos que vocês dois tenham escolhido se adicionar como amigos.",
    appearance: "Aparência",
    soundLabel: "Som ao conectar",
    friendsLabel: "Amigos",
    interestsLabel: "Interesses — conheça pessoas com gostos parecidos",
    findAnother: "ACHAR OUTRO",
    backHome: "Voltar ao início",
    rateQ: "Como foi a chamada?",
    prefsNote: "A outra pessoa só vê a bandeira do seu país e seu idioma — nunca sua localização exata.",
    free: "Grátis",
    noSignup: "Sem cadastro",
    voiceOnly: "Voz + chat",
    noHistory: "Sem histórico",
    chatNote: "O chat desaparece quando a chamada termina. Nada fica salvo.",
    chatEmpty: "Diga oi no chat também 👋",
    privacyShort: "Privacidade",
    termsShort: "Termos",
    scopeStrict: "Procurando quem fala {lang} em {region}…",
    scopeGlobal: "Procurando quem fala {lang} no mundo todo…",
    scopeAny: "Ampliando a busca para qualquer idioma…",
    micError: "Precisamos do acesso ao microfone para conversar. Permita e tente de novo. Se você bloqueou antes, ative o microfone nas configurações do site no navegador e recarregue a página. Se você abriu o YAP dentro de outro app, como Instagram ou TikTok, abra globalyap.live no seu navegador normal — navegadores dentro de apps costumam bloquear o microfone.",
    rateLimited: "Calma um pouquinho — tente de novo em um minuto.",
    cooldown: "Você está em uma pausa temporária após várias denúncias. Tente de novo mais tarde.",
    disconnected: "Conexão perdida. Tente de novo.",
    reported: "Obrigado por denunciar. Essa chamada terminou.",
    hiccup: "Falha na conexão — tente Pular se não estiver ouvindo a pessoa.",
    footerTag: "YAP · seja gentil com a pessoa do outro lado.",
    footerAbout: "O YAP é um chat de voz anônimo e grátis com estranhos de verdade. Sem conta, sem perfil, sem câmera, sem gravação. É só falar.",
    shareYAP: "Compartilhar o YAP", shareInvite: "Compartilhar convite", shareTitle: "YAP — Fale com um estranho", shareText: "Dois estranhos. Uma voz. Sem identidade. Só fale.", addMeOnYap: "Adicione-me no YAP: {code}", aboutLink: "Sobre o YAP",
    termsOfUse: "Termos de Uso",
    pickNote: "Vamos tentar conectar você com estranhos que gostam das mesmas coisas. Escolha até cinco.",
    dark: "🌙 Escuro",
    light: "☀️ Claro",
    soundOn: "🔔 Ligado", soundOnLabel: "Ligado",
    soundOff: "🔕 Desligado", soundOffLabel: "Desligado",
    yourCode: "Seu código:",
    copy: "Copiar", copiedMsg: "Copiado", copyFailedMsg: "Falha ao copiar",
    add: "Adicionar",
    friendCodePlaceholder: "Código do amigo, ex. YAP-8K2P",
    friendsNote: "Converse com alguém por mais de um minuto e vocês podem se adicionar como amigos, para se ligarem de volta sempre que a pessoa estiver com o YAP aberto. Seu código e sua lista de amigos ficam só neste navegador. Compartilhe seu código só com pessoas de quem você quer receber ligações — qualquer pessoa que tiver o código pode tentar ligar para você enquanto o YAP estiver aberto.",
    reportTitle: "Denunciar esse estranho?",
    reportBody: "A chamada vai terminar. Não guardamos gravações nem transcrições — sua denúncia só nos ajuda a limitar abusos repetidos. A pessoa que você denuncia não é informada de que foi você.",
    reasonHarassment: "Assédio / abuso",
    reasonSpam: "Spam / golpe",
    reasonSexual: "Conteúdo sexual indesejado",
    reasonOther: "Outra coisa",
    keepTalking: "Continuar conversando",
    privacyTitle: "Privacidade, com honestidade",
    privacyP1: "O YAP não pede seu nome, e-mail, telefone nem perfil. As chamadas não são gravadas, o chat durante a chamada não fica salvo e não há histórico de chamadas. Os dados da sessão existem só na memória do servidor enquanto você está conectado e são apagados quando a chamada termina. A voz viaja criptografada (WebRTC DTLS-SRTP), então as redes no caminho não conseguem ouvir.",
    privacyP2: "Amigos são opcionais: seu código de amigo e sua lista de amigos ficam salvos só no seu próprio navegador. Seu código é compartilhado com a outra pessoa só depois que vocês conversam por mais de um minuto, e o servidor o mantém na memória só enquanto você está com o YAP aberto, para um amigo poder ligar de volta. Qualquer pessoa que souber seu código pode tentar ligar para você enquanto o YAP estiver aberto — você sempre pode recusar.",
    privacyP3: "A bandeira e o idioma que a outra pessoa vê são os que você mesmo escolheu — não detectamos nem compartilhamos sua localização precisa. Dito isso, você não deixa zero rastro: nosso provedor de hospedagem, sua rede e qualquer relé TURN que usarmos podem processar endereços IP e metadados de conexão, como em qualquer site. Se uma chamada se conecta diretamente (peer-to-peer), o aparelho da outra pessoa pode ver seu endereço IP. Coletamos o mínimo possível e nunca vendemos dados.",
    termsBody: "O YAP é só para adultos (18+). Você é conectado com estranhos aleatoriamente; não temos como controlar o que eles dizem. Não compartilhe informações pessoais. Assédio, ameaças, spam, golpes e conteúdo ilegal são proibidos e podem levar ao bloqueio do serviço. Use Pular, Encerrar e Denunciar sempre que precisar. O serviço é oferecido como está, sem garantias.",
    close: "Fechar",
    rateThanks: "Obrigado pelo feedback.",
    statDuration: "Duração",
    statCountry: "País",
    statLanguage: "Idioma",
    addFriend: "＋ Adicionar como amigo", addFriendLabel: "Adicionar como amigo",
    friendAdded: "✓ Amigo adicionado", friendAddedLabel: "Amigo adicionado", invalidFriendCode: "Esse código não parece certo. Use o formato YAP-XXXX.",
    accept: "Aceitar",
    decline: "Recusar",
    inviteCalling: "{code} está ligando para você…",
    friendOffline: "Seu amigo não está online agora. Ele precisa estar com o YAP aberto para receber sua ligação.",
    friendBusy: "Seu amigo está ocupado agora. Tente de novo daqui a pouco.",
    friendDeclined: "Seu amigo recusou a ligação.",
    linkCopied: "Link copiado: ",
    noFriends: "Nenhum amigo ainda. Converse por mais de um minuto para adicionar um.",
    callBtn: "Ligar",
    remove: "Remover",
    callingFriend: "Ligando para seu amigo…",
    you: "Você",
    endedTitle: "Chamada encerrada",
    endedSub: "Obrigado por conversar. Pronto para conhecer alguém novo?",
    regions: { "global": "🌍 Global", "asia": "Ásia", "europe": "Europa", "north-america": "América do Norte", "south-america": "América do Sul", "africa": "África", "oceania": "Oceania", "middle-east": "Oriente Médio" },
    interests: { music: "🎵 Música", gaming: "🎮 Games", movies: "🎬 Filmes", sports: "⚽ Esportes", tech: "💻 Tecnologia", travel: "✈️ Viagens", food: "🍜 Comida", books: "📚 Livros", crypto: "🪙 Cripto", life: "💬 Vida" },
    feedbackBtn: "💬 Feedback",
    feedbackLabel: "Feedback",
    feedbackNote: "Sugestões, reclamações ou bugs — anônimo, sem login. Não inclua informações pessoais.",
    fbSuggestion: "💡 Sugestão",
    fbSuggestionLabel: "Sugestão",
    fbComplaint: "😤 Reclamação",
    fbComplaintLabel: "Reclamação",
    fbBug: "🐞 Bug",
    fbBugLabel: "Bug",
    fbReport: "🚨 Denúncia",
    fbReportLabel: "Denúncia",
    feedbackPlaceholder: "Escreva aqui…",
    feedbackWriteFirst: "Escreva algo primeiro.",
    feedbackSending: "Enviando…",
    feedbackSent: "✅ Enviado, obrigado!",
    feedbackFailed: "⚠️ Ainda não foi possível enviar, tente mais tarde.",
    privacyP5: "O feedback é opcional. Se você enviar, sua mensagem é entregue à equipe YAP pelo Telegram ou fica guardada temporariamente no servidor do YAP até lermos e apagarmos (ela também expira automaticamente). Não inclua informações pessoais; não anexamos conteúdo de chamadas ou chats. Contamos o uso agregado anônimo (visitas, inícios, chamadas conectadas, duração média, país declarado) na memória do servidor para melhorar o YAP; nenhuma identidade ou IP bruto é guardado nessas estatísticas.",
  },
  zh: {
    skipToContent: "跳到内容",
    pageTitle: "YAP — 和陌生人聊天 | 免费匿名随机语音聊天",
    metaDescription: "和随机陌生人语音聊天，免费且匿名。无需注册、无需账号、无需资料、无需摄像头、不录音、无需下载。支持 25 种语言。18+.语音加密。",
    darkTheme: "深色主题",
    liveCaptions: "实时字幕",
    goodCall: "通话很好", badCall: "通话不好",
    sendReaction: "发送反应",
    primaryNav: "主导航",
    footerNav: "页脚",
    footerMoreNav: "了解更多 YAP",
    menuNav: "菜单",
    callControls: "通话控制",
    icebreakersLabel: "破冰话题",
    reactionsLabel: "字幕和反应",
    chatLabel: "聊天消息",
    partnerTyping: "对方正在输入",
    partnerReaction: "对方做出了反应",
    connectionPing: "连接延迟 {ms} 毫秒", connectionUnknown: "连接质量未知",
    renameFriend: "重命名 {code}", saveName: "保存",
    helloBtn: "👋 你好",
    helloBtnLabel: "你好",
    fromWhereBtn: "🌍 你来自哪里？",
    fromWhereBtnLabel: "你来自哪里？",
    hobbiesBtn: "🎉 有什么爱好？",
    hobbiesBtnLabel: "有什么爱好？",
    topicBtn: "🎲 话题",
    topicBtnLabel: "话题",
    wyrBtn: "🃏 你更愿意？",
    wyrBtnLabel: "你更愿意？",
    partnerVolume: "🔊 对方音量", partnerVolumeLabel: "对方音量",
    micTestLabel: "🎙️ 麦克风测试", micTestText: "麦克风测试",
    testMic: "测试麦克风",
    stopTest: "停止测试",
    micBlocked: "麦克风被阻止",
    installApp: "📲 安装 YAP 应用", installAppLabel: "安装 YAP 应用",
    statsLine: "🎙️ {calls} 次通话 · 聊了 {mins} 分钟 · 遇见 {countries} 个国家的人",
    tip1: "提示：选择兴趣，遇见志同道合的人。",
    tip2: "提示：YAP 先按语言、地区和共同兴趣匹配。",
    tip3: "提示：安静时，可选聊天和反应能帮上忙。",
    tip4: "提示：聊 1 分钟就可以把对方加为好友。",
    tip5: "提示：冷场时用 🎲 话题破冰。",
    ccHint: "🎙 实时字幕已开启——字幕会显示在这里",
    ccUnsupported: "🎙 此浏览器不支持实时字幕——请试试 Chrome 或 Edge",
 privacyP4: "自动翻译和实时字幕是可选的辅助功能：聊天和字幕文本可能会发送到翻译服务，你的浏览器也可能使用内置语音识别来生成字幕。你可以随时用 CC 按钮关闭字幕。我们不保存文字记录。",
    consent: "点击开始即表示你已满18岁并同意我们的", terms: "条款", and: "和", privacy: "隐私政策",
    online: "在线", offline: '离线',
    eyebrow: "两个陌生人。一个声音。没有身份。",
    title: "和陌生人<br />聊聊。",
    sub: "打开网站。按语言和兴趣匹配。开始说话。<br />无需账号。没有资料。无需摄像头。不会录音。",
    heroTrust: '免费。匿名。无需注册。无需摄像头。不录音。语音加密。无需下载。支持25种语言。仅限18岁以上。只有你的声音。',
    captionTitle: "不同的国家。同一种语言。 <span class=\"accent\">同一场对话。</span>",
    captionSub: "YAP 先按语言、地区和共同兴趣匹配——对话从你们都懂的语言开始。",
    footerAnonLink: "与陌生人匿名语音聊天", footerHowLink: "YAP、隐私与安全如何运作",
    menuHowTitle: "YAP <span class=\"accent\">如何运作</span>", menuSafetyTitle: "匿名，<span class=\"accent\">出口就在你手中。</span>",
    howStep1Title: "1. 打开 YAP", howStep1Desc: "无需注册、邮箱、电话号码或个人资料。 免费，直接在浏览器里用，无需下载。 手机或电脑都能用。", howStep2Title: "2. 点击开始通话", howStep2Desc: "允许使用麦克风。绝不会要求使用你的摄像头。我们会为你匹配一位现在在线的陌生人——先按语言、地区和共同兴趣，然后扩大范围，不让你久等。 语音用的流量远少于视频，普通 Wi-Fi 或移动数据就够了——不过信号弱时声音可能会中断。 只有在你按下开始后才会请求麦克风权限——仅仅打开这个页面绝不会请求。 开始前请将通知静音——提示音会被对方听到，还可能打断通话。", howStep3Title: "3. 直接聊", howStep3Desc: "以语音为主，可选聊天、表情反应和破冰话题。随时跳过、结束或举报。 戴耳机有助于避免回声，也能让身边的人听不到对方的声音。 安静的地方能让你的声音更清晰。背景里的人声和声响可能会透露比你想分享的更多的信息。 静音能让你在做决定前有片刻思考的时间。 提前想好如果被问住在哪里要回答得多模糊——只说国家或地区就够了。 连上后先打个招呼——一直沉默最容易被跳过。 倾听时出声回应——对方看不到你点头，一句简短的“真的吗？”就能让对话继续下去。 如果因为延迟你们同时开口，先停一下说“你先说”——轮流说话比互相抢话好得多。 多问开放式问题——“那是什么感觉？”比是或否更能聊下去——自己也一起回答，这样像互相分享，而不是采访。 跟上对方的节奏——对方开玩笑就一起开玩笑，对方讲真心话就放慢下来认真听。 如果因为周围太吵而静音，回答前记得取消静音——静音着说话听起来像你消失了一样。 如果有语言障碍，就放慢速度、用短句——简单的话比说得快更容易听懂。 不要把对方开免提让朋友旁听，也不要未经许可就用大声的音乐或电视盖过对方的声音。 当一次愉快的聊天必须结束时，在点“结束”前简单说一句“聊得很开心，保重”，比话说到一半就消失好得多——但如果感觉不对，直接离开就好，你不欠任何人一句告别。 不要以调情或性暗示评论开场——那是最快被跳过和举报的方式。 沉默几秒也很正常——对方很可能是在思考，而不是无聊，所以不必急着填满每一个停顿。 也要选一个附近的人不会喊出你真名的地方——对方也会听见。",
    howDiff: "YAP有何不同：没有粉丝、没有点赞、没有要展示的个人资料。两个陌生人、一个声音、没有身份——基本通话保持免费，永不以代币设限。<a href=\"/about\">阅读YAP、隐私与安全的运作方式</a>。", howOmegle: "在找一个为语音而非视频打造的Omegle替代品？YAP是<a href=\"/anonymous-voice-chat\">匿名随机语音聊天</a>：无需个人资料、摄像头或注册，与全球陌生人交谈。", howHonest: "坦白说：通话不录音，聊天不保存，但没有任何网站是完全无痕的。托管、网络和TURN提供商可处理IP与连接元数据，直接的点对点通话可能向对方设备暴露你的IP。",
    safety1Title: "一键退出", safety1Desc: "要举报对方，请在跳过或结束前点“举报”——举报也会结束通话。 无需解释，立即跳过或结束任何通话。举报粗鲁或不当的人；屡犯者会被限制。如果对方看起来未满18岁，请离开并举报。如果你感到真正的威胁，请联系当地有关部门。如果通话感觉不对劲，相信你的直觉并离开——你不需要证据。被举报的人不会被告知是你举报的。 如果你疲倦、喝醉或情绪脆弱，请等头脑清醒些再聊——这时更容易说太多，或错过危险信号。如果陌生人用录音威胁你，不要付款，也不要再发送任何东西——离开、举报，并联系当地有关部门。 删除好友只是把对方从你的列表中移除——知道你代码的人在你打开 YAP 时仍可尝试呼叫，所以不想聊的人就拒绝。 如果陌生人让你内疚，或威胁说你离开就举报你，你并不欠他什么——照样离开。", safety2Title: "守住你的匿名性", safety2Desc: "切勿向陌生人分享你的真实姓名、地址、居住的城市或街区、学校、工作单位、社交账号、密码或钱财信息。 切勿汇款或分享验证码。如果有人催你转到其他应用，请离开——那是危险信号。 不要约这里的人线下见面。不要点击陌生人发来的链接。 电话号码和电子邮箱也请只留给自己。 YAP 会自动隐藏陌生人在聊天中发送的链接和联系方式。 礼品卡代码和加密货币也是钱——无论对方的故事多紧急，都不要发给陌生人。 也请保密你的日常作息——你什么时候出门、平时去哪里、是否一个人在家，这些拼起来就能推断出你是谁。 如果想自我介绍，只用昵称——永远不要说出全名。 也不要发送你自己、你的房间或任何证件的照片——照片可能泄露比你想象更多的信息，而且无法收回。 不要因为陌生人要求就安装应用、共享屏幕或允许远程控制——账号就是这样被盗的。 如果你还是要见这里认识的人，千万不要独自前往——选择人多的公共场所，并告诉朋友你在哪里。 如果陌生人要你对亲近的人保密你们的聊天，那是危险信号——离开。 身边的人也可能暴露你——如果有人可能喊你的真名，开始前先换到更安静的地方。 也要注意键盘的联想建议——一不小心点一下，邮箱或地址就可能被填进聊天里，发送前先看一眼。", safety3Title: "仅语音，仅限18岁以上", safety3Desc: "无摄像头、无录音，通话聊天不保存。YAP仅限成人，即使聊天感觉友好也要小心。我们无法核实任何人的年龄。对方仍可能用另一台设备录音，所以不要说不想被保留的话。 不要因为陌生人要求就朗读句子或数字——一小段你的声音就可能被复制。 和家人约定一个只有真正的你才能回答的问题，这样用你声音伪造的紧急电话就会立刻露馅。 也不要在未经对方明确许可的情况下录音——在许多地方，这不仅无礼，而且违法。 <a href=\"/about\">阅读真实的隐私与安全详情</a>。",
    strangerLeftToast: "对方离开了。正在寻找新伙伴…", strangerLeftTitle: "对方已离开通话。", strangerLeftSub: "没关系。轻点一下就能遇到新伙伴。",
    prefLanguage: "语言",
    prefRegion: "地区",
    prefCountry: "你的国家",
    start: "开始聊天",
    finding: "正在寻找…",
    cancel: "取消",
    connected: "已连接",
    skip: "跳过",
    endCall: "结束",
    report: "举报",
    mute: "静音",
    unmute: "取消静音",
    hint: "打个招呼。友善一点。随时跳过。",
    connecting: "连接中…",
    chatPlaceholder: "输入消息…",
    send: "发送",
    stranger: "陌生人",
    settingsTitle: "设置",
    setMatch: "匹配", setAudio: "音频",
    pickTitle: "选择你的兴趣",
    done: "完成",
    faqTitle: "常见问题",
    faq1q: "YAP 免费吗？",
    faq1a: "是的。基本通话免费，无需银行卡、无需付款，永远不需要持有代币。 通话没有时间限制——想聊多久就聊多久。",
    faq2q: "需要账号吗？",
    faq2a: "不需要。无需注册、邮箱、电话、资料、摄像头或下载。打开网站就能聊。 开始时，浏览器只会请求使用你的麦克风——你可以随时在浏览器网站设置中撤销该权限。",
    faq3q: "通话会被录音吗？",
    faq3a: "不会。不录音、不保存聊天、没有历史记录。 会话数据只在你连接期间存在于服务器内存中。语音以加密方式传输（WebRTC DTLS-SRTP），中间的网络无法偷听。 YAP无法阻止对方用另一台设备录音，所以不要说不想被保留的话。",
    faq4q: "对方能看到什么？",
    faq4a: "只有你选择的国旗、语言和兴趣——永远看不到姓名或确切位置。 如果聊超过一分钟，会分享你可选的好友代码。和任何网站一样，托管和网络服务商可能处理 IP 地址；我们的隐私政策会诚实说明。 但他们能听到你的声音——口音和背景声可能暴露得比你想的更多，所以不要聊能识别你身份的细节。",
    faq5q: "我会和谁匹配？",
    faq5a: "一个随机在线的陌生人。先按语言、地区和共同兴趣寻找，然后扩大范围。如果还没有人在线，你会留在队列中，有人到来便立即连接——随时可以取消。 通话结束后，你不会立刻再次匹配到同一个人。 YAP 不会使用机器人或虚假的在线人数来显得比实际更热闹。",
    faq6q: "如果有人不礼貌？",
    faq6a: "在跳过或结束前点“举报”——举报也会结束通话，屡犯者会被限制。无需解释，你也可以立即跳过或结束。YAP 仅限成年人（18+）。切勿分享个人信息。切勿汇款或分享验证码。 被举报的人不会被告知是你举报的。通话结束后，对方没有办法再联系你——除非你们双方都选择把彼此加为好友。",
    appearance: "外观",
    soundLabel: "连接时声音",
    friendsLabel: "朋友",
    interestsLabel: "兴趣——认识喜好相同的人",
    findAnother: "找下一个",
    backHome: "返回首页",
    rateQ: "这次通话怎么样？",
    prefsNote: "对方只能看到你的国旗和语言——永远看不到你的确切位置。",
    free: "免费",
    noSignup: "无需注册",
    voiceOnly: "语音 + 聊天",
    noHistory: "没有记录",
    chatNote: "通话结束聊天就会消失，什么都不会保存。",
    chatEmpty: "也在聊天里打个招呼吧 👋",
    privacyShort: "隐私",
    termsShort: "条款",
    scopeStrict: "正在{region}寻找说{lang}的人…",
    scopeGlobal: "正在全球寻找说{lang}的人…",
    scopeAny: "正在把搜索扩大到所有语言…",
    micError: "聊天需要麦克风权限。请允许后再试一次。 如果之前拒绝过，请在浏览器网站设置中开启麦克风，然后刷新页面。 如果你是在 Instagram 或 TikTok 等其他应用内打开 YAP，请改用普通浏览器打开 globalyap.live——应用内浏览器经常会阻止麦克风。",
    rateLimited: "慢一点——一分钟后再试吧。",
    cooldown: "多次举报后你被暂时暂停了，请稍后再试。",
    disconnected: "连接断了，请再试一次。",
    reported: "谢谢你的举报，那通通话已经结束了。",
    hiccup: "连接有点卡——如果听不到对方，试试跳过。",
    footerTag: "YAP · 对另一头的人友善一点。",
    footerAbout: "YAP 是和真陌生人聊天的免费匿名语音聊天。没有账号，没有资料，没有摄像头，不录音。聊就完了。",
    shareYAP: "分享 YAP", shareInvite: "分享邀请", shareTitle: "YAP — 和陌生人聊天", shareText: "两个陌生人。一个声音。没有身份。直接聊。", addMeOnYap: "在 YAP 上加我：{code}", aboutLink: "关于 YAP",
    termsOfUse: "使用条款",
    pickNote: "我们会尽量让你和喜好相同的陌生人匹配。最多选五个。",
    dark: "🌙 深色",
    light: "☀️ 浅色",
    soundOn: "🔔 开", soundOnLabel: "开",
    soundOff: "🔕 关", soundOffLabel: "关",
    yourCode: "你的代码：",
    copy: "复制", copiedMsg: "已复制", copyFailedMsg: "复制失败",
    add: "添加",
    friendCodePlaceholder: "好友代码，例如 YAP-8K2P",
    friendsNote: "和一个人聊超过一分钟，你们就可以互加好友，之后只要对方开着 YAP 就能回拨。你的代码和好友列表只存在这个浏览器里。 只把代码告诉你愿意接到来电的人——任何拿到代码的人，都可以在 YAP 开着时尝试给你打电话。",
    reportTitle: "举报这个陌生人？",
    reportBody: "通话会结束。我们不保存录音或文字记录——你的举报只是帮助我们限制反复滥用。被举报的人不会被告知是你举报的。",
    reasonHarassment: "骚扰 / 辱骂",
    reasonSpam: "垃圾信息 / 诈骗",
    reasonSexual: "不想要的性内容",
    reasonOther: "其他",
    keepTalking: "继续聊",
    privacyTitle: "隐私，说实话",
    privacyP1: "YAP 不会问你的姓名、邮箱、电话号码或个人资料。通话不录音，通话中的聊天不保存，也没有通话记录。会话数据只在你连接期间存在于服务器内存中，通话结束就会删除。 语音以加密方式传输（WebRTC DTLS-SRTP），中间的网络无法偷听。",
    privacyP2: "好友功能是可选的：你的好友代码和好友列表只保存在你自己的浏览器里。你的代码只会在你们聊了超过一分钟后才分享给对方，服务器也只在你开着 YAP 时把它保存在内存里，好让好友能回拨给你。任何知道你代码的人都可以在 YAP 开着时尝试打给你——你随时可以拒绝。",
    privacyP3: "对方看到的国旗和语言是你自己选的——我们不会检测或分享你的确切位置。不过，你也并非完全不留痕迹：和任何网站一样，我们的托管服务商、你的网络，以及我们使用的 TURN 中继，都可能处理 IP 地址和连接元数据。如果通话是直接连接（点对点），对方的设备可能看到你的 IP 地址。我们尽量少收集数据，永远不会出售数据。",
    termsBody: "YAP 仅限成年人（18+）。你会和陌生人随机匹配，我们无法控制他们说什么。不要分享个人信息。骚扰、威胁、垃圾信息、诈骗和违法内容都被禁止，可能导致你被禁止使用本服务。需要时请使用跳过、结束和举报。本服务按现状提供，不作任何保证。",
    close: "关闭",
    rateThanks: "谢谢你的反馈。",
    statDuration: "时长",
    statCountry: "国家",
    statLanguage: "语言",
    addFriend: "＋ 加为好友", addFriendLabel: "加为好友",
    friendAdded: "✓ 已加为好友", friendAddedLabel: "已加为好友", invalidFriendCode: "这个代码看起来不对。请使用 YAP-XXXX 格式。",
    accept: "接听",
    decline: "拒绝",
    inviteCalling: "{code} 正在打给你…",
    friendOffline: "你的好友现在不在线。他们需要开着 YAP 才能接你的电话。",
    friendBusy: "你的好友现在正忙，过一会儿再试吧。",
    friendDeclined: "你的好友拒绝了通话。",
    linkCopied: "链接已复制：",
    noFriends: "还没有好友。聊超过一分钟就能加一个。",
    callBtn: "拨打",
    remove: "删除",
    callingFriend: "正在打给你的好友…",
    you: "你",
    endedTitle: "通话已结束",
    endedSub: "谢谢你聊天。准备好认识新的人了吗？",
    regions: { "global": "🌍 全球", "asia": "亚洲", "europe": "欧洲", "north-america": "北美洲", "south-america": "南美洲", "africa": "非洲", "oceania": "大洋洲", "middle-east": "中东" },
    interests: { music: "🎵 音乐", gaming: "🎮 游戏", movies: "🎬 电影", sports: "⚽ 运动", tech: "💻 科技", travel: "✈️ 旅行", food: "🍜 美食", books: "📚 书籍", crypto: "🪙 加密货币", life: "💬 生活" },
    feedbackBtn: "💬 反馈",
    feedbackLabel: "反馈",
    feedbackNote: "建议、投诉或故障报告 — 匿名，无需登录。请勿填写个人信息。",
    fbSuggestion: "💡 建议",
    fbSuggestionLabel: "建议",
    fbComplaint: "😤 投诉",
    fbComplaintLabel: "投诉",
    fbBug: "🐞 故障",
    fbBugLabel: "故障",
    fbReport: "🚨 举报",
    fbReportLabel: "举报",
    feedbackPlaceholder: "在这里写…",
    feedbackWriteFirst: "请先写点内容。",
    feedbackSending: "发送中…",
    feedbackSent: "✅ 已发送，谢谢！",
    feedbackFailed: "⚠️ 暂时无法发送，请稍后再试。",
    privacyP5: "反馈是可选的。如果你发送，消息会通过 Telegram 传给 YAP 团队，或临时保存在 YAP 服务器上，直到我们阅读后删除（也会自动过期）。请勿填写个人信息；我们不会附上通话或聊天内容。 我们在服务器内存中统计匿名汇总使用情况（访问、开始、已连接通话、平均时长、自选国家）以改进 YAP；这些统计不保存身份或原始 IP。",
  },
  ar: {
    skipToContent: "تخطي إلى المحتوى",
    pageTitle: "YAP — تحدث مع شخص غريب | محادثة صوتية عشوائية مجهولة ومجانية",
    metaDescription: "تحدث صوتيًا مع شخص غريب عشوائي، مجانًا وبشكل مجهول. بلا اشتراك، بلا حساب، بلا ملف شخصي، بلا كاميرا، بلا تسجيل، بلا تنزيل. 25 لغة. 18+. الصوت مشفّر.",
    darkTheme: "المظهر الداكن",
    liveCaptions: "الترجمة المباشرة",
    goodCall: "مكالمة جيدة", badCall: "مكالمة سيئة",
    sendReaction: "إرسال تفاعل",
    primaryNav: "الرئيسية",
    footerNav: "التذييل",
    footerMoreNav: "المزيد عن YAP",
    menuNav: "القائمة",
    callControls: "عناصر التحكم في المكالمة",
    icebreakersLabel: "بدايات المحادثة",
    reactionsLabel: "الترجمة والتفاعلات",
    chatLabel: "رسالة دردشة",
    partnerTyping: "الطرف الآخر يكتب",
    partnerReaction: "تفاعل الطرف الآخر",
    connectionPing: "زمن اتصال {ms} مللي ثانية", connectionUnknown: "جودة الاتصال غير معروفة",
    renameFriend: "إعادة تسمية {code}", saveName: "حفظ",
    helloBtn: "👋 مرحبًا",
    helloBtnLabel: "مرحبًا",
    fromWhereBtn: "🌍 من أين أنت؟",
    fromWhereBtnLabel: "من أين أنت؟",
    hobbiesBtn: "🎉 ما هواياتك؟",
    hobbiesBtnLabel: "ما هواياتك؟",
    topicBtn: "🎲 موضوع",
    topicBtnLabel: "موضوع",
    wyrBtn: "🃏 أيهما تفضل؟",
    wyrBtnLabel: "أيهما تفضل؟",
    partnerVolume: "🔊 مستوى صوت الطرف الآخر", partnerVolumeLabel: "مستوى صوت الطرف الآخر",
    micTestLabel: "🎙️ اختبار الميكروفون", micTestText: "اختبار الميكروفون",
    testMic: "اختبار الميكروفون",
    stopTest: "إيقاف الاختبار",
    micBlocked: "الميكروفون محظور",
    installApp: "📲 تثبيت تطبيق YAP", installAppLabel: "تثبيت تطبيق YAP",
    statsLine: "🎙️ {calls} مكالمة · {mins} دقيقة حديث · قابلت {countries} دولة",
    tip1: "نصيحة: اختر اهتماماتك لتقابل أشخاصًا يحبون الأشياء نفسها.",
    tip2: "نصيحة: يطابق YAP أولًا حسب اللغة والمنطقة والاهتمامات المشتركة.",
    tip3: "نصيحة: الدردشة الاختيارية والتفاعلات تساعد عندما يهدأ الحديث.",
    tip4: "نصيحة: تحدث دقيقة واحدة لإضافة شخص كصديق.",
    tip5: "نصيحة: 🎲 موضوع يكسر الصمت عندما يهدأ الحديث.",
    ccHint: "🎙 التعليقات المباشرة مفعّلة — ستظهر التعليقات هنا",
    ccUnsupported: "🎙 الترجمة الفورية غير مدعومة في هذا المتصفح — جرّب Chrome أو Edge",
 privacyP4: "الترجمة التلقائية والترجمة الفورية مساعدات اختيارية: قد يُرسَل نص الدردشة والترجمة الفورية إلى خدمة ترجمة، وقد يستخدم متصفحك التعرف على الصوت المدمج فيه لإنشاء الترجمة الفورية. أوقف الترجمة الفورية في أي وقت بزر CC. نحن لا نحتفظ بنصوص المحادثات.",
    consent: "بالضغط على ابدأ، تؤكد أن عمرك 18+ وتوافق على", terms: "الشروط", and: "و", privacy: "سياسة الخصوصية",
    online: "متصل", offline: 'غير متصل',
    eyebrow: "غريبان. صوت واحد. بلا هوية.",
    title: "تحدث مع<br />شخص غريب.",
    sub: "افتح الموقع. مطابقة حسب اللغة والاهتمامات. ابدأ الحديث.<br />بدون حساب. بدون ملف. بلا كاميرا. بدون تسجيل.",
    heroTrust: 'مجانًا. مجهول. بلا تسجيل. بلا كاميرا. بلا تسجيل للمكالمات. الصوت مشفّر. بلا تنزيل. 25 لغة. 18+ فقط. صوتك فقط.',
    captionTitle: "بلد مختلف. نفس اللغة. <span class=\"accent\">نفس المحادثة.</span>",
    captionSub: "يطابق YAP أولًا حسب اللغة والمنطقة والاهتمامات المشتركة — فتبدأ المحادثة بلغة تفهمونها معًا.",
    footerAnonLink: "محادثة صوتية مجهولة مع غرباء", footerHowLink: "كيف يعمل YAP والخصوصية والأمان",
    menuHowTitle: "كيف <span class=\"accent\">يعمل YAP</span>", menuSafetyTitle: "مجهول الهوية، و<span class=\"accent\">الخروج بيدك.</span>",
    howStep1Title: "١. افتح YAP", howStep1Desc: "بدون تسجيل أو بريد إلكتروني أو رقم هاتف أو ملف شخصي. مجاني، مباشرة في متصفحك — لا شيء لتنزيله. يعمل على الهاتف أو الكمبيوتر.", howStep2Title: "٢. اضغط ابدأ التحدث", howStep2Desc: "اسمح بالميكروفون. لن نطلب الكاميرا أبدًا. نطابقك مع غريب متصل الآن — أولًا حسب اللغة والمنطقة والاهتمامات المشتركة، ثم أوسع حتى لا تنتظر طويلًا. يستخدم الصوت بيانات أقل بكثير من الفيديو، لذا يكفي Wi-Fi أو بيانات جوال عادية — لكن الإشارة الضعيفة قد تقطع الصوت. لا يُطلب الميكروفون إلا بعد الضغط على ابدأ — أبدًا لمجرد فتح هذه الصفحة. اكتم الإشعارات قبل أن تبدأ — أصوات التنبيه تصل إلى الغريب وقد تقطع المكالمة.", howStep3Title: "٣. تحدث فقط", howStep3Desc: "الصوت أولًا، مع دردشة اختيارية وتفاعلات ومواضيع لكسر الجليد. تخطَّ أو أنهِ أو أبلغ في أي وقت. تساعد السماعات على تجنب الصدى وتمنع من حولك من سماع الطرف الآخر. يساعد المكان الهادئ على وصول صوتك بوضوح. قد تكشف الأصوات والأحاديث من حولك أكثر مما تريد مشاركته. كتم الصوت يمنحك لحظة للتفكير قبل أن تقرر. قرّر مسبقًا مدى غموض إجابتك إذا سُئلت أين تعيش — يكفي ذكر البلد أو المنطقة. قل مرحبًا عند الاتصال — الصمت هو أسرع طريقة لتخطيك. تفاعل بصوت مسموع أثناء الاستماع — فالطرف الآخر لا يرى إيماءك، لذا فإن ردًّا قصيرًا مثل «حقًا؟» يُبقي المحادثة حية. إذا بدأتما التحدث في الوقت نفسه بسبب التأخير، توقف لحظة وقل «تفضل» — التناوب أفضل من مقاطعة بعضكما. اسأل أسئلة مفتوحة — «وكيف كان ذلك؟» أفضل من نعم أو لا — وأجب عنها أنت أيضًا، حتى يكون تبادلًا لا مقابلة. جارِ طاقته: رُدّ بالمزاح إن كان يمزح، وأبطئ إن كان يخبرك بشيء حقيقي. إذا كتمت الميكروفون بسبب الضوضاء من حولك، فأعد تشغيله قبل الرد — الرد أثناء الكتم يبدو وكأنك اختفيت. إذا كان هناك حاجز لغوي، تحدث ببطء وبجمل قصيرة — الكلمات البسيطة تصل أفضل من الكلام السريع. لا تضع الغريب على مكبر الصوت ليستمع أصدقاؤك، ولا تغطِّ صوته بموسيقى أو تلفاز بصوت عالٍ دون إذن. عندما يجب أن تنتهي محادثة جيدة، فإن عبارة قصيرة مثل «سعدت بالحديث معك، اعتنِ بنفسك» قبل الضغط على إنهاء أفضل من الاختفاء في منتصف الجملة — لكن إذا شعرت أن شيئًا ما غير مريح، غادر ببساطة؛ فأنت لا تدين لأحد بوداع. لا تبدأ بالمغازلة أو التعليقات الجنسية — فهذه أسرع طريقة لتخطيك والإبلاغ عنك. بضع ثوانٍ من الصمت أمر طبيعي أيضًا — غالبًا ما يكون الطرف الآخر يفكّر، لا يشعر بالملل، فلا تتعجّل في ملء كل توقف. اختر أيضًا مكانًا لا ينادي فيه الأشخاص القريبون باسمك الحقيقي — فالغريب سيسمع ذلك أيضًا.",
    howDiff: "لماذا YAP مختلف: لا متابعون، لا إعجاب، لا ملف شخصي للاستعراض. غريبان، صوت واحد، بلا هوية — والمكالمات الأساسية تبقى مجانية، ولا تُحجب أبدًا بالرموز. <a href=\"/about\">اقرأ كيف يعمل YAP والخصوصية والسلامة</a>.", howOmegle: "تبحث عن بديل لـOmegle مصمم للصوت لا للفيديو؟ YAP هو <a href=\"/anonymous-voice-chat\">دردشة صوتية عشوائية مجهولة</a>: تحدث مع غرباء حول العالم دون ملف شخصي أو كاميرا أو تسجيل.", howHonest: "بصراحة: لا تُسجَّل المكالمات ولا تُحفظ الدردشة، لكن لا يوجد موقع بلا أثر. يمكن لمزودي الاستضافة والشبكة وTURN معالجة عنوان IP وبيانات الاتصال، وقد تُظهر المكالمة المباشرة بين الجهازين عنوان IP الخاص بك للجهاز الآخر.",
    safety1Title: "اخرج بلمسة واحدة", safety1Desc: "للإبلاغ عن شخص، اضغط «إبلاغ» قبل التخطي أو الإنهاء — الإبلاغ ينهي المكالمة أيضًا. تخطَّ أي مكالمة أو أنهِها فورًا دون شرح. أبلغ عن أي شخص وقح أو غير لائق؛ يتم تقييد المخالفين المتكررين. إذا بدا أن شخصًا ما دون 18 عامًا، فغادر وأبلغ عنه. إذا شعرت يومًا بتهديد حقيقي، فاتصل بالسلطات المحلية. إذا بدت المكالمة غريبة، ثق بهذا الشعور وغادر — لا تحتاج إلى دليل. لا يُخبَر الشخص الذي تبلّغ عنه بأنك أنت من بلّغ. إذا كنت متعبًا أو مخمورًا أو هشًّا عاطفيًّا، فانتظر حتى يصفو ذهنك — فمن الأسهل عندها أن تشارك أكثر مما ينبغي أو تفوتك علامة تحذير. إذا هدّدك غريب بتسجيل، فلا تدفع ولا ترسل أي شيء آخر — غادر وأبلغ وتواصل مع السلطات المحلية. حذف صديق يزيله من قائمتك فقط — أي شخص يعرف رمزك ما زال بإمكانه محاولة الاتصال بك أثناء فتح YAP، فارفض أي شخص لا تريد التحدث إليه. إذا جعلك غريب تشعر بالذنب أو هدد بالإبلاغ عنك إن غادرت، فأنت لا تدين له بشيء — غادر على أي حال.", safety2Title: "حافظ على سرية هويتك", safety2Desc: "لا تشارك أبدًا اسمك الحقيقي أو عنوانك أو مدينتك أو حيّك أو مدرستك أو عملك أو حساباتك الاجتماعية أو كلمات المرور أو تفاصيل المال مع غريب. لا ترسل المال أبدًا ولا تشارك رموز التحقق. إذا ضغط عليك أحدهم للانتقال إلى تطبيق آخر، غادر — فهذه علامة تحذير. لا ترتّب للقاء شخص من هنا وجهًا لوجه. لا تنقر على الروابط التي يرسلها غريب. احتفظ برقم هاتفك وبريدك الإلكتروني لنفسك أيضًا. يخفي YAP تلقائيًا الروابط وبيانات الاتصال التي يرسلها غريب في الدردشة. رموز بطاقات الهدايا والعملات المشفرة مال أيضًا — لا ترسلها أبدًا إلى غريب مهما بدت القصة عاجلة. احتفظ أيضًا بروتينك اليومي لنفسك — متى تغادر المنزل، وإلى أين تذهب عادةً، وما إذا كنت وحدك في المنزل، كلها قطع يمكن أن تكشف من أنت. إذا أردت التعريف بنفسك، فاستخدم اسمًا مستعارًا فقط — ولا تذكر اسمك الكامل أبدًا. لا ترسل أيضًا صورة لك أو لغرفتك أو لأي مستند — فالصورة قد تكشف أكثر مما قصدت ولا يمكن استرجاعها. لا تثبّت تطبيقًا ولا تشارك شاشتك ولا تمنح وصولًا عن بُعد لأن غريبًا طلب ذلك — هكذا تُسرق الحسابات. وإذا قابلت رغم ذلك شخصًا من هنا، فلا تذهب وحدك أبدًا — اختر مكانًا عامًا مزدحمًا وأخبر صديقًا بمكانك. إذا طلب منك غريب إبقاء محادثاتكما سرًّا عن المقربين منك، فهذه علامة تحذير — غادر. الأشخاص القريبون منك قد يكشفونك أيضًا — إذا كان أحدهم قد يناديك باسمك الحقيقي، انتقل إلى مكان أهدأ قبل أن تبدأ. انتبه أيضًا لاقتراحات لوحة المفاتيح — نقرة واحدة قد تُدخل بريدك أو عنوانك في الدردشة، لذا تحقق قبل الإرسال.", safety3Title: "صوت فقط، 18+ فقط", safety3Desc: "بدون كاميرا وبدون تسجيل، ودردشة المكالمة لا تُحفظ. YAP للبالغين فقط، فكن حذرًا حتى لو بدت المحادثة ودية. لا يمكننا التحقق من عمر أي شخص. قد يسجّل الغريب المكالمة بجهاز آخر، فلا تقل شيئًا لا تريد الاحتفاظ به. لا تقرأ بصوت عالٍ جملًا أو أرقامًا لمجرد أن غريبًا طلب ذلك — يمكن نسخ مقطع قصير من صوتك. اتفق على سؤال عائلي لا يستطيع الإجابة عنه إلا أنت الحقيقي، حتى تنكشف فورًا مكالمة طوارئ مزيفة بصوتك. ولا تسجّل الغريب بنفسك دون إذنه الواضح — ففي أماكن كثيرة هذا غير قانوني، وليس مجرد قلة أدب. <a href=\"/about\">اقرأ تفاصيل الخصوصية والسلامة الصادقة</a>.",
    strangerLeftToast: "غادر الطرف الآخر. جارٍ البحث عن شخص جديد…", strangerLeftTitle: "غادر الطرف الآخر المكالمة.", strangerLeftSub: "لا بأس. شخص جديد على بُعد لمسة واحدة.",
    prefLanguage: "اللغة",
    prefRegion: "المنطقة",
    prefCountry: "بلدك",
    start: "ابدأ الحديث",
    finding: "جارٍ البحث…",
    cancel: "إلغاء",
    connected: "متصل",
    skip: "تخطي",
    endCall: "إنهاء",
    report: "إبلاغ",
    mute: "كتم",
    unmute: "إلغاء الكتم",
    hint: "قل مرحبًا. كن لطيفًا. تخطَّ في أي وقت.",
    connecting: "جارٍ الاتصال…",
    chatPlaceholder: "اكتب رسالة…",
    send: "إرسال",
    stranger: "غريب",
    settingsTitle: "الإعدادات",
    setMatch: "المطابقة", setAudio: "الصوت",
    pickTitle: "اختر اهتماماتك",
    done: "تم",
    faqTitle: "الأسئلة الشائعة",
    faq1q: "هل YAP مجاني؟",
    faq1a: "نعم. المكالمات الأساسية مجانية — بلا بطاقة وبلا دفع — ولن تتطلب رموزًا أبدًا. لا يوجد حد زمني للمكالمة — تحدثا بقدر ما تريدان.",
    faq2q: "هل أحتاج حسابًا؟",
    faq2a: "لا. بدون تسجيل أو بريد أو هاتف أو ملف أو كاميرا أو تنزيل. افتح الموقع وتحدث. عند البدء، يطلب متصفحك الميكروفون فقط — ويمكنك إلغاء هذا الإذن في أي وقت من إعدادات الموقع في متصفحك.",
    faq3q: "هل تُسجَّل المكالمات؟",
    faq3a: "لا. لا تسجيل، ولا حفظ للدردشة، ولا سجل. بيانات الجلسة موجودة فقط في ذاكرة الخادم أثناء اتصالك. ينتقل الصوت مشفّرًا (WebRTC DTLS-SRTP)، فلا تستطيع الشبكات الوسيطة التنصّت. لا يستطيع YAP منع الطرف الآخر من التسجيل بجهاز آخر، فلا تقل شيئًا لا تريد الاحتفاظ به.",
    faq4q: "ماذا يرى الطرف الآخر؟",
    faq4a: "فقط علم بلدك ولغتك واهتماماتك المختارة — أبدًا اسمك أو موقعك الدقيق. إذا تحدثت أكثر من دقيقة، تُشارك شيفرة الصديق الاختيارية. وكأي موقع، قد تعالج جهات الاستضافة والشبكة عناوين IP؛ وسياسة الخصوصية لدينا تشرح ذلك بصدق. لكنهم يسمعون صوتك — فقد تكشف لهجتك وأصوات الخلفية أكثر مما تقصد، فتجنّب التفاصيل التي قد تعرّف بك.",
    faq5q: "مع من سأقترن؟",
    faq5a: "غريب عشوائي متصل الآن. نبحث أولًا بلغتك ومنطقتك واهتماماتكما المشتركة ثم نوسّع. إذا لم يكن أحد متصلًا بعد، تبقى في الانتظار وتتصل فور وصول شخص — ويمكنك الإلغاء في أي وقت. بعد انتهاء المكالمة، لن تتم مطابقتك مع الشخص نفسه مرة أخرى على الفور. لا يستخدم YAP روبوتات أو أرقامًا وهمية للمتصلين ليبدو أكثر ازدحامًا مما هو عليه.",
    faq6q: "إذا كان أحدهم وقحًا؟",
    faq6a: "اضغط «إبلاغ» قبل التخطي أو الإنهاء — الإبلاغ ينهي المكالمة أيضًا، ويتم تقييد المخالفين المتكررين. يمكنك أيضًا التخطي أو الإنهاء فورًا دون تفسير. YAP للبالغين فقط (18+). لا تشارك معلوماتك الشخصية أبدًا. لا ترسل المال أبدًا ولا تشارك رموز التحقق. لا يُخبَر الشخص الذي تبلّغ عنه بأنك أنت من بلّغ. بمجرد انتهاء المكالمة، لا توجد لدى ذلك الشخص أي وسيلة للتواصل معك مرة أخرى — إلا إذا اخترتما كلاكما إضافة بعضكما كأصدقاء.",
    appearance: "المظهر",
    soundLabel: "صوت عند الاتصال",
    friendsLabel: "الأصدقاء",
    interestsLabel: "الاهتمامات — قابل أشخاصًا باهتمامات مشابهة",
    findAnother: "ابحث عن آخر",
    backHome: "العودة للرئيسية",
    rateQ: "كيف كانت المكالمة؟",
    prefsNote: "لا يرى شريكك سوى علم بلدك ولغتك — أبدًا موقعك الدقيق.",
    free: "مجاني",
    noSignup: "بدون تسجيل",
    voiceOnly: "صوت + دردشة",
    noHistory: "بدون سجل",
    chatNote: "تختفي الدردشة عند انتهاء المكالمة. لا يُحفظ أي شيء.",
    chatEmpty: "قل مرحبًا في الدردشة أيضًا 👋",
    privacyShort: "الخصوصية",
    termsShort: "الشروط",
    scopeStrict: "جارٍ البحث عن متحدثين بـ {lang} في {region}…",
    scopeGlobal: "جارٍ البحث عن متحدثين بـ {lang} حول العالم…",
    scopeAny: "جارٍ توسيع البحث ليشمل أي لغة…",
    micError: "نحتاج إلى إذن الميكروفون للتحدث. اسمح به وحاول مرة أخرى. إذا حظرته من قبل، فعّل الميكروفون من إعدادات الموقع في متصفحك ثم أعد تحميل الصفحة. إذا فتحت YAP داخل تطبيق آخر مثل Instagram أو TikTok، فافتح globalyap.live في متصفحك العادي — فالمتصفحات داخل التطبيقات غالبًا ما تحظر الميكروفون.",
    rateLimited: "تمهّل قليلًا — حاول مرة أخرى بعد دقيقة.",
    cooldown: "تم إيقافك مؤقتًا بعد عدة بلاغات. حاول مرة أخرى لاحقًا.",
    disconnected: "انقطع الاتصال. حاول مرة أخرى.",
    reported: "شكرًا على الإبلاغ. انتهت تلك المكالمة.",
    hiccup: "هناك خلل في الاتصال — جرّب التخطي إذا لم تسمع الطرف الآخر.",
    footerTag: "YAP · كن لطيفًا مع الشخص في الطرف الآخر.",
    footerAbout: "YAP دردشة صوتية مجهولة ومجانية مع غرباء حقيقيين. بدون حساب، بدون ملف شخصي، بدون كاميرا، بدون تسجيل. تحدث فقط.",
    shareYAP: "شارك YAP", shareInvite: "شارك الدعوة", shareTitle: "YAP — تحدث إلى غريب", shareText: "غريبان. صوت واحد. بلا هوية. تحدث فقط.", addMeOnYap: "أضفني على YAP: {code}", aboutLink: "حول YAP",
    termsOfUse: "شروط الاستخدام",
    pickNote: "سنحاول مطابقتك مع غرباء يحبون الأشياء نفسها. اختر حتى خمسة.",
    dark: "🌙 داكن",
    light: "☀️ فاتح",
    soundOn: "🔔 تشغيل", soundOnLabel: "تشغيل",
    soundOff: "🔕 إيقاف", soundOffLabel: "إيقاف",
    yourCode: "رمزك:",
    copy: "نسخ", copiedMsg: "تم النسخ", copyFailedMsg: "فشل النسخ",
    add: "إضافة",
    friendCodePlaceholder: "رمز الصديق، مثل YAP-8K2P",
    friendsNote: "تحدث مع شخص لأكثر من دقيقة ويمكنكما إضافة بعضكما كأصدقاء، ثم الاتصال مجددًا متى كان YAP مفتوحًا لديه. يبقى رمزك وقائمة أصدقائك في هذا المتصفح فقط. شارك رمزك فقط مع الأشخاص الذين تريد أن يتصلوا بك — أي شخص لديه الرمز يمكنه محاولة الاتصال بك بينما YAP مفتوح.",
    reportTitle: "الإبلاغ عن هذا الغريب؟",
    reportBody: "ستنتهي المكالمة. لا نحفظ تسجيلات أو نصوصًا مفرّغة — بلاغك يساعدنا فقط على الحد من الإساءة المتكررة. لا يُخبَر الشخص الذي تبلّغ عنه بأنك أنت من بلّغ.",
    reasonHarassment: "مضايقة / إساءة",
    reasonSpam: "رسائل مزعجة / احتيال",
    reasonSexual: "محتوى جنسي غير مرغوب",
    reasonOther: "شيء آخر",
    keepTalking: "واصل الحديث",
    privacyTitle: "الخصوصية، بصراحة",
    privacyP1: "لا يطلب YAP اسمك أو بريدك الإلكتروني أو رقم هاتفك أو ملفك الشخصي. لا تُسجَّل المكالمات، ولا تُحفظ الدردشة أثناء المكالمة، ولا يوجد سجل مكالمات. توجد بيانات الجلسة فقط في ذاكرة الخادم أثناء اتصالك وتُحذف عند انتهاء المكالمة. ينتقل الصوت مشفّرًا (WebRTC DTLS-SRTP)، فلا تستطيع الشبكات الوسيطة التنصّت.",
    privacyP2: "الأصدقاء اختياريون: يُحفظ رمز صديقك وقائمة أصدقائك في متصفحك فقط. لا يُشارك رمزك مع الطرف الآخر إلا بعد أن تتحدثا لأكثر من دقيقة، ويحتفظ به الخادم في الذاكرة فقط أثناء فتحك YAP حتى يتمكن صديق من الاتصال بك مجددًا. يمكن لأي شخص يعرف رمزك محاولة الاتصال بك أثناء فتح YAP — ويمكنك دائمًا الرفض.",
    privacyP3: "علم البلد واللغة اللذان يراهما شريكك هما ما اخترته بنفسك — لا نكتشف موقعك الدقيق ولا نشاركه. ومع ذلك، فهذا لا يعني أنك لا تترك أي أثر: يمكن لمزوّد الاستضافة لدينا وشبكتك وأي مرحّل TURN نستخدمه معالجة عناوين IP وبيانات الاتصال الوصفية، كما في أي موقع. وإذا اتصلت المكالمة مباشرة (من نظير إلى نظير)، فقد يرى جهاز الطرف الآخر عنوان IP الخاص بك. نقلّل ما نجمعه إلى الحد الأدنى ولا نبيع البيانات أبدًا.",
    termsBody: "YAP للبالغين (18+) فقط. تُطابَق مع غرباء عشوائيًا؛ ولا يمكننا التحكم فيما يقولونه. لا تشارك معلومات شخصية. المضايقة والتهديدات والرسائل المزعجة والاحتيال والمحتوى غير القانوني محظورة وقد تؤدي إلى حظرك من الخدمة. استخدم التخطي وإنهاء المكالمة والإبلاغ متى احتجت إليها. تُقدَّم الخدمة كما هي، دون ضمانات.",
    close: "إغلاق",
    rateThanks: "شكرًا على ملاحظاتك.",
    statDuration: "المدة",
    statCountry: "البلد",
    statLanguage: "اللغة",
    addFriend: "＋ أضف كصديق", addFriendLabel: "أضف كصديق",
    friendAdded: "✓ تمت إضافة الصديق", friendAddedLabel: "تمت إضافة الصديق", invalidFriendCode: "يبدو أن هذا الرمز غير صحيح. استخدم الصيغة YAP-XXXX.",
    accept: "قبول",
    decline: "رفض",
    inviteCalling: "{code} يتصل بك…",
    friendOffline: "صديقك غير متصل الآن. يحتاج إلى فتح YAP لتلقي مكالمتك.",
    friendBusy: "صديقك مشغول الآن. حاول مرة أخرى بعد قليل.",
    friendDeclined: "رفض صديقك المكالمة.",
    linkCopied: "تم نسخ الرابط: ",
    noFriends: "لا أصدقاء بعد. تحدث لأكثر من دقيقة لإضافة صديق.",
    callBtn: "اتصال",
    remove: "إزالة",
    callingFriend: "جارٍ الاتصال بصديقك…",
    you: "أنت",
    endedTitle: "انتهت المكالمة",
    endedSub: "شكرًا على الدردشة. مستعد للقاء شخص جديد؟",
    regions: { "global": "🌍 عالمي", "asia": "آسيا", "europe": "أوروبا", "north-america": "أمريكا الشمالية", "south-america": "أمريكا الجنوبية", "africa": "أفريقيا", "oceania": "أوقيانوسيا", "middle-east": "الشرق الأوسط" },
    interests: { music: "🎵 موسيقى", gaming: "🎮 ألعاب", movies: "🎬 أفلام", sports: "⚽ رياضة", tech: "💻 تقنية", travel: "✈️ سفر", food: "🍜 طعام", books: "📚 كتب", crypto: "🪙 عملات رقمية", life: "💬 الحياة" },
    feedbackBtn: "💬 ملاحظات",
    feedbackLabel: "ملاحظات",
    feedbackNote: "اقتراحات أو شكاوى أو بلاغات عن أخطاء — مجهول، دون تسجيل دخول. لا تذكر معلومات شخصية.",
    fbSuggestion: "💡 اقتراح",
    fbSuggestionLabel: "اقتراح",
    fbComplaint: "😤 شكوى",
    fbComplaintLabel: "شكوى",
    fbBug: "🐞 خلل",
    fbBugLabel: "خلل",
    fbReport: "🚨 بلاغ",
    fbReportLabel: "بلاغ",
    feedbackPlaceholder: "اكتب هنا…",
    feedbackWriteFirst: "اكتب شيئًا أولًا.",
    feedbackSending: "جارٍ الإرسال…",
    feedbackSent: "✅ تم الإرسال، شكرًا لك!",
    feedbackFailed: "⚠️ تعذر الإرسال الآن، حاول لاحقًا.",
    privacyP5: "الملاحظات اختيارية. إذا أرسلتها، تصل رسالتك إلى فريق YAP عبر Telegram أو تُحفظ مؤقتًا على خادم YAP حتى نقرأها ثم نحذفها (وتنتهي صلاحيتها تلقائيًا أيضًا). لا تذكر معلومات شخصية؛ لا نرفق محتوى المكالمات أو الدردشة. نحسب الاستخدام المجمّع المجهول (الزيارات، البدء، المكالمات المتصلة، متوسط المدة، الدولة المختارة ذاتيًا) في ذاكرة الخادم لتحسين YAP؛ لا تُحفظ هوية أو IP خام في هذه الإحصاءات.",
  },
  hi: {
    skipToContent: "सामग्री पर जाएं",
    pageTitle: "YAP — किसी अजनबी से बात करें | मुफ़्त गुमनाम रैंडम वॉयस चैट",
    metaDescription: "किसी अनजान व्यक्ति से आवाज़ में बात करें, मुफ़्त और गुमनाम। कोई साइन-अप नहीं, कोई खाता नहीं, कोई प्रोफ़ाइल नहीं, कोई कैमरा नहीं, कोई रिकॉर्डिंग नहीं, कोई डाउनलोड नहीं। 25 भाषाएँ। 18+. आवाज़ एन्क्रिप्टेड है।",
    darkTheme: "डार्क थीम",
    liveCaptions: "लाइव कैप्शन",
    goodCall: "अच्छी कॉल", badCall: "बुरी कॉल",
    sendReaction: "प्रतिक्रिया भेजें",
    primaryNav: "मुख्य",
    footerNav: "फ़ुटर",
    footerMoreNav: "YAP के बारे में और जानें",
    menuNav: "मेनू",
    callControls: "कॉल नियंत्रण",
    icebreakersLabel: "बातचीत शुरू करने के विषय",
    reactionsLabel: "कैप्शन और प्रतिक्रियाएँ",
    chatLabel: "चैट संदेश",
    partnerTyping: "साथी टाइप कर रहा है",
    partnerReaction: "साथी ने प्रतिक्रिया दी",
    connectionPing: "कनेक्शन पिंग {ms} मिलीसेकंड", connectionUnknown: "कनेक्शन गुणवत्ता अज्ञात",
    renameFriend: "{code} का नाम बदलें", saveName: "सहेजें",
    helloBtn: "👋 नमस्ते",
    helloBtnLabel: "नमस्ते",
    fromWhereBtn: "🌍 आप कहाँ से हैं?",
    fromWhereBtnLabel: "आप कहाँ से हैं?",
    hobbiesBtn: "🎉 शौक क्या हैं?",
    hobbiesBtnLabel: "शौक क्या हैं?",
    topicBtn: "🎲 विषय",
    topicBtnLabel: "विषय",
    wyrBtn: "🃏 आप क्या पसंद करेंगे?",
    wyrBtnLabel: "आप क्या पसंद करेंगे?",
    partnerVolume: "🔊 साथी की आवाज़", partnerVolumeLabel: "साथी की आवाज़",
    micTestLabel: "🎙️ माइक्रोफ़ोन परीक्षण", micTestText: "माइक्रोफ़ोन परीक्षण",
    testMic: "माइक जाँचें",
    stopTest: "परीक्षण रोकें",
    micBlocked: "माइक अवरुद्ध है",
    installApp: "📲 YAP ऐप इंस्टॉल करें", installAppLabel: "YAP ऐप इंस्टॉल करें",
    statsLine: "🎙️ {calls} कॉल · {mins} मिनट बात · {countries} देशों से मिले",
    tip1: "सुझाव: रुचियाँ चुनें ताकि समान पसंद वाले लोगों से मिल सकें।",
    tip2: "सुझाव: YAP पहले भाषा, क्षेत्र और साझा रुचियों से मिलान करता है।",
    tip3: "सुझाव: जब बातचीत शांत हो जाए, तो वैकल्पिक चैट और रिएक्शन मदद करते हैं।",
    tip4: "सुझाव: किसी को दोस्त बनाने के लिए 1 मिनट बात करें।",
    tip5: "सुझाव: जब चुप्पी हो जाए तो 🎲 विषय से बात शुरू करें।",
    ccHint: "🎙 लाइव कैप्शन चालू — कैप्शन यहाँ दिखेगा",
    ccUnsupported: "🎙 इस ब्राउज़र में लाइव कैप्शन समर्थित नहीं हैं — Chrome या Edge आज़माएँ",
 privacyP4: "ऑटो-अनुवाद और लाइव कैप्शन वैकल्पिक सुविधाएँ हैं: चैट और कैप्शन का पाठ अनुवाद सेवा को भेजा जा सकता है, और आपका ब्राउज़र कैप्शन बनाने के लिए अपने अंतर्निहित वाक्-पहचान का उपयोग कर सकता है। CC बटन से कभी भी कैप्शन बंद करें। हम ट्रांसक्रिप्ट संग्रहीत नहीं करते।",
    consent: "शुरू दबाकर तुम पुष्टि करते हो कि तुम 18+ हो और हमारी", terms: "शर्तों", and: "और", privacy: "गोपनीयता नीति से सहमत हो",
    online: "ऑनलाइन", offline: 'ऑफ़लाइन',
    eyebrow: "दो अजनबी। एक आवाज़। कोई पहचान नहीं।",
    title: "किसी अजनबी से<br />बात करो।",
    sub: "साइट खोलो। भाषा और रुचियों के हिसाब से मैच। बात शुरू करो।<br />कोई खाता नहीं। कोई प्रोफ़ाइल नहीं। कोई कैमरा नहीं। कोई रिकॉर्डिंग नहीं।",
    heroTrust: 'मुफ़्त। गुमनाम। कोई साइन-अप नहीं। कोई कैमरा नहीं। कोई रिकॉर्डिंग नहीं। आवाज़ एन्क्रिप्टेड है। कोई डाउनलोड नहीं। 25 भाषाएँ। केवल 18+। सिर्फ़ आपकी आवाज़।',
    captionTitle: "अलग देश। वही भाषा। <span class=\"accent\">वही बातचीत।</span>",
    captionSub: "YAP पहले भाषा, क्षेत्र और साझा रुचियों से मिलान करता है — ताकि बातचीत उसी भाषा में शुरू हो जो दोनों समझते हैं।",
    footerAnonLink: "अजनबियों के साथ अनाम वॉयस चैट", footerHowLink: "YAP, गोपनीयता और सुरक्षा कैसे काम करते हैं",
    menuHowTitle: "YAP <span class=\"accent\">कैसे काम करता है</span>", menuSafetyTitle: "गुमनाम, <span class=\"accent\">निकास आपके हाथ में।</span>",
    howStep1Title: "1. YAP खोलें", howStep1Desc: "कोई साइन-अप, ईमेल, फ़ोन नंबर या प्रोफ़ाइल नहीं। मुफ़्त है, सीधे ब्राउज़र में — कुछ डाउनलोड नहीं करना। फ़ोन या कंप्यूटर पर चलता है।", howStep2Title: "2. बात शुरू करें दबाएँ", howStep2Desc: "अपना माइक्रोफ़ोन अनुमति दें। आपका कैमरा कभी नहीं माँगा जाएगा। हम आपको अभी ऑनलाइन किसी अजनबी से जोड़ते हैं — पहले भाषा, क्षेत्र और साझा रुचियों के अनुसार, फिर व्यापक रूप से ताकि आप हमेशा इंतज़ार न करें। आवाज़ वीडियो से कहीं कम डेटा इस्तेमाल करती है, इसलिए सामान्य Wi-Fi या मोबाइल डेटा काफ़ी है — हाँ, कमज़ोर सिग्नल से आवाज़ कट सकती है। आपका माइक्रोफ़ोन केवल Start दबाने के बाद ही माँगा जाता है — केवल यह पेज खोलने पर कभी नहीं। शुरू करने से पहले नोटिफ़िकेशन बंद कर दें — अलर्ट की आवाज़ सामने वाले तक जाती है और कॉल में रुकावट डाल सकती है।", howStep3Title: "3. बस बात करें", howStep3Desc: "आवाज़ पहले, वैकल्पिक चैट, प्रतिक्रियाएँ और आइसब्रेकर के साथ। कभी भी छोड़ें, समाप्त करें या रिपोर्ट करें। हेडफ़ोन से गूँज से बचने में मदद मिलती है और आस-पास के लोग सामने वाले की आवाज़ नहीं सुन पाते। शांत जगह से आपकी आवाज़ साफ़ सुनाई देती है।आस-पास की आवाज़ें और शोर आपकी इच्छा से ज़्यादा जानकारी दे सकते हैं। म्यूट करने से फैसला करने से पहले सोचने का एक पल मिलता है। पहले से तय कर लो कि अगर कोई पूछे तुम कहाँ रहते हो तो कितना अस्पष्ट जवाब दोगे — देश या क्षेत्र ही काफी है। जुड़ते ही नमस्ते कहें — चुप रहना स्किप होने का सबसे तेज़ तरीका है। सुनते समय आवाज़ से प्रतिक्रिया दें — सामने वाला आपका सिर हिलाना नहीं देख सकता, इसलिए छोटा-सा 'सच में?' बातचीत को ज़िंदा रखता है। अगर देरी की वजह से तुम दोनों एक साथ बोलने लगो, तो रुको और कहो 'पहले तुम बोलो' — बारी-बारी से बोलना एक-दूसरे की आवाज़ दबाने से बेहतर है। खुले सवाल पूछो — 'वह कैसा था?' हाँ-या-ना से बेहतर है — और खुद भी जवाब दो, ताकि यह अदला-बदली लगे, इंटरव्यू नहीं। सामने वाले के मूड के साथ चलो — वह मज़ाक करे तो मज़ाक में जवाब दो, और कुछ सच्चा बता रहा हो तो धीरे हो जाओ। अगर आसपास के शोर की वजह से म्यूट किया है, तो जवाब देने से पहले अनम्यूट कर लो — म्यूट रहकर बोलना ऐसा लगता है जैसे तुम गायब हो गए। अगर भाषा की दीवार हो तो धीरे और छोटे वाक्यों में बोलो — तेज़ बोलने से आसान शब्द ज़्यादा अच्छे से पहुँचते हैं। अजनबी को दोस्तों के सुनने के लिए स्पीकर पर न रखें, और बिना पूछे तेज़ संगीत या TV से उसकी आवाज़ न दबाएँ। जब कोई अच्छी बातचीत खत्म करनी हो, तो वाक्य के बीच में गायब होने से बेहतर है कि End दबाने से पहले छोटा-सा 'बात करके अच्छा लगा, अपना ख्याल रखना' कह दो — लेकिन अगर कुछ ठीक न लगे, तो बस चले जाओ; अलविदा कहना ज़रूरी नहीं है। छेड़छाड़ या यौन टिप्पणियों से शुरुआत न करो — स्किप और रिपोर्ट होने का यह सबसे तेज़ तरीका है। कुछ सेकंड की चुप्पी भी सामान्य है — सामने वाला शायद सोच रहा है, ऊब नहीं रहा, इसलिए हर ठहराव को भरने की जल्दी न करें। ऐसी जगह भी चुनें जहाँ आस-पास के लोग आपका असली नाम न पुकारें — अजनबी वह भी सुन लेगा।",
    howDiff: "YAP अलग क्यों है: कोई फ़ॉलोअर नहीं, कोई लाइक नहीं, दिखाने के लिए कोई प्रोफ़ाइल नहीं। दो अजनबी, एक आवाज़, कोई पहचान नहीं — और बुनियादी कॉल मुफ़्त रहती हैं, कभी टोकन से बंद नहीं। <a href=\"/about\">पढ़ें YAP, गोपनीयता और सुरक्षा कैसे काम करते हैं</a>।", howOmegle: "वीडियो के बजाय आवाज़ के लिए बना Omegle विकल्प खोज रहे हैं? YAP <a href=\"/anonymous-voice-chat\">गुमनाम रैंडम वॉयस चैट</a> है: बिना प्रोफ़ाइल, कैमरा या साइन-अप के दुनिया भर के अजनबियों से बात करें।", howHonest: "ईमानदारी से: कॉल रिकॉर्ड नहीं होतीं और चैट संग्रहीत नहीं होती, लेकिन कोई वेबसाइट पूरी तरह बिना निशान नहीं होती। होस्टिंग, नेटवर्क और TURN प्रदाता IP व कनेक्शन मेटाडेटा प्रोसेस कर सकते हैं, और सीधी पीयर-टू-पीयर कॉल आपका IP दूसरे डिवाइस को दिखा सकती है।",
    safety1Title: "एक टैप में बाहर निकलें", safety1Desc: "किसी की रिपोर्ट करने के लिए, छोड़ने या समाप्त करने से पहले रिपोर्ट दबाएँ — रिपोर्ट करने से कॉल भी समाप्त हो जाती है। बिना स्पष्टीकरण किसी भी कॉल को तुरंत छोड़ें या समाप्त करें। असभ्य या अनुचित व्यक्ति की रिपोर्ट करें; बार-बार उल्लंघन करने वालों को सीमित किया जाता है। यदि कोई 18 वर्ष से कम उम्र का लगे, तो कॉल छोड़ें और रिपोर्ट करें। अगर आपको कभी सच में खतरा महसूस हो, तो अपने स्थानीय अधिकारियों से संपर्क करें।अगर कॉल अजीब लगे, तो अपनी भावना पर भरोसा करें और निकल जाएं — सबूत की ज़रूरत नहीं है। जिस व्यक्ति की आप रिपोर्ट करते हैं, उसे नहीं बताया जाता कि वह आप थे। अगर आप थके हुए, नशे में या भावनात्मक रूप से कमज़ोर हैं, तो मन साफ़ होने तक रुकें — ऐसे में ज़रूरत से ज़्यादा बताना या चेतावनी का संकेत चूकना आसान होता है। अगर कोई अजनबी रिकॉर्डिंग की धमकी दे, तो पैसे न दें और कुछ और न भेजें — बाहर निकलें, रिपोर्ट करें और स्थानीय अधिकारियों से संपर्क करें। किसी दोस्त को हटाना उसे सिर्फ़ आपकी सूची से हटाता है — आपका कोड जानने वाला कोई भी व्यक्ति YAP खुले रहने पर अभी भी कॉल करने की कोशिश कर सकता है, इसलिए जिससे बात नहीं करना चाहते, उसे अस्वीकार कर दें। अगर कोई अजनबी आपको अपराधबोध महसूस कराए या धमकी दे कि जाने पर रिपोर्ट करेगा, तो आप उसके ऋणी नहीं हैं — फिर भी चले जाएँ।", safety2Title: "अपनी गुमनामी अपने पास रखें", safety2Desc: "अपना असली नाम, पता, शहर या मोहल्ला, स्कूल, कार्यस्थल, सोशल अकाउंट, पासवर्ड या पैसे की जानकारी किसी अजनबी से कभी साझा न करें।. कभी पैसे न भेजें और सत्यापन कोड साझा न करें। अगर कोई आपको दूसरे ऐप पर जाने के लिए दबाव डाले, तो निकल जाएं — यह चेतावनी का संकेत है। यहाँ मिले किसी व्यक्ति से आमने-सामने मिलने का वादा न करें। किसी अजनबी के भेजे लिंक पर क्लिक न करें। अपना फ़ोन नंबर और ईमेल भी अपने तक ही रखें। YAP चैट में अजनबी द्वारा भेजे गए लिंक और संपर्क विवरण अपने आप छिपा देता है। गिफ्ट कार्ड कोड और क्रिप्टो भी पैसा हैं — कहानी कितनी भी ज़रूरी लगे, अजनबी को कभी न भेजें। अपनी दिनचर्या भी निजी रखें — आप घर से कब निकलते हैं, आमतौर पर कहाँ जाते हैं, या घर पर अकेले हैं या नहीं, इन टुकड़ों से आपकी पहचान जुड़ सकती है। अगर अपना परिचय देना चाहो तो सिर्फ़ उपनाम इस्तेमाल करो — पूरा नाम कभी मत बताओ। अपनी, अपने कमरे या किसी दस्तावेज़ की फ़ोटो भी न भेजें — फ़ोटो आपके इरादे से ज़्यादा बता सकती है और वापस नहीं ली जा सकती। किसी अजनबी के कहने पर कभी ऐप इंस्टॉल न करें, स्क्रीन साझा न करें और रिमोट एक्सेस न दें — अकाउंट ऐसे ही चोरी होते हैं। फिर भी अगर आप यहाँ के किसी व्यक्ति से मिलें, तो कभी अकेले न जाएँ — भीड़भाड़ वाली सार्वजनिक जगह चुनें और किसी दोस्त को बताएँ कि आप कहाँ होंगे। अगर कोई अजनबी आपसे कहे कि अपनी बातचीत अपने करीबी लोगों से छिपाकर रखो, तो यह खतरे का संकेत है — निकल जाइए। आसपास के लोग भी तुम्हारी पहचान बता सकते हैं — अगर कोई तुम्हारा असली नाम पुकार सकता है, तो शुरू करने से पहले किसी शांत जगह पर चले जाओ। अपने कीबोर्ड के सुझावों पर भी ध्यान दो — एक टैप से तुम्हारा ईमेल या पता चैट में आ सकता है, इसलिए भेजने से पहले देख लो।", safety3Title: "केवल आवाज़, केवल 18+", safety3Desc: "कोई कैमरा नहीं, कोई रिकॉर्डिंग नहीं, और कॉल चैट संग्रहीत नहीं होती। YAP केवल वयस्कों के लिए है, इसलिए बातचीत दोस्ताना लगे तब भी सावधान रहें। हम किसी की उम्र की पुष्टि नहीं कर सकते। कोई अजनबी किसी दूसरे डिवाइस से रिकॉर्ड कर सकता है, इसलिए ऐसी बात न कहें जिसे आप रखना न चाहें। किसी अजनबी के कहने पर वाक्य या संख्याएँ ज़ोर से न पढ़ें — आपकी आवाज़ की छोटी क्लिप भी कॉपी की जा सकती है। परिवार के साथ ऐसा सवाल तय करें जिसका जवाब सिर्फ़ असली आप दे सकें, ताकि आपकी आवाज़ में किया गया नकली आपातकालीन कॉल तुरंत पकड़ा जाए। और अजनबी की स्पष्ट अनुमति के बिना खुद रिकॉर्ड न करें — कई जगहों पर यह सिर्फ़ बदतमीज़ी नहीं, गैरकानूनी भी है। <a href=\"/about\">ईमानदार गोपनीयता और सुरक्षा विवरण पढ़ें</a>।",
    strangerLeftToast: "सामने वाला चला गया। नया साथी खोज रहे हैं…", strangerLeftTitle: "सामने वाला कॉल छोड़कर चला गया।", strangerLeftSub: "कोई बात नहीं। नया साथी बस एक टैप दूर है।",
    prefLanguage: "भाषा",
    prefRegion: "क्षेत्र",
    prefCountry: "तुम्हारा देश",
    start: "बात शुरू करो",
    finding: "किसी को खोज रहे हैं…",
    cancel: "रद्द करें",
    connected: "जुड़ गया",
    skip: "छोड़ो",
    endCall: "समाप्त",
    report: "रिपोर्ट",
    mute: "म्यूट",
    unmute: "अनम्यूट",
    hint: "नमस्ते कहो। अच्छे बनो। कभी भी छोड़ो।",
    connecting: "जोड़ रहे हैं…",
    chatPlaceholder: "संदेश लिखो…",
    send: "भेजो",
    stranger: "अजनबी",
    settingsTitle: "सेटिंग्स",
    setMatch: "मिलान", setAudio: "ऑडियो",
    pickTitle: "अपनी रुचियाँ चुनो",
    done: "हो गया",
    faqTitle: "अक्सर पूछे सवाल",
    faq1q: "क्या YAP मुफ़्त है?",
    faq1a: "हाँ। बुनियादी कॉल मुफ़्त हैं — कोई कार्ड नहीं, कोई भुगतान नहीं — और टोकन कभी नहीं चाहिए। कॉल की कोई समय-सीमा नहीं है — जितनी देर दोनों चाहें बात करें।",
    faq2q: "क्या खाता चाहिए?",
    faq2a: "नहीं। पंजीकरण, ईमेल, फ़ोन, प्रोफ़ाइल, कैमरा या डाउनलोड नहीं। साइट खोलो और बात करो। शुरू करने पर तुम्हारा ब्राउज़र सिर्फ़ माइक्रोफ़ोन की अनुमति माँगेगा — तुम ब्राउज़र की साइट सेटिंग में कभी भी यह अनुमति वापस ले सकते हो।",
    faq3q: "क्या कॉल रिकॉर्ड होती हैं?",
    faq3a: "नहीं। रिकॉर्डिंग नहीं, चैट सहेजा नहीं जाता, इतिहास नहीं। सेशन डेटा केवल आपके कनेक्ट रहने तक सर्वर मेमोरी में रहता है। आवाज़ एन्क्रिप्ट होकर जाती है (WebRTC DTLS-SRTP), इसलिए बीच का नेटवर्क सुन नहीं सकता। YAP दूसरे व्यक्ति को किसी अन्य डिवाइस से रिकॉर्ड करने से नहीं रोक सकता, इसलिए ऐसा कुछ न कहें जिसे आप सहेजा नहीं रखना चाहते।",
    faq4q: "दूसरा व्यक्ति क्या देखता है?",
    faq4a: "सिर्फ़ तुम्हारा झंडा, भाषा और चुनी रुचियाँ — नाम या सटीक स्थान कभी नहीं। अगर एक मिनट से ज़्यादा बात हो, तो तुम्हारा वैकल्पिक फ्रेंड कोड साझा होता है। किसी भी साइट की तरह होस्टिंग और नेटवर्क प्रदाता IP पता प्रोसेस कर सकते हैं; हमारी गोपनीयता नीति यह ईमानदारी से बताती है। लेकिन वे तुम्हारी आवाज़ सुनते हैं — तुम्हारा लहजा और पृष्ठभूमि की आवाज़ें तुम्हारी मंशा से ज़्यादा बता सकती हैं, इसलिए पहचान उजागर करने वाली बातें न कहो।",
    faq5q: "मुझे किससे जोड़ा जाएगा?",
    faq5a: "ऑनलाइन किसी यादृच्छिक अजनबी से। पहले भाषा, क्षेत्र और साझा रुचियाँ, फिर खोज बढ़ाते हैं। अगर अभी कोई ऑनलाइन नहीं है, तो आप कतार में रहते हैं और किसी के आते ही जुड़ जाते हैं — कभी भी रद्द कर सकते हैं। कॉल खत्म होने के बाद आपको उसी व्यक्ति से तुरंत फिर नहीं जोड़ा जाएगा। YAP असल से ज़्यादा व्यस्त दिखने के लिए बॉट या नकली ऑनलाइन संख्या का इस्तेमाल नहीं करता।",
    faq6q: "कोई बदतमीज़ हो तो?",
    faq6a: "छोड़ने या समाप्त करने से पहले रिपोर्ट दबाएँ — रिपोर्ट करने से कॉल भी समाप्त हो जाती है, और बार-बार नियम तोड़ने वालों को सीमित किया जाता है। बिना स्पष्टीकरण के तुम तुरंत छोड़ या समाप्त भी कर सकते हो। YAP केवल वयस्कों (18+) के लिए है। अपनी निजी जानकारी कभी साझा न करो। कभी पैसे न भेजें और सत्यापन कोड साझा न करें। जिस व्यक्ति की आप रिपोर्ट करते हैं, उसे नहीं बताया जाता कि वह आप थे। कॉल खत्म होते ही उस अजनबी के पास तुमसे फिर संपर्क करने का कोई तरीका नहीं रहता — जब तक तुम दोनों ने एक-दूसरे को दोस्त के रूप में जोड़ने का फैसला न किया हो।",
    appearance: "रूप",
    soundLabel: "जुड़ने पर आवाज़",
    friendsLabel: "दोस्त",
    interestsLabel: "रुचियाँ — समान पसंद वालों से मिलो",
    findAnother: "दूसरा खोजो",
    backHome: "होम पर वापस",
    rateQ: "कॉल कैसी रही?",
    prefsNote: "तुम्हारा साथी सिर्फ़ तुम्हारे देश का झंडा और भाषा देखता है — तुम्हारी सटीक लोकेशन कभी नहीं।",
    free: "मुफ़्त",
    noSignup: "साइन-अप नहीं",
    voiceOnly: "आवाज़ + चैट",
    noHistory: "कोई इतिहास नहीं",
    chatNote: "कॉल खत्म होते ही चैट गायब हो जाती है। कुछ भी सहेजा नहीं जाता।",
    chatEmpty: "चैट में भी नमस्ते कहो 👋",
    privacyShort: "गोपनीयता",
    termsShort: "शर्तें",
    scopeStrict: "{region} में {lang} बोलने वालों को खोज रहे हैं…",
    scopeGlobal: "पूरी दुनिया में {lang} बोलने वालों को खोज रहे हैं…",
    scopeAny: "खोज किसी भी भाषा तक बढ़ा रहे हैं…",
    micError: "बात करने के लिए माइक्रोफ़ोन की अनुमति ज़रूरी है। कृपया अनुमति दो और फिर कोशिश करो। अगर तुमने पहले ब्लॉक किया था, तो ब्राउज़र की साइट सेटिंग्स में माइक चालू करके पेज फिर से लोड करो। अगर तुमने YAP किसी दूसरे ऐप जैसे Instagram या TikTok के अंदर खोला है, तो globalyap.live को अपने सामान्य ब्राउज़र में खोलो — ऐप के अंदर वाले ब्राउज़र अक्सर माइक्रोफ़ोन ब्लॉक कर देते हैं।",
    rateLimited: "थोड़ा धीरे — एक मिनट बाद फिर कोशिश करो।",
    cooldown: "कई रिपोर्ट के बाद तुम अस्थायी रूप से रोके गए हो। कृपया बाद में फिर कोशिश करो।",
    disconnected: "कनेक्शन टूट गया। कृपया फिर कोशिश करो।",
    reported: "रिपोर्ट के लिए धन्यवाद। वह कॉल खत्म हो गई है।",
    hiccup: "कनेक्शन में अड़चन है — अगर आवाज़ न आए तो छोड़ो दबाकर देखो।",
    footerTag: "YAP · दूसरी तरफ़ वाले इंसान के साथ अच्छा व्यवहार करो।",
    footerAbout: "YAP असली अजनबियों के साथ मुफ़्त गुमनाम वॉइस चैट है। कोई खाता नहीं, कोई प्रोफ़ाइल नहीं, कोई कैमरा नहीं, कोई रिकॉर्डिंग नहीं। बस बात करो।",
    shareYAP: "YAP शेयर करो", shareInvite: "निमंत्रण शेयर करो", shareTitle: "YAP — किसी अजनबी से बात करो", shareText: "दो अजनबी। एक आवाज़। कोई पहचान नहीं। बस बात करो।", addMeOnYap: "मुझे YAP पर जोड़ो: {code}", aboutLink: "YAP के बारे में",
    termsOfUse: "उपयोग की शर्तें",
    pickNote: "हम तुम्हें उन्हीं अजनबियों से जोड़ने की कोशिश करेंगे जिन्हें वही चीज़ें पसंद हैं। अधिकतम पाँच चुनो।",
    dark: "🌙 डार्क",
    light: "☀️ लाइट",
    soundOn: "🔔 चालू", soundOnLabel: "चालू",
    soundOff: "🔕 बंद", soundOffLabel: "बंद",
    yourCode: "तुम्हारा कोड:",
    copy: "कॉपी करो", copiedMsg: "कॉपी हो गया", copyFailedMsg: "कॉपी नहीं हो सका",
    add: "जोड़ो",
    friendCodePlaceholder: "दोस्त का कोड, जैसे YAP-8K2P",
    friendsNote: "किसी से एक मिनट से ज़्यादा बात करो और तुम एक-दूसरे को दोस्त बना सकते हो, फिर जब भी वह YAP खोले, वापस कॉल कर सकते हो। तुम्हारा कोड और दोस्तों की सूची सिर्फ़ इसी ब्राउज़र में रहती है। अपना कोड सिर्फ़ उन्हीं लोगों को दो जिनसे तुम कॉल पाना चाहते हो — जिसके पास कोड होगा, वह YAP खुले रहने पर तुम्हें कॉल करने की कोशिश कर सकता है।",
    reportTitle: "इस अजनबी की रिपोर्ट करें?",
    reportBody: "कॉल खत्म हो जाएगी। हम रिकॉर्डिंग या ट्रांसक्रिप्ट नहीं रखते — तुम्हारी रिपोर्ट सिर्फ़ बार-बार होने वाले दुरुपयोग को सीमित करने में मदद करती है। जिस व्यक्ति की आप रिपोर्ट करते हैं, उसे नहीं बताया जाता कि वह आप थे।",
    reasonHarassment: "उत्पीड़न / गाली-गलौज",
    reasonSpam: "स्पैम / धोखाधड़ी",
    reasonSexual: "अवांछित यौन सामग्री",
    reasonOther: "कुछ और",
    keepTalking: "बात जारी रखो",
    privacyTitle: "गोपनीयता, ईमानदारी से",
    privacyP1: "YAP तुम्हारा नाम, ईमेल, फ़ोन नंबर या प्रोफ़ाइल नहीं माँगता। कॉल रिकॉर्ड नहीं होतीं, कॉल के दौरान की चैट सहेजी नहीं जाती, और कोई कॉल इतिहास नहीं है। सेशन डेटा सिर्फ़ तब तक सर्वर की मेमोरी में रहता है जब तक तुम जुड़े हो, और कॉल खत्म होते ही मिटा दिया जाता है। आवाज़ एन्क्रिप्ट होकर जाती है (WebRTC DTLS-SRTP), इसलिए बीच का नेटवर्क सुन नहीं सकता।",
    privacyP2: "दोस्त वैकल्पिक हैं: तुम्हारा दोस्त कोड और दोस्तों की सूची सिर्फ़ तुम्हारे अपने ब्राउज़र में सहेजी जाती है। तुम्हारा कोड दूसरे व्यक्ति के साथ सिर्फ़ तब साझा होता है जब तुम एक मिनट से ज़्यादा बात कर चुके हो, और सर्वर उसे सिर्फ़ तब तक मेमोरी में रखता है जब तक तुमने YAP खुला रखा है, ताकि दोस्त तुम्हें वापस कॉल कर सके। जो भी तुम्हारा कोड जानता है, वह YAP खुले रहने पर तुम्हें कॉल करने की कोशिश कर सकता है — तुम हमेशा मना कर सकते हो।",
    privacyP3: "तुम्हारा साथी जो देश का झंडा और भाषा देखता है, वह तुमने खुद चुनी है — हम तुम्हारी सटीक लोकेशन न पता लगाते हैं, न साझा करते हैं। फिर भी, तुम बिल्कुल कोई निशान नहीं छोड़ते, ऐसा नहीं है: हमारा होस्टिंग प्रदाता, तुम्हारा नेटवर्क, और हम जो भी TURN रिले इस्तेमाल करते हैं, वे IP पते और कनेक्शन मेटाडेटा प्रोसेस कर सकते हैं, जैसे किसी भी वेबसाइट पर होता है। अगर कॉल सीधे जुड़ती है (पीयर-टू-पीयर), तो दूसरे व्यक्ति का डिवाइस तुम्हारा IP पता देख सकता है। हम जितना हो सके उतना कम डेटा इकट्ठा करते हैं और डेटा कभी नहीं बेचते।",
    termsBody: "YAP सिर्फ़ वयस्कों (18+) के लिए है। तुम्हें यादृच्छिक रूप से अजनबियों से जोड़ा जाता है; वे क्या कहते हैं, यह हम नियंत्रित नहीं कर सकते। निजी जानकारी साझा मत करो। उत्पीड़न, धमकी, स्पैम, धोखाधड़ी और गैरकानूनी सामग्री मना है और इससे सेवा से ब्लॉक किया जा सकता है। जब ज़रूरत हो, छोड़ो, समाप्त और रिपोर्ट का इस्तेमाल करो। सेवा जैसी है वैसी ही दी जाती है, बिना किसी गारंटी के।",
    close: "बंद करो",
    rateThanks: "फ़ीडबैक के लिए धन्यवाद।",
    statDuration: "अवधि",
    statCountry: "देश",
    statLanguage: "भाषा",
    addFriend: "＋ दोस्त बनाओ", addFriendLabel: "दोस्त बनाओ",
    friendAdded: "✓ दोस्त जुड़ गया", friendAddedLabel: "दोस्त जुड़ गया", invalidFriendCode: "वह कोड सही नहीं लग रहा। YAP-XXXX फ़ॉर्मेट इस्तेमाल करो।",
    accept: "स्वीकार करो",
    decline: "मना करो",
    inviteCalling: "{code} तुम्हें कॉल कर रहा है…",
    friendOffline: "तुम्हारा दोस्त अभी ऑनलाइन नहीं है। तुम्हारी कॉल पाने के लिए उसे YAP खुला रखना होगा।",
    friendBusy: "तुम्हारा दोस्त अभी व्यस्त है। थोड़ी देर बाद फिर कोशिश करो।",
    friendDeclined: "तुम्हारे दोस्त ने कॉल मना कर दी।",
    linkCopied: "लिंक कॉपी हो गया: ",
    noFriends: "अभी कोई दोस्त नहीं। किसी को जोड़ने के लिए एक मिनट से ज़्यादा बात करो।",
    callBtn: "कॉल करो",
    remove: "हटाओ",
    callingFriend: "तुम्हारे दोस्त को कॉल कर रहे हैं…",
    you: "तुम",
    endedTitle: "कॉल समाप्त",
    endedSub: "बात करने के लिए धन्यवाद। किसी नए से मिलने के लिए तैयार हो?",
    regions: { "global": "🌍 ग्लोबल", "asia": "एशिया", "europe": "यूरोप", "north-america": "उत्तरी अमेरिका", "south-america": "दक्षिण अमेरिका", "africa": "अफ़्रीका", "oceania": "ओशिनिया", "middle-east": "मध्य पूर्व" },
    interests: { music: "🎵 संगीत", gaming: "🎮 गेमिंग", movies: "🎬 फ़िल्में", sports: "⚽ खेल", tech: "💻 टेक", travel: "✈️ यात्रा", food: "🍜 खाना", books: "📚 किताबें", crypto: "🪙 क्रिप्टो", life: "💬 ज़िंदगी" },
    feedbackBtn: "💬 फ़ीडबैक",
    feedbackLabel: "फ़ीडबैक",
    feedbackNote: "सुझाव, शिकायत या बग रिपोर्ट — गुमनाम, लॉगिन नहीं। व्यक्तिगत जानकारी न लिखें।",
    fbSuggestion: "💡 सुझाव",
    fbSuggestionLabel: "सुझाव",
    fbComplaint: "😤 शिकायत",
    fbComplaintLabel: "शिकायत",
    fbBug: "🐞 बग",
    fbBugLabel: "बग",
    fbReport: "🚨 रिपोर्ट",
    fbReportLabel: "रिपोर्ट",
    feedbackPlaceholder: "यहाँ लिखें…",
    feedbackWriteFirst: "पहले कुछ लिखें।",
    feedbackSending: "भेजा जा रहा है…",
    feedbackSent: "✅ भेज दिया, धन्यवाद!",
    feedbackFailed: "⚠️ अभी नहीं भेजा जा सका, बाद में फिर कोशिश करें।",
    privacyP5: "फ़ीडबैक वैकल्पिक है। भेजने पर आपका संदेश Telegram के ज़रिए YAP टीम तक पहुँचता है या हमारे पढ़कर हटाने तक YAP सर्वर पर अस्थायी रूप से रखा जाता है (यह अपने आप समाप्त भी हो जाता है)। व्यक्तिगत जानकारी न लिखें; कॉल या चैट की सामग्री नहीं जोड़ी जाती। YAP को बेहतर बनाने के लिए हम सर्वर मेमोरी में अनाम समग्र उपयोग (विज़िट, शुरुआत, जुड़ी कॉल, औसत अवधि, स्वयं चुना देश) गिनते हैं; इन आँकड़ों में कोई पहचान या कच्चा IP नहीं रखा जाता।",
  },
  th: {
    skipToContent: "ข้ามไปยังเนื้อหา",
    pageTitle: "YAP — คุยกับคนแปลกหน้า | แชทเสียงสุ่มฟรีแบบไม่ระบุตัวตน",
    metaDescription: "คุยเสียงกับคนแปลกหน้าแบบสุ่ม ฟรีและไม่ระบุตัวตน ไม่ต้องสมัคร ไม่มีบัญชี ไม่มีโปรไฟล์ ไม่มีกล้อง ไม่มีการบันทึก ไม่ต้องดาวน์โหลด 25 ภาษา 18+. เสียงเข้ารหัส",
    darkTheme: "ธีมมืด",
    liveCaptions: "คำบรรยายสด",
    goodCall: "สายดี", badCall: "สายไม่ดี",
    sendReaction: "ส่งรีแอ็กชัน",
    primaryNav: "หลัก",
    footerNav: "ส่วนท้าย",
    footerMoreNav: "เพิ่มเติมเกี่ยวกับ YAP",
    menuNav: "เมนู",
    callControls: "ตัวควบคุมการโทร",
    icebreakersLabel: "หัวข้อเริ่มบทสนทนา",
    reactionsLabel: "คำบรรยายและปฏิกิริยา",
    chatLabel: "ข้อความแชท",
    partnerTyping: "คู่สนทนากำลังพิมพ์",
    partnerReaction: "คู่สนทนาแสดงปฏิกิริยา",
    connectionPing: "ปิงการเชื่อมต่อ {ms} มิลลิวินาที", connectionUnknown: "ไม่ทราบคุณภาพการเชื่อมต่อ",
    renameFriend: "เปลี่ยนชื่อ {code}", saveName: "บันทึก",
    helloBtn: "👋 สวัสดี",
    helloBtnLabel: "สวัสดี",
    fromWhereBtn: "🌍 มาจากไหน?",
    fromWhereBtnLabel: "มาจากไหน?",
    hobbiesBtn: "🎉 งานอดิเรกคืออะไร?",
    hobbiesBtnLabel: "งานอดิเรกคืออะไร?",
    topicBtn: "🎲 หัวข้อ",
    topicBtnLabel: "หัวข้อ",
    wyrBtn: "🃏 ชอบแบบไหนมากกว่า?",
    wyrBtnLabel: "ชอบแบบไหนมากกว่า?",
    partnerVolume: "🔊 ระดับเสียงคู่สนทนา", partnerVolumeLabel: "ระดับเสียงคู่สนทนา",
    micTestLabel: "🎙️ ทดสอบไมโครโฟน", micTestText: "ทดสอบไมโครโฟน",
    testMic: "ทดสอบไมค์",
    stopTest: "หยุดทดสอบ",
    micBlocked: "ไมค์ถูกบล็อก",
    installApp: "📲 ติดตั้งแอป YAP", installAppLabel: "ติดตั้งแอป YAP",
    statsLine: "🎙️ โทร {calls} ครั้ง · คุย {mins} นาที · เจอ {countries} ประเทศ",
    tip1: "เคล็ดลับ: เลือกความสนใจเพื่อเจอคนที่ชอบสิ่งเดียวกัน",
    tip2: "เคล็ดลับ: YAP จับคู่ตามภาษา ภูมิภาค และความสนใจร่วมกันก่อน",
    tip3: "เคล็ดลับ: แชทเสริมและปฏิกิริยาช่วยได้เมื่อบทสนทนาเงียบลง",
    tip4: "เคล็ดลับ: คุย 1 นาทีเพื่อเพิ่มใครสักคนเป็นเพื่อน",
    tip5: "เคล็ดลับ: 🎲 หัวข้อช่วยทำลายความเงียบ",
    ccHint: "🎙 เปิดคำบรรยายสดแล้ว — คำบรรยายจะแสดงที่นี่",
    ccUnsupported: "🎙 เบราว์เซอร์นี้ไม่รองรับคำบรรยายสด — ลอง Chrome หรือ Edge",
 privacyP4: "การแปลอัตโนมัติและคำบรรยายสดเป็นตัวช่วยเสริม: ข้อความแชทและคำบรรยายอาจถูกส่งไปยังบริการแปลภาษา และเบราว์เซอร์ของคุณอาจใช้การรู้จำเสียงในตัวเพื่อสร้างคำบรรยาย ปิดคำบรรยายได้ทุกเมื่อด้วยปุ่ม CC เราไม่เก็บข้อความถอดเสียง",
    consent: "การแตะเริ่มถือว่าคุณยืนยันว่าอายุ 18+ และยอมรับ", terms: "ข้อกำหนด", and: "และ", privacy: "นโยบายความเป็นส่วนตัว",
    online: "ออนไลน์", offline: 'ออฟไลน์',
    eyebrow: "คนแปลกหน้าสองคน เสียงเดียว ไม่มีตัวตน",
    title: "คุยกับ<br />คนแปลกหน้า",
    sub: "เปิดเว็บ จับคู่ตามภาษาและความสนใจ เริ่มคุยเลย<br />ไม่ต้องมีบัญชี ไม่มีโปรไฟล์ ไม่มีกล้อง ไม่บันทึก",
    heroTrust: 'ฟรี ไม่ระบุตัวตน ไม่ต้องสมัคร ไม่มีกล้อง ไม่มีการบันทึก เสียงเข้ารหัส ไม่ต้องดาวน์โหลด 25 ภาษา 18+ เท่านั้น มีแค่เสียงของคุณ',
    captionTitle: "คนละประเทศ ภาษาเดียวกัน <span class=\"accent\">บทสนทนาเดียวกัน</span>",
    captionSub: "YAP จับคู่ตามภาษา ภูมิภาค และความสนใจร่วมกันก่อน — บทสนทนาจึงเริ่มในภาษาที่เข้าใจกันทั้งคู่",
    footerAnonLink: "แชทเสียงไม่ระบุตัวตนกับคนแปลกหน้า", footerHowLink: "YAP ความเป็นส่วนตัว และความปลอดภัยทำงานอย่างไร",
    menuHowTitle: "YAP <span class=\"accent\">ทำงานอย่างไร</span>", menuSafetyTitle: "ไม่ระบุตัวตน <span class=\"accent\">ออกได้ทุกเมื่อ</span>",
    howStep1Title: "1. เปิด YAP", howStep1Desc: "ไม่ต้องสมัคร อีเมล เบอร์โทร หรือโปรไฟล์ ฟรี ใช้ในเบราว์เซอร์ได้เลย ไม่ต้องดาวน์โหลด ใช้ได้ทั้งมือถือและคอมพิวเตอร์", howStep2Title: "2. กดเริ่มคุย", howStep2Desc: "อนุญาตไมโครโฟนของคุณ เราจะไม่ขอใช้กล้องของคุณเลย เราจะจับคู่คุณกับคนแปลกหน้าที่ออนไลน์อยู่ตอนนี้ — ก่อนตามภาษา ภูมิภาค และความสนใจร่วมกัน แล้วขยายวงกว้างขึ้นเพื่อไม่ให้คุณรอนาน เสียงใช้ข้อมูลน้อยกว่าวิดีโอมาก Wi-Fi หรือเน็ตมือถือธรรมดาจึงพอ แต่สัญญาณอ่อนอาจทำให้เสียงขาดหายได้ ไมโครโฟนของคุณจะถูกขอเฉพาะหลังจากกดเริ่มเท่านั้น ไม่ใช่แค่เปิดหน้านี้ ปิดเสียงการแจ้งเตือนก่อนเริ่ม — เสียงเตือนจะไปถึงคู่สนทนาและอาจขัดจังหวะการคุยได้", howStep3Title: "3. คุยได้เลย", howStep3Desc: "เสียงเป็นหลัก พร้อมแชทเสริม รีแอ็กชัน และหัวข้อละลายพฤติกรรม ข้าม จบ หรือรายงานได้ทุกเมื่อ หูฟังช่วยลดเสียงสะท้อนและไม่ให้คนรอบข้างได้ยินเสียงคู่สนทนา ที่เงียบช่วยให้เสียงของคุณชัดเจนขึ้น. เสียงคนและเสียงรอบตัวอาจเปิดเผยมากกว่าที่คุณตั้งใจจะแบ่งปัน การปิดเสียงช่วยให้มีเวลาคิดสักครู่ก่อนตัดสินใจ ตัดสินใจล่วงหน้าว่าจะตอบแบบกว้าง ๆ แค่ไหนถ้าถูกถามว่าอยู่ที่ไหน — แค่ประเทศหรือภูมิภาคก็พอ เมื่อเชื่อมต่อแล้วทักทายก่อน — การเงียบคือวิธีที่ถูกข้ามเร็วที่สุด ตอบสนองออกเสียงขณะฟัง — อีกฝ่ายมองไม่เห็นคุณพยักหน้า คำสั้นๆ อย่าง 'จริงเหรอ?' จึงช่วยให้บทสนทนาไปต่อได้ ถ้าเริ่มพูดพร้อมกันเพราะสัญญาณหน่วง ให้หยุดสักครู่แล้วบอกว่า 'เชิญก่อนเลย' — ผลัดกันพูดดีกว่าพูดทับกัน ถามคำถามปลายเปิด — 'แล้วมันเป็นยังไง?' ดีกว่าใช่หรือไม่ใช่ — และตอบเองด้วย จะได้รู้สึกเหมือนแลกเปลี่ยนกัน ไม่ใช่สัมภาษณ์ ตามพลังงานของเขา — เขาล้อเล่นก็ล้อกลับ เขากำลังเล่าเรื่องจริงก็ช้าลงหน่อย ถ้าปิดไมค์เพราะเสียงรอบตัว เปิดไมค์ก่อนตอบนะ — ตอบตอนไมค์ปิดจะฟังเหมือนคุณหายไป ถ้ามีกำแพงภาษา ให้พูดช้าลงและใช้ประโยคสั้น ๆ — คำง่าย ๆ สื่อได้ดีกว่าพูดเร็ว อย่าเปิดลำโพงให้เพื่อนฟังคนแปลกหน้า หรือเปิดเพลง/TV ดังกลบเสียงเขาโดยไม่ขออนุญาตก่อน เมื่อบทสนทนาที่ดีต้องจบลง การพูดสั้นๆ ว่า 'ดีใจที่ได้คุยกัน ดูแลตัวเองนะ' ก่อนกดจบ ดีกว่าหายไปกลางประโยคมาก — แต่ถ้ารู้สึกว่าไม่โอเค ก็ออกไปได้เลย ไม่จำเป็นต้องบอกลา อย่าเปิดด้วยคำจีบหรือคอมเมนต์ทางเพศ — นั่นคือวิธีที่เร็วที่สุดที่จะถูกข้ามและถูกรายงาน เงียบไปไม่กี่วินาทีก็เป็นเรื่องปกติ — อีกฝ่ายน่าจะกำลังคิดอยู่ ไม่ได้เบื่อ อย่ารีบเติมทุกช่วงเงียบ เลือกที่ที่คนใกล้ตัวจะไม่เรียกชื่อจริงของคุณด้วย — คนแปลกหน้าจะได้ยินเช่นกัน",
    howDiff: "ทำไม YAP ถึงต่าง: ไม่มีผู้ติดตาม ไม่มีไลก์ ไม่มีโปรไฟล์ให้โชว์ คนแปลกหน้าสองคน หนึ่งเสียง ไม่มีตัวตน — และการโทรพื้นฐานยังฟรี ไม่เคยถูกล็อกด้วยโทเคน <a href=\"/about\">อ่านว่า YAP ความเป็นส่วนตัว และความปลอดภัยทำงานอย่างไร</a>", howOmegle: "กำลังหาทางเลือกแทน Omegle ที่สร้างเพื่อเสียงแทนวิดีโอใช่ไหม? YAP คือ <a href=\"/anonymous-voice-chat\">แชทเสียงสุ่มแบบไม่ระบุตัวตน</a>: คุยกับคนแปลกหน้าทั่วโลกโดยไม่มีโปรไฟล์ กล้อง หรือการสมัคร", howHonest: "พูดตรง ๆ: การโทรไม่ถูกบันทึกและแชทไม่ถูกเก็บ แต่ไม่มีเว็บไซต์ใดไร้ร่องรอย ผู้ให้บริการโฮสติ้ง เครือข่าย และ TURN อาจประมวลผล IP และข้อมูลการเชื่อมต่อ และการโทรแบบ peer-to-peer โดยตรงอาจเปิดเผย IP ของคุณให้อุปกรณ์อีกฝ่าย",
    safety1Title: "ออกได้ในแตะเดียว", safety1Desc: "หากต้องการรายงานใคร ให้แตะรายงานก่อนข้ามหรือจบสาย — การรายงานจะจบสายด้วย ข้ามหรือจบการโทรใดก็ได้ทันที ไม่ต้องอธิบาย รายงานคนที่หยาบคายหรือไม่เหมาะสม ผู้กระทำซ้ำจะถูกจำกัด หากใครดูอายุต่ำกว่า 18 ปี ให้ออกและรายงาน หากรู้สึกถูกคุกคามจริง ๆ โปรดติดต่อเจ้าหน้าที่ในพื้นที่ของคุณ ถ้าการโทรดูแปลก ๆ ให้เชื่อความรู้สึกนั้นแล้วออกเลย ไม่ต้องมีหลักฐานคนที่คุณรายงานจะไม่ได้รับแจ้งว่าเป็นคุณ ถ้าคุณเหนื่อย เมา หรืออารมณ์เปราะบาง ให้รอจนกว่าจะมีสติชัดเจนกว่านี้ เพราะช่วงนั้นจะเผลอเล่ามากเกินไปหรือมองข้ามสัญญาณเตือนได้ง่าย หากคนแปลกหน้าขู่ด้วยคลิปเสียง อย่าจ่ายเงินหรือส่งอะไรเพิ่ม — ออกไป รายงาน และติดต่อเจ้าหน้าที่ท้องถิ่น การลบเพื่อนเป็นเพียงการเอาออกจากรายการของคุณเท่านั้น — ใครก็ตามที่รู้รหัสของคุณยังสามารถพยายามโทรหาได้ขณะที่ YAP เปิดอยู่ ดังนั้นปฏิเสธคนที่คุณไม่อยากคุยด้วย ถ้าคนแปลกหน้าทำให้คุณรู้สึกผิด หรือขู่ว่าจะรายงานถ้าคุณออกไป คุณไม่ได้ติดหนี้อะไรเขา — ออกไปเลย", safety2Title: "รักษาความไม่ระบุตัวตนของคุณไว้", safety2Desc: "อย่าแชร์ชื่อจริง ที่อยู่ เมืองหรือย่านที่อยู่ โรงเรียน ที่ทำงาน บัญชีโซเชียล รหัสผ่าน หรือรายละเอียดเงินของคุณกับคนแปลกหน้า. ห้ามโอนเงินหรือแชร์รหัสยืนยันเด็ดขาด ถ้ามีใครเร่งให้ย้ายไปแอปอื่น ให้ออกเลย นั่นคือสัญญาณเตือน อย่านัดเจอตัวจริงกับคนที่เจอที่นี่ อย่าคลิกลิงก์ที่คนแปลกหน้าส่งมา เก็บเบอร์โทรและอีเมลไว้กับตัวเองด้วย YAP ซ่อนลิงก์และข้อมูลติดต่อที่คนแปลกหน้าส่งมาในแชทโดยอัตโนมัติ รหัสบัตรของขวัญและคริปโตก็คือเงินเช่นกัน — อย่าส่งให้คนแปลกหน้า ไม่ว่าเรื่องจะเร่งด่วนแค่ไหน เก็บกิจวัตรประจำวันไว้เป็นเรื่องส่วนตัวด้วย — เวลาที่คุณออกจากบ้าน สถานที่ที่คุณไปเป็นประจำ หรือการอยู่บ้านคนเดียว สามารถปะติดปะต่อจนรู้ว่าคุณคือใครได้ ถ้าอยากแนะนำตัว ใช้แค่ชื่อเล่นเท่านั้น — อย่าบอกชื่อเต็มเด็ดขาด อย่าส่งรูปของคุณ ห้องของคุณ หรือเอกสารใด ๆ ด้วย — รูปอาจเปิดเผยมากกว่าที่คุณตั้งใจและเรียกคืนไม่ได้ อย่าติดตั้งแอป แชร์หน้าจอ หรือให้สิทธิ์ควบคุมระยะไกลเพราะคนแปลกหน้าขอ — นั่นคือวิธีที่บัญชีถูกยึด หากคุณยังจะไปพบใครสักคนจากที่นี่ อย่าไปคนเดียวเด็ดขาด — เลือกสถานที่สาธารณะที่มีคนพลุกพล่าน และบอกเพื่อนว่าคุณจะอยู่ที่ไหน ถ้าคนแปลกหน้าขอให้คุณเก็บการคุยกันเป็นความลับจากคนใกล้ตัว นั่นคือสัญญาณอันตราย — ออกไปเลย คนรอบตัวก็เปิดเผยตัวตนของคุณได้เช่นกัน — ถ้ามีใครอาจเรียกชื่อจริงของคุณ ให้ย้ายไปอยู่ที่เงียบกว่าก่อนเริ่ม ระวังคำแนะนำจากคีย์บอร์ดด้วย — แตะครั้งเดียวอีเมลหรือที่อยู่ของคุณอาจหลุดเข้าไปในแชทได้ ดูก่อนกดส่งเสมอ", safety3Title: "เสียงอย่างเดียว 18+ เท่านั้น", safety3Desc: "ไม่มีกล้อง ไม่มีการบันทึก และแชทระหว่างโทรไม่ถูกเก็บ YAP สำหรับผู้ใหญ่เท่านั้น จึงระวังแม้บทสนทนาจะดูเป็นมิตร เราไม่สามารถตรวจสอบอายุของใครได้ คนแปลกหน้ายังอาจบันทึกด้วยอุปกรณ์อื่นได้ จึงอย่าพูดสิ่งที่ไม่อยากให้ถูกเก็บไว้ อย่าอ่านประโยคหรือตัวเลขออกเสียงเพียงเพราะคนแปลกหน้าขอ — คลิปเสียงสั้น ๆ ของคุณก็ถูกเลียนแบบได้ ตกลงคำถามครอบครัวที่ตัวจริงของคุณเท่านั้นตอบได้ เพื่อให้สายฉุกเฉินปลอมที่ใช้เสียงของคุณถูกจับได้ทันที และอย่าบันทึกเสียงคนแปลกหน้าเองโดยไม่ได้รับอนุญาตอย่างชัดเจน — ในหลายแห่งนั่นผิดกฎหมาย ไม่ใช่แค่เสียมารยาท <a href=\"/about\">อ่านรายละเอียดความเป็นส่วนตัวและความปลอดภัยอย่างตรงไปตรงมา</a>",
    strangerLeftToast: "อีกฝ่ายออกไปแล้ว กำลังหาคนใหม่…", strangerLeftTitle: "อีกฝ่ายออกจากสายแล้ว", strangerLeftSub: "ไม่เป็นไร แตะครั้งเดียวก็เจอคนใหม่",
    prefLanguage: "ภาษา",
    prefRegion: "ภูมิภาค",
    prefCountry: "ประเทศของคุณ",
    start: "เริ่มคุย",
    finding: "กำลังหาคน…",
    cancel: "ยกเลิก",
    connected: "เชื่อมต่อแล้ว",
    skip: "ข้าม",
    endCall: "วางสาย",
    report: "รายงาน",
    mute: "ปิดไมค์",
    unmute: "เปิดไมค์",
    hint: "ทักทายหน่อย ใจดีไว้ ข้ามได้ตลอด",
    connecting: "กำลังเชื่อมต่อ…",
    chatPlaceholder: "พิมพ์ข้อความ…",
    send: "ส่ง",
    stranger: "คนแปลกหน้า",
    settingsTitle: "การตั้งค่า",
    setMatch: "การจับคู่", setAudio: "เสียง",
    pickTitle: "เลือกความสนใจของคุณ",
    done: "เสร็จ",
    faqTitle: "คำถามที่พบบ่อย",
    faq1q: "YAP ฟรีไหม?",
    faq1a: "ฟรี การโทรพื้นฐานฟรี ไม่ต้องใช้บัตร ไม่ต้องจ่าย และไม่ต้องถือโทเคนเลย ไม่จำกัดเวลาโทร — คุยได้นานเท่าที่ทั้งสองฝ่ายต้องการ",
    faq2q: "ต้องมีบัญชีไหม?",
    faq2a: "ไม่ต้อง ไม่สมัคร ไม่มีอีเมล เบอร์ โปรไฟล์ กล้อง หรือดาวน์โหลด เปิดเว็บแล้วคุยเลย เมื่อเริ่ม เบราว์เซอร์จะขอเฉพาะไมโครโฟนของคุณ — คุณสามารถเพิกถอนสิทธิ์นั้นได้ทุกเมื่อในการตั้งค่าเว็บไซต์ของเบราว์เซอร์",
    faq3q: "สายถูกบันทึกไหม?",
    faq3a: "ไม่บันทึก ไม่เก็บแชท ไม่มีประวัติ ข้อมูลเซสชันอยู่เฉพาะในหน่วยความจำเซิร์ฟเวอร์ขณะคุณเชื่อมต่อเท่านั้น เสียงเดินทางแบบเข้ารหัส (WebRTC DTLS-SRTP) เครือข่ายระหว่างทางจึงแอบฟังไม่ได้ YAP ไม่สามารถห้ามอีกฝ่ายบันทึกเสียงด้วยอุปกรณ์อื่นได้ จึงอย่าพูดสิ่งที่ไม่อยากให้ถูกเก็บไว้",
    faq4q: "อีกฝ่ายเห็นอะไร?",
    faq4a: "แค่ธงประเทศ ภาษา และความสนใจที่เลือก ไม่เห็นชื่อหรือตำแหน่งที่แน่นอน. หากคุยเกินหนึ่งนาที จะแชร์รหัสเพื่อนแบบเลือกได้ของคุณ เช่นเดียวกับทุกเว็บไซต์ ผู้ให้บริการโฮสติ้งและเครือข่ายอาจประมวลผลที่อยู่ IP นโยบายความเป็นส่วนตัวของเราอธิบายเรื่องนี้อย่างตรงไปตรงมา แต่เขาได้ยินเสียงของคุณ — สำเนียงและเสียงรอบข้างอาจบอกมากกว่าที่คุณตั้งใจ จึงอย่าพูดรายละเอียดที่ระบุตัวคุณได้",
    faq5q: "จะจับคู่กับใคร?",
    faq5a: "คนแปลกหน้าแบบสุ่มที่ออนไลน์อยู่ ค้นจากภาษา ภูมิภาค และความสนใจร่วมกันก่อนแล้วขยาย ถ้ายังไม่มีใครออนไลน์ คุณจะอยู่ในคิวและเชื่อมต่อทันทีที่มีคนมา — ยกเลิกได้ทุกเมื่อ หลังจากการโทรสิ้นสุด คุณจะไม่ถูกจับคู่กับคนเดิมอีกทันที YAP ไม่ใช้บอทหรือตัวเลขคนออนไลน์ปลอมเพื่อให้ดูคึกคักกว่าความเป็นจริง",
    faq6q: "ถ้ามีคนหยาบคาย?",
    faq6a: "แตะรายงานก่อนข้ามหรือจบสาย — การรายงานจะจบสายด้วย และผู้ที่ทำผิดซ้ำจะถูกจำกัด คุณข้ามหรือจบสายทันทีได้เช่นกัน ไม่ต้องอธิบาย YAP สำหรับผู้ใหญ่ (18+) เท่านั้น อย่าแชร์ข้อมูลส่วนตัว ห้ามโอนเงินหรือแชร์รหัสยืนยันเด็ดขาด คนที่คุณรายงานจะไม่ได้รับแจ้งว่าเป็นคุณ เมื่อสายจบลง คนแปลกหน้านั้นไม่มีทางติดต่อคุณได้อีก — เว้นแต่ทั้งสองฝ่ายเลือกเพิ่มกันเป็นเพื่อน",
    appearance: "ธีม",
    soundLabel: "เสียงเมื่อเชื่อมต่อ",
    friendsLabel: "เพื่อน",
    interestsLabel: "ความสนใจ — เจอคนที่ชอบเหมือนกัน",
    findAnother: "หาคนต่อไป",
    backHome: "กลับหน้าแรก",
    rateQ: "สายนี้เป็นยังไง?",
    prefsNote: "อีกฝ่ายจะเห็นแค่ธงประเทศและภาษาของคุณ — ไม่เห็นตำแหน่งที่แน่นอนของคุณเด็ดขาด",
    free: "ฟรี",
    noSignup: "ไม่ต้องสมัคร",
    voiceOnly: "เสียง + แชท",
    noHistory: "ไม่มีประวัติ",
    chatNote: "แชทจะหายไปเมื่อวางสาย ไม่มีอะไรถูกเก็บไว้",
    chatEmpty: "ทักทายในแชทด้วยสิ 👋",
    privacyShort: "ความเป็นส่วนตัว",
    termsShort: "ข้อกำหนด",
    scopeStrict: "กำลังหาคนพูด{lang}ใน{region}…",
    scopeGlobal: "กำลังหาคนพูด{lang}ทั่วโลก…",
    scopeAny: "กำลังขยายการค้นหาไปทุกภาษา…",
    micError: "ต้องอนุญาตไมค์ก่อนถึงจะคุยได้ อนุญาตแล้วลองอีกครั้งนะ ถ้าเคยบล็อกไว้ ให้เปิดไมค์ในการตั้งค่าเว็บไซต์ของเบราว์เซอร์ แล้วโหลดหน้าใหม่ ถ้าเปิด YAP ในแอปอื่นอย่าง Instagram หรือ TikTok ให้เปิด globalyap.live ในเบราว์เซอร์ปกติแทน เพราะเบราว์เซอร์ในแอปมักบล็อกไมค์",
    rateLimited: "ช้าลงหน่อย — ลองอีกครั้งในอีกหนึ่งนาที",
    cooldown: "คุณถูกพักชั่วคราวหลังมีรายงานหลายครั้ง ลองอีกครั้งภายหลังนะ",
    disconnected: "การเชื่อมต่อหลุด ลองอีกครั้งนะ",
    reported: "ขอบคุณที่รายงาน สายนั้นจบลงแล้ว",
    hiccup: "การเชื่อมต่อสะดุด — ถ้าไม่ได้ยินเสียงเขา ลองกดข้ามดู",
    footerTag: "YAP · ใจดีกับคนที่อยู่อีกฝั่งหน่อยนะ",
    footerAbout: "YAP คือแชทเสียงไม่ระบุตัวตนฟรีกับคนแปลกหน้าตัวจริง ไม่มีบัญชี ไม่มีโปรไฟล์ ไม่มีกล้อง ไม่บันทึก แค่คุยเลย",
    shareYAP: "แชร์ YAP", shareInvite: "แชร์คำเชิญ", shareTitle: "YAP — คุยกับคนแปลกหน้า", shareText: "คนแปลกหน้าสองคน เสียงเดียว ไม่ต้องระบุตัวตน แค่คุยกัน", addMeOnYap: "เพิ่มฉันใน YAP: {code}", aboutLink: "เกี่ยวกับ YAP",
    termsOfUse: "ข้อกำหนดการใช้งาน",
    pickNote: "เราจะพยายามจับคู่คุณกับคนแปลกหน้าที่ชอบอะไรเหมือนกัน เลือกได้สูงสุดห้าอย่าง",
    dark: "🌙 มืด",
    light: "☀️ สว่าง",
    soundOn: "🔔 เปิด", soundOnLabel: "เปิด",
    soundOff: "🔕 ปิด", soundOffLabel: "ปิด",
    yourCode: "รหัสของคุณ:",
    copy: "คัดลอก", copiedMsg: "คัดลอกแล้ว", copyFailedMsg: "คัดลอกไม่สำเร็จ",
    add: "เพิ่ม",
    friendCodePlaceholder: "รหัสเพื่อน เช่น YAP-8K2P",
    friendsNote: "คุยกับใครเกินหนึ่งนาทีก็เพิ่มกันเป็นเพื่อนได้ แล้วโทรกลับได้ทุกเมื่อที่เขาเปิด YAP อยู่ รหัสและรายชื่อเพื่อนของคุณอยู่ในเบราว์เซอร์นี้เท่านั้น แชร์รหัสของคุณเฉพาะกับคนที่คุณอยากให้โทรหาเท่านั้น — ใครก็ตามที่มีรหัสสามารถพยายามโทรหาคุณได้ขณะที่ YAP เปิดอยู่",
    reportTitle: "รายงานคนแปลกหน้าคนนี้?",
    reportBody: "สายจะจบลง เราไม่เก็บเสียงบันทึกหรือบทถอดเสียง — รายงานของคุณแค่ช่วยให้เราจำกัดการละเมิดซ้ำๆ คนที่คุณรายงานจะไม่ได้รับแจ้งว่าเป็นคุณ",
    reasonHarassment: "คุกคาม / ด่าทอ",
    reasonSpam: "สแปม / หลอกลวง",
    reasonSexual: "เนื้อหาทางเพศที่ไม่ต้องการ",
    reasonOther: "อย่างอื่น",
    keepTalking: "คุยต่อ",
    privacyTitle: "ความเป็นส่วนตัว แบบตรงไปตรงมา",
    privacyP1: "YAP ไม่ถามชื่อ อีเมล เบอร์โทร หรือโปรไฟล์ของคุณ สายไม่ถูกบันทึก แชทระหว่างสายไม่ถูกเก็บ และไม่มีประวัติการโทร ข้อมูลเซสชันมีอยู่แค่ในหน่วยความจำของเซิร์ฟเวอร์ขณะคุณเชื่อมต่ออยู่ และจะถูกลบเมื่อวางสาย เสียงเดินทางแบบเข้ารหัส (WebRTC DTLS-SRTP) เครือข่ายระหว่างทางจึงแอบฟังไม่ได้",
    privacyP2: "เพื่อนเป็นตัวเลือกเสริม: รหัสเพื่อนและรายชื่อเพื่อนของคุณเก็บไว้ในเบราว์เซอร์ของคุณเองเท่านั้น รหัสของคุณจะถูกแชร์กับอีกฝ่ายก็ต่อเมื่อคุยกันเกินหนึ่งนาทีแล้ว และเซิร์ฟเวอร์จะเก็บไว้ในหน่วยความจำเฉพาะตอนที่คุณเปิด YAP อยู่ เพื่อให้เพื่อนโทรกลับได้ ใครที่รู้รหัสของคุณก็ลองโทรหาคุณได้ตอน YAP เปิดอยู่ — คุณปฏิเสธได้เสมอ",
    privacyP3: "ธงประเทศและภาษาที่อีกฝ่ายเห็นคือสิ่งที่คุณเลือกเอง — เราไม่ตรวจจับหรือแชร์ตำแหน่งที่แน่นอนของคุณ แต่ถึงอย่างนั้น คุณก็ไม่ได้ไร้ร่องรอยไปเลยเสียทีเดียว: ผู้ให้บริการโฮสติ้งของเรา เครือข่ายของคุณ และ TURN relay ที่เราใช้อาจประมวลผลที่อยู่ IP และข้อมูลเมตาของการเชื่อมต่อได้ เหมือนเว็บไซต์ทั่วไป ถ้าสายเชื่อมต่อกันโดยตรง (peer-to-peer) อุปกรณ์ของอีกฝ่ายอาจเห็นที่อยู่ IP ของคุณ เราเก็บข้อมูลให้น้อยที่สุดและไม่ขายข้อมูลเด็ดขาด",
    termsBody: "YAP สำหรับผู้ใหญ่ (18+) เท่านั้น คุณจะถูกจับคู่กับคนแปลกหน้าแบบสุ่ม เราควบคุมสิ่งที่เขาพูดไม่ได้ อย่าแชร์ข้อมูลส่วนตัว การคุกคาม การข่มขู่ สแปม การหลอกลวง และเนื้อหาผิดกฎหมายเป็นสิ่งต้องห้าม และอาจทำให้คุณถูกบล็อกจากบริการ ใช้ปุ่มข้าม วางสาย และรายงานเมื่อจำเป็น บริการนี้ให้ใช้ตามสภาพที่เป็นอยู่ โดยไม่มีการรับประกัน",
    close: "ปิด",
    rateThanks: "ขอบคุณสำหรับความคิดเห็น",
    statDuration: "ระยะเวลา",
    statCountry: "ประเทศ",
    statLanguage: "ภาษา",
    addFriend: "＋ เพิ่มเป็นเพื่อน", addFriendLabel: "เพิ่มเป็นเพื่อน",
    friendAdded: "✓ เพิ่มเพื่อนแล้ว", friendAddedLabel: "เพิ่มเพื่อนแล้ว", invalidFriendCode: "รหัสนั้นดูไม่ถูกต้อง ใช้รูปแบบ YAP-XXXX นะ",
    accept: "รับสาย",
    decline: "ปฏิเสธ",
    inviteCalling: "{code} กำลังโทรหาคุณ…",
    friendOffline: "เพื่อนของคุณไม่ได้ออนไลน์ตอนนี้ เขาต้องเปิด YAP ไว้ถึงจะรับสายของคุณได้",
    friendBusy: "เพื่อนของคุณกำลังยุ่งอยู่ ลองอีกครั้งในอีกสักครู่",
    friendDeclined: "เพื่อนของคุณปฏิเสธสาย",
    linkCopied: "คัดลอกลิงก์แล้ว: ",
    noFriends: "ยังไม่มีเพื่อน คุยเกินหนึ่งนาทีเพื่อเพิ่มเพื่อนสักคน",
    callBtn: "โทร",
    remove: "ลบ",
    callingFriend: "กำลังโทรหาเพื่อนของคุณ…",
    you: "คุณ",
    endedTitle: "วางสายแล้ว",
    endedSub: "ขอบคุณที่คุยกัน พร้อมเจอคนใหม่หรือยัง?",
    regions: { "global": "🌍 ทั่วโลก", "asia": "เอเชีย", "europe": "ยุโรป", "north-america": "อเมริกาเหนือ", "south-america": "อเมริกาใต้", "africa": "แอฟริกา", "oceania": "โอเชียเนีย", "middle-east": "ตะวันออกกลาง" },
    interests: { music: "🎵 ดนตรี", gaming: "🎮 เกม", movies: "🎬 หนัง", sports: "⚽ กีฬา", tech: "💻 เทคโนโลยี", travel: "✈️ ท่องเที่ยว", food: "🍜 อาหาร", books: "📚 หนังสือ", crypto: "🪙 คริปโต", life: "💬 ชีวิต" },
    feedbackBtn: "💬 ความคิดเห็น",
    feedbackLabel: "ความคิดเห็น",
    feedbackNote: "ข้อเสนอแนะ คำร้องเรียน หรือรายงานบั๊ก — ไม่ระบุตัวตน ไม่ต้องล็อกอิน โปรดอย่าใส่ข้อมูลส่วนตัว",
    fbSuggestion: "💡 ข้อเสนอแนะ",
    fbSuggestionLabel: "ข้อเสนอแนะ",
    fbComplaint: "😤 คำร้องเรียน",
    fbComplaintLabel: "คำร้องเรียน",
    fbBug: "🐞 บั๊ก",
    fbBugLabel: "บั๊ก",
    fbReport: "🚨 รายงาน",
    fbReportLabel: "รายงาน",
    feedbackPlaceholder: "เขียนที่นี่…",
    feedbackWriteFirst: "เขียนอะไรก่อนนะ",
    feedbackSending: "กำลังส่ง…",
    feedbackSent: "✅ ส่งแล้ว ขอบคุณ!",
    feedbackFailed: "⚠️ ยังส่งไม่ได้ ลองอีกครั้งภายหลัง",
    privacyP5: "ความคิดเห็นเป็นทางเลือก หากคุณส่ง ข้อความจะถูกส่งถึงทีม YAP ผ่าน Telegram หรือเก็บไว้ชั่วคราวบนเซิร์ฟเวอร์ YAP จนกว่าเราจะอ่านแล้วลบ (และหมดอายุอัตโนมัติด้วย) โปรดอย่าใส่ข้อมูลส่วนตัว เราไม่แนบเนื้อหาการโทรหรือแชท เรานับการใช้งานรวมแบบไม่ระบุตัวตน (การเข้าชม การเริ่ม สายที่เชื่อมต่อ ระยะเวลาเฉลี่ย ประเทศที่เลือกเอง) ในหน่วยความจำเซิร์ฟเวอร์เพื่อพัฒนา YAP; สถิตินี้ไม่เก็บตัวตนหรือ IP ดิบ",
  },
  vi: {
    skipToContent: "Chuyển đến nội dung",
    pageTitle: "YAP — Trò chuyện với người lạ | Chat thoại ngẫu nhiên ẩn danh miễn phí",
    metaDescription: "Trò chuyện thoại với người lạ ngẫu nhiên, miễn phí và ẩn danh. Không cần đăng ký, không tài khoản, không hồ sơ, không camera, không ghi âm, không tải xuống. 25 ngôn ngữ. 18+. Giọng nói được mã hóa.",
    darkTheme: "Chủ đề tối",
    liveCaptions: "Phụ đề trực tiếp",
    goodCall: "Cuộc gọi tốt", badCall: "Cuộc gọi tệ",
    sendReaction: "Gửi phản ứng",
    primaryNav: "Chính",
    footerNav: "Chân trang",
    footerMoreNav: "Thêm về YAP",
    menuNav: "Menu",
    callControls: "Điều khiển cuộc gọi",
    icebreakersLabel: "Chủ đề mở đầu",
    reactionsLabel: "Phụ đề và phản ứng",
    chatLabel: "Tin nhắn trò chuyện",
    partnerTyping: "Người kia đang nhập",
    partnerReaction: "Người kia đã thả cảm xúc",
    connectionPing: "Ping kết nối {ms} mili giây", connectionUnknown: "Chưa rõ chất lượng kết nối",
    renameFriend: "Đổi tên {code}", saveName: "Lưu",
    helloBtn: "👋 Xin chào",
    helloBtnLabel: "Xin chào",
    fromWhereBtn: "🌍 Bạn đến từ đâu?",
    fromWhereBtnLabel: "Bạn đến từ đâu?",
    hobbiesBtn: "🎉 Sở thích của bạn?",
    hobbiesBtnLabel: "Sở thích của bạn?",
    topicBtn: "🎲 Chủ đề",
    topicBtnLabel: "Chủ đề",
    wyrBtn: "🃏 Bạn thích cái nào hơn?",
    wyrBtnLabel: "Bạn thích cái nào hơn?",
    partnerVolume: "🔊 Âm lượng đối phương", partnerVolumeLabel: "Âm lượng đối phương",
    micTestLabel: "🎙️ Kiểm tra micrô", micTestText: "Kiểm tra micrô",
    testMic: "Kiểm tra mic",
    stopTest: "Dừng kiểm tra",
    micBlocked: "Mic bị chặn",
    installApp: "📲 Cài ứng dụng YAP", installAppLabel: "Cài ứng dụng YAP",
    statsLine: "🎙️ {calls} cuộc gọi · nói chuyện {mins} phút · gặp {countries} quốc gia",
    tip1: "Mẹo: chọn sở thích để gặp người có cùng gu.",
    tip2: "Mẹo: YAP ghép trước theo ngôn ngữ, khu vực và sở thích chung.",
    tip3: "Mẹo: chat tùy chọn và biểu cảm giúp ích khi cuộc trò chuyện lặng đi.",
    tip4: "Mẹo: nói chuyện 1 phút để thêm ai đó làm bạn.",
    tip5: "Mẹo: 🎲 Chủ đề phá vỡ sự im lặng.",
    ccHint: "🎙 Phụ đề trực tiếp đã bật — phụ đề hiện ở đây",
    ccUnsupported: "🎙 Trình duyệt này không hỗ trợ phụ đề trực tiếp — hãy thử Chrome hoặc Edge",
 privacyP4: "Dịch tự động và phụ đề trực tiếp là tính năng hỗ trợ tùy chọn: văn bản chat và phụ đề có thể được gửi tới dịch vụ dịch, và trình duyệt của bạn có thể dùng nhận dạng giọng nói tích hợp để tạo phụ đề. Tắt phụ đề bất cứ lúc nào bằng nút CC. Chúng tôi không lưu bản ghi văn bản.",
    consent: "Nhấn Bắt đầu nghĩa là bạn xác nhận đủ 18+ và đồng ý với", terms: "Điều khoản", and: "và", privacy: "Chính sách bảo mật",
    online: "đang online", offline: 'ngoại tuyến',
    eyebrow: "Hai người lạ. Một giọng nói. Không danh tính.",
    title: "NÓI CHUYỆN VỚI<br />NGƯỜI LẠ.",
    sub: "Mở trang. Ghép theo ngôn ngữ và sở thích. Bắt đầu nói chuyện.<br />Không tài khoản. Không hồ sơ. Không camera. Không ghi âm.",
    heroTrust: 'Miễn phí. Ẩn danh. Không cần đăng ký. Không camera. Không ghi âm. Giọng nói được mã hóa. Không tải xuống. 25 ngôn ngữ. Chỉ 18+. Chỉ giọng nói của bạn.',
    captionTitle: "Khác quốc gia. Cùng ngôn ngữ. <span class=\"accent\">Cùng một cuộc trò chuyện.</span>",
    captionSub: "YAP ghép trước theo ngôn ngữ, khu vực và sở thích chung — cuộc trò chuyện bắt đầu bằng ngôn ngữ cả hai cùng hiểu.",
    footerAnonLink: "Trò chuyện thoại ẩn danh với người lạ", footerHowLink: "YAP, quyền riêng tư và an toàn hoạt động thế nào",
    menuHowTitle: "YAP <span class=\"accent\">hoạt động thế nào</span>", menuSafetyTitle: "Ẩn danh, <span class=\"accent\">lối ra trong tay bạn.</span>",
    howStep1Title: "1. Mở YAP", howStep1Desc: "Không đăng ký, email, số điện thoại hay hồ sơ. Miễn phí, ngay trong trình duyệt — không cần tải gì. Dùng được trên điện thoại hoặc máy tính.", howStep2Title: "2. Nhấn Bắt đầu nói chuyện", howStep2Desc: "Cho phép micrô của bạn. Chúng tôi không bao giờ yêu cầu camera của bạn. Chúng tôi ghép bạn với một người lạ đang trực tuyến — trước theo ngôn ngữ, khu vực và sở thích chung, rồi rộng hơn để bạn không chờ mãi. Giọng nói dùng ít dữ liệu hơn video rất nhiều, nên Wi-Fi hoặc dữ liệu di động thông thường là đủ — nhưng sóng yếu có thể làm tiếng bị ngắt quãng. Micrô của bạn chỉ được yêu cầu sau khi bạn nhấn Bắt đầu — không bao giờ chỉ vì mở trang này. Tắt tiếng thông báo trước khi bắt đầu — tiếng chuông báo sẽ lọt tới người lạ và có thể làm gián đoạn cuộc gọi.", howStep3Title: "3. Cứ nói chuyện", howStep3Desc: "Giọng nói là chính, với chat tùy chọn, cảm xúc và chủ đề mở lời. Bỏ qua, kết thúc hoặc báo cáo bất cứ lúc nào. Tai nghe giúp tránh tiếng vọng và ngăn người xung quanh nghe thấy người đối thoại. Nơi yên tĩnh giúp giọng bạn rõ hơn. Tiếng người và âm thanh xung quanh có thể tiết lộ nhiều hơn điều bạn muốn chia sẻ. Tắt tiếng cho bạn một chút thời gian suy nghĩ trước khi quyết định. Hãy quyết định trước bạn sẽ trả lời mơ hồ đến mức nào nếu bị hỏi sống ở đâu — chỉ quốc gia hoặc khu vực là đủ. Hãy chào khi kết nối — im lặng là cách nhanh nhất để bị bỏ qua. Hãy phản ứng thành tiếng khi lắng nghe — người kia không thấy bạn gật đầu, nên một câu ngắn như 'thật à?' sẽ giữ cuộc trò chuyện sống động. Nếu vì độ trễ mà cả hai cùng bắt đầu nói, hãy dừng lại và nói 'bạn nói trước đi' — nói luân phiên tốt hơn nói chồng lên nhau. Hãy hỏi câu hỏi mở — 'chuyện đó thế nào?' hay hơn có-hoặc-không — và tự trả lời luôn, để giống trao đổi qua lại chứ không phải phỏng vấn. Hòa theo năng lượng của họ — họ đùa thì đùa lại, họ đang kể chuyện thật thì chậm lại. Nếu bạn tắt mic vì tiếng ồn xung quanh, hãy bật lại trước khi trả lời — trả lời khi đang tắt mic nghe như bạn đã biến mất. Nếu có rào cản ngôn ngữ, hãy nói chậm lại và dùng câu ngắn — từ đơn giản dễ hiểu hơn nói nhanh. Đừng bật loa ngoài để bạn bè nghe người lạ, cũng đừng mở nhạc/TV thật to át tiếng họ mà không hỏi trước. Khi một cuộc trò chuyện vui phải kết thúc, một câu ngắn gọn 'nói chuyện vui lắm, giữ gìn sức khỏe nhé' trước khi chạm Kết thúc vẫn hơn là biến mất giữa câu — nhưng nếu thấy có gì không ổn, cứ rời đi; bạn không nợ ai lời tạm biệt cả. Đừng mở đầu bằng tán tỉnh hay bình luận tình dục — đó là cách nhanh nhất để bị bỏ qua và bị báo cáo. Im lặng vài giây cũng là bình thường — họ có lẽ đang suy nghĩ chứ không phải chán, nên đừng vội lấp đầy mọi khoảng lặng. Hãy chọn nơi mà những người xung quanh sẽ không gọi tên thật của bạn — người lạ cũng sẽ nghe thấy.",
    howDiff: "Vì sao YAP khác biệt: không người theo dõi, không lượt thích, không hồ sơ để phô diễn. Hai người lạ, một giọng nói, không danh tính — và cuộc gọi cơ bản vẫn miễn phí, không bao giờ bị khóa bằng token. <a href=\"/about\">Đọc cách YAP, quyền riêng tư và an toàn hoạt động</a>.", howOmegle: "Đang tìm lựa chọn thay thế Omegle được tạo cho giọng nói thay vì video? YAP là <a href=\"/anonymous-voice-chat\">chat thoại ngẫu nhiên ẩn danh</a>: trò chuyện với người lạ khắp thế giới mà không cần hồ sơ, camera hay đăng ký.", howHonest: "Thật lòng: cuộc gọi không bị ghi âm và chat không được lưu, nhưng không trang web nào hoàn toàn không để lại dấu vết. Nhà cung cấp hosting, mạng và TURN có thể xử lý IP và siêu dữ liệu kết nối, và cuộc gọi ngang hàng trực tiếp có thể lộ IP của bạn cho thiết bị kia.",
    safety1Title: "Thoát bằng một chạm", safety1Desc: "Để báo cáo ai đó, hãy chạm Báo cáo trước khi Bỏ qua hoặc Kết thúc — báo cáo cũng kết thúc cuộc gọi. Bỏ qua hoặc kết thúc bất kỳ cuộc gọi nào ngay lập tức, không cần giải thích. Báo cáo người thô lỗ hoặc không phù hợp; người vi phạm lặp lại sẽ bị hạn chế. Nếu ai đó có vẻ dưới 18 tuổi, hãy rời đi và báo cáo. Nếu bạn cảm thấy bị đe dọa thật sự, hãy liên hệ cơ quan chức năng địa phương. Nếu cuộc gọi có cảm giác lạ, hãy tin vào cảm giác đó và rời đi — bạn không cần bằng chứng. Người bị bạn báo cáo sẽ không được cho biết đó là bạn. Nếu bạn mệt, say hoặc đang yếu lòng, hãy đợi đến khi tỉnh táo hơn — lúc đó dễ chia sẻ quá nhiều hoặc bỏ qua dấu hiệu cảnh báo. Nếu người lạ đe dọa bạn bằng bản ghi âm, đừng trả tiền hay gửi thêm bất cứ thứ gì — hãy rời đi, báo cáo và liên hệ cơ quan chức năng địa phương. Xóa một người bạn chỉ gỡ họ khỏi danh sách của bạn — bất kỳ ai biết mã của bạn vẫn có thể thử gọi khi YAP đang mở, vì vậy hãy từ chối những người bạn không muốn nói chuyện. Nếu người lạ khiến bạn cảm thấy có lỗi hoặc dọa báo cáo nếu bạn rời đi, bạn không nợ họ điều gì — cứ rời đi.", safety2Title: "Giữ sự ẩn danh của bạn", safety2Desc: "Không bao giờ chia sẻ tên thật, địa chỉ, thành phố hoặc khu vực bạn sống, trường học, nơi làm việc, tài khoản xã hội, mật khẩu hoặc chi tiết tiền bạc với người lạ. Không bao giờ gửi tiền hoặc chia sẻ mã xác thực. Nếu ai đó thúc giục bạn chuyển sang ứng dụng khác, hãy rời đi — đó là dấu hiệu cảnh báo. Đừng hẹn gặp trực tiếp người quen từ đây. Đừng nhấp vào liên kết người lạ gửi cho bạn. Hãy giữ số điện thoại và email của bạn cho riêng mình. YAP tự động ẩn các liên kết và thông tin liên hệ mà người lạ gửi trong chat. Mã thẻ quà tặng và tiền mã hóa cũng là tiền — đừng bao giờ gửi cho người lạ, dù câu chuyện nghe khẩn cấp đến đâu. Hãy giữ kín cả thói quen hằng ngày của bạn — bạn rời nhà lúc nào, thường đi đâu, hay có ở nhà một mình không, những mảnh ghép đó có thể cho biết bạn là ai. Nếu muốn giới thiệu bản thân, chỉ dùng biệt danh — đừng bao giờ nói họ tên đầy đủ. Cũng đừng gửi ảnh của bạn, phòng của bạn hay bất kỳ giấy tờ nào — một bức ảnh có thể tiết lộ nhiều hơn bạn nghĩ và không thể lấy lại. Đừng bao giờ cài ứng dụng, chia sẻ màn hình hay cấp quyền truy cập từ xa vì người lạ yêu cầu — đó là cách tài khoản bị chiếm. Nếu bạn vẫn gặp ai đó từ đây, đừng bao giờ đi một mình — hãy chọn nơi công cộng đông người và cho bạn bè biết bạn sẽ ở đâu. Nếu người lạ bảo bạn giữ bí mật cuộc trò chuyện với những người thân thiết, đó là dấu hiệu cảnh báo — hãy rời đi. Người ở gần cũng có thể làm lộ bạn — nếu ai đó có thể gọi tên thật của bạn, hãy chuyển đến nơi yên tĩnh hơn trước khi bắt đầu. Hãy để ý cả gợi ý của bàn phím — một chạm có thể chèn email hoặc địa chỉ của bạn vào chat, nên hãy nhìn lại trước khi gửi.", safety3Title: "Chỉ giọng nói, chỉ 18+", safety3Desc: "Không camera, không ghi âm và chat trong cuộc gọi không được lưu. YAP chỉ dành cho người lớn, hãy cẩn thận ngay cả khi cuộc trò chuyện có vẻ thân thiện. Chúng tôi không thể xác minh tuổi của bất kỳ ai. Người lạ vẫn có thể ghi âm bằng thiết bị khác, vì vậy đừng nói điều bạn không muốn bị lưu lại. Đừng đọc to câu hoặc số chỉ vì người lạ yêu cầu — một đoạn ngắn giọng của bạn cũng có thể bị sao chép. Hãy thỏa thuận một câu hỏi gia đình mà chỉ bạn thật mới trả lời được, để cuộc gọi khẩn cấp giả mạo giọng bạn bị lộ ngay. Và đừng tự ghi âm người lạ khi chưa có sự cho phép rõ ràng của họ — ở nhiều nơi, đó là bất hợp pháp, không chỉ là bất lịch sự. <a href=\"/about\">Đọc chi tiết trung thực về quyền riêng tư và an toàn</a>.",
    strangerLeftToast: "Người kia đã rời đi. Đang tìm người mới…", strangerLeftTitle: "Người kia đã rời cuộc gọi.", strangerLeftSub: "Không sao. Chỉ một chạm là gặp người mới.",
    prefLanguage: "Ngôn ngữ",
    prefRegion: "Khu vực",
    prefCountry: "Quốc gia của bạn",
    start: "BẮT ĐẦU NÓI",
    finding: "ĐANG TÌM NGƯỜI…",
    cancel: "HỦY",
    connected: "ĐÃ KẾT NỐI",
    skip: "BỎ QUA",
    endCall: "KẾT THÚC",
    report: "BÁO CÁO",
    mute: "TẮT MIC",
    unmute: "BẬT MIC",
    hint: "Chào một tiếng. Tử tế nhé. Bỏ qua bất cứ lúc nào.",
    connecting: "Đang kết nối…",
    chatPlaceholder: "Nhập tin nhắn…",
    send: "GỬI",
    stranger: "Người lạ",
    settingsTitle: "Cài đặt",
    setMatch: "Ghép cặp", setAudio: "Âm thanh",
    pickTitle: "Chọn sở thích của bạn",
    done: "Xong",
    faqTitle: "Câu hỏi thường gặp",
    faq1q: "YAP có miễn phí không?",
    faq1a: "Có. Cuộc gọi cơ bản miễn phí — không cần thẻ, không thanh toán — và không bao giờ cần token. Không giới hạn thời gian cuộc gọi — trò chuyện bao lâu tùy hai bạn.",
    faq2q: "Có cần tài khoản không?",
    faq2a: "Không. Không đăng ký, email, điện thoại, hồ sơ, camera hay tải xuống. Mở trang và nói. Khi bắt đầu, trình duyệt chỉ yêu cầu micrô của bạn — bạn có thể thu hồi quyền đó bất cứ lúc nào trong cài đặt trang web của trình duyệt.",
    faq3q: "Cuộc gọi có bị ghi âm không?",
    faq3a: "Không. Không ghi âm, không lưu chat, không lịch sử. Dữ liệu phiên chỉ nằm trong bộ nhớ máy chủ khi bạn đang kết nối. Giọng nói được mã hóa khi truyền (WebRTC DTLS-SRTP) nên mạng ở giữa không nghe lén được. YAP không thể ngăn người kia ghi âm bằng thiết bị khác, vì vậy đừng nói điều bạn không muốn bị lưu lại.",
    faq4q: "Người kia thấy gì?",
    faq4a: "Chỉ cờ quốc gia, ngôn ngữ và sở thích bạn chọn — không bao giờ thấy tên hay vị trí chính xác. Nếu nói chuyện hơn một phút, mã bạn bè tùy chọn của bạn sẽ được chia sẻ. Như mọi trang web, nhà cung cấp lưu trữ và mạng có thể xử lý địa chỉ IP; Chính sách quyền riêng tư của chúng tôi giải thích điều này một cách trung thực. Nhưng họ nghe thấy giọng của bạn — giọng điệu và âm thanh xung quanh có thể tiết lộ nhiều hơn bạn nghĩ, nên đừng nhắc chi tiết có thể nhận diện bạn.",
    faq5q: "Tôi sẽ ghép với ai?",
    faq5a: "Một người lạ ngẫu nhiên đang online. Tìm theo ngôn ngữ, khu vực và sở thích chung trước, rồi mở rộng. Nếu chưa có ai online, bạn ở lại hàng chờ và kết nối ngay khi có người đến — hủy bất cứ lúc nào. Sau khi cuộc gọi kết thúc, bạn sẽ không bị ghép lại ngay với cùng một người. YAP không dùng bot hay số người online giả để trông đông hơn thực tế.",
    faq6q: "Nếu ai đó thô lỗ?",
    faq6a: "Chạm Báo cáo trước khi Bỏ qua hoặc Kết thúc — báo cáo cũng kết thúc cuộc gọi, và người vi phạm nhiều lần sẽ bị giới hạn. Bạn cũng có thể bỏ qua hoặc kết thúc ngay, không cần giải thích. YAP chỉ dành cho người lớn (18+). Đừng bao giờ chia sẻ thông tin cá nhân. Không bao giờ gửi tiền hoặc chia sẻ mã xác thực. Người bị bạn báo cáo sẽ không được cho biết đó là bạn. Khi cuộc gọi kết thúc, người lạ đó không có cách nào liên lạc lại với bạn — trừ khi cả hai đã chọn thêm nhau làm bạn.",
    appearance: "Giao diện",
    soundLabel: "Âm thanh khi kết nối",
    friendsLabel: "Bạn bè",
    interestsLabel: "Sở thích — gặp người cùng gu",
    findAnother: "TÌM NGƯỜI KHÁC",
    backHome: "Về trang chủ",
    rateQ: "Cuộc gọi thế nào?",
    prefsNote: "Người kia chỉ thấy cờ quốc gia và ngôn ngữ của bạn — không bao giờ thấy vị trí chính xác.",
    free: "Miễn phí",
    noSignup: "Không đăng ký",
    voiceOnly: "Giọng nói + chat",
    noHistory: "Không lịch sử",
    chatNote: "Chat biến mất khi cuộc gọi kết thúc. Không gì được lưu lại.",
    chatEmpty: "Chào một tiếng trong chat nữa nhé 👋",
    privacyShort: "Bảo mật",
    termsShort: "Điều khoản",
    scopeStrict: "Đang tìm người nói {lang} ở {region}…",
    scopeGlobal: "Đang tìm người nói {lang} trên khắp thế giới…",
    scopeAny: "Đang mở rộng tìm kiếm sang mọi ngôn ngữ…",
    micError: "Cần quyền truy cập mic để nói chuyện. Hãy cho phép rồi thử lại nhé. Nếu bạn đã chặn trước đó, hãy bật mic trong cài đặt trang của trình duyệt rồi tải lại trang. Nếu bạn mở YAP trong một ứng dụng khác như Instagram hoặc TikTok, hãy mở globalyap.live trong trình duyệt thường — trình duyệt trong ứng dụng thường chặn mic.",
    rateLimited: "Chậm lại một chút — thử lại sau một phút nhé.",
    cooldown: "Bạn tạm bị dừng sau nhiều báo cáo. Hãy thử lại sau.",
    disconnected: "Mất kết nối. Hãy thử lại.",
    reported: "Cảm ơn bạn đã báo cáo. Cuộc gọi đó đã kết thúc.",
    hiccup: "Kết nối hơi chập chờn — thử Bỏ qua nếu bạn không nghe thấy họ.",
    footerTag: "YAP · hãy tử tế với người ở đầu dây bên kia.",
    footerAbout: "YAP là chat giọng nói ẩn danh miễn phí với người lạ thật. Không tài khoản, không hồ sơ, không camera, không ghi âm. Cứ nói thôi.",
    shareYAP: "Chia sẻ YAP", shareInvite: "Chia sẻ lời mời", shareTitle: "YAP — Trò chuyện với người lạ", shareText: "Hai người lạ. Một giọng nói. Không danh tính. Cứ trò chuyện.", addMeOnYap: "Thêm tôi trên YAP: {code}", aboutLink: "Về YAP",
    termsOfUse: "Điều khoản sử dụng",
    pickNote: "Chúng tôi sẽ cố ghép bạn với người lạ có cùng sở thích. Chọn tối đa năm mục.",
    dark: "🌙 Tối",
    light: "☀️ Sáng",
    soundOn: "🔔 Bật", soundOnLabel: "Bật",
    soundOff: "🔕 Tắt", soundOffLabel: "Tắt",
    yourCode: "Mã của bạn:",
    copy: "Sao chép", copiedMsg: "Đã sao chép", copyFailedMsg: "Sao chép thất bại",
    add: "Thêm",
    friendCodePlaceholder: "Mã bạn bè, ví dụ YAP-8K2P",
    friendsNote: "Nói chuyện với ai đó hơn một phút là hai bạn có thể thêm nhau làm bạn bè, rồi gọi lại bất cứ lúc nào họ đang mở YAP. Mã và danh sách bạn bè của bạn chỉ ở trong trình duyệt này. Chỉ chia sẻ mã của bạn với những người bạn muốn nhận cuộc gọi từ họ — bất kỳ ai có mã đều có thể thử gọi cho bạn khi YAP đang mở.",
    reportTitle: "Báo cáo người lạ này?",
    reportBody: "Cuộc gọi sẽ kết thúc. Chúng tôi không lưu bản ghi âm hay bản ghi chép — báo cáo của bạn chỉ giúp chúng tôi hạn chế hành vi lạm dụng lặp lại. Người bị bạn báo cáo sẽ không được cho biết đó là bạn.",
    reasonHarassment: "Quấy rối / lăng mạ",
    reasonSpam: "Spam / lừa đảo",
    reasonSexual: "Nội dung tình dục không mong muốn",
    reasonOther: "Lý do khác",
    keepTalking: "Tiếp tục nói",
    privacyTitle: "Bảo mật, nói thật lòng",
    privacyP1: "YAP không hỏi tên, email, số điện thoại hay hồ sơ của bạn. Cuộc gọi không bị ghi âm, chat trong cuộc gọi không được lưu, và không có lịch sử cuộc gọi. Dữ liệu phiên chỉ tồn tại trong bộ nhớ máy chủ khi bạn đang kết nối và bị xóa khi cuộc gọi kết thúc. Giọng nói được mã hóa khi truyền (WebRTC DTLS-SRTP) nên mạng ở giữa không nghe lén được.",
    privacyP2: "Bạn bè là tùy chọn: mã bạn bè và danh sách bạn bè của bạn chỉ được lưu trong trình duyệt của chính bạn. Mã của bạn chỉ được chia sẻ với người kia sau khi hai bạn đã nói chuyện hơn một phút, và máy chủ chỉ giữ nó trong bộ nhớ khi bạn đang mở YAP để bạn bè có thể gọi lại cho bạn. Ai biết mã của bạn cũng có thể thử gọi cho bạn khi YAP đang mở — bạn luôn có thể từ chối.",
    privacyP3: "Cờ quốc gia và ngôn ngữ mà người kia thấy là do chính bạn chọn — chúng tôi không phát hiện hay chia sẻ vị trí chính xác của bạn. Dù vậy, bạn không phải là hoàn toàn không để lại dấu vết: nhà cung cấp hosting của chúng tôi, mạng của bạn và bất kỳ relay TURN nào chúng tôi dùng đều có thể xử lý địa chỉ IP và siêu dữ liệu kết nối, như mọi trang web khác. Nếu cuộc gọi kết nối trực tiếp (peer-to-peer), thiết bị của người kia có thể thấy địa chỉ IP của bạn. Chúng tôi thu thập càng ít càng tốt và không bao giờ bán dữ liệu.",
    termsBody: "YAP chỉ dành cho người lớn (18+). Bạn được ghép ngẫu nhiên với người lạ; chúng tôi không kiểm soát được họ nói gì. Đừng chia sẻ thông tin cá nhân. Quấy rối, đe dọa, spam, lừa đảo và nội dung bất hợp pháp đều bị cấm và có thể khiến bạn bị chặn khỏi dịch vụ. Hãy dùng Bỏ qua, Kết thúc và Báo cáo bất cứ khi nào cần. Dịch vụ được cung cấp nguyên trạng, không có bảo đảm nào.",
    close: "Đóng",
    rateThanks: "Cảm ơn bạn đã góp ý.",
    statDuration: "Thời lượng",
    statCountry: "Quốc gia",
    statLanguage: "Ngôn ngữ",
    addFriend: "＋ Thêm làm bạn bè", addFriendLabel: "Thêm làm bạn bè",
    friendAdded: "✓ Đã thêm bạn bè", friendAddedLabel: "Đã thêm bạn bè", invalidFriendCode: "Mã đó có vẻ chưa đúng. Hãy dùng định dạng YAP-XXXX.",
    accept: "Chấp nhận",
    decline: "Từ chối",
    inviteCalling: "{code} đang gọi cho bạn…",
    friendOffline: "Bạn của bạn hiện không online. Họ cần mở YAP để nhận cuộc gọi của bạn.",
    friendBusy: "Bạn của bạn đang bận. Thử lại sau một lát nhé.",
    friendDeclined: "Bạn của bạn đã từ chối cuộc gọi.",
    linkCopied: "Đã sao chép liên kết: ",
    noFriends: "Chưa có bạn bè nào. Nói chuyện hơn một phút để thêm một người nhé.",
    callBtn: "Gọi",
    remove: "Xóa",
    callingFriend: "Đang gọi cho bạn của bạn…",
    you: "Bạn",
    endedTitle: "Cuộc gọi đã kết thúc",
    endedSub: "Cảm ơn bạn đã trò chuyện. Sẵn sàng gặp người mới chưa?",
    regions: { "global": "🌍 Toàn cầu", "asia": "Châu Á", "europe": "Châu Âu", "north-america": "Bắc Mỹ", "south-america": "Nam Mỹ", "africa": "Châu Phi", "oceania": "Châu Đại Dương", "middle-east": "Trung Đông" },
    interests: { music: "🎵 Âm nhạc", gaming: "🎮 Game", movies: "🎬 Phim", sports: "⚽ Thể thao", tech: "💻 Công nghệ", travel: "✈️ Du lịch", food: "🍜 Ẩm thực", books: "📚 Sách", crypto: "🪙 Crypto", life: "💬 Cuộc sống" },
    feedbackBtn: "💬 Góp ý",
    feedbackLabel: "Góp ý",
    feedbackNote: "Góp ý, khiếu nại hoặc báo lỗi — ẩn danh, không cần đăng nhập. Đừng ghi thông tin cá nhân.",
    fbSuggestion: "💡 Góp ý",
    fbSuggestionLabel: "Góp ý",
    fbComplaint: "😤 Khiếu nại",
    fbComplaintLabel: "Khiếu nại",
    fbBug: "🐞 Lỗi",
    fbBugLabel: "Lỗi",
    fbReport: "🚨 Báo cáo",
    fbReportLabel: "Báo cáo",
    feedbackPlaceholder: "Viết ở đây…",
    feedbackWriteFirst: "Hãy viết gì đó trước.",
    feedbackSending: "Đang gửi…",
    feedbackSent: "✅ Đã gửi, cảm ơn bạn!",
    feedbackFailed: "⚠️ Chưa gửi được, hãy thử lại sau.",
    privacyP5: "Góp ý là tùy chọn. Nếu bạn gửi, tin nhắn sẽ được chuyển tới đội YAP qua Telegram hoặc được giữ tạm thời trên máy chủ YAP cho đến khi chúng tôi đọc rồi xóa (nó cũng tự hết hạn). Đừng ghi thông tin cá nhân; chúng tôi không đính kèm nội dung cuộc gọi hay trò chuyện. Chúng tôi đếm mức sử dụng tổng hợp ẩn danh (lượt truy cập, lượt bắt đầu, cuộc gọi đã kết nối, thời lượng trung bình, quốc gia tự chọn) trong bộ nhớ máy chủ để cải thiện YAP; thống kê này không lưu danh tính hay IP gốc.",
  },
  bn: {
    skipToContent: "বিষয়বস্তুতে যান",
    pageTitle: "YAP — অপরিচিতের সঙ্গে কথা বলুন | ফ্রি বেনামি র‍্যান্ডম ভয়েস চ্যাট",
    metaDescription: "এলোমেলো অপরিচিতের সঙ্গে কণ্ঠে কথা বলুন, বিনামূল্যে ও বেনামে। সাইন-আপ নেই, কোনো অ্যাকাউন্ট নেই, প্রোফাইল নেই, ক্যামেরা নেই, রেকর্ডিং নেই, ডাউনলোড নেই। 25টি ভাষা। 18+. কণ্ঠ এনক্রিপ্ট করা।",
    darkTheme: "ডার্ক থিম",
    liveCaptions: "লাইভ ক্যাপশন",
    goodCall: "ভালো কল", badCall: "খারাপ কল",
    sendReaction: "প্রতিক্রিয়া পাঠান",
    primaryNav: "প্রধান",
    footerNav: "ফুটার",
    footerMoreNav: "YAP সম্পর্কে আরও",
    menuNav: "মেনু",
    callControls: "কল নিয়ন্ত্রণ",
    icebreakersLabel: "কথোপকথন শুরুর বিষয়",
    reactionsLabel: "ক্যাপশন ও প্রতিক্রিয়া",
    chatLabel: "চ্যাট বার্তা",
    partnerTyping: "সঙ্গী টাইপ করছেন",
    partnerReaction: "সঙ্গী প্রতিক্রিয়া দিয়েছেন",
    connectionPing: "সংযোগ পিং {ms} মিলিসেকেন্ড", connectionUnknown: "সংযোগের মান অজানা",
    renameFriend: "{code}-এর নাম বদলান", saveName: "সংরক্ষণ করুন",
    helloBtn: "👋 হ্যালো",
    helloBtnLabel: "হ্যালো",
    fromWhereBtn: "🌍 আপনি কোথা থেকে?",
    fromWhereBtnLabel: "আপনি কোথা থেকে?",
    hobbiesBtn: "🎉 শখ কী?",
    hobbiesBtnLabel: "শখ কী?",
    topicBtn: "🎲 বিষয়",
    topicBtnLabel: "বিষয়",
    wyrBtn: "🃏 কোনটি পছন্দ করবেন?",
    wyrBtnLabel: "কোনটি পছন্দ করবেন?",
    partnerVolume: "🔊 সঙ্গীর ভলিউম", partnerVolumeLabel: "সঙ্গীর ভলিউম",
    micTestLabel: "🎙️ মাইক্রোফোন পরীক্ষা", micTestText: "মাইক্রোফোন পরীক্ষা",
    testMic: "মাইক পরীক্ষা করুন",
    stopTest: "পরীক্ষা থামান",
    micBlocked: "মাইক ব্লক করা হয়েছে",
    installApp: "📲 YAP অ্যাপ ইনস্টল করুন", installAppLabel: "YAP অ্যাপ ইনস্টল করুন",
    statsLine: "🎙️ {calls}টি কল · {mins} মিনিট কথা · {countries}টি দেশের মানুষের সঙ্গে দেখা",
    tip1: "টিপস: আগ্রহ বেছে নিন, একই পছন্দের মানুষের সঙ্গে দেখা হবে।",
    tip2: "টিপস: YAP প্রথমে ভাষা, অঞ্চল ও অভিন্ন আগ্রহ অনুযায়ী মেলায়।",
    tip3: "টিপস: কথা থেমে গেলে ঐচ্ছিক চ্যাট ও রিঅ্যাকশন সাহায্য করে।",
    tip4: "টিপস: কাউকে বন্ধু করতে ১ মিনিট কথা বলুন।",
    tip5: "টিপস: নীরবতা এলে 🎲 বিষয় দিয়ে কথা শুরু করুন।",
    ccHint: "🎙 লাইভ ক্যাপশন চালু — ক্যাপশন এখানে দেখা যাবে",
    ccUnsupported: "🎙 এই ব্রাউজারে লাইভ ক্যাপশন সমর্থিত নয় — Chrome বা Edge চেষ্টা করুন",
 privacyP4: "অটো-অনুবাদ ও লাইভ ক্যাপশন ঐচ্ছিক সহায়ক: চ্যাট ও ক্যাপশনের লেখা অনুবাদ পরিষেবায় পাঠানো হতে পারে, এবং আপনার ব্রাউজার ক্যাপশন তৈরি করতে তার অন্তর্নির্মিত বক্তৃতা শনাক্তকরণ ব্যবহার করতে পারে। CC বোতাম দিয়ে যেকোনো সময় ক্যাপশন বন্ধ করুন। আমরা ট্রান্সক্রিপ্ট সংরক্ষণ করি না।",
    consent: "শুরু চাপলে তুমি নিশ্চিত করো যে তোমার বয়স 18+ এবং আমাদের", terms: "শর্তাবলী", and: "ও", privacy: "গোপনীয়তা নীতিতে সম্মত",
    online: "অনলাইন", offline: 'অফলাইন',
    eyebrow: "দুজন অপরিচিত। এক কণ্ঠ। কোনো পরিচয় নেই।",
    title: "অপরিচিতের সাথে<br />কথা বলো।",
    sub: "সাইট খোলো। ভাষা ও আগ্রহ অনুযায়ী ম্যাচ। কথা শুরু করো।<br />অ্যাকাউন্ট নেই। প্রোফাইল নেই। ক্যামেরা নেই। রেকর্ডিং নেই।",
    heroTrust: 'ফ্রি। বেনামি। সাইন-আপ নেই। ক্যামেরা নেই। রেকর্ডিং নেই। কণ্ঠ এনক্রিপ্ট করা। ডাউনলোড নেই। 25টি ভাষা। শুধু 18+। শুধু আপনার কণ্ঠ।',
    captionTitle: "ভিন্ন দেশ। একই ভাষা। <span class=\"accent\">একই কথোপকথন।</span>",
    captionSub: "YAP প্রথমে ভাষা, অঞ্চল ও অভিন্ন আগ্রহ অনুযায়ী মেলায় — যাতে কথোপকথন দুজনেরই বোঝা ভাষায় শুরু হয়।",
    footerAnonLink: "অপরিচিতদের সঙ্গে বেনামি ভয়েস চ্যাট", footerHowLink: "YAP, গোপনীয়তা ও নিরাপত্তা কীভাবে কাজ করে",
    menuHowTitle: "YAP <span class=\"accent\">কীভাবে কাজ করে</span>", menuSafetyTitle: "বেনামি, <span class=\"accent\">বেরোনো আপনার হাতে।</span>",
    howStep1Title: "1. YAP খুলুন", howStep1Desc: "কোনো সাইন-আপ, ইমেল, ফোন নম্বর বা প্রোফাইল নেই। ফ্রি, সরাসরি ব্রাউজারেই — কিছু ডাউনলোড করতে হবে না। ফোন বা কম্পিউটারে চলবে।", howStep2Title: "2. কথা শুরু করুন চাপুন", howStep2Desc: "আপনার মাইক্রোফোন অনুমতি দিন। আপনার ক্যামেরা কখনো চাওয়া হবে না। আমরা এখন অনলাইনে থাকা একজন অপরিচিতের সঙ্গে মেলাই — প্রথমে ভাষা, অঞ্চল ও অভিন্ন আগ্রহ অনুযায়ী, তারপর আরও বিস্তৃত যাতে আপনি চিরকাল অপেক্ষা না করেন। কণ্ঠ ভিডিওর চেয়ে অনেক কম ডেটা ব্যবহার করে, তাই সাধারণ Wi-Fi বা মোবাইল ডেটাই যথেষ্ট — তবে দুর্বল সিগন্যালে শব্দ কেটে যেতে পারে। আপনার মাইক্রোফোন শুধু Start চাপার পরেই চাওয়া হয় — শুধু এই পেজ খোলার জন্য কখনোই নয়। শুরু করার আগে নোটিফিকেশন নীরব করুন — সতর্কতার শব্দ অপরিচিতের কাছে পৌঁছায় এবং কল ব্যাহত করতে পারে।", howStep3Title: "3. শুধু কথা বলুন", howStep3Desc: "কণ্ঠই প্রধান, ঐচ্ছিক চ্যাট, প্রতিক্রিয়া এবং আইসব্রেকারসহ। যেকোনো সময় এড়িয়ে যান, শেষ করুন বা রিপোর্ট করুন। হেডফোন প্রতিধ্বনি এড়াতে সাহায্য করে এবং আশেপাশের মানুষ যেন অপরজনের কণ্ঠ শুনতে না পায়। শান্ত জায়গা আপনার কণ্ঠ স্পষ্ট শোনাতে সাহায্য করে।আশেপাশের কণ্ঠস্বর ও শব্দ আপনি যা জানাতে চান তার চেয়ে বেশি ফাঁস করে দিতে পারে। মিউট করলে সিদ্ধান্ত নেওয়ার আগে ভাবার একটু সময় পাবেন। আগে থেকে ঠিক করে রাখো, কোথায় থাকো জিজ্ঞেস করলে কতটা অস্পষ্টভাবে উত্তর দেবে — দেশ বা অঞ্চলই যথেষ্ট। সংযুক্ত হলেই হ্যালো বলুন — চুপ থাকলেই সবচেয়ে দ্রুত স্কিপ করা হয়। শোনার সময় মুখে প্রতিক্রিয়া জানান — অপরজন আপনার মাথা নাড়া দেখতে পায় না, তাই ছোট্ট 'সত্যি?' কথোপকথনকে বাঁচিয়ে রাখে। দেরির কারণে দুজন একসঙ্গে বলতে শুরু করলে থামো এবং বলো 'আগে তুমি বলো' — একে অপরের কথা কেটে দেওয়ার চেয়ে পালা করে বলা ভালো। খোলা প্রশ্ন করো — 'সেটা কেমন ছিল?' হ্যাঁ-না-এর চেয়ে ভালো — আর নিজেও উত্তর দাও, যাতে মনে হয় আদান-প্রদান, সাক্ষাৎকার নয়। তার মেজাজের সঙ্গে তাল মেলাও — সে মজা করলে মজা করে জবাব দাও, আর সত্যিকারের কিছু বললে ধীরে শোনো। আশেপাশের শব্দের কারণে মিউট করে থাকলে, উত্তর দেওয়ার আগে আনমিউট করো — মিউট অবস্থায় কথা বললে মনে হয় তুমি হারিয়ে গেছ। ভাষার বাধা থাকলে ধীরে এবং ছোট ছোট বাক্যে বলো — দ্রুত বলার চেয়ে সহজ শব্দ ভালোভাবে পৌঁছায়। বন্ধুদের শোনানোর জন্য অপরিচিতকে স্পিকারে দেবেন না, আর অনুমতি ছাড়া জোরে গান বা টিভি চালিয়ে তার গলা ঢেকে দেবেন না। ভালো আড্ডা শেষ করতে হলে, বাক্যের মাঝখানে হারিয়ে যাওয়ার চেয়ে End চাপার আগে ছোট করে 'কথা বলে ভালো লাগল, ভালো থেকো' বলা অনেক ভালো — কিন্তু কিছু অস্বস্তিকর লাগলে সরাসরি চলে যান; বিদায় জানানো বাধ্যতামূলক নয়। ফ্লার্ট বা যৌন মন্তব্য দিয়ে শুরু করবেন না — এটাই স্কিপ ও রিপোর্ট হওয়ার সবচেয়ে দ্রুত উপায়। কয়েক সেকেন্ডের নীরবতাও স্বাভাবিক — অপরজন সম্ভবত ভাবছেন, বিরক্ত হচ্ছেন না, তাই প্রতিটি বিরতি পূরণে তাড়াহুড়ো করবেন না। এমন জায়গাও বেছে নিন যেখানে কাছের লোকেরা আপনার আসল নাম ধরে ডাকবে না — অপরিচিত ব্যক্তিও তা শুনতে পাবে।",
    howDiff: "YAP কেন আলাদা: কোনো ফলোয়ার নেই, লাইক নেই, দেখানোর প্রোফাইল নেই। দুই অপরিচিত, এক কণ্ঠ, কোনো পরিচয় নেই — আর মৌলিক কল ফ্রি থাকে, কখনো টোকেনে আটকায় না। <a href=\"/about\">পড়ুন YAP, গোপনীয়তা ও নিরাপত্তা কীভাবে কাজ করে</a>।", howOmegle: "ভিডিওর বদলে কণ্ঠের জন্য তৈরি Omegle-এর বিকল্প খুঁজছেন? YAP হলো <a href=\"/anonymous-voice-chat\">বেনামি এলোমেলো ভয়েস চ্যাট</a>: প্রোফাইল, ক্যামেরা বা সাইন-আপ ছাড়াই বিশ্বজুড়ে অপরিচিতদের সঙ্গে কথা বলুন।", howHonest: "সত্যি বলতে: কল রেকর্ড হয় না এবং চ্যাট সংরক্ষিত হয় না, কিন্তু কোনো ওয়েবসাইটই সম্পূর্ণ চিহ্নহীন নয়। হোস্টিং, নেটওয়ার্ক ও TURN প্রদানকারীরা IP ও সংযোগের মেটাডেটা প্রক্রিয়া করতে পারে, আর সরাসরি পিয়ার-টু-পিয়ার কলে আপনার IP অন্য ডিভাইসে প্রকাশ পেতে পারে।",
    safety1Title: "এক ট্যাপে বেরিয়ে যান", safety1Desc: "কাউকে রিপোর্ট করতে, এড়িয়ে যাওয়া বা শেষ করার আগে রিপোর্ট চাপুন — রিপোর্ট করলে কলও শেষ হয়। কোনো ব্যাখ্যা ছাড়াই যেকোনো কল তাৎক্ষণিক এড়িয়ে যান বা শেষ করুন। অভদ্র বা অনুপযুক্ত কাউকে রিপোর্ট করুন; বারবার অপরাধীদের সীমাবদ্ধ করা হয়। কাউকে ১৮ বছরের কম মনে হলে বেরিয়ে যান এবং রিপোর্ট করুন। কখনো সত্যিকারের হুমকি অনুভব করলে স্থানীয় কর্তৃপক্ষের সঙ্গে যোগাযোগ করুন।কলটি অদ্ভুত মনে হলে সেই অনুভূতিকে বিশ্বাস করে বেরিয়ে যান — প্রমাণের দরকার নেই। যাকে আপনি রিপোর্ট করেন, তাকে জানানো হয় না যে সেটা আপনি ছিলেন। আপনি ক্লান্ত, মাতাল বা আবেগগতভাবে দুর্বল থাকলে মন পরিষ্কার না হওয়া পর্যন্ত অপেক্ষা করুন — তখন বেশি বলে ফেলা বা সতর্ক সংকেত এড়িয়ে যাওয়া সহজ। কোনো অপরিচিত ব্যক্তি রেকর্ডিং দিয়ে হুমকি দিলে টাকা দেবেন না বা আর কিছু পাঠাবেন না — বেরিয়ে যান, রিপোর্ট করুন এবং স্থানীয় কর্তৃপক্ষের সঙ্গে যোগাযোগ করুন। কোনো বন্ধুকে সরানো মানে শুধু আপনার তালিকা থেকে তাকে সরানো — আপনার কোড জানা যে কেউ YAP খোলা থাকলে এখনও কল করার চেষ্টা করতে পারে, তাই যার সঙ্গে কথা বলতে চান না তাকে প্রত্যাখ্যান করুন। কোনো অপরিচিত যদি আপনাকে অপরাধবোধে ভোগায় বা চলে গেলে রিপোর্ট করার হুমকি দেয়, আপনি তার কাছে ঋণী নন — তবুও চলে যান।", safety2Title: "আপনার গোপনীয়তা নিজের কাছে রাখুন", safety2Desc: "আপনার আসল নাম, ঠিকানা, শহর বা পাড়া, স্কুল, কর্মস্থল, সামাজিক অ্যাকাউন্ট, পাসওয়ার্ড বা টাকার বিবরণ কোনো অপরিচিতের সঙ্গে কখনো শেয়ার করবেন না।. কখনো টাকা পাঠাবেন না বা যাচাইকরণ কোড শেয়ার করবেন না। কেউ অন্য অ্যাপে যেতে চাপ দিলে বেরিয়ে যান — এটি সতর্ক সংকেত। এখান থেকে পরিচিত কারও সঙ্গে সরাসরি দেখা করার প্রতিশ্রুতি দেবেন না। অপরিচিতের পাঠানো লিঙ্কে ক্লিক করবেন না। আপনার ফোন নম্বর ও ইমেলও নিজের কাছেই রাখুন। YAP চ্যাটে অপরিচিতের পাঠানো লিঙ্ক ও যোগাযোগের তথ্য স্বয়ংক্রিয়ভাবে লুকিয়ে দেয়। গিফট কার্ডের কোড ও ক্রিপ্টোও টাকা — গল্প যত জরুরিই শোনাক, অপরিচিতকে কখনো পাঠাবেন না। আপনার দৈনন্দিন রুটিনও গোপন রাখুন — কখন বাড়ি থেকে বের হন, সাধারণত কোথায় যান, বা বাড়িতে একা আছেন কিনা, এসব টুকরো জুড়ে আপনার পরিচয় বেরিয়ে আসতে পারে। নিজের পরিচয় দিতে চাইলে শুধু ডাকনাম ব্যবহার করুন — পুরো নাম কখনোই বলবেন না। নিজের, নিজের ঘরের বা কোনো নথির ছবিও পাঠাবেন না — ছবি আপনার ভাবনার চেয়ে বেশি ফাঁস করতে পারে এবং ফেরত নেওয়া যায় না। অপরিচিত কেউ বললেই কখনো অ্যাপ ইনস্টল করবেন না, স্ক্রিন শেয়ার করবেন না বা রিমোট অ্যাক্সেস দেবেন না — এভাবেই অ্যাকাউন্ট দখল হয়। তবুও যদি এখানকার কারো সঙ্গে দেখা করেন, কখনো একা যাবেন না — ব্যস্ত জনসমাগমের জায়গা বেছে নিন এবং বন্ধুকে জানান আপনি কোথায় থাকবেন। কোনো অপরিচিত যদি বলে আপনার কাছের মানুষদের কাছ থেকে কথোপকথন গোপন রাখতে, সেটা বিপদের লক্ষণ — বেরিয়ে যান। আশেপাশের মানুষও তোমার পরিচয় ফাঁস করে দিতে পারে — কেউ তোমার আসল নাম ধরে ডাকতে পারলে শুরু করার আগে আরও নিরিবিলি জায়গায় সরে যাও। কীবোর্ডের সাজেশনও খেয়াল রেখো — এক ট্যাপে তোমার ইমেল বা ঠিকানা চ্যাটে ঢুকে যেতে পারে, তাই পাঠানোর আগে দেখে নাও।", safety3Title: "শুধু কণ্ঠ, শুধু 18+", safety3Desc: "কোনো ক্যামেরা নেই, রেকর্ডিং নেই, এবং কলের চ্যাট সংরক্ষিত হয় না। YAP শুধু প্রাপ্তবয়স্কদের জন্য, তাই কথোপকথন বন্ধুত্বপূর্ণ মনে হলেও সতর্ক থাকুন। আমরা কারো বয়স যাচাই করতে পারি না। কোনো অপরিচিত ব্যক্তি অন্য ডিভাইস দিয়ে রেকর্ড করতে পারেন, তাই এমন কিছু বলবেন না যা আপনি রাখতে চান না। অপরিচিত কেউ বললেই বাক্য বা সংখ্যা জোরে পড়বেন না — আপনার কণ্ঠের ছোট ক্লিপও নকল করা যেতে পারে। পরিবারের সঙ্গে এমন একটি প্রশ্ন ঠিক করুন যার উত্তর শুধু আসল আপনিই দিতে পারবেন, যাতে আপনার কণ্ঠে করা ভুয়া জরুরি কল সঙ্গে সঙ্গে ধরা পড়ে। আর অপরিচিতের স্পষ্ট অনুমতি ছাড়া নিজে রেকর্ড করবেন না — অনেক জায়গায় এটি শুধু অভদ্রতা নয়, বেআইনিও। <a href=\"/about\">সৎ গোপনীয়তা ও নিরাপত্তার বিবরণ পড়ুন</a>।",
    strangerLeftToast: "অন্য জন চলে গেছেন। নতুন কাউকে খুঁজছি…", strangerLeftTitle: "অন্য জন কল ছেড়ে গেছেন।", strangerLeftSub: "কোনো সমস্যা নেই। এক ট্যাপেই নতুন কেউ।",
    prefLanguage: "ভাষা",
    prefRegion: "অঞ্চল",
    prefCountry: "তোমার দেশ",
    start: "কথা শুরু করো",
    finding: "কাউকে খুঁজছি…",
    cancel: "বাতিল",
    connected: "সংযুক্ত",
    skip: "এড়িয়ে যাও",
    endCall: "শেষ করো",
    report: "রিপোর্ট",
    mute: "মিউট",
    unmute: "আনমিউট",
    hint: "হ্যালো বলো। ভালো ব্যবহার করো। যেকোনো সময় এড়িয়ে যাও।",
    connecting: "সংযোগ হচ্ছে…",
    chatPlaceholder: "বার্তা লেখো…",
    send: "পাঠাও",
    stranger: "অপরিচিত",
    settingsTitle: "সেটিংস",
    setMatch: "মিল", setAudio: "অডিও",
    pickTitle: "তোমার আগ্রহ বেছে নাও",
    done: "হয়ে গেছে",
    faqTitle: "সাধারণ প্রশ্ন",
    faq1q: "YAP কি ফ্রি?",
    faq1a: "হ্যাঁ। মৌলিক কল ফ্রি — কার্ড নেই, পেমেন্ট নেই — এবং কখনো টোকেন লাগবে না। কলের কোনো সময়সীমা নেই — দুজনেই যতক্ষণ চান কথা বলুন।",
    faq2q: "অ্যাকাউন্ট লাগবে?",
    faq2a: "না। নিবন্ধন, ইমেইল, ফোন, প্রোফাইল, ক্যামেরা বা ডাউনলোড নেই। সাইট খুলে কথা বলো। শুরু করার সময় তোমার ব্রাউজার শুধু মাইক্রোফোনের অনুমতি চাইবে — ব্রাউজারের সাইট সেটিংসে যেকোনো সময় সেই অনুমতি ফিরিয়ে নিতে পারো।",
    faq3q: "কল রেকর্ড হয়?",
    faq3a: "না। রেকর্ডিং নেই, চ্যাট সংরক্ষণ নেই, ইতিহাস নেই। সেশন ডেটা শুধু আপনি সংযুক্ত থাকাকালীন সার্ভারের মেমোরিতে থাকে। কণ্ঠ এনক্রিপ্ট হয়ে যায় (WebRTC DTLS-SRTP), তাই মাঝখানের নেটওয়ার্ক শুনতে পারে না। YAP অন্য ব্যক্তিকে অন্য ডিভাইস দিয়ে রেকর্ড করা থেকে থামাতে পারে না, তাই এমন কিছু বলবেন না যা আপনি সংরক্ষিত রাখতে চান না।",
    faq4q: "অন্য জন কী দেখে?",
    faq4a: "শুধু তোমার পতাকা, ভাষা ও বেছে নেওয়া আগ্রহ — নাম বা সঠিক অবস্থান কখনো নয়। এক মিনিটের বেশি কথা হলে তোমার ঐচ্ছিক বন্ধু কোড শেয়ার হয়। যেকোনো সাইটের মতো হোস্টিং ও নেটওয়ার্ক প্রদানকারীরা IP ঠিকানা প্রসেস করতে পারে; আমাদের গোপনীয়তা নীতিতে তা সততার সঙ্গে বলা আছে। তবে তারা তোমার কণ্ঠ শোনে — তোমার উচ্চারণ ও পেছনের শব্দ তোমার ইচ্ছার চেয়ে বেশি প্রকাশ করতে পারে, তাই পরিচয় প্রকাশ পায় এমন কথা বোলো না।",
    faq5q: "কার সাথে মিলবো?",
    faq5a: "অনলাইনে থাকা এলোমেলো অপরিচিত। আগে ভাষা, অঞ্চল ও অভিন্ন আগ্রহ, তারপর খোঁজ বাড়াই। এখনো কেউ অনলাইনে না থাকলে আপনি সারিতে থাকবেন এবং কেউ এলেই সংযুক্ত হবেন — যেকোনো সময় বাতিল করা যায়। কল শেষ হওয়ার পরপরই আপনাকে আবার একই ব্যক্তির সঙ্গে মেলানো হবে না। YAP আসলের চেয়ে বেশি ব্যস্ত দেখাতে বট বা ভুয়া অনলাইন সংখ্যা ব্যবহার করে না।",
    faq6q: "কেউ অভদ্র হলে?",
    faq6a: "এড়িয়ে যাওয়া বা শেষ করার আগে রিপোর্ট চাপুন — রিপোর্ট করলে কলও শেষ হয়ে যায়, এবং বারবার নিয়ম ভাঙলে সীমাবদ্ধ করা হয়। ব্যাখ্যা ছাড়াই তুমি সঙ্গে সঙ্গে এড়িয়ে যেতে বা শেষও করতে পারো। YAP শুধু প্রাপ্তবয়স্কদের (18+) জন্য। কখনো ব্যক্তিগত তথ্য শেয়ার করো না। কখনো টাকা পাঠাবেন না বা যাচাইকরণ কোড শেয়ার করবেন না। যাকে আপনি রিপোর্ট করেন, তাকে জানানো হয় না যে সেটা আপনি ছিলেন। কল শেষ হয়ে গেলে ওই অপরিচিতের তোমার সঙ্গে আবার যোগাযোগ করার কোনো উপায় থাকে না — যদি না তোমরা দুজনেই একে অপরকে বন্ধু হিসেবে যোগ করতে চেয়ে থাকো।",
    appearance: "চেহারা",
    soundLabel: "সংযোগে শব্দ",
    friendsLabel: "বন্ধু",
    interestsLabel: "আগ্রহ — একই পছন্দের মানুষের সাথে দেখা করো",
    findAnother: "আরেকজন খোঁজো",
    backHome: "হোমে ফিরো",
    rateQ: "কলটা কেমন ছিল?",
    prefsNote: "তোমার সঙ্গী শুধু তোমার দেশের পতাকা আর ভাষা দেখে — তোমার সঠিক অবস্থান কখনো নয়।",
    free: "ফ্রি",
    noSignup: "সাইন-আপ নেই",
    voiceOnly: "ভয়েস + চ্যাট",
    noHistory: "ইতিহাস নেই",
    chatNote: "কল শেষ হলেই চ্যাট মুছে যায়। কিছুই সংরক্ষণ করা হয় না।",
    chatEmpty: "চ্যাটেও হ্যালো বলো 👋",
    privacyShort: "গোপনীয়তা",
    termsShort: "শর্তাবলী",
    scopeStrict: "{region}-এ {lang} ভাষাভাষীদের খুঁজছি…",
    scopeGlobal: "সারা বিশ্বে {lang} ভাষাভাষীদের খুঁজছি…",
    scopeAny: "খোঁজ যেকোনো ভাষায় বাড়াচ্ছি…",
    micError: "কথা বলতে মাইক্রোফোনের অনুমতি লাগবে। অনুমতি দিয়ে আবার চেষ্টা করো। আগে ব্লক করে থাকলে ব্রাউজারের সাইট সেটিংসে মাইক্রোফোন চালু করে পেজটি আবার লোড করো। Instagram বা TikTok-এর মতো অন্য অ্যাপের ভিতরে YAP খুলে থাকলে, globalyap.live তোমার সাধারণ ব্রাউজারে খোলো — অ্যাপের ভিতরের ব্রাউজার প্রায়ই মাইক্রোফোন ব্লক করে।",
    rateLimited: "একটু ধীরে — এক মিনিট পর আবার চেষ্টা করো।",
    cooldown: "একাধিক রিপোর্টের পর তোমাকে সাময়িকভাবে থামানো হয়েছে। পরে আবার চেষ্টা করো।",
    disconnected: "সংযোগ বিচ্ছিন্ন হয়েছে। আবার চেষ্টা করো।",
    reported: "রিপোর্টের জন্য ধন্যবাদ। কলটা শেষ হয়েছে।",
    hiccup: "সংযোগে ঝামেলা হচ্ছে — শুনতে না পেলে এড়িয়ে যাও চেপে দেখো।",
    footerTag: "YAP · ওপাশের মানুষটার সাথে ভালো ব্যবহার করো।",
    footerAbout: "YAP হলো আসল অপরিচিতদের সাথে ফ্রি বেনামি ভয়েস চ্যাট। অ্যাকাউন্ট নেই, প্রোফাইল নেই, ক্যামেরা নেই, রেকর্ডিং নেই। শুধু কথা বলো।",
    shareYAP: "YAP শেয়ার করো", shareInvite: "আমন্ত্রণ শেয়ার করো", shareTitle: "YAP — অপরিচিতের সঙ্গে কথা বলো", shareText: "দুজন অপরিচিত। একটি কণ্ঠ। কোনো পরিচয় নেই। শুধু কথা বলো।", addMeOnYap: "আমাকে YAP-এ যোগ করো: {code}", aboutLink: "YAP সম্পর্কে",
    termsOfUse: "ব্যবহারের শর্তাবলী",
    pickNote: "আমরা তোমাকে এমন অপরিচিতদের সাথে মেলানোর চেষ্টা করব যাদের পছন্দ একই। সর্বোচ্চ পাঁচটি বেছে নাও।",
    dark: "🌙 ডার্ক",
    light: "☀️ লাইট",
    soundOn: "🔔 চালু", soundOnLabel: "চালু",
    soundOff: "🔕 বন্ধ", soundOffLabel: "বন্ধ",
    yourCode: "তোমার কোড:",
    copy: "কপি করো", copiedMsg: "কপি হয়েছে", copyFailedMsg: "কপি করা যায়নি",
    add: "যোগ করো",
    friendCodePlaceholder: "বন্ধুর কোড, যেমন YAP-8K2P",
    friendsNote: "কারো সাথে এক মিনিটের বেশি কথা বললে তোমরা একে অপরকে বন্ধু হিসেবে যোগ করতে পারবে, তারপর সে YAP খুললেই আবার কল করতে পারবে। তোমার কোড আর বন্ধুদের তালিকা শুধু এই ব্রাউজারেই থাকে। তোমার কোড শুধু তাদেরই দাও যাদের কাছ থেকে কল পেতে চাও — যার কাছে কোড থাকবে, সে YAP খোলা থাকলে তোমাকে কল করার চেষ্টা করতে পারবে।",
    reportTitle: "এই অপরিচিতকে রিপোর্ট করবে?",
    reportBody: "কলটা শেষ হয়ে যাবে। আমরা রেকর্ডিং বা ট্রান্সক্রিপ্ট রাখি না — তোমার রিপোর্ট শুধু বারবার অপব্যবহার সীমিত করতে সাহায্য করে। যাকে আপনি রিপোর্ট করেন, তাকে জানানো হয় না যে সেটা আপনি ছিলেন।",
    reasonHarassment: "হয়রানি / গালিগালাজ",
    reasonSpam: "স্প্যাম / প্রতারণা",
    reasonSexual: "অনাকাঙ্ক্ষিত যৌন কন্টেন্ট",
    reasonOther: "অন্য কিছু",
    keepTalking: "কথা চালিয়ে যাও",
    privacyTitle: "গোপনীয়তা, সত্যি বলতে",
    privacyP1: "YAP তোমার নাম, ইমেইল, ফোন নম্বর বা প্রোফাইল চায় না। কল রেকর্ড হয় না, কলের মধ্যে চ্যাট সংরক্ষণ হয় না, আর কোনো কলের ইতিহাসও নেই। সেশনের ডেটা শুধু তুমি সংযুক্ত থাকা পর্যন্ত সার্ভারের মেমোরিতে থাকে এবং কল শেষ হলেই মুছে ফেলা হয়। কণ্ঠ এনক্রিপ্ট হয়ে যায় (WebRTC DTLS-SRTP), তাই মাঝখানের নেটওয়ার্ক শুনতে পারে না।",
    privacyP2: "বন্ধু ফিচারটি ঐচ্ছিক: তোমার বন্ধু কোড আর বন্ধুদের তালিকা শুধু তোমার নিজের ব্রাউজারেই সংরক্ষিত থাকে। তোমার কোড অন্য জনের সাথে শুধু তখনই শেয়ার হয় যখন তোমরা এক মিনিটের বেশি কথা বলেছ, আর সার্ভার সেটি শুধু তুমি YAP খুলে রাখা পর্যন্ত মেমোরিতে রাখে যাতে বন্ধু তোমাকে আবার কল করতে পারে। যে কেউ তোমার কোড জানলে YAP খোলা থাকা অবস্থায় তোমাকে কল করার চেষ্টা করতে পারে — তুমি সবসময় প্রত্যাখ্যান করতে পারো।",
    privacyP3: "তোমার সঙ্গী যে দেশের পতাকা আর ভাষা দেখে, সেটা তুমি নিজেই বেছে নিয়েছ — আমরা তোমার সঠিক অবস্থান শনাক্ত বা শেয়ার করি না। তবু বলতেই হয়, তুমি একেবারে কোনো চিহ্নই রেখে যাও না, তা নয়: আমাদের হোস্টিং প্রদানকারী, তোমার নেটওয়ার্ক, আর আমরা যে TURN রিলে ব্যবহার করি, তারা IP ঠিকানা ও সংযোগের মেটাডেটা প্রসেস করতে পারে, যেকোনো ওয়েবসাইটের মতোই। কল সরাসরি সংযুক্ত হলে (পিয়ার-টু-পিয়ার), অন্য জনের ডিভাইস তোমার IP ঠিকানা দেখতে পারে। আমরা যতটা সম্ভব কম ডেটা সংগ্রহ করি এবং কখনো ডেটা বিক্রি করি না।",
    termsBody: "YAP শুধু প্রাপ্তবয়স্কদের (18+) জন্য। তোমাকে এলোমেলোভাবে অপরিচিতদের সাথে মেলানো হয়; তারা কী বলে, তা আমরা নিয়ন্ত্রণ করতে পারি না। ব্যক্তিগত তথ্য শেয়ার করো না। হয়রানি, হুমকি, স্প্যাম, প্রতারণা ও অবৈধ কন্টেন্ট নিষিদ্ধ এবং এতে সেবা থেকে ব্লক করা হতে পারে। দরকার হলে এড়িয়ে যাও, শেষ করো ও রিপোর্ট ব্যবহার করো। সেবাটি যেমন আছে তেমনই দেওয়া হয়, কোনো গ্যারান্টি ছাড়া।",
    close: "বন্ধ করো",
    rateThanks: "মতামতের জন্য ধন্যবাদ।",
    statDuration: "সময়কাল",
    statCountry: "দেশ",
    statLanguage: "ভাষা",
    addFriend: "＋ বন্ধু হিসেবে যোগ করো", addFriendLabel: "বন্ধু হিসেবে যোগ করো",
    friendAdded: "✓ বন্ধু যোগ হয়েছে", friendAddedLabel: "বন্ধু যোগ হয়েছে", invalidFriendCode: "ওই কোডটা ঠিক মনে হচ্ছে না। YAP-XXXX ফরম্যাট ব্যবহার করো।",
    accept: "গ্রহণ করো",
    decline: "প্রত্যাখ্যান করো",
    inviteCalling: "{code} তোমাকে কল করছে…",
    friendOffline: "তোমার বন্ধু এখন অনলাইনে নেই। তোমার কল পেতে তাকে YAP খুলে রাখতে হবে।",
    friendBusy: "তোমার বন্ধু এখন ব্যস্ত। একটু পরে আবার চেষ্টা করো।",
    friendDeclined: "তোমার বন্ধু কলটি প্রত্যাখ্যান করেছে।",
    linkCopied: "লিংক কপি হয়েছে: ",
    noFriends: "এখনো কোনো বন্ধু নেই। কাউকে যোগ করতে এক মিনিটের বেশি কথা বলো।",
    callBtn: "কল করো",
    remove: "সরাও",
    callingFriend: "তোমার বন্ধুকে কল করছি…",
    you: "তুমি",
    endedTitle: "কল শেষ",
    endedSub: "কথা বলার জন্য ধন্যবাদ। নতুন কারো সাথে দেখা করতে প্রস্তুত?",
    regions: { "global": "🌍 গ্লোবাল", "asia": "এশিয়া", "europe": "ইউরোপ", "north-america": "উত্তর আমেরিকা", "south-america": "দক্ষিণ আমেরিকা", "africa": "আফ্রিকা", "oceania": "ওশেনিয়া", "middle-east": "মধ্যপ্রাচ্য" },
    interests: { music: "🎵 গান", gaming: "🎮 গেমিং", movies: "🎬 সিনেমা", sports: "⚽ খেলাধুলা", tech: "💻 টেক", travel: "✈️ ভ্রমণ", food: "🍜 খাবার", books: "📚 বই", crypto: "🪙 ক্রিপ্টো", life: "💬 জীবন" },
    feedbackBtn: "💬 মতামত",
    feedbackLabel: "মতামত",
    feedbackNote: "পরামর্শ, অভিযোগ বা বাগ রিপোর্ট — বেনামি, লগইন লাগবে না। ব্যক্তিগত তথ্য লিখবেন না।",
    fbSuggestion: "💡 পরামর্শ",
    fbSuggestionLabel: "পরামর্শ",
    fbComplaint: "😤 অভিযোগ",
    fbComplaintLabel: "অভিযোগ",
    fbBug: "🐞 বাগ",
    fbBugLabel: "বাগ",
    fbReport: "🚨 রিপোর্ট",
    fbReportLabel: "রিপোর্ট",
    feedbackPlaceholder: "এখানে লিখুন…",
    feedbackWriteFirst: "আগে কিছু লিখুন।",
    feedbackSending: "পাঠানো হচ্ছে…",
    feedbackSent: "✅ পাঠানো হয়েছে, ধন্যবাদ!",
    feedbackFailed: "⚠️ এখন পাঠানো যাচ্ছে না, পরে আবার চেষ্টা করুন।",
    privacyP5: "মতামত ঐচ্ছিক। পাঠালে আপনার বার্তা Telegram-এর মাধ্যমে YAP দলের কাছে পৌঁছায় অথবা আমরা পড়ে মুছে ফেলা পর্যন্ত YAP সার্ভারে সাময়িকভাবে রাখা হয় (এটি নিজে থেকেও মেয়াদ শেষ হয়)। ব্যক্তিগত তথ্য লিখবেন না; কল বা চ্যাটের বিষয়বস্তু যোগ করা হয় না। YAP উন্নত করতে আমরা সার্ভার মেমোরিতে বেনামি সমষ্টিগত ব্যবহার (ভিজিট, শুরু, সংযুক্ত কল, গড় সময়কাল, নিজে বেছে নেওয়া দেশ) গণনা করি; এই পরিসংখ্যানে পরিচয় বা কাঁচা IP রাখা হয় না।",
  },
  nl: {
    skipToContent: "Ga naar inhoud",
    pageTitle: "YAP — Praat met een vreemde | Gratis anonieme willekeurige voicechat",
    metaDescription: "Praat via stem met een willekeurige vreemde, gratis en anoniem. Geen aanmelding, geen account, geen profiel, geen camera, geen opname, geen download. 25 talen. 18+. Stem versleuteld.",
    darkTheme: "Donker thema",
    liveCaptions: "Live ondertiteling",
    goodCall: "Goed gesprek", badCall: "Slecht gesprek",
    sendReaction: "Reactie sturen",
    primaryNav: "Hoofd",
    footerNav: "Voettekst",
    footerMoreNav: "Meer over YAP",
    menuNav: "Menu",
    callControls: "Gespreksbediening",
    icebreakersLabel: "Gespreksopeners",
    reactionsLabel: "Ondertiteling en reacties",
    chatLabel: "Chatbericht",
    partnerTyping: "Gesprekspartner typt",
    partnerReaction: "Gesprekspartner reageerde",
    connectionPing: "Verbindingsping {ms} milliseconden", connectionUnknown: "Verbindingskwaliteit onbekend",
    renameFriend: "{code} hernoemen", saveName: "Opslaan",
    helloBtn: "👋 Hallo",
    helloBtnLabel: "Hallo",
    fromWhereBtn: "🌍 Waar kom je vandaan?",
    fromWhereBtnLabel: "Waar kom je vandaan?",
    hobbiesBtn: "🎉 Hobby's?",
    hobbiesBtnLabel: "Hobby's?",
    topicBtn: "🎲 Onderwerp",
    topicBtnLabel: "Onderwerp",
    wyrBtn: "🃏 Wat heb je liever?",
    wyrBtnLabel: "Wat heb je liever?",
    partnerVolume: "🔊 Volume van de ander", partnerVolumeLabel: "Volume van de ander",
    micTestLabel: "🎙️ Microfoontest", micTestText: "Microfoontest",
    testMic: "Microfoon testen",
    stopTest: "Test stoppen",
    micBlocked: "Microfoon geblokkeerd",
    installApp: "📲 YAP-app installeren", installAppLabel: "YAP-app installeren",
    statsLine: "🎙️ {calls} gesprekken · {mins} min gepraat · {countries} landen ontmoet",
    tip1: "Tip: kies interesses om mensen met dezelfde smaak te ontmoeten.",
    tip2: "Tip: YAP matcht eerst op taal, regio en gedeelde interesses.",
    tip3: "Tip: optionele chat en reacties helpen als het stil wordt.",
    tip4: "Tip: praat 1 minuut om iemand als vriend toe te voegen.",
    tip5: "Tip: 🎲 Onderwerp breekt het ijs als het stil wordt.",
    ccHint: "🎙 Live ondertiteling aan — de ondertiteling verschijnt hier",
    ccUnsupported: "🎙 Live ondertiteling wordt niet ondersteund in deze browser — probeer Chrome of Edge",
 privacyP4: "Automatische vertaling en live ondertitels zijn optionele hulpmiddelen: chat- en ondertiteltekst kan naar een vertaaldienst worden gestuurd, en je browser kan zijn ingebouwde spraakherkenning gebruiken om ondertitels te maken. Zet ondertitels uit wanneer je wilt met de CC-knop. We bewaren geen transcripten.",
    consent: "Door op Start te tikken bevestig je dat je 18+ bent en ga je akkoord met onze", terms: "Voorwaarden", and: "en", privacy: "Privacybeleid",
    online: "online", offline: 'offline',
    eyebrow: "Twee vreemden. Eén stem. Geen identiteit.",
    title: "PRAAT MET<br />EEN VREEMDE.",
    sub: "Open de site. Match op taal en interesses. Begin te praten.<br />Geen account. Geen profiel. Geen camera. Geen opname.",
    heroTrust: 'Gratis. Anoniem. Geen aanmelding. Geen camera. Geen opname. Stem versleuteld. Geen download. 25 talen. Alleen 18+. Alleen je stem.',
    captionTitle: "Ander land. Dezelfde taal. <span class=\"accent\">Hetzelfde gesprek.</span>",
    captionSub: "YAP matcht eerst op taal, regio en gedeelde interesses — het gesprek begint in een taal die jullie allebei begrijpen.",
    footerAnonLink: "Anonieme voicechat met vreemden", footerHowLink: "Hoe YAP, privacy en veiligheid werken",
    menuHowTitle: "Hoe YAP <span class=\"accent\">werkt</span>", menuSafetyTitle: "Anoniem, met <span class=\"accent\">de uitgang in jouw hand.</span>",
    howStep1Title: "1. Open YAP", howStep1Desc: "Geen aanmelding, e-mail, telefoonnummer of profiel. Gratis, direct in je browser — niets te downloaden. Werkt op telefoon of computer.", howStep2Title: "2. Druk op Begin met praten", howStep2Desc: "Sta je microfoon toe. Je camera wordt nooit gevraagd. We koppelen je aan een vreemde die nu online is — eerst op taal, regio en gedeelde interesses, daarna breder zodat je niet eeuwig wacht. Stem gebruikt veel minder data dan video, dus gewone wifi of mobiele data is genoeg — een zwak signaal kan het geluid wel laten wegvallen. Je microfoon wordt pas gevraagd nadat je op Start drukt — nooit alleen voor het openen van deze pagina. Zet je meldingen stil voordat je begint — meldingstonen hoort de vreemde ook en ze kunnen het gesprek onderbreken.", howStep3Title: "3. Gewoon praten", howStep3Desc: "Stem eerst, met optionele chat, reacties en ijsbrekers. Sla over, beëindig of meld wanneer je wilt. Een koptelefoon helpt echo te voorkomen en zorgt dat mensen in de buurt je gesprekspartner niet horen. Een rustige plek helpt je stem duidelijk over te komen. Stemmen en geluiden op de achtergrond kunnen meer verraden dan je wilt delen. Dempen geeft je een moment om na te denken voordat je beslist. Bedenk vooraf hoe vaag je antwoordt als iemand vraagt waar je woont — een land of regio is genoeg. Zeg hallo zodra je verbonden bent — stil blijven is de snelste manier om overgeslagen te worden. Reageer hardop terwijl je luistert — de ander kan je niet zien knikken, dus een kort 'echt?' houdt het gesprek levend. Als jullie door de vertraging tegelijk beginnen te praten, pauzeer dan en zeg 'ga je gang' — om de beurt praten is beter dan door elkaar heen. Stel open vragen — 'hoe was dat?' werkt beter dan ja-of-nee — en beantwoord ze zelf ook, zodat het een uitwisseling voelt, geen interview. Ga mee in de energie van de ander: grap terug als die grapt, en vertraag als die iets echts vertelt. Als je jezelf dempt vanwege geluid om je heen, zet het geluid dan weer aan voordat je antwoordt — gedempt antwoorden klinkt alsof je verdwenen bent. Is er een taalbarrière, praat dan langzamer en in korte zinnen — eenvoudige woorden komen beter over dan snel praten. Zet de vreemde niet op de luidspreker zodat vrienden meeluisteren, en overstem hem niet met harde muziek of tv zonder te vragen. Als een goed gesprek moet eindigen, is een kort 'leuk gepraat, zorg goed voor jezelf' voordat je op Beëindigen tikt beter dan midden in een zin verdwijnen — maar als het niet goed voelt, ga gewoon weg; je bent geen afscheid verschuldigd. Begin niet met flirten of seksuele opmerkingen — dat is de snelste manier om overgeslagen en gerapporteerd te worden. Een paar seconden stilte is ook normaal — de ander denkt waarschijnlijk na en verveelt zich niet, dus vul niet haastig elke pauze. Kies ook een plek waar mensen in de buurt je echte naam niet roepen — de vreemde hoort dat ook.",
    howDiff: "Waarom YAP anders is: geen volgers, geen likes, geen profiel om mee te pronken. Twee vreemden, één stem, geen identiteit — en basisgesprekken blijven gratis, nooit geblokkeerd door tokens. <a href=\"/about\">Lees hoe YAP, privacy en veiligheid werken</a>.", howOmegle: "Zoek je een Omegle-alternatief dat voor stem in plaats van video is gebouwd? YAP is <a href=\"/anonymous-voice-chat\">anonieme willekeurige voicechat</a>: praat met vreemden wereldwijd zonder profiel, camera of aanmelding.", howHonest: "Eerlijk: gesprekken worden niet opgenomen en chat wordt niet bewaard, maar geen website is spoorloos. Hosting-, netwerk- en TURN-providers kunnen IP- en verbindingsmetadata verwerken, en een direct peer-to-peer-gesprek kan je IP aan het andere apparaat tonen.",
    safety1Title: "Vertrek met één tik", safety1Desc: "Om iemand te melden, tik je op Melden vóór Overslaan of Beëindigen — melden beëindigt het gesprek ook. Sla elk gesprek direct over of beëindig het, zonder uitleg. Meld iedereen die onbeleefd of ongepast is; herhaalde overtreders worden beperkt. Als iemand jonger dan 18 lijkt, vertrek dan en meld die persoon. Als je je echt bedreigd voelt, neem dan contact op met de plaatselijke autoriteiten. Als een gesprek vreemd aanvoelt, vertrouw op dat gevoel en vertrek — je hebt geen bewijs nodig. De persoon die je rapporteert, krijgt niet te horen dat jij het was. Als je moe, dronken of emotioneel kwetsbaar bent, wacht dan tot je helderder bent — dan deel je makkelijker te veel of mis je een waarschuwingssignaal. Als een vreemde je bedreigt met een opname, betaal dan niets en stuur niets meer — vertrek, meld het en neem contact op met de lokale autoriteiten. Een vriend verwijderen haalt die alleen uit jouw lijst — iedereen die je code kent, kan nog steeds proberen te bellen zolang YAP openstaat, dus weiger iedereen met wie je niet wilt praten. Als een vreemde je schuldig laat voelen of dreigt je te melden als je weggaat, ben je hem niets verschuldigd — ga toch weg.", safety2Title: "Houd je anonimiteit van jou", safety2Desc: "Deel nooit je echte naam, adres, stad of buurt, school, werkplek, social accounts, wachtwoorden of geldgegevens met een vreemde. Stuur nooit geld en deel geen verificatiecodes. Als iemand je naar een andere app probeert te duwen, vertrek dan — dat is een waarschuwingssignaal. Spreek niet af om iemand van hier in het echt te ontmoeten. Klik niet op links die een vreemde je stuurt. Houd ook je telefoonnummer en e-mail voor jezelf. YAP verbergt automatisch links en contactgegevens die een vreemde in de chat stuurt. Cadeaukaartcodes en crypto zijn ook geld — stuur ze nooit naar een vreemde, hoe dringend het verhaal ook klinkt. Houd ook je dagelijkse routine privé: wanneer je van huis gaat, waar je meestal naartoe gaat of dat je alleen thuis bent, kan stukje bij beetje verraden wie je bent. Wil je jezelf voorstellen, gebruik dan alleen een bijnaam — nooit je volledige naam. Stuur ook geen foto van jezelf, je kamer of welk document dan ook — een foto kan meer verraden dan je bedoelde en is niet terug te halen. Installeer nooit een app, deel nooit je scherm en geef nooit toegang op afstand omdat een vreemde dat vraagt — zo worden accounts overgenomen. Als je toch iemand van hier ontmoet, ga dan nooit alleen — kies een drukke openbare plek en vertel een vriend waar je zult zijn. Als een vreemde je vraagt jullie gesprekken geheim te houden voor je naasten, is dat een waarschuwingssignaal — ga weg. Mensen om je heen kunnen je ook verraden: als iemand je echte naam kan roepen, ga dan voor je begint naar een rustigere plek. Let ook op de suggesties van je toetsenbord: één tik kan je e-mail of adres in de chat zetten, dus kijk even voordat je verzendt.", safety3Title: "Alleen stem, alleen 18+", safety3Desc: "Geen camera, geen opname en chat tijdens het gesprek wordt niet bewaard. YAP is alleen voor volwassenen, dus blijf voorzichtig, ook als een gesprek vriendelijk voelt. We kunnen niemands leeftijd verifiëren. Een vreemde kan toch met een ander apparaat opnemen, dus zeg niets dat je niet bewaard wilt hebben. Lees geen zinnen of getallen hardop voor omdat een vreemde daarom vraagt — een kort fragment van je stem kan worden gekopieerd. Spreek een familievraag af die alleen de echte jij kan beantwoorden, zodat een nep-noodoproep met jouw stem meteen door de mand valt. En neem de vreemde niet zelf op zonder duidelijke toestemming — op veel plaatsen is dat illegaal, niet alleen onbeleefd. <a href=\"/about\">Lees de eerlijke privacy- en veiligheidsdetails</a>.",
    strangerLeftToast: "De ander is weg. We zoeken iemand nieuws…", strangerLeftTitle: "De ander heeft het gesprek verlaten.", strangerLeftSub: "Geen probleem. Iemand nieuws is één tik verwijderd.",
    prefLanguage: "Taal",
    prefRegion: "Regio",
    prefCountry: "Je land",
    start: "BEGIN TE PRATEN",
    finding: "IEMAND ZOEKEN…",
    cancel: "ANNULEREN",
    connected: "VERBONDEN",
    skip: "OVERSLAAN",
    endCall: "BEËINDIGEN",
    report: "MELDEN",
    mute: "DEMPEN",
    unmute: "GELUID AAN",
    hint: "Zeg hallo. Wees aardig. Sla over wanneer je wilt.",
    connecting: "Verbinden…",
    chatPlaceholder: "Typ een bericht…",
    send: "VERSTUREN",
    stranger: "Vreemde",
    settingsTitle: "Instellingen",
    setMatch: "Matchen", setAudio: "Audio",
    pickTitle: "Kies je interesses",
    done: "Klaar",
    faqTitle: "Veelgestelde vragen",
    faq1q: "Is YAP gratis?",
    faq1a: "Ja. Basisgesprekken zijn gratis — geen kaart, geen betaling — en vereisen nooit tokens. Er is geen tijdslimiet voor een gesprek — praat zo lang als jullie allebei willen.",
    faq2q: "Heb ik een account nodig?",
    faq2a: "Nee. Geen registratie, e-mail, telefoon, profiel, camera of download. Open de site en praat. Bij het starten vraagt je browser alleen om je microfoon — je kunt die toestemming altijd intrekken in de site-instellingen van je browser.",
    faq3q: "Worden gesprekken opgenomen?",
    faq3a: "Nee. Geen opname, geen bewaarde chat, geen geschiedenis. Sessiegegevens bestaan alleen in het servergeheugen zolang je verbonden bent. Je stem reist versleuteld (WebRTC DTLS-SRTP), dus netwerken ertussen kunnen niet meeluisteren. YAP kan niet voorkomen dat de ander met een ander apparaat opneemt, dus zeg niets dat je niet bewaard wilt hebben.",
    faq4q: "Wat ziet de ander?",
    faq4a: "Alleen je vlag, taal en gekozen interesses — nooit je naam of exacte locatie. Praat je langer dan een minuut, dan wordt je optionele vriendencode gedeeld. Zoals elke site kunnen hosting- en netwerkproviders IP-adressen verwerken; ons privacybeleid legt dat eerlijk uit. Maar ze horen je stem wel: je accent en achtergrondgeluiden kunnen meer verraden dan je bedoelt, dus noem geen details waaraan je te herkennen bent.",
    faq5q: "Met wie word ik gekoppeld?",
    faq5a: "Een willekeurige vreemde online. Eerst taal, regio en gedeelde interesses, dan breder. Als er nog niemand online is, blijf je in de wachtrij en verbind je zodra iemand komt — annuleren kan altijd. Na afloop van een gesprek word je niet meteen opnieuw aan dezelfde persoon gekoppeld. YAP gebruikt geen bots of neppe online aantallen om drukker te lijken dan het is.",
    faq6q: "Als iemand grof is?",
    faq6a: "Tik op Melden vóór Overslaan of Beëindigen — melden beëindigt het gesprek ook, en wie herhaaldelijk in de fout gaat, wordt beperkt. Je kunt ook direct overslaan of beëindigen, zonder uitleg. YAP is alleen voor volwassenen (18+). Deel nooit persoonlijke informatie. Stuur nooit geld en deel geen verificatiecodes. De persoon die je rapporteert, krijgt niet te horen dat jij het was. Zodra het gesprek eindigt, heeft die vreemde geen manier om weer contact met je op te nemen — tenzij jullie elkaar allebei als vriend hebben toegevoegd.",
    appearance: "Weergave",
    soundLabel: "Geluid bij verbinding",
    friendsLabel: "Vrienden",
    interestsLabel: "Interesses — ontmoet mensen met dezelfde smaak",
    findAnother: "VIND EEN ANDER",
    backHome: "Terug naar home",
    rateQ: "Hoe was het gesprek?",
    prefsNote: "Je gesprekspartner ziet alleen je landvlag en taal — nooit je exacte locatie.",
    free: "Gratis",
    noSignup: "Geen registratie",
    voiceOnly: "Stem + chat",
    noHistory: "Geen geschiedenis",
    chatNote: "De chat verdwijnt zodra het gesprek eindigt. Er wordt niets bewaard.",
    chatEmpty: "Zeg ook hallo in de chat 👋",
    privacyShort: "Privacy",
    termsShort: "Voorwaarden",
    scopeStrict: "Op zoek naar {lang}-sprekers in {region}…",
    scopeGlobal: "Op zoek naar {lang}-sprekers over de hele wereld…",
    scopeAny: "Zoekopdracht uitbreiden naar elke taal…",
    micError: "Toegang tot je microfoon is nodig om te praten. Geef toestemming en probeer het opnieuw. Als je het eerder blokkeerde, zet je microfoon dan aan in de site-instellingen van je browser en herlaad de pagina. Heb je YAP in een andere app zoals Instagram of TikTok geopend, open globalyap.live dan in je gewone browser — browsers in apps blokkeren vaak de microfoon.",
    rateLimited: "Rustig aan een beetje — probeer het over een minuut opnieuw.",
    cooldown: "Je bent tijdelijk gepauzeerd na meerdere meldingen. Probeer het later opnieuw.",
    disconnected: "Verbinding verbroken. Probeer het opnieuw.",
    reported: "Bedankt voor je melding. Dat gesprek is beëindigd.",
    hiccup: "Verbindingshik — probeer Overslaan als je ze niet kunt horen.",
    footerTag: "YAP · wees aardig voor de persoon aan de andere kant.",
    footerAbout: "YAP is een gratis anonieme voicechat met echte vreemden. Geen account, geen profiel, geen camera, geen opname. Gewoon praten.",
    shareYAP: "Deel YAP", shareInvite: "Deel uitnodiging", shareTitle: "YAP — Praat met een vreemde", shareText: "Twee vreemden. Eén stem. Geen identiteit. Praat gewoon.", addMeOnYap: "Voeg me toe op YAP: {code}", aboutLink: "Over YAP",
    termsOfUse: "Gebruiksvoorwaarden",
    pickNote: "We proberen je te koppelen aan vreemden die dezelfde dingen leuk vinden. Kies er maximaal vijf.",
    dark: "🌙 Donker",
    light: "☀️ Licht",
    soundOn: "🔔 Aan", soundOnLabel: "Aan",
    soundOff: "🔕 Uit", soundOffLabel: "Uit",
    yourCode: "Je code:",
    copy: "Kopiëren", copiedMsg: "Gekopieerd", copyFailedMsg: "Kopiëren mislukt",
    add: "Toevoegen",
    friendCodePlaceholder: "Vriendencode, bijv. YAP-8K2P",
    friendsNote: "Praat langer dan een minuut met iemand en jullie kunnen elkaar als vriend toevoegen, om elkaar terug te bellen zodra de ander YAP open heeft. Je code en vriendenlijst blijven alleen in deze browser. Deel je code alleen met mensen van wie je gebeld wilt worden — iedereen die de code heeft, kan je proberen te bellen terwijl YAP open is.",
    reportTitle: "Deze vreemde melden?",
    reportBody: "Het gesprek wordt beëindigd. We bewaren geen opnames of transcripties — je melding helpt ons alleen om herhaald misbruik te beperken. De persoon die je rapporteert, krijgt niet te horen dat jij het was.",
    reasonHarassment: "Intimidatie / misbruik",
    reasonSpam: "Spam / oplichting",
    reasonSexual: "Ongewenste seksuele inhoud",
    reasonOther: "Iets anders",
    keepTalking: "Blijf praten",
    privacyTitle: "Privacy, eerlijk gezegd",
    privacyP1: "YAP vraagt niet om je naam, e-mail, telefoonnummer of profiel. Gesprekken worden niet opgenomen, chat tijdens het gesprek wordt niet bewaard en er is geen gespreksgeschiedenis. Sessiegegevens bestaan alleen in het servergeheugen zolang je verbonden bent en worden verwijderd zodra het gesprek eindigt. Je stem reist versleuteld (WebRTC DTLS-SRTP), dus netwerken ertussen kunnen niet meeluisteren.",
    privacyP2: "Vrienden zijn optioneel: je vriendencode en vriendenlijst worden alleen in je eigen browser bewaard. Je code wordt pas met de ander gedeeld nadat jullie langer dan een minuut hebben gepraat, en de server bewaart hem alleen in het geheugen zolang je YAP open hebt, zodat een vriend je kan terugbellen. Iedereen die je code kent, kan je proberen te bellen terwijl YAP open is — je kunt altijd weigeren.",
    privacyP3: "De landvlag en taal die je gesprekspartner ziet, zijn degene die je zelf hebt gekozen — we detecteren of delen je precieze locatie niet. Toch laat je niet helemaal geen spoor achter: onze hostingprovider, je netwerk en een eventuele TURN-relay die we gebruiken, kunnen IP-adressen en verbindingsmetadata verwerken, zoals bij elke website. Als een gesprek direct verbindt (peer-to-peer), kan het apparaat van de ander je IP-adres zien. We verzamelen zo min mogelijk en verkopen nooit gegevens.",
    termsBody: "YAP is alleen voor volwassenen (18+). Je wordt willekeurig gekoppeld aan vreemden; we kunnen niet bepalen wat ze zeggen. Deel geen persoonlijke informatie. Intimidatie, bedreigingen, spam, oplichting en illegale inhoud zijn verboden en kunnen leiden tot blokkering van de dienst. Gebruik Overslaan, Beëindigen en Melden wanneer je ze nodig hebt. De dienst wordt aangeboden zoals hij is, zonder garanties.",
    close: "Sluiten",
    rateThanks: "Bedankt voor je feedback.",
    statDuration: "Duur",
    statCountry: "Land",
    statLanguage: "Taal",
    addFriend: "＋ Als vriend toevoegen", addFriendLabel: "Als vriend toevoegen",
    friendAdded: "✓ Vriend toegevoegd", friendAddedLabel: "Vriend toegevoegd", invalidFriendCode: "Die code lijkt niet te kloppen. Gebruik het formaat YAP-XXXX.",
    accept: "Accepteren",
    decline: "Weigeren",
    inviteCalling: "{code} belt je…",
    friendOffline: "Je vriend is nu niet online. Hij of zij moet YAP open hebben om je oproep te ontvangen.",
    friendBusy: "Je vriend is nu bezet. Probeer het zo opnieuw.",
    friendDeclined: "Je vriend heeft de oproep geweigerd.",
    linkCopied: "Link gekopieerd: ",
    noFriends: "Nog geen vrienden. Praat langer dan een minuut om er een toe te voegen.",
    callBtn: "Bellen",
    remove: "Verwijderen",
    callingFriend: "Je vriend bellen…",
    you: "Jij",
    endedTitle: "Gesprek beëindigd",
    endedSub: "Bedankt voor het chatten. Klaar om iemand nieuws te ontmoeten?",
    regions: { "global": "🌍 Wereldwijd", "asia": "Azië", "europe": "Europa", "north-america": "Noord-Amerika", "south-america": "Zuid-Amerika", "africa": "Afrika", "oceania": "Oceanië", "middle-east": "Midden-Oosten" },
    interests: { music: "🎵 Muziek", gaming: "🎮 Gamen", movies: "🎬 Films", sports: "⚽ Sport", tech: "💻 Tech", travel: "✈️ Reizen", food: "🍜 Eten", books: "📚 Boeken", crypto: "🪙 Crypto", life: "💬 Leven" },
    feedbackBtn: "💬 Feedback",
    feedbackLabel: "Feedback",
    feedbackNote: "Suggesties, klachten of bugs — anoniem, zonder inloggen. Vermeld geen persoonlijke gegevens.",
    fbSuggestion: "💡 Suggestie",
    fbSuggestionLabel: "Suggestie",
    fbComplaint: "😤 Klacht",
    fbComplaintLabel: "Klacht",
    fbBug: "🐞 Bug",
    fbBugLabel: "Bug",
    fbReport: "🚨 Melding",
    fbReportLabel: "Melding",
    feedbackPlaceholder: "Schrijf hier…",
    feedbackWriteFirst: "Schrijf eerst iets.",
    feedbackSending: "Versturen…",
    feedbackSent: "✅ Verstuurd, bedankt!",
    feedbackFailed: "⚠️ Nog niet verstuurd, probeer het later opnieuw.",
    privacyP5: "Feedback is optioneel. Als je het verstuurt, wordt je bericht via Telegram aan het YAP-team bezorgd of tijdelijk op de YAP-server bewaard tot we het lezen en verwijderen (het verloopt ook automatisch). Vermeld geen persoonlijke gegevens; we voegen geen gespreks- of chatinhoud toe. We tellen anoniem geaggregeerd gebruik (bezoeken, starts, verbonden gesprekken, gemiddelde duur, zelf gekozen land) in het servergeheugen om YAP te verbeteren; in deze statistieken worden geen identiteit of ruwe IP bewaard.",
  },
  tl: {
    skipToContent: "Laktawan papunta sa nilalaman",
    pageTitle: "YAP — Makipag-usap sa estranghero | Libreng anonymous random voice chat",
    metaDescription: "Makipag-usap sa boses sa random na estranghero, libre at anonymous. Walang sign-up, walang account, walang profile, walang camera, walang recording, walang download. 25 wika. 18+. Naka-encrypt ang boses.",
    darkTheme: "Madilim na tema",
    liveCaptions: "Mga live caption",
    goodCall: "Magandang tawag", badCall: "Masamang tawag",
    sendReaction: "Magpadala ng reaksyon",
    primaryNav: "Pangunahin",
    footerNav: "Footer",
    footerMoreNav: "Higit pa tungkol sa YAP",
    menuNav: "Menu",
    callControls: "Mga kontrol ng tawag",
    icebreakersLabel: "Pambukas ng usapan",
    reactionsLabel: "Mga caption at reaksyon",
    chatLabel: "Mensahe sa chat",
    partnerTyping: "Nagta-type ang kausap",
    partnerReaction: "Nag-react ang kausap",
    connectionPing: "Ping ng koneksyon {ms} millisecond", connectionUnknown: "Hindi alam ang kalidad ng koneksyon",
    renameFriend: "Palitan ang pangalan ng {code}", saveName: "I-save",
    helloBtn: "👋 Kumusta",
    helloBtnLabel: "Kumusta",
    fromWhereBtn: "🌍 Taga-saan ka?",
    fromWhereBtnLabel: "Taga-saan ka?",
    hobbiesBtn: "🎉 Mga hilig mo?",
    hobbiesBtnLabel: "Mga hilig mo?",
    topicBtn: "🎲 Paksa",
    topicBtnLabel: "Paksa",
    wyrBtn: "🃏 Alin ang mas gusto mo?",
    wyrBtnLabel: "Alin ang mas gusto mo?",
    partnerVolume: "🔊 Volume ng kausap", partnerVolumeLabel: "Volume ng kausap",
    micTestLabel: "🎙️ Pagsubok ng mikropono", micTestText: "Pagsubok ng mikropono",
    testMic: "Subukan ang mic",
    stopTest: "Itigil ang pagsubok",
    micBlocked: "Naka-block ang mic",
    installApp: "📲 I-install ang YAP app", installAppLabel: "I-install ang YAP app",
    statsLine: "🎙️ {calls} tawag · {mins} min na usapan · {countries} bansang nakilala",
    tip1: "Tip: pumili ng mga interes para makilala ang mga taong kapareho mo ng hilig.",
    tip2: "Tip: itinutugma muna ng YAP ayon sa wika, rehiyon, at magkaparehong interes.",
    tip3: "Tip: nakakatulong ang opsyonal na chat at reactions kapag tumahimik.",
    tip4: "Tip: makipag-usap ng 1 minuto para magdagdag ng kaibigan.",
    tip5: "Tip: 🎲 Paksa ang pangbasag ng katahimikan.",
    ccHint: "🎙 Naka-on ang live captions — dito lalabas ang captions",
    ccUnsupported: "🎙 Hindi suportado ng browser na ito ang live captions — subukan ang Chrome o Edge",
 privacyP4: "Opsyonal na tulong ang auto-translate at live captions: maaaring ipadala ang teksto ng chat at caption sa serbisyo ng pagsasalin, at maaaring gamitin ng browser mo ang built-in nitong speech recognition para gumawa ng captions. I-off ang captions anumang oras gamit ang CC button. Hindi kami nag-iimbak ng transcript.",
    consent: "Sa pag-tap ng Simula, kinukumpirma mong 18+ ka at sumasang-ayon sa aming", terms: "Mga Tuntunin", and: "at", privacy: "Patakaran sa Privacy",
    online: "online", offline: 'offline',
    eyebrow: "Dalawang estranghero. Isang boses. Walang pagkakakilanlan.",
    title: "MAKIPAG-USAP SA<br />ESTRANGHERO.",
    sub: "Buksan ang site. Ipapares ayon sa wika at interes. Magsimulang magsalita.<br />Walang account. Walang profile. Walang camera. Walang recording.",
    heroTrust: 'Libre. Anonimo. Walang sign-up. Walang camera. Walang recording. Naka-encrypt ang boses. Walang download. 25 wika. 18+ lang. Boses mo lang.',
    captionTitle: "Ibang bansa. Iisang wika. <span class=\"accent\">Iisang usapan.</span>",
    captionSub: "Unang nagma-match ang YAP ayon sa wika, rehiyon, at parehong interes — kaya nagsisimula ang usapan sa wikang pareho ninyong naiintindihan.",
    footerAnonLink: "Anonymous voice chat kasama ang mga estranghero", footerHowLink: "Paano gumagana ang YAP, privacy at kaligtasan",
    menuHowTitle: "Paano <span class=\"accent\">gumagana ang YAP</span>", menuSafetyTitle: "Anonymous, <span class=\"accent\">nasa kamay mo ang paglabas.</span>",
    howStep1Title: "1. Buksan ang YAP", howStep1Desc: "Walang sign-up, email, numero ng telepono, o profile. Libre, diretso sa browser mo — walang ida-download. Gumagana sa phone o computer.", howStep2Title: "2. Pindutin ang Simulang Makipag-usap", howStep2Desc: "Payagan ang iyong mikropono. Hindi kailanman hihingin ang iyong camera. Ipapares ka namin sa isang estrangherong online ngayon — una ayon sa wika, rehiyon, at magkatulad na interes, pagkatapos mas malawak para hindi ka maghintay nang matagal. Mas kaunting data ang gamit ng boses kaysa video, kaya sapat na ang ordinaryong Wi-Fi o mobile data — pero maaaring maputol ang audio kung mahina ang signal. Hihingin lang ang mikropono mo pagkatapos mong pindutin ang Start — hindi dahil lang binuksan mo ang pahinang ito. I-mute ang iyong mga notification bago magsimula — naririnig ng kausap ang mga tunog ng alerto at maaari nitong putulin ang tawag.", howStep3Title: "3. Makipag-usap lang", howStep3Desc: "Boses muna, may opsyonal na chat, reaksyon, at icebreaker. Laktawan, tapusin, o i-report anumang oras. Nakakatulong ang headphones para maiwasan ang echo at para hindi marinig ng mga nasa paligid ang kausap mo. Nakakatulong ang tahimik na lugar para maging malinaw ang boses mo. Ang mga boses at tunog sa paligid ay maaaring magbunyag ng higit pa sa gusto mong ibahagi. Ang pag-mute ay nagbibigay ng sandali para mag-isip bago magdesisyon. Pag-isipan muna kung gaano kalabo ang isasagot mo kung tanungin kung saan ka nakatira — bansa o rehiyon lang, sapat na. Mag-hello pagka-connect — ang pananahimik ang pinakamabilis na paraan para ma-skip. Mag-react nang malakas habang nakikinig — hindi nila nakikita ang pagtango mo, kaya ang maikling 'talaga?' ang nagpapatuloy sa usapan. Kung sabay kayong nagsalita dahil sa delay, huminto sandali at sabihing 'ikaw muna' — mas maganda ang salitan kaysa magsapawan ng boses. Magtanong ng bukas na tanong — mas maganda ang 'kamusta naman iyon?' kaysa oo-o-hindi — at sagutin mo rin mismo, para palitan ito, hindi interview. Sabayan ang energy niya — makipagbiruan kung nagbibiro siya, at magdahan-dahan kung may totoong ikinukuwento siya. Kung nag-mute ka dahil sa ingay sa paligid, i-unmute bago sumagot — ang sagot habang naka-mute ay parang nawala ka. Kung may hadlang sa wika, bagalan mo at gumamit ng maiikling pangungusap — mas nakakarating ang simpleng salita kaysa mabilis na pagsasalita. Huwag ilagay ang estranghero sa speaker para makinig ang mga kaibigan, o tabunan ang boses niya ng malakas na musika o TV nang hindi nagpapaalam. Kapag kailangang tapusin ang masayang usapan, mas mabuti ang maikling 'salamat sa kuwentuhan, ingat ka' bago pindutin ang Tapusin kaysa mawala sa gitna ng pangungusap — pero kung may hindi komportable, umalis ka na lang; hindi mo obligasyong magpaalam. Huwag magsimula sa panliligaw o sekswal na komento — iyon ang pinakamabilis na paraan para ma-skip at mai-report. Normal din ang ilang segundong katahimikan — malamang nag-iisip lang sila, hindi nababagot, kaya huwag madaliing punan ang bawat pause. Pumili rin ng lugar kung saan hindi tatawagin ng mga malapit sa iyo ang tunay mong pangalan — maririnig din iyon ng estranghero.",
    howDiff: "Bakit iba ang YAP: walang followers, walang likes, walang profile na ipapakita. Dalawang estranghero, isang boses, walang identity — at libre pa rin ang basic calls, hindi kailanman naka-lock sa token. <a href=\"/about\">Basahin kung paano gumagana ang YAP, privacy, at kaligtasan</a>.", howOmegle: "Naghahanap ng alternatibo sa Omegle na ginawa para sa boses imbes na video? Ang YAP ay <a href=\"/anonymous-voice-chat\">anonymous random voice chat</a>: makipag-usap sa mga estranghero sa buong mundo nang walang profile, camera, o sign-up.", howHonest: "Sa totoo lang: hindi nire-record ang mga tawag at hindi iniimbak ang chat, pero walang website na walang bakas. Maaaring iproseso ng hosting, network, at TURN providers ang IP at connection metadata, at maaaring maipakita ng direktang peer-to-peer call ang IP mo sa kabilang device.",
    safety1Title: "Umalis sa isang tap", safety1Desc: "Para i-report ang isang tao, i-tap ang I-report bago Laktawan o Tapusin — tinatapos din ng pag-report ang tawag. Laktawan o tapusin ang anumang tawag agad, walang paliwanag. I-report ang bastos o hindi angkop; nililimitahan ang paulit-ulit na lumalabag. Kung mukhang wala pang 18 ang kausap, umalis at i-report siya. Kung talagang nakakaramdam ka ng banta, makipag-ugnayan sa lokal na awtoridad. Kung kakaiba ang pakiramdam ng tawag, magtiwala sa pakiramdam na iyon at umalis — hindi mo kailangan ng patunay. Hindi sinasabi sa taong ini-report mo na ikaw iyon. Kung pagod ka, lasing, o emosyonal na marupok, maghintay hanggang luminaw ang isip mo — mas madaling sumobra ang kuwento o makaligtaan ang babala. Kung tinatakot ka ng estranghero gamit ang recording, huwag magbayad o magpadala pa ng anuman — umalis, i-report, at makipag-ugnayan sa lokal na awtoridad. Ang pag-remove ng kaibigan ay nag-aalis lang sa kanya sa listahan mo — sinumang nakakaalam ng code mo ay maaari pa ring tumawag habang bukas ang YAP, kaya tanggihan ang sinumang ayaw mong kausapin. Kung pinaparamdam ng estranghero na may kasalanan ka o nagbabantang i-report ka kung aalis ka, wala kang utang sa kanya — umalis ka pa rin.", safety2Title: "Panatilihing iyo ang anonymity", safety2Desc: "Huwag kailanman ibahagi ang tunay mong pangalan, address, lungsod o barangay na tinitirhan mo, paaralan, trabaho, social accounts, password, o detalye ng pera sa estranghero. Huwag kailanman magpadala ng pera o magbahagi ng verification codes. Kung may pumipilit sa iyong lumipat sa ibang app, umalis ka — babala iyon. Huwag makipagkita nang personal sa taong nakilala rito. Huwag i-click ang mga link na ipinapadala ng estranghero. Itago rin ang numero ng telepono at email mo para sa sarili mo lang. Awtomatikong itinatago ng YAP ang mga link at detalye ng contact na ipinapadala ng estranghero sa chat. Pera rin ang gift card codes at crypto — huwag na huwag itong ipadala sa estranghero, gaano man kaapurahan ang kuwento. Panatilihin ding pribado ang araw-araw mong routine — kung kailan ka umaalis ng bahay, saan ka karaniwang pumupunta, o kung mag-isa ka sa bahay, maaaring mabuo mula roon kung sino ka. Kung gusto mong magpakilala, palayaw lang ang gamitin — huwag kailanman ang buong pangalan mo. Huwag ding magpadala ng litrato mo, ng kwarto mo, o ng anumang dokumento — maaaring magbunyag ang litrato nang higit sa inaakala mo at hindi na ito mababawi. Huwag mag-install ng app, mag-share ng screen, o magbigay ng remote access dahil lang hiniling ng estranghero — ganyan ninanakaw ang mga account. Kung makikipagkita ka pa rin sa isang tao mula rito, huwag na huwag kang pupunta nang mag-isa — pumili ng mataong pampublikong lugar at sabihin sa isang kaibigan kung nasaan ka. Kung hilingin ng estranghero na ilihim ang usapan ninyo sa mga malalapit sa iyo, babala iyon — umalis ka. Maaari ka ring mabuking ng mga tao sa paligid mo — kung may maaaring tumawag sa tunay mong pangalan, lumipat sa mas tahimik na lugar bago magsimula. Mag-ingat din sa mga suhestiyon ng keyboard mo — isang tap lang, maaaring maipasok ang email o address mo sa chat, kaya tingnan muna bago ipadala.", safety3Title: "Boses lang, 18+ lang", safety3Desc: "Walang camera, walang recording, at hindi iniimbak ang chat sa tawag. Para sa adults lang ang YAP, kaya mag-ingat kahit mukhang friendly ang usapan. Hindi namin mabe-verify ang edad ng sinuman. Maaari pa ring mag-record ang kausap gamit ang ibang device, kaya huwag magsabi ng ayaw mong maitago. Huwag magbasa nang malakas ng mga pangungusap o numero dahil lang hiniling ng estranghero — maaaring kopyahin kahit maikling clip ng boses mo. Magkasundo sa isang tanong pampamilya na ikaw na tunay lang ang makakasagot, para agad mabuko ang pekeng emergency call na gamit ang boses mo. At huwag mong i-record ang estranghero nang walang malinaw niyang pahintulot — sa maraming lugar, ilegal iyon, hindi lang bastos. <a href=\"/about\">Basahin ang tapat na detalye ng privacy at kaligtasan</a>.",
    strangerLeftToast: "Umalis ang kausap. Naghahanap ng bagong kausap…", strangerLeftTitle: "Umalis ang kausap sa tawag.", strangerLeftSub: "Ayos lang. Isang tap lang, may bagong kausap na.",
    prefLanguage: "Wika",
    prefRegion: "Rehiyon",
    prefCountry: "Bansa mo",
    start: "SIMULANG MAGSALITA",
    finding: "NAGHAHANAP…",
    cancel: "KANSELAHIN",
    connected: "KONEKTADO",
    skip: "LAKTAWAN",
    endCall: "TAPUSIN",
    report: "I-REPORT",
    mute: "I-MUTE",
    unmute: "I-UNMUTE",
    hint: "Mag-hi ka. Maging mabait. Lumaktaw anumang oras.",
    connecting: "Kumokonekta…",
    chatPlaceholder: "Mag-type ng mensahe…",
    send: "IPADALA",
    stranger: "Estranghero",
    settingsTitle: "Mga Setting",
    setMatch: "Pag-match", setAudio: "Audio",
    pickTitle: "Piliin ang interests mo",
    done: "Tapos",
    faqTitle: "Mga tanong",
    faq1q: "Libre ba ang YAP?",
    faq1a: "Oo. Libre ang basic calls — walang card, walang bayad — at hindi kailanman mangangailangan ng token. Walang limitasyon sa oras ng tawag — mag-usap hangga't gusto ninyong dalawa.",
    faq2q: "Kailangan ba ng account?",
    faq2a: "Hindi. Walang sign-up, email, telepono, profile, camera o download. Buksan ang site at magsalita. Pag nagsimula ka, mikropono mo lang ang hihingin ng browser mo — maaari mong bawiin ang pahintulot na iyon anumang oras sa site settings ng browser mo.",
    faq3q: "Nire-record ba ang calls?",
    faq3a: "Hindi. Walang recording, hindi sine-save ang chat, walang history. Ang session data ay nasa memory lang ng server habang naka-connect ka. Naka-encrypt ang boses habang bumibiyahe (WebRTC DTLS-SRTP), kaya hindi makikinig ang mga network sa gitna. Hindi mapipigilan ng YAP ang kabilang panig na mag-record gamit ang ibang device, kaya huwag magsabi ng ayaw mong maitago.",
    faq4q: "Ano ang nakikita ng kausap?",
    faq4a: "Bandila, wika at piniling interests mo lang — hindi pangalan o eksaktong lokasyon. Kung mahigit isang minuto kayong nag-usap, ibinabahagi ang optional friend code mo. Tulad ng anumang site, maaaring iproseso ng hosting at network providers ang IP address; tapat itong ipinaliliwanag ng aming Privacy Policy. Pero naririnig nila ang boses mo — ang accent at mga tunog sa paligid ay maaaring magbunyag nang higit sa gusto mo, kaya iwasan ang mga detalyeng makakapagkilala sa iyo.",
    faq5q: "Sino ang makaka-match ko?",
    faq5a: "Random na estrangherong online. Wika, rehiyon at magkaparehong interes muna, tapos palawakin. Kung wala pang online, mananatili ka sa pila at makokonekta agad pag may dumating — puwedeng kanselahin anumang oras. Pagkatapos ng tawag, hindi ka agad ipapares muli sa parehong tao. Hindi gumagamit ang YAP ng mga bot o pekeng bilang ng online para magmukhang mas matao kaysa sa totoo.",
    faq6q: "Kung may bastos?",
    faq6a: "I-tap ang I-report bago Laktawan o Tapusin — tinatapos din ng pag-report ang tawag, at nililimitahan ang paulit-ulit na lumalabag. Maaari ka ring lumaktaw o tumapos agad, walang paliwanag. Pang-adulto lang ang YAP (18+). Huwag magbahagi ng personal na impormasyon. Huwag kailanman magpadala ng pera o magbahagi ng verification codes. Hindi sinasabi sa taong ini-report mo na ikaw iyon. Kapag natapos ang tawag, walang paraan ang estrangherong iyon para makipag-ugnayan ulit sa iyo — maliban kung pinili ninyong dalawa na idagdag ang isa't isa bilang kaibigan.",
    appearance: "Hitsura",
    soundLabel: "Tunog pag konektado",
    friendsLabel: "Mga kaibigan",
    interestsLabel: "Interests — makilala ang kapareho ng hilig",
    findAnother: "HUMANAP NG IBA",
    backHome: "Balik sa home",
    rateQ: "Kumusta ang tawag?",
    prefsNote: "Bandila ng bansa at wika mo lang ang nakikita ng kausap mo — hindi kailanman ang eksaktong lokasyon mo.",
    free: "Libre",
    noSignup: "Walang sign-up",
    voiceOnly: "Boses + chat",
    noHistory: "Walang history",
    chatNote: "Nawawala ang chat pag natapos ang tawag. Walang sine-save.",
    chatEmpty: "Mag-hi ka rin sa chat 👋",
    privacyShort: "Privacy",
    termsShort: "Mga Tuntunin",
    scopeStrict: "Naghahanap ng nagsasalita ng {lang} sa {region}…",
    scopeGlobal: "Naghahanap ng nagsasalita ng {lang} sa buong mundo…",
    scopeAny: "Pinapalawak ang hanap sa kahit anong wika…",
    micError: "Kailangan ng access sa mikropono para makapagsalita. Pakipayagan at subukan ulit. Kung na-block mo ito dati, i-on ang mikropono sa site settings ng browser mo, tapos i-reload ang page. Kung binuksan mo ang YAP sa loob ng ibang app tulad ng Instagram o TikTok, buksan ang globalyap.live sa regular mong browser — madalas bina-block ng in-app browser ang mikropono.",
    rateLimited: "Dahan-dahan lang — subukan ulit pagkalipas ng isang minuto.",
    cooldown: "Pansamantala kang naka-pause matapos ang ilang report. Pakisubukan ulit mamaya.",
    disconnected: "Naputol ang koneksyon. Pakisubukan ulit.",
    reported: "Salamat sa pag-report. Natapos na ang tawag na iyon.",
    hiccup: "May aberya sa koneksyon — subukan ang Laktawan kung hindi mo sila marinig.",
    footerTag: "YAP · maging mabait sa taong nasa kabilang linya.",
    footerAbout: "Ang YAP ay libreng anonymous voice chat kasama ang totoong estranghero. Walang account, walang profile, walang camera, walang recording. Magsalita lang.",
    shareYAP: "I-share ang YAP", shareInvite: "I-share ang imbitasyon", shareTitle: "YAP — Makipag-usap sa Estranghero", shareText: "Dalawang estranghero. Isang boses. Walang pagkakakilanlan. Usap lang.", addMeOnYap: "I-add mo ako sa YAP: {code}", aboutLink: "Tungkol sa YAP",
    termsOfUse: "Mga Tuntunin ng Paggamit",
    pickNote: "Susubukan naming i-match ka sa mga estrangherong kapareho mo ng hilig. Pumili ng hanggang lima.",
    dark: "🌙 Madilim",
    light: "☀️ Maliwanag",
    soundOn: "🔔 Naka-on", soundOnLabel: "Naka-on",
    soundOff: "🔕 Naka-off", soundOffLabel: "Naka-off",
    yourCode: "Code mo:",
    copy: "Kopyahin", copiedMsg: "Nakopya", copyFailedMsg: "Nabigong kopyahin",
    add: "Idagdag",
    friendCodePlaceholder: "Code ng kaibigan, hal. YAP-8K2P",
    friendsNote: "Makipag-usap nang mahigit isang minuto at maaari ninyong idagdag ang isa't isa bilang kaibigan, tapos magtawagan ulit tuwing nakabukas ang YAP niya. Ang code at listahan ng kaibigan mo ay nananatili lang sa browser na ito. Ibahagi ang code mo lang sa mga taong gusto mong tumawag sa iyo — sinumang may code ay maaaring sumubok na tawagan ka habang bukas ang YAP.",
    reportTitle: "I-report ang estrangherong ito?",
    reportBody: "Matatapos ang tawag. Hindi kami nag-iimbak ng recording o transcript — nakakatulong lang ang report mo para limitahan ang paulit-ulit na pang-aabuso. Hindi sinasabi sa taong ini-report mo na ikaw iyon.",
    reasonHarassment: "Pangha-harass / pang-aabuso",
    reasonSpam: "Spam / scam",
    reasonSexual: "Hindi gustong sexual content",
    reasonOther: "Iba pa",
    keepTalking: "Ituloy ang usap",
    privacyTitle: "Privacy, nang tapat",
    privacyP1: "Hindi humihingi ang YAP ng pangalan, email, numero ng telepono, o profile mo. Hindi nire-record ang mga tawag, hindi sine-save ang chat sa tawag, at walang history ng tawag. Ang session data ay nasa memory lang ng server habang konektado ka at binubura pag natapos ang tawag. Naka-encrypt ang boses habang bumibiyahe (WebRTC DTLS-SRTP), kaya hindi makikinig ang mga network sa gitna.",
    privacyP2: "Opsyonal ang mga kaibigan: ang friend code at listahan ng kaibigan mo ay naka-save lang sa sarili mong browser. Ibinabahagi lang ang code mo sa kausap mo matapos kayong mag-usap nang mahigit isang minuto, at iniingatan lang ito ng server sa memory habang nakabukas ang YAP mo para matawagan ka ulit ng kaibigan. Sinumang nakakaalam ng code mo ay maaaring sumubok na tawagan ka habang nakabukas ang YAP — maaari kang tumanggi anumang oras.",
    privacyP3: "Ang bandila ng bansa at wikang nakikita ng kausap mo ay ikaw mismo ang pumili — hindi namin nade-detect o ibinabahagi ang tumpak mong lokasyon. Gayunman, hindi totoong wala kang iniiwang bakas: ang hosting provider namin, ang network mo, at anumang TURN relay na ginagamit namin ay maaaring magproseso ng IP address at connection metadata, tulad ng kahit anong website. Kung direktang kumonekta ang tawag (peer-to-peer), maaaring makita ng device ng kausap mo ang IP address mo. Pinapaliit namin ang kinokolekta namin at hindi kailanman nagbebenta ng data.",
    termsBody: "Pang-adulto lang ang YAP (18+). Random kang ima-match sa mga estranghero; hindi namin makokontrol ang sinasabi nila. Huwag magbahagi ng personal na impormasyon. Ipinagbabawal ang pangha-harass, pagbabanta, spam, scam, at ilegal na content at maaaring humantong sa pag-block sa serbisyo. Gamitin ang Laktawan, Tapusin, at I-report tuwing kailangan mo. Ibinibigay ang serbisyo kung ano ito, nang walang garantiya.",
    close: "Isara",
    rateThanks: "Salamat sa feedback.",
    statDuration: "Tagal",
    statCountry: "Bansa",
    statLanguage: "Wika",
    addFriend: "＋ Idagdag bilang kaibigan", addFriendLabel: "Idagdag bilang kaibigan",
    friendAdded: "✓ Naidagdag na ang kaibigan", friendAddedLabel: "Naidagdag na ang kaibigan", invalidFriendCode: "Mukhang mali ang code na iyon. Gamitin ang format na YAP-XXXX.",
    accept: "Tanggapin",
    decline: "Tanggihan",
    inviteCalling: "Tumatawag sa iyo si {code}…",
    friendOffline: "Hindi online ang kaibigan mo ngayon. Kailangan niyang nakabukas ang YAP para matanggap ang tawag mo.",
    friendBusy: "Busy ang kaibigan mo ngayon. Subukan ulit mamaya nang kaunti.",
    friendDeclined: "Tinanggihan ng kaibigan mo ang tawag.",
    linkCopied: "Nakopya ang link: ",
    noFriends: "Wala pang kaibigan. Mag-usap nang mahigit isang minuto para magdagdag ng isa.",
    callBtn: "Tawagan",
    remove: "Alisin",
    callingFriend: "Tinatawagan ang kaibigan mo…",
    you: "Ikaw",
    endedTitle: "Natapos ang Tawag",
    endedSub: "Salamat sa pakikipag-usap. Handa ka na bang makakilala ng bagong tao?",
    regions: { "global": "🌍 Global", "asia": "Asya", "europe": "Europa", "north-america": "Hilagang Amerika", "south-america": "Timog Amerika", "africa": "Aprika", "oceania": "Oceania", "middle-east": "Gitnang Silangan" },
    interests: { music: "🎵 Musika", gaming: "🎮 Gaming", movies: "🎬 Pelikula", sports: "⚽ Sports", tech: "💻 Tech", travel: "✈️ Paglalakbay", food: "🍜 Pagkain", books: "📚 Libro", crypto: "🪙 Crypto", life: "💬 Buhay" },
    feedbackBtn: "💬 Feedback",
    feedbackLabel: "Feedback",
    feedbackNote: "Mungkahi, reklamo, o bug — anonymous, walang login. Huwag maglagay ng personal na impormasyon.",
    fbSuggestion: "💡 Mungkahi",
    fbSuggestionLabel: "Mungkahi",
    fbComplaint: "😤 Reklamo",
    fbComplaintLabel: "Reklamo",
    fbBug: "🐞 Bug",
    fbBugLabel: "Bug",
    fbReport: "🚨 Ulat",
    fbReportLabel: "Ulat",
    feedbackPlaceholder: "Isulat dito…",
    feedbackWriteFirst: "Magsulat muna.",
    feedbackSending: "Ipinapadala…",
    feedbackSent: "✅ Naipadala, salamat!",
    feedbackFailed: "⚠️ Hindi pa maipadala, subukan ulit mamaya.",
    privacyP5: "Opsyonal ang feedback. Kapag ipinadala mo, makakarating ang mensahe mo sa YAP team sa pamamagitan ng Telegram o pansamantalang itatago sa YAP server hanggang mabasa namin at mabura (kusang nag-e-expire din ito). Huwag maglagay ng personal na impormasyon; hindi namin ikinakabit ang laman ng tawag o chat. Binibilang namin ang anonymous na pinagsamang paggamit (bisita, simula, konektadong tawag, karaniwang tagal, sariling piniling bansa) sa memory ng server para pagbutihin ang YAP; walang identity o raw IP na iniimbak sa estadistikang ito.",
  },
  it: {
    skipToContent: "Vai al contenuto",
    pageTitle: "YAP — Parla con uno sconosciuto | Chat vocale casuale, anonima e gratuita",
    metaDescription: "Parla a voce con uno sconosciuto casuale, gratis e in anonimato. Nessuna registrazione, niente account, niente profilo, niente fotocamera, niente registrazioni, niente download. 25 lingue. 18+. Voce crittografata.",
    darkTheme: "Tema scuro",
    liveCaptions: "Sottotitoli in diretta",
    goodCall: "Buona chiamata", badCall: "Brutta chiamata",
    sendReaction: "Invia reazione",
    primaryNav: "Principale",
    footerNav: "Piè di pagina",
    footerMoreNav: "Altro su YAP",
    menuNav: "Menu",
    callControls: "Controlli chiamata",
    icebreakersLabel: "Spunti di conversazione",
    reactionsLabel: "Sottotitoli e reazioni",
    chatLabel: "Messaggio chat",
    partnerTyping: "L'altra persona sta scrivendo",
    partnerReaction: "L'altra persona ha reagito",
    connectionPing: "Ping di connessione {ms} millisecondi", connectionUnknown: "Qualità della connessione sconosciuta",
    renameFriend: "Rinomina {code}", saveName: "Salva",
    helloBtn: "👋 Ciao",
    helloBtnLabel: "Ciao",
    fromWhereBtn: "🌍 Di dove sei?",
    fromWhereBtnLabel: "Di dove sei?",
    hobbiesBtn: "🎉 Hobby?",
    hobbiesBtnLabel: "Hobby?",
    topicBtn: "🎲 Argomento",
    topicBtnLabel: "Argomento",
    wyrBtn: "🃏 Cosa preferisci?",
    wyrBtnLabel: "Cosa preferisci?",
    partnerVolume: "🔊 Volume dell'altro", partnerVolumeLabel: "Volume dell'altro",
    micTestLabel: "🎙️ Test del microfono", micTestText: "Test del microfono",
    testMic: "Prova il microfono",
    stopTest: "Ferma il test",
    micBlocked: "Microfono bloccato",
    installApp: "📲 Installa l'app YAP", installAppLabel: "Installa l'app YAP",
    statsLine: "🎙️ {calls} chiamate · {mins} min di conversazione · {countries} paesi incontrati",
    tip1: "Consiglio: scegli gli interessi per incontrare persone con i tuoi stessi gusti.",
    tip2: "Consiglio: YAP abbina prima per lingua, regione e interessi comuni.",
    tip3: "Consiglio: chat facoltativa e reazioni aiutano quando cala il silenzio.",
    tip4: "Consiglio: parla 1 minuto per aggiungere qualcuno come amico.",
    tip5: "Consiglio: 🎲 Argomento rompe il ghiaccio quando cala il silenzio.",
    ccHint: "🎙 Sottotitoli live attivi — i sottotitoli appaiono qui",
    ccUnsupported: "🎙 I sottotitoli live non sono supportati in questo browser — prova Chrome o Edge",
 privacyP4: "La traduzione automatica e i sottotitoli in diretta sono aiuti facoltativi: il testo della chat e dei sottotitoli può essere inviato a un servizio di traduzione, e il tuo browser può usare il riconoscimento vocale integrato per creare i sottotitoli. Disattiva i sottotitoli quando vuoi con il pulsante CC. Non conserviamo trascrizioni.",
    consent: "Toccando Inizia confermi di avere 18+ e accetti i nostri", terms: "Termini", and: "e", privacy: "Informativa privacy",
    online: "online", offline: 'offline',
    eyebrow: "Due sconosciuti. Una voce. Nessuna identità.",
    title: "PARLA CON<br />UNO SCONOSCIUTO.",
    sub: "Apri il sito. Abbinamento per lingua e interessi. Inizia a parlare.<br />Nessun account. Nessun profilo. Niente fotocamera. Nessuna registrazione.",
    heroTrust: 'Gratis. Anonimo. Nessuna registrazione. Niente fotocamera. Nessuna registrazione audio. Voce crittografata. Nessun download. 25 lingue. Solo 18+. Solo la tua voce.',
    captionTitle: "Un altro paese. La stessa lingua. <span class=\"accent\">La stessa conversazione.</span>",
    captionSub: "YAP abbina prima per lingua, regione e interessi comuni: la conversazione inizia in una lingua che capite entrambi.",
    footerAnonLink: "Chat vocale anonima con sconosciuti", footerHowLink: "Come funzionano YAP, privacy e sicurezza",
    menuHowTitle: "Come <span class=\"accent\">funziona YAP</span>", menuSafetyTitle: "Anonimo, con <span class=\"accent\">l'uscita in mano tua.</span>",
    howStep1Title: "1. Apri YAP", howStep1Desc: "Nessuna registrazione, email, numero di telefono o profilo. Gratis, direttamente nel browser, niente da scaricare. Funziona su telefono o computer.", howStep2Title: "2. Premi Inizia a parlare", howStep2Desc: "Consenti il microfono. La tua fotocamera non verrà mai richiesta. Ti abbiniamo a uno sconosciuto online ora — prima per lingua, regione e interessi condivisi, poi più ampio per non farti aspettare in eterno. La voce usa molti meno dati del video, quindi bastano un normale Wi-Fi o i dati mobili — un segnale debole però può interrompere l'audio. Il microfono viene chiesto solo dopo aver premuto Inizia — mai solo per aver aperto questa pagina. Silenzia le notifiche prima di iniziare: i suoni di avviso arrivano allo sconosciuto e possono interrompere la chiamata.", howStep3Title: "3. Parla e basta", howStep3Desc: "Prima la voce, con chat opzionale, reazioni e rompighiaccio. Salta, termina o segnala quando vuoi. Le cuffie aiutano a evitare l'eco e impediscono alle persone vicine di sentire l'altra persona. Un posto tranquillo aiuta la tua voce a sentirsi chiaramente. Voci e rumori di fondo possono rivelare più di quanto vuoi condividere. Silenziarti ti dà un momento per pensare prima di decidere. Decidi prima quanto resterai vago se ti chiedono dove vivi: bastano paese o regione. Saluta appena ti connetti: restare in silenzio è il modo più veloce per essere saltato. Reagisci a voce alta mentre ascolti: l'altra persona non può vederti annuire, quindi un breve «davvero?» mantiene viva la conversazione. Se per il ritardo iniziate a parlare insieme, fermati un attimo e dì «prego, continua» — parlare a turno è meglio che parlarsi sopra. Fai domande aperte — «e com'è stato?» è meglio di un sì-o-no — e rispondi anche tu, così sembra uno scambio, non un'intervista. Segui la sua energia: scherza anche tu se sta scherzando, e rallenta se ti sta raccontando qualcosa di vero. Se disattivi il microfono per il rumore intorno a te, riattivalo prima di rispondere: rispondere in silenzio sembra che tu sia sparito. Se c'è una barriera linguistica, rallenta e usa frasi brevi: le parole semplici arrivano meglio della velocità. Non mettere lo sconosciuto in vivavoce per far ascoltare gli amici, né coprire la sua voce con musica o TV a tutto volume senza chiedere. Quando una bella conversazione deve finire, un breve «è stato bello parlare, abbi cura di te» prima di toccare Termina è meglio che sparire a metà frase — ma se qualcosa non ti convince, vattene e basta: non devi nessun saluto. Non iniziare con approcci o commenti sessuali: è il modo più veloce per essere saltato e segnalato. Anche qualche secondo di silenzio è normale: probabilmente l'altra persona sta pensando, non si sta annoiando, quindi non affrettarti a riempire ogni pausa. Scegli anche un posto dove le persone vicino a te non chiameranno il tuo vero nome: lo sconosciuto lo sentirà.",
    howDiff: "Perché YAP è diverso: niente follower, niente like, nessun profilo da esibire. Due estranei, una voce, nessuna identità — e le chiamate base restano gratuite, mai bloccate da token. <a href=\"/about\">Leggi come funzionano YAP, privacy e sicurezza</a>.", howOmegle: "Cerchi un'alternativa a Omegle pensata per la voce invece che per il video? YAP è una <a href=\"/anonymous-voice-chat\">chat vocale casuale anonima</a>: parla con estranei in tutto il mondo senza profilo, fotocamera o registrazione.", howHonest: "Onestamente: le chiamate non vengono registrate e la chat non viene salvata, ma nessun sito è senza tracce. Provider di hosting, rete e TURN possono trattare IP e metadati di connessione, e una chiamata diretta peer-to-peer può esporre il tuo IP all'altro dispositivo.",
    safety1Title: "Esci con un tocco", safety1Desc: "Per segnalare qualcuno, tocca Segnala prima di Salta o Termina: segnalare termina anche la chiamata. Salta o termina qualsiasi chiamata subito, senza spiegazioni. Segnala chi è maleducato o inappropriato; i recidivi vengono limitati. Se qualcuno sembra avere meno di 18 anni, esci e segnalalo. Se ti senti davvero minacciato, contatta le autorità locali. Se una chiamata ti sembra strana, fidati di quella sensazione e lascia — non ti servono prove. Alla persona che segnali non viene detto che sei stato tu. Se sei stanco, ubriaco o emotivamente fragile, aspetta di essere più lucido: è più facile dire troppo o non cogliere un segnale di allarme. Se uno sconosciuto ti minaccia con una registrazione, non pagare e non inviare altro: esci, segnala e contatta le autorità locali. Rimuovere un amico lo toglie solo dalla tua lista: chiunque conosca il tuo codice può ancora provare a chiamarti mentre YAP è aperto, quindi rifiuta chi non vuoi sentire. Se uno sconosciuto ti fa sentire in colpa o minaccia di segnalarti se te ne vai, non gli devi nulla: vattene comunque.", safety2Title: "Mantieni il tuo anonimato", safety2Desc: "Non condividere mai nome vero, indirizzo, città o quartiere, scuola, lavoro, account social, password o dettagli di denaro con uno sconosciuto. Non inviare mai denaro né condividere codici di verifica. Se qualcuno ti spinge a passare a un'altra app, esci: è un segnale d'allarme. Non darti appuntamento di persona con qualcuno conosciuto qui. Non cliccare sui link che ti manda uno sconosciuto. Tieni anche numero di telefono ed email solo per te. YAP nasconde automaticamente link e dati di contatto che uno sconosciuto invia in chat. Anche i codici delle carte regalo e le criptovalute sono denaro: non inviarli mai a uno sconosciuto, per quanto urgente sembri la storia. Tieni privata anche la tua routine quotidiana: quando esci di casa, dove vai di solito o se sei solo in casa sono pezzi che possono ricostruire chi sei. Se vuoi presentarti, usa solo un soprannome — mai il tuo nome completo. Non inviare nemmeno una foto di te, della tua stanza o di qualsiasi documento: una foto può rivelare più di quanto intendevi e non si può recuperare. Non installare mai un'app, non condividere lo schermo e non dare accesso remoto perché te lo chiede uno sconosciuto: è così che rubano gli account. Se comunque incontri qualcuno conosciuto qui, non andare mai da solo: scegli un luogo pubblico affollato e di' a un amico dove sarai. Se uno sconosciuto ti chiede di tenere segrete le vostre conversazioni alle persone a te vicine, è un segnale d'allarme — esci. Anche le persone vicino a te possono tradirti: se qualcuno potrebbe chiamarti con il tuo vero nome, spostati in un posto più tranquillo prima di iniziare. Attenzione anche ai suggerimenti della tastiera: un tocco può inserire la tua email o il tuo indirizzo nella chat, quindi controlla prima di inviare.", safety3Title: "Solo voce, solo 18+", safety3Desc: "Nessuna fotocamera, nessuna registrazione e la chat in chiamata non viene salvata. YAP è solo per adulti, quindi resta attento anche se una conversazione sembra amichevole. Non possiamo verificare l'età di nessuno. Uno sconosciuto potrebbe comunque registrare con un altro dispositivo, quindi non dire nulla che non vorresti fosse conservato. Non leggere ad alta voce frasi o numeri solo perché te lo chiede uno sconosciuto: una breve clip della tua voce può essere copiata. Concorda una domanda di famiglia a cui solo il vero tu può rispondere, così una falsa chiamata d’emergenza con la tua voce crolla subito. E non registrare lo sconosciuto senza il suo chiaro permesso: in molti luoghi è illegale, non solo maleducato. <a href=\"/about\">Leggi i dettagli onesti su privacy e sicurezza</a>.",
    strangerLeftToast: "L’altra persona se n’è andata. Cerchiamo qualcuno di nuovo…", strangerLeftTitle: "L’altra persona ha lasciato la chiamata.", strangerLeftSub: "Nessun problema. Una nuova persona è a un tocco di distanza.",
    prefLanguage: "Lingua",
    prefRegion: "Regione",
    prefCountry: "Il tuo paese",
    start: "INIZIA A PARLARE",
    finding: "CERCO QUALCUNO…",
    cancel: "ANNULLA",
    connected: "CONNESSO",
    skip: "SALTA",
    endCall: "TERMINA",
    report: "SEGNALA",
    mute: "MUTO",
    unmute: "ATTIVA",
    hint: "Saluta. Sii gentile. Salta quando vuoi.",
    connecting: "Connessione…",
    chatPlaceholder: "Scrivi un messaggio…",
    send: "INVIA",
    stranger: "Sconosciuto",
    settingsTitle: "Impostazioni",
    setMatch: "Abbinamento", setAudio: "Audio",
    pickTitle: "Scegli i tuoi interessi",
    done: "Fatto",
    faqTitle: "Domande frequenti",
    faq1q: "YAP è gratis?",
    faq1a: "Sì. Le chiamate base sono gratis — nessuna carta, nessun pagamento — e non richiederanno mai token. Non c'è limite di tempo per la chiamata: parlate finché volete entrambi.",
    faq2q: "Serve un account?",
    faq2a: "No. Niente registrazione, e-mail, telefono, profilo, fotocamera o download. Apri il sito e parla. Quando inizi, il browser chiede solo il microfono: puoi revocare quel permesso in qualsiasi momento nelle impostazioni del sito del browser.",
    faq3q: "Le chiamate sono registrate?",
    faq3a: "No. Nessuna registrazione, chat non salvata, nessuna cronologia. I dati della sessione vivono solo nella memoria del server mentre sei connesso. La voce viaggia cifrata (WebRTC DTLS-SRTP), quindi le reti nel mezzo non possono ascoltare. YAP non può impedire all'altra persona di registrare con un altro dispositivo, quindi non dire nulla che non vorresti conservare.",
    faq4q: "Cosa vede l’altra persona?",
    faq4a: "Solo bandiera, lingua e interessi scelti — mai nome o posizione esatta. Se parli per più di un minuto, viene condiviso il tuo codice amico facoltativo. Come ogni sito, hosting e fornitori di rete possono trattare indirizzi IP; la nostra Informativa sulla privacy lo spiega onestamente. Ma la tua voce la sentono: accento e rumori di fondo possono rivelare più di quanto vuoi, quindi evita dettagli che ti identifichino.",
    faq5q: "Con chi sarò abbinato?",
    faq5a: "Uno sconosciuto casuale online. Prima lingua, regione e interessi comuni, poi allarghiamo. Se non c’è ancora nessuno online, resti in coda e ti connetti appena arriva qualcuno — puoi annullare quando vuoi. Dopo la fine di una chiamata, non verrai abbinato subito di nuovo alla stessa persona. YAP non usa bot né numeri online falsi per sembrare più frequentato di quanto sia.",
    faq6q: "Se qualcuno è maleducato?",
    faq6a: "Tocca Segnala prima di Salta o Termina: segnalare termina anche la chiamata, e chi recidiva viene limitato. Puoi anche saltare o terminare subito, senza spiegazioni. YAP è solo per adulti (18+). Non condividere mai informazioni personali. Non inviare mai denaro né condividere codici di verifica. Alla persona che segnali non viene detto che sei stato tu. Quando la chiamata finisce, quella persona non ha modo di ricontattarti — a meno che entrambi abbiate scelto di aggiungervi come amici.",
    appearance: "Aspetto",
    soundLabel: "Suono alla connessione",
    friendsLabel: "Amici",
    interestsLabel: "Interessi — incontra chi ha gusti simili",
    findAnother: "TROVA UN ALTRO",
    backHome: "Torna alla home",
    rateQ: "Com’è andata la chiamata?",
    prefsNote: "L’altra persona vede solo la bandiera del tuo paese e la tua lingua — mai la tua posizione esatta.",
    free: "Gratis",
    noSignup: "Senza registrazione",
    voiceOnly: "Voce + chat",
    noHistory: "Nessuna cronologia",
    chatNote: "La chat sparisce quando finisce la chiamata. Non viene salvato niente.",
    chatEmpty: "Saluta anche in chat 👋",
    privacyShort: "Privacy",
    termsShort: "Termini",
    scopeStrict: "Cerco chi parla {lang} in {region}…",
    scopeGlobal: "Cerco chi parla {lang} in tutto il mondo…",
    scopeAny: "Allargo la ricerca a qualsiasi lingua…",
    micError: "Serve l’accesso al microfono per parlare. Consentilo e riprova. Se l’avevi bloccato, attiva il microfono nelle impostazioni del sito del browser e ricarica la pagina. Se hai aperto YAP dentro un'altra app come Instagram o TikTok, apri globalyap.live nel tuo browser normale: i browser nelle app spesso bloccano il microfono.",
    rateLimited: "Piano piano — riprova tra un minuto.",
    cooldown: "Sei in pausa temporanea dopo più segnalazioni. Riprova più tardi.",
    disconnected: "Connessione persa. Riprova.",
    reported: "Grazie per la segnalazione. Quella chiamata è terminata.",
    hiccup: "Intoppo di connessione — prova Salta se non senti l’altra persona.",
    footerTag: "YAP · sii gentile con la persona dall’altra parte.",
    footerAbout: "YAP è una chat vocale anonima e gratuita con sconosciuti veri. Nessun account, nessun profilo, nessuna videocamera, nessuna registrazione. Parla e basta.",
    shareYAP: "Condividi YAP", shareInvite: "Condividi invito", shareTitle: "YAP — Parla con uno sconosciuto", shareText: "Due sconosciuti. Una voce. Nessuna identità. Parla e basta.", addMeOnYap: "Aggiungimi su YAP: {code}", aboutLink: "Informazioni su YAP",
    termsOfUse: "Termini di utilizzo",
    pickNote: "Proveremo ad abbinarti con sconosciuti a cui piacciono le stesse cose. Scegline fino a cinque.",
    dark: "🌙 Scuro",
    light: "☀️ Chiaro",
    soundOn: "🔔 Attivo", soundOnLabel: "Attivo",
    soundOff: "🔕 Disattivo", soundOffLabel: "Disattivo",
    yourCode: "Il tuo codice:",
    copy: "Copia", copiedMsg: "Copiato", copyFailedMsg: "Copia non riuscita",
    add: "Aggiungi",
    friendCodePlaceholder: "Codice amico, es. YAP-8K2P",
    friendsNote: "Parla con qualcuno per più di un minuto e potrete aggiungervi come amici, per richiamarvi quando l’altra persona ha YAP aperto. Il tuo codice e la tua lista amici restano solo in questo browser. Condividi il tuo codice solo con le persone da cui vuoi ricevere chiamate: chiunque lo abbia può provare a chiamarti mentre YAP è aperto.",
    reportTitle: "Segnalare questo sconosciuto?",
    reportBody: "La chiamata finirà. Non salviamo registrazioni né trascrizioni — la tua segnalazione ci aiuta solo a limitare gli abusi ripetuti. Alla persona che segnali non viene detto che sei stato tu.",
    reasonHarassment: "Molestie / abusi",
    reasonSpam: "Spam / truffe",
    reasonSexual: "Contenuti sessuali indesiderati",
    reasonOther: "Altro",
    keepTalking: "Continua a parlare",
    privacyTitle: "Privacy, con onestà",
    privacyP1: "YAP non ti chiede nome, e-mail, telefono né profilo. Le chiamate non vengono registrate, la chat durante la chiamata non viene salvata e non c’è nessuna cronologia delle chiamate. I dati della sessione esistono solo nella memoria del server mentre sei connesso e vengono cancellati quando la chiamata finisce. La voce viaggia cifrata (WebRTC DTLS-SRTP), quindi le reti nel mezzo non possono ascoltare.",
    privacyP2: "Gli amici sono facoltativi: il tuo codice amico e la tua lista amici sono salvati solo nel tuo browser. Il tuo codice viene condiviso con l’altra persona solo dopo che avete parlato per più di un minuto, e il server lo tiene in memoria solo mentre hai YAP aperto, così un amico può richiamarti. Chiunque conosca il tuo codice può provare a chiamarti mentre YAP è aperto — puoi sempre rifiutare.",
    privacyP3: "La bandiera e la lingua che vede l’altra persona sono quelle che hai scelto tu — non rileviamo né condividiamo la tua posizione precisa. Detto questo, non è vero che non lasci nessuna traccia: il nostro provider di hosting, la tua rete e qualsiasi relay TURN che usiamo possono trattare indirizzi IP e metadati di connessione, come su qualsiasi sito. Se una chiamata si connette direttamente (peer-to-peer), il dispositivo dell’altra persona può vedere il tuo indirizzo IP. Riduciamo al minimo ciò che raccogliamo e non vendiamo mai i dati.",
    termsBody: "YAP è solo per adulti (18+). Vieni abbinato a sconosciuti a caso; non possiamo controllare cosa dicono. Non condividere informazioni personali. Molestie, minacce, spam, truffe e contenuti illegali sono vietati e possono portare al blocco dal servizio. Usa Salta, Termina e Segnala ogni volta che ti servono. Il servizio è fornito così com’è, senza garanzie.",
    close: "Chiudi",
    rateThanks: "Grazie per il feedback.",
    statDuration: "Durata",
    statCountry: "Paese",
    statLanguage: "Lingua",
    addFriend: "＋ Aggiungi come amico", addFriendLabel: "Aggiungi come amico",
    friendAdded: "✓ Amico aggiunto", friendAddedLabel: "Amico aggiunto", invalidFriendCode: "Quel codice non sembra corretto. Usa il formato YAP-XXXX.",
    accept: "Accetta",
    decline: "Rifiuta",
    inviteCalling: "{code} ti sta chiamando…",
    friendOffline: "Il tuo amico non è online in questo momento. Deve avere YAP aperto per ricevere la tua chiamata.",
    friendBusy: "Il tuo amico è occupato in questo momento. Riprova tra un po’.",
    friendDeclined: "Il tuo amico ha rifiutato la chiamata.",
    linkCopied: "Link copiato: ",
    noFriends: "Ancora nessun amico. Parla per più di un minuto per aggiungerne uno.",
    callBtn: "Chiama",
    remove: "Rimuovi",
    callingFriend: "Chiamo il tuo amico…",
    you: "Tu",
    endedTitle: "Chiamata terminata",
    endedSub: "Grazie per la chiacchierata. Pronto a conoscere qualcuno di nuovo?",
    regions: { "global": "🌍 Globale", "asia": "Asia", "europe": "Europa", "north-america": "Nord America", "south-america": "Sud America", "africa": "Africa", "oceania": "Oceania", "middle-east": "Medio Oriente" },
    interests: { music: "🎵 Musica", gaming: "🎮 Giochi", movies: "🎬 Film", sports: "⚽ Sport", tech: "💻 Tecnologia", travel: "✈️ Viaggi", food: "🍜 Cibo", books: "📚 Libri", crypto: "🪙 Crypto", life: "💬 Vita" },
    feedbackBtn: "💬 Feedback",
    feedbackLabel: "Feedback",
    feedbackNote: "Suggerimenti, reclami o bug — anonimo, senza accesso. Non inserire dati personali.",
    fbSuggestion: "💡 Suggerimento",
    fbSuggestionLabel: "Suggerimento",
    fbComplaint: "😤 Reclamo",
    fbComplaintLabel: "Reclamo",
    fbBug: "🐞 Bug",
    fbBugLabel: "Bug",
    fbReport: "🚨 Segnalazione",
    fbReportLabel: "Segnalazione",
    feedbackPlaceholder: "Scrivi qui…",
    feedbackWriteFirst: "Scrivi prima qualcosa.",
    feedbackSending: "Invio…",
    feedbackSent: "✅ Inviato, grazie!",
    feedbackFailed: "⚠️ Non ancora inviato, riprova più tardi.",
    privacyP5: "Il feedback è facoltativo. Se lo invii, il messaggio viene recapitato al team YAP tramite Telegram o conservato temporaneamente sul server YAP finché non lo leggiamo e lo eliminiamo (scade anche automaticamente). Non inserire dati personali; non alleghiamo contenuti di chiamate o chat. Contiamo l'uso aggregato anonimo (visite, avvii, chiamate connesse, durata media, paese dichiarato) nella memoria del server per migliorare YAP; in queste statistiche non vengono conservate identità né IP grezzi.",
  },
  ms: {
    skipToContent: "Langkau ke kandungan",
    pageTitle: "YAP — Berbual dengan orang asing | Sembang suara rawak tanpa nama percuma",
    metaDescription: "Berbual suara dengan orang asing secara rawak, percuma dan tanpa nama. Tiada pendaftaran, tiada akaun, tiada profil, tiada kamera, tiada rakaman, tiada muat turun. 25 bahasa. 18+. Suara disulitkan.",
    darkTheme: "Tema gelap",
    liveCaptions: "Kapsyen langsung",
    goodCall: "Panggilan bagus", badCall: "Panggilan buruk",
    sendReaction: "Hantar reaksi",
    primaryNav: "Utama",
    footerNav: "Pengaki",
    footerMoreNav: "Lagi tentang YAP",
    menuNav: "Menu",
    callControls: "Kawalan panggilan",
    icebreakersLabel: "Pembuka perbualan",
    reactionsLabel: "Kapsyen dan reaksi",
    chatLabel: "Mesej chat",
    partnerTyping: "Rakan sedang menaip",
    partnerReaction: "Rakan memberi reaksi",
    connectionPing: "Ping sambungan {ms} milisaat", connectionUnknown: "Kualiti sambungan tidak diketahui",
    renameFriend: "Tukar nama {code}", saveName: "Simpan",
    helloBtn: "👋 Hai",
    helloBtnLabel: "Hai",
    fromWhereBtn: "🌍 Dari mana?",
    fromWhereBtnLabel: "Dari mana?",
    hobbiesBtn: "🎉 Hobi anda?",
    hobbiesBtnLabel: "Hobi anda?",
    topicBtn: "🎲 Topik",
    topicBtnLabel: "Topik",
    wyrBtn: "🃏 Yang mana anda pilih?",
    wyrBtnLabel: "Yang mana anda pilih?",
    partnerVolume: "🔊 Kelantangan rakan sembang", partnerVolumeLabel: "Kelantangan rakan sembang",
    micTestLabel: "🎙️ Ujian mikrofon", micTestText: "Ujian mikrofon",
    testMic: "Uji mic",
    stopTest: "Hentikan ujian",
    micBlocked: "Mic disekat",
    installApp: "📲 Pasang aplikasi YAP", installAppLabel: "Pasang aplikasi YAP",
    statsLine: "🎙️ {calls} panggilan · {mins} min berbual · {countries} negara ditemui",
    tip1: "Petua: pilih minat untuk bertemu orang yang suka perkara yang sama.",
    tip2: "Petua: YAP memadankan dahulu mengikut bahasa, wilayah dan minat yang sama.",
    tip3: "Petua: sembang pilihan dan reaksi membantu apabila suasana senyap.",
    tip4: "Petua: berbual 1 minit untuk menambah seseorang sebagai kawan.",
    tip5: "Petua: 🎲 Topik memecahkan kesunyian.",
    ccHint: "🎙 Sari kata langsung aktif — sari kata muncul di sini",
    ccUnsupported: "🎙 Sari kata langsung tidak disokong dalam pelayar ini — cuba Chrome atau Edge",
 privacyP4: "Terjemahan automatik dan kapsyen langsung ialah bantuan pilihan: teks sembang dan kapsyen mungkin dihantar ke perkhidmatan terjemahan, dan pelayar anda mungkin menggunakan pengecaman pertuturan terbina dalamnya untuk membuat kapsyen. Matikan kapsyen pada bila-bila masa dengan butang CC. Kami tidak menyimpan transkrip.",
    consent: "Dengan menekan Mula, anda mengesahkan berumur 18+ dan bersetuju dengan", terms: "Terma", and: "dan", privacy: "Dasar Privasi kami",
    online: "dalam talian", offline: 'luar talian',
    eyebrow: "Dua orang asing. Satu suara. Tiada identiti.",
    title: "BERBUAL DENGAN<br />ORANG ASING.",
    sub: "Buka laman. Dipadankan mengikut bahasa dan minat. Mula berbual.<br />Tiada akaun. Tiada profil. Tanpa kamera. Tiada rakaman.",
    heroTrust: 'Percuma. Anonim. Tanpa pendaftaran. Tanpa kamera. Tanpa rakaman. Suara disulitkan. Tanpa muat turun. 25 bahasa. 18+ sahaja. Cukup suara anda.',
    captionTitle: "Negara berbeza. Bahasa yang sama. <span class=\"accent\">Perbualan yang sama.</span>",
    captionSub: "YAP memadankan dahulu mengikut bahasa, wilayah dan minat yang sama — perbualan bermula dalam bahasa yang kedua-duanya fahami.",
    footerAnonLink: "Sembang suara tanpa nama dengan orang asing", footerHowLink: "Cara YAP, privasi & keselamatan berfungsi",
    menuHowTitle: "Cara YAP <span class=\"accent\">berfungsi</span>", menuSafetyTitle: "Tanpa nama, <span class=\"accent\">jalan keluar di tangan anda.</span>",
    howStep1Title: "1. Buka YAP", howStep1Desc: "Tanpa daftar, e-mel, nombor telefon atau profil. Percuma, terus dalam pelayar — tiada apa-apa untuk dimuat turun. Berfungsi di telefon atau komputer.", howStep2Title: "2. Tekan Mula Bercakap", howStep2Desc: "Benarkan mikrofon anda. Kamera anda tidak akan diminta sama sekali. Kami padankan anda dengan orang asing yang sedang dalam talian — mula-mula mengikut bahasa, wilayah dan minat yang sama, kemudian lebih luas supaya anda tidak menunggu selamanya. Suara menggunakan data jauh lebih sedikit daripada video, jadi Wi-Fi atau data mudah alih biasa sudah cukup — namun isyarat lemah boleh menyebabkan audio terputus-putus. Mikrofon anda hanya diminta selepas anda menekan Mula — tidak pernah hanya kerana membuka halaman ini. Senyapkan pemberitahuan anda sebelum bermula — bunyi amaran kedengaran oleh orang asing itu dan boleh mengganggu panggilan.", howStep3Title: "3. Bercakap sahaja", howStep3Desc: "Suara dahulu, dengan sembang pilihan, reaksi dan icebreaker. Langkau, tamatkan atau laporkan pada bila-bila masa. Fon kepala membantu mengelakkan gema dan menghalang orang sekeliling daripada mendengar suara rakan berbual anda. Tempat yang tenang membantu suara anda kedengaran jelas. Suara orang dan bunyi di sekeliling boleh mendedahkan lebih daripada yang ingin anda kongsi. Membisukan memberi anda masa seketika untuk berfikir sebelum membuat keputusan. Tentukan awal-awal sejauh mana samar jawapanmu jika ditanya tinggal di mana — negara atau wilayah sahaja sudah cukup. Ucap hello apabila bersambung — berdiam diri ialah cara terpantas untuk dilangkau. Beri reaksi dengan suara semasa mendengar — lawan tidak dapat melihat anggukan anda, jadi sahutan ringkas seperti 'betul ke?' mengekalkan perbualan. Jika anda berdua mula bercakap serentak kerana lengah, berhenti seketika dan kata 'silakan dulu' — bergiliran lebih baik daripada bertindih suara. Tanya soalan terbuka — 'macam mana rasanya?' lebih baik daripada ya-atau-tidak — dan jawab sendiri juga, supaya terasa saling bertukar cerita, bukan temu bual. Ikut tenaga dia — balas bergurau kalau dia bergurau, dan perlahan kalau dia sedang bercerita hal yang serius. Kalau kamu senyapkan mikrofon kerana bunyi di sekeliling, hidupkan semula sebelum menjawab — menjawab semasa senyap kedengaran seperti kamu hilang. Jika ada halangan bahasa, perlahankan pertuturan dan gunakan ayat pendek — perkataan mudah lebih sampai daripada bercakap laju. Jangan letakkan orang asing itu pada pembesar suara supaya rakan-rakan dengar, atau tenggelamkan suaranya dengan muzik/TV kuat tanpa izin. Apabila perbualan yang baik perlu berakhir, ucapan ringkas 'seronok berbual, jaga diri' sebelum menekan Tamat lebih baik daripada hilang di tengah ayat — tetapi jika terasa tidak kena, pergi sahaja; anda tidak wajib mengucapkan selamat tinggal. Jangan mulakan dengan ayat menggoda atau komen seksual — itu cara terpantas untuk dilangkau dan dilaporkan. Diam beberapa saat juga normal — mereka mungkin sedang berfikir, bukan bosan, jadi jangan terburu-buru mengisi setiap jeda. Pilih juga tempat di mana orang berdekatan tidak akan memanggil nama sebenar anda — orang asing itu akan mendengarnya juga.",
    howDiff: "Kenapa YAP berbeza: tiada pengikut, tiada suka, tiada profil untuk ditunjuk. Dua orang asing, satu suara, tiada identiti — dan panggilan asas kekal percuma, tidak pernah dikunci token. <a href=\"/about\">Baca cara YAP, privasi dan keselamatan berfungsi</a>.", howOmegle: "Mencari alternatif Omegle yang dibina untuk suara, bukan video? YAP ialah <a href=\"/anonymous-voice-chat\">sembang suara rawak tanpa nama</a>: berbual dengan orang asing di seluruh dunia tanpa profil, kamera atau pendaftaran.", howHonest: "Sejujurnya: panggilan tidak dirakam dan sembang tidak disimpan, tetapi tiada laman web yang tanpa jejak. Pembekal hosting, rangkaian dan TURN boleh memproses IP dan metadata sambungan, dan panggilan peer-to-peer terus boleh mendedahkan IP anda kepada peranti lain.",
    safety1Title: "Keluar dengan satu ketuk", safety1Desc: "Untuk melaporkan seseorang, ketik Lapor sebelum Langkau atau Tamatkan — melaporkan juga menamatkan panggilan. Langkau atau tamatkan sebarang panggilan serta-merta, tanpa penjelasan. Laporkan sesiapa yang kasar atau tidak sesuai; pesalah berulang dihadkan. Jika seseorang kelihatan bawah 18 tahun, keluar dan laporkannya. Jika anda rasa benar-benar terancam, hubungi pihak berkuasa tempatan. Jika panggilan terasa pelik, percayai perasaan itu dan keluar — anda tidak perlukan bukti. Orang yang anda laporkan tidak diberitahu bahawa itu anda. Jika anda penat, mabuk atau rapuh dari segi emosi, tunggu sehingga fikiran lebih jernih — lebih mudah terlebih berkongsi atau terlepas tanda amaran. Jika orang asing mengugut anda dengan rakaman, jangan bayar atau hantar apa-apa lagi — keluar, laporkan dan hubungi pihak berkuasa tempatan. Mengalih keluar rakan hanya membersihkannya daripada senarai anda — sesiapa yang tahu kod anda masih boleh cuba menelefon semasa YAP terbuka, jadi tolak sesiapa yang anda tidak mahu berbual. Jika orang asing membuat anda rasa bersalah atau mengugut akan melaporkan anda jika anda pergi, anda tidak berhutang apa-apa dengannya — pergi juga.", safety2Title: "Kekalkan anonimitas anda", safety2Desc: "Jangan sesekali berkongsi nama sebenar, alamat, bandar atau kawasan tempat tinggal anda, sekolah, tempat kerja, akaun sosial, kata laluan atau butiran wang anda dengan orang asing. Jangan sesekali menghantar wang atau berkongsi kod pengesahan. Jika seseorang mendesak anda berpindah ke aplikasi lain, keluar — itu tanda amaran. Jangan berjanji untuk berjumpa secara bersemuka dengan orang dari sini. Jangan klik pautan yang dihantar orang asing. Simpan juga nombor telefon dan e-mel anda untuk diri sendiri. YAP menyembunyikan pautan dan butiran hubungan yang dihantar orang asing dalam chat secara automatik. Kod kad hadiah dan kripto juga wang — jangan sekali-kali menghantarnya kepada orang asing, walau ceritanya kedengaran sangat mendesak. Simpan juga rutin harian anda sebagai rahsia — bila anda keluar rumah, ke mana biasanya anda pergi, atau sama ada anda bersendirian di rumah boleh disusun menjadi siapa diri anda. Jika mahu memperkenalkan diri, guna nama panggilan sahaja — jangan sekali-kali nama penuh anda. Jangan juga menghantar foto diri anda, bilik anda, atau sebarang dokumen — foto boleh mendedahkan lebih daripada yang anda maksudkan dan tidak boleh ditarik balik. Jangan pasang aplikasi, kongsi skrin atau beri akses jarak jauh kerana orang asing memintanya — begitulah akaun diambil alih. Jika anda tetap berjumpa seseorang dari sini, jangan sekali-kali pergi bersendirian — pilih tempat awam yang sibuk dan beritahu rakan di mana anda berada. Jika orang asing meminta anda merahsiakan perbualan anda daripada orang terdekat, itu tanda amaran — keluar. Orang di sekelilingmu juga boleh membocorkan identitimu — jika seseorang mungkin memanggil nama sebenarmu, berpindah ke tempat yang lebih sunyi sebelum bermula. Berhati-hati juga dengan cadangan papan kekunci anda — sekali ketik boleh memasukkan e-mel atau alamat anda ke dalam chat, jadi semak sebelum menghantar.", safety3Title: "Suara sahaja, 18+ sahaja", safety3Desc: "Tiada kamera, tiada rakaman dan sembang dalam panggilan tidak disimpan. YAP hanya untuk dewasa, jadi berhati-hati walaupun perbualan terasa mesra. Kami tidak dapat mengesahkan umur sesiapa. Orang asing masih boleh merakam dengan peranti lain, jadi jangan cakap perkara yang anda tidak mahu disimpan. Jangan baca ayat atau nombor dengan kuat hanya kerana orang asing memintanya — klip pendek suara anda boleh ditiru. Setuju satu soalan keluarga yang hanya anda yang sebenar boleh jawab, supaya panggilan kecemasan palsu dengan suara anda terus terbongkar. Dan jangan rakam orang asing itu sendiri tanpa izin jelasnya — di banyak tempat itu menyalahi undang-undang, bukan sekadar tidak sopan. <a href=\"/about\">Baca butiran privasi dan keselamatan yang jujur</a>.",
    strangerLeftToast: "Orang asing telah pergi. Mencari orang baharu…", strangerLeftTitle: "Orang asing keluar dari panggilan.", strangerLeftSub: "Tidak mengapa. Orang baharu hanya satu ketukan.",
    prefLanguage: "Bahasa",
    prefRegion: "Wilayah",
    prefCountry: "Negara anda",
    start: "MULA BERBUAL",
    finding: "MENCARI SESEORANG…",
    cancel: "BATAL",
    connected: "BERSAMBUNG",
    skip: "LANGKAU",
    endCall: "TAMAT",
    report: "LAPOR",
    mute: "SENYAP",
    unmute: "BUNYI",
    hint: "Ucap hai. Bersikap baik. Langkau bila-bila masa.",
    connecting: "Menyambung…",
    chatPlaceholder: "Taip mesej…",
    send: "HANTAR",
    stranger: "Orang asing",
    settingsTitle: "Tetapan",
    setMatch: "Padanan", setAudio: "Audio",
    pickTitle: "Pilih minat anda",
    done: "Siap",
    faqTitle: "Soalan lazim",
    faq1q: "Adakah YAP percuma?",
    faq1a: "Ya. Panggilan asas percuma — tanpa kad, tanpa bayaran — dan tidak akan memerlukan token. Tiada had masa panggilan — berbual selama mana yang kedua-duanya mahu.",
    faq2q: "Perlu akaun?",
    faq2a: "Tidak. Tiada pendaftaran, e-mel, telefon, profil, kamera atau muat turun. Buka laman dan berbual. Apabila anda mula, pelayar anda hanya meminta mikrofon anda — anda boleh membatalkan kebenaran itu pada bila-bila masa dalam tetapan laman pelayar anda.",
    faq3q: "Adakah panggilan dirakam?",
    faq3a: "Tidak. Tiada rakaman, chat tidak disimpan, tiada sejarah. Data sesi hanya ada dalam memori pelayan semasa anda berhubung. Suara bergerak secara tersulit (WebRTC DTLS-SRTP), jadi rangkaian di tengah tidak boleh mendengar. YAP tidak dapat menghalang pihak lain merakam dengan peranti lain, jadi jangan sebut apa-apa yang anda tidak mahu disimpan.",
    faq4q: "Apa yang dilihat orang lain?",
    faq4a: "Hanya bendera, bahasa dan minat pilihan anda — tidak sekali-kali nama atau lokasi tepat. Jika berbual lebih seminit, kod rakan pilihan anda dikongsi. Seperti mana-mana laman, penyedia hosting dan rangkaian boleh memproses alamat IP; Dasar Privasi kami menerangkannya dengan jujur. Tetapi mereka mendengar suara anda — loghat dan bunyi latar boleh mendedahkan lebih daripada yang anda maksudkan, jadi elakkan butiran yang boleh mengenal pasti anda.",
    faq5q: "Siapa pasangan saya?",
    faq5a: "Orang asing rawak yang dalam talian. Bahasa, wilayah dan minat yang sama dahulu, kemudian luaskan. Jika belum ada sesiapa dalam talian, anda kekal beratur dan bersambung sebaik sahaja seseorang tiba — boleh batal bila-bila masa. Selepas panggilan berakhir, anda tidak akan dipadankan semula dengan orang yang sama serta-merta. YAP tidak menggunakan bot atau angka dalam talian palsu untuk nampak lebih sibuk daripada keadaan sebenar.",
    faq6q: "Jika seseorang biadab?",
    faq6a: "Ketik Lapor sebelum Langkau atau Tamat — melaporkan juga menamatkan panggilan, dan pelanggar berulang akan dihadkan. Kamu juga boleh melangkau atau menamatkan serta-merta, tanpa penjelasan. YAP untuk dewasa sahaja (18+). Jangan kongsi maklumat peribadi. Jangan sesekali menghantar wang atau berkongsi kod pengesahan. Orang yang anda laporkan tidak diberitahu bahawa itu anda. Sebaik sahaja panggilan tamat, orang asing itu tiada cara untuk menghubungi anda lagi — melainkan anda berdua memilih untuk menambah satu sama lain sebagai rakan.",
    appearance: "Penampilan",
    soundLabel: "Bunyi semasa bersambung",
    friendsLabel: "Rakan",
    interestsLabel: "Minat — jumpa orang yang sama minat",
    findAnother: "CARI ORANG LAIN",
    backHome: "Kembali ke utama",
    rateQ: "Bagaimana panggilan tadi?",
    prefsNote: "Pasangan anda hanya nampak bendera negara dan bahasa anda — tidak sekali-kali lokasi tepat anda.",
    free: "Percuma",
    noSignup: "Tanpa daftar",
    voiceOnly: "Suara + chat",
    noHistory: "Tiada sejarah",
    chatNote: "Chat hilang bila panggilan tamat. Tiada apa yang disimpan.",
    chatEmpty: "Ucap hai dalam chat juga 👋",
    privacyShort: "Privasi",
    termsShort: "Terma",
    scopeStrict: "Mencari penutur {lang} di {region}…",
    scopeGlobal: "Mencari penutur {lang} di seluruh dunia…",
    scopeAny: "Meluaskan pencarian ke mana-mana bahasa…",
    micError: "Akses mikrofon diperlukan untuk berbual. Benarkan dan cuba lagi. Jika anda menyekatnya sebelum ini, hidupkan mikrofon dalam tetapan tapak pelayar dan muat semula halaman. Jika anda membuka YAP dalam aplikasi lain seperti Instagram atau TikTok, buka globalyap.live dalam pelayar biasa anda — pelayar dalam aplikasi sering menyekat mikrofon.",
    rateLimited: "Perlahan sikit — cuba lagi seminit lagi.",
    cooldown: "Anda direhatkan buat sementara selepas beberapa laporan. Cuba lagi nanti.",
    disconnected: "Sambungan terputus. Cuba lagi.",
    reported: "Terima kasih kerana melaporkan. Panggilan itu telah tamat.",
    hiccup: "Sambungan tersangkut — cuba Langkau kalau tak dengar suara mereka.",
    footerTag: "YAP · bersikap baiklah dengan orang di sebelah sana.",
    footerAbout: "YAP ialah chat suara anonim percuma dengan orang asing sebenar. Tiada akaun, tiada profil, tiada kamera, tiada rakaman. Berbual saja.",
    shareYAP: "Kongsi YAP", shareInvite: "Kongsi jemputan", shareTitle: "YAP — Berbual dengan Orang Asing", shareText: "Dua orang asing. Satu suara. Tanpa identiti. Berbual sahaja.", addMeOnYap: "Tambah saya di YAP: {code}", aboutLink: "Tentang YAP",
    termsOfUse: "Terma Penggunaan",
    pickNote: "Kami akan cuba padankan anda dengan orang asing yang suka perkara yang sama. Pilih hingga lima.",
    dark: "🌙 Gelap",
    light: "☀️ Terang",
    soundOn: "🔔 Hidup", soundOnLabel: "Hidup",
    soundOff: "🔕 Mati", soundOffLabel: "Mati",
    yourCode: "Kod anda:",
    copy: "Salin", copiedMsg: "Disalin", copyFailedMsg: "Gagal menyalin",
    add: "Tambah",
    friendCodePlaceholder: "Kod rakan, cth. YAP-8K2P",
    friendsNote: "Berbual dengan seseorang lebih seminit dan anda boleh tambah satu sama lain sebagai rakan, kemudian telefon balik bila-bila masa mereka buka YAP. Kod dan senarai rakan anda kekal dalam pelayar ini sahaja. Kongsi kod anda hanya dengan orang yang anda mahu terima panggilan daripadanya — sesiapa yang ada kod itu boleh cuba menelefon anda semasa YAP terbuka.",
    reportTitle: "Lapor orang asing ini?",
    reportBody: "Panggilan akan tamat. Kami tidak menyimpan rakaman atau transkrip — laporan anda hanya membantu kami mengehadkan penyalahgunaan berulang. Orang yang anda laporkan tidak diberitahu bahawa itu anda.",
    reasonHarassment: "Gangguan / penderaan",
    reasonSpam: "Spam / penipuan",
    reasonSexual: "Kandungan seksual yang tidak diingini",
    reasonOther: "Perkara lain",
    keepTalking: "Teruskan berbual",
    privacyTitle: "Privasi, secara jujur",
    privacyP1: "YAP tidak meminta nama, e-mel, nombor telefon atau profil anda. Panggilan tidak dirakam, chat semasa panggilan tidak disimpan, dan tiada sejarah panggilan. Data sesi hanya wujud dalam memori pelayan semasa anda bersambung dan dipadam bila panggilan tamat. Suara bergerak secara tersulit (WebRTC DTLS-SRTP), jadi rangkaian di tengah tidak boleh mendengar.",
    privacyP2: "Rakan adalah pilihan: kod rakan dan senarai rakan anda hanya disimpan dalam pelayar anda sendiri. Kod anda dikongsi dengan orang lain hanya selepas anda berbual lebih seminit, dan pelayan menyimpannya dalam memori hanya semasa anda membuka YAP supaya rakan boleh telefon balik. Sesiapa yang tahu kod anda boleh cuba telefon anda semasa YAP dibuka — anda sentiasa boleh menolak.",
    privacyP3: "Bendera negara dan bahasa yang pasangan anda nampak ialah pilihan anda sendiri — kami tidak mengesan atau berkongsi lokasi tepat anda. Walaupun begitu, anda bukan langsung tiada jejak: penyedia hosting kami, rangkaian anda, dan mana-mana relay TURN yang kami guna boleh memproses alamat IP dan metadata sambungan, seperti mana-mana laman web. Jika panggilan bersambung terus (peer-to-peer), peranti orang lain boleh nampak alamat IP anda. Kami meminimumkan data yang dikumpul dan tidak sekali-kali menjual data.",
    termsBody: "YAP untuk orang dewasa (18+) sahaja. Anda dipadankan dengan orang asing secara rawak; kami tidak boleh kawal apa yang mereka kata. Jangan kongsi maklumat peribadi. Gangguan, ugutan, spam, penipuan dan kandungan haram dilarang dan boleh menyebabkan anda disekat daripada perkhidmatan. Gunakan Langkau, Tamat dan Lapor bila-bila masa perlu. Perkhidmatan disediakan seadanya, tanpa jaminan.",
    close: "Tutup",
    rateThanks: "Terima kasih atas maklum balas.",
    statDuration: "Tempoh",
    statCountry: "Negara",
    statLanguage: "Bahasa",
    addFriend: "＋ Tambah sebagai rakan", addFriendLabel: "Tambah sebagai rakan",
    friendAdded: "✓ Rakan ditambah", friendAddedLabel: "Rakan ditambah", invalidFriendCode: "Kod itu nampaknya tidak betul. Guna format YAP-XXXX.",
    accept: "Terima",
    decline: "Tolak",
    inviteCalling: "{code} sedang menelefon anda…",
    friendOffline: "Rakan anda tidak dalam talian sekarang. Mereka perlu buka YAP untuk terima panggilan anda.",
    friendBusy: "Rakan anda sibuk sekarang. Cuba lagi sekejap lagi.",
    friendDeclined: "Rakan anda menolak panggilan itu.",
    linkCopied: "Pautan disalin: ",
    noFriends: "Belum ada rakan. Berbual lebih seminit untuk tambah seorang.",
    callBtn: "Telefon",
    remove: "Buang",
    callingFriend: "Menelefon rakan anda…",
    you: "Anda",
    endedTitle: "Panggilan Tamat",
    endedSub: "Terima kasih kerana berbual. Sedia jumpa orang baharu?",
    regions: { "global": "🌍 Global", "asia": "Asia", "europe": "Eropah", "north-america": "Amerika Utara", "south-america": "Amerika Selatan", "africa": "Afrika", "oceania": "Oceania", "middle-east": "Timur Tengah" },
    interests: { music: "🎵 Muzik", gaming: "🎮 Permainan", movies: "🎬 Filem", sports: "⚽ Sukan", tech: "💻 Teknologi", travel: "✈️ Pelancongan", food: "🍜 Makanan", books: "📚 Buku", crypto: "🪙 Kripto", life: "💬 Kehidupan" },
    feedbackBtn: "💬 Maklum balas",
    feedbackLabel: "Maklum balas",
    feedbackNote: "Cadangan, aduan atau laporan pepijat — tanpa nama, tanpa log masuk. Jangan sertakan maklumat peribadi.",
    fbSuggestion: "💡 Cadangan",
    fbSuggestionLabel: "Cadangan",
    fbComplaint: "😤 Aduan",
    fbComplaintLabel: "Aduan",
    fbBug: "🐞 Pepijat",
    fbBugLabel: "Pepijat",
    fbReport: "🚨 Laporan",
    fbReportLabel: "Laporan",
    feedbackPlaceholder: "Tulis di sini…",
    feedbackWriteFirst: "Tulis sesuatu dahulu.",
    feedbackSending: "Menghantar…",
    feedbackSent: "✅ Dihantar, terima kasih!",
    feedbackFailed: "⚠️ Belum dapat dihantar, cuba lagi nanti.",
    privacyP5: "Maklum balas adalah pilihan. Jika anda menghantarnya, mesej anda disampaikan kepada pasukan YAP melalui Telegram atau disimpan sementara di pelayan YAP sehingga kami membacanya lalu memadamkannya (ia juga luput secara automatik). Jangan sertakan maklumat peribadi; kami tidak melampirkan kandungan panggilan atau sembang. Kami mengira penggunaan agregat tanpa nama (lawatan, permulaan, panggilan bersambung, tempoh purata, negara pilihan sendiri) dalam memori pelayan untuk menambah baik YAP; tiada identiti atau IP mentah disimpan dalam statistik ini.",
  },
  fa: {
    skipToContent: "رفتن به محتوا",
    pageTitle: "YAP — با یک غریبه صحبت کن | چت صوتی تصادفی ناشناس رایگان",
    metaDescription: "با یک غریبه تصادفی صوتی صحبت کن، رایگان و ناشناس. بدون ثبت‌نام، بدون حساب، بدون پروفایل، بدون دوربین، بدون ضبط، بدون دانلود. ۲۵ زبان. 18+. صدا رمزگذاری‌شده است.",
    darkTheme: "تم تیره",
    liveCaptions: "زیرنویس زنده",
    goodCall: "تماس خوب", badCall: "تماس بد",
    sendReaction: "ارسال واکنش",
    primaryNav: "اصلی",
    footerNav: "پابرگ",
    footerMoreNav: "بیشتر درباره YAP",
    menuNav: "منو",
    callControls: "کنترل‌های تماس",
    icebreakersLabel: "شروع‌کننده‌های گفتگو",
    reactionsLabel: "زیرنویس و واکنش‌ها",
    chatLabel: "پیام گفتگو",
    partnerTyping: "طرف مقابل در حال تایپ است",
    partnerReaction: "طرف مقابل واکنش نشان داد",
    connectionPing: "پینگ اتصال {ms} میلی‌ثانیه", connectionUnknown: "کیفیت اتصال نامشخص",
    renameFriend: "تغییر نام {code}", saveName: "ذخیره",
    helloBtn: "👋 سلام",
    helloBtnLabel: "سلام",
    fromWhereBtn: "🌍 اهل کجایی؟",
    fromWhereBtnLabel: "اهل کجایی؟",
    hobbiesBtn: "🎉 سرگرمی‌هایت چیست؟",
    hobbiesBtnLabel: "سرگرمی‌هایت چیست؟",
    topicBtn: "🎲 موضوع",
    topicBtnLabel: "موضوع",
    wyrBtn: "🃏 کدام را ترجیح می‌دهی؟",
    wyrBtnLabel: "کدام را ترجیح می‌دهی؟",
    partnerVolume: "🔊 صدای طرف مقابل", partnerVolumeLabel: "صدای طرف مقابل",
    micTestLabel: "🎙️ آزمایش میکروفون", micTestText: "آزمایش میکروفون",
    testMic: "آزمایش میکروفون",
    stopTest: "توقف آزمایش",
    micBlocked: "میکروفون مسدود شده است",
    installApp: "📲 نصب برنامه YAP", installAppLabel: "نصب برنامه YAP",
    statsLine: "🎙️ {calls} تماس · {mins} دقیقه گفت‌وگو · با {countries} کشور آشنا شدی",
    tip1: "نکته: علاقه‌مندی‌ها را انتخاب کن تا با افرادی با سلیقه مشابه آشنا شوی.",
    tip2: "نکته: YAP اول بر اساس زبان، منطقه و علاقه‌های مشترک جفت می‌کند.",
    tip3: "نکته: چت اختیاری و واکنش‌ها وقتی گفتگو ساکت می‌شود کمک می‌کنند.",
    tip4: "نکته: ۱ دقیقه صحبت کن تا کسی را به‌عنوان دوست اضافه کنی.",
    tip5: "نکته: وقتی سکوت شد، 🎲 موضوع یخ را می‌شکند.",
    ccHint: "🎙 زیرنویس زنده فعال است — زیرنویس اینجا نمایش داده می‌شود",
    ccUnsupported: "🎙 زیرنویس زنده در این مرورگر پشتیبانی نمی‌شود — Chrome یا Edge را امتحان کنید",
 privacyP4: "ترجمه خودکار و زیرنویس زنده کمک‌های اختیاری‌اند: متن چت و زیرنویس ممکن است به یک سرویس ترجمه فرستاده شود و مرورگرت ممکن است از تشخیص گفتار داخلی خود برای ساخت زیرنویس استفاده کند. هر وقت خواستی با دکمه CC زیرنویس را خاموش کن. ما هیچ متن گفت‌وگویی ذخیره نمی‌کنیم.",
    consent: "با زدن شروع، تأیید می‌کنی که 18+ هستی و با", terms: "شرایط", and: "و", privacy: "حریم خصوصی ما موافقی",
    online: "آنلاین", offline: 'آفلاین',
    eyebrow: "دو غریبه. یک صدا. بدون هویت.",
    title: "با یک غریبه<br />صحبت کن.",
    sub: "سایت را باز کن. جفت‌شدن بر اساس زبان و علاقه‌ها. شروع به صحبت کن.<br />بدون حساب. بدون پروفایل. بدون دوربین. بدون ضبط.",
    heroTrust: 'رایگان. ناشناس. بدون ثبت‌نام. بدون دوربین. بدون ضبط صدا. صدا رمزگذاری‌شده است. بدون دانلود. ۲۵ زبان. فقط 18+. فقط صدای تو.',
    captionTitle: "کشور متفاوت. زبان یکسان. <span class=\"accent\">همان گفتگو.</span>",
    captionSub: "YAP اول بر اساس زبان، منطقه و علاقه‌های مشترک جفت می‌کند — گفت‌وگو با زبانی شروع می‌شود که هر دو می‌فهمید.",
    footerAnonLink: "گفت‌وگوی صوتی ناشناس با غریبه‌ها", footerHowLink: "YAP، حریم خصوصی و ایمنی چطور کار می‌کنند",
    menuHowTitle: "YAP <span class=\"accent\">چطور کار می‌کند</span>", menuSafetyTitle: "ناشناس، با <span class=\"accent\">خروج در دست تو.</span>",
    howStep1Title: "۱. YAP را باز کنید", howStep1Desc: "بدون ثبت‌نام، ایمیل، شماره تلفن یا پروفایل. رایگان است، مستقیم در مرورگرتان — چیزی برای دانلود نیست. روی گوشی یا رایانه کار می‌کند.", howStep2Title: "۲. شروع صحبت را بزنید", howStep2Desc: "میکروفون خود را مجاز کنید. هرگز دوربین شما درخواست نمی‌شود. شما را با غریبه‌ای که اکنون آنلاین است جفت می‌کنیم — ابتدا بر اساس زبان، منطقه و علایق مشترک، سپس گسترده‌تر تا برای همیشه منتظر نمانید. صدا داده بسیار کمتری از ویدیو مصرف می‌کند، پس Wi-Fi یا اینترنت همراه معمولی کافی است — اما سیگنال ضعیف می‌تواند صدا را قطع کند. میکروفون شما فقط پس از فشردن شروع درخواست می‌شود — هرگز فقط برای باز کردن این صفحه نیست. پیش از شروع، اعلان‌ها را بی‌صدا کنید — صدای هشدار به گوش غریبه می‌رسد و می‌تواند تماس را قطع کند.", howStep3Title: "۳. فقط صحبت کنید", howStep3Desc: "صدا در اولویت، با چت اختیاری، واکنش‌ها و موضوع‌های یخ‌شکن. هر زمان رد کنید، پایان دهید یا گزارش دهید. هدفون به جلوگیری از پژواک کمک می‌کند و نمی‌گذارد اطرافیان صدای طرف مقابل را بشنوند. جای آرام کمک می‌کند صدایتان واضح‌تر شنیده شود. صدای اطرافیان و صداهای محیط می‌تواند بیش از آنچه می‌خواهید به اشتراک بگذارید، فاش کند. بی‌صدا کردن به شما لحظه‌ای فرصت فکر کردن پیش از تصمیم می‌دهد. از قبل تصمیم بگیر اگر پرسیدند کجا زندگی می‌کنی چقدر مبهم جواب بدهی — کشور یا منطقه کافی است. وقتی وصل شدی سلام کن — سکوت سریع‌ترین راه رد شدن است. هنگام گوش دادن با صدا واکنش نشان دهید — طرف مقابل تکان دادن سر شما را نمی‌بیند، پس یک «واقعاً؟» کوتاه گفتگو را زنده نگه می‌دارد. اگر به‌خاطر تأخیر هم‌زمان شروع به صحبت کردید، مکث کن و بگو «بفرما، تو اول بگو» — نوبتی صحبت کردن بهتر از حرف زدن روی صدای هم است. پرسش باز بپرس — «اون چطور بود؟» از بله-یا-نه بهتر است — و خودت هم جواب بده تا حس تبادل داشته باشد، نه مصاحبه. با حال‌وهوای او همراه شو — اگر شوخی می‌کند شوخی کن، و اگر دارد چیز واقعی تعریف می‌کند آرام‌تر شو. اگر به‌خاطر سر و صدای اطرافت میکروفون را بی‌صدا کردی، قبل از پاسخ دادن صدا را برگردان — پاسخ در حالت بی‌صدا یعنی انگار ناپدید شده‌ای. اگر مانع زبانی وجود دارد، آهسته‌تر و با جمله‌های کوتاه صحبت کن — کلمات ساده بهتر از تند حرف زدن می‌رسند. غریبه را روی بلندگو نگذارید تا دوستانتان گوش دهند و بدون اجازه با موسیقی یا تلویزیون بلند صدایش را نپوشانید. وقتی یک گفت‌وگوی خوب باید تمام شود، گفتن یک جمله کوتاه مثل «از صحبت‌کردن خوشحال شدم، مراقب خودت باش» پیش از زدن پایان، بهتر از ناپدیدشدن وسط جمله است — اما اگر چیزی ناراحت‌کننده بود، فقط برو؛ خداحافظی وظیفه تو نیست. با لاس‌زدن یا نظرهای جنسی شروع نکن — سریع‌ترین راه برای رد شدن و گزارش شدن است. چند ثانیه سکوت هم طبیعی است — طرف مقابل احتمالاً دارد فکر می‌کند، نه اینکه حوصله‌اش سر رفته باشد، پس برای پر کردن هر مکث عجله نکنید. جایی را هم انتخاب کنید که افراد نزدیک نام واقعی شما را صدا نزنند — غریبه هم آن را می‌شنود.",
    howDiff: "چرا YAP متفاوت است: بدون دنبال‌کننده، بدون لایک، بدون پروفایل برای نمایش. دو غریبه، یک صدا، بدون هویت — و تماس‌های پایه رایگان می‌مانند و هرگز با توکن قفل نمی‌شوند. <a href=\"/about\">بخوانید YAP، حریم خصوصی و ایمنی چطور کار می‌کنند</a>.", howOmegle: "دنبال جایگزین Omegle هستید که برای صدا ساخته شده باشد نه ویدیو؟ YAP <a href=\"/anonymous-voice-chat\">چت صوتی تصادفی ناشناس</a> است: بدون پروفایل، دوربین یا ثبت‌نام با غریبه‌های سراسر جهان صحبت کنید.", howHonest: "صادقانه: تماس‌ها ضبط نمی‌شوند و چت ذخیره نمی‌شود، اما هیچ وب‌سایتی بدون رد نیست. ارائه‌دهندگان میزبانی، شبکه و TURN می‌توانند IP و فراداده اتصال را پردازش کنند و تماس مستقیم همتا‌به‌همتا می‌تواند IP شما را به دستگاه دیگر نشان دهد.",
    safety1Title: "با یک ضربه خارج شوید", safety1Desc: "برای گزارش کسی، پیش از رد کردن یا پایان دادن روی «گزارش» بزنید — گزارش دادن تماس را هم پایان می‌دهد. هر تماسی را فوراً و بدون توضیح رد کنید یا پایان دهید. افراد بی‌ادب یا نامناسب را گزارش دهید؛ متخلفان تکراری محدود می‌شوند. اگر کسی زیر ۱۸ سال به نظر می‌رسد، خارج شوید و گزارش دهید. اگر واقعاً احساس تهدید کردید، با مقامات محلی تماس بگیرید. اگر تماس عجیب به نظر می‌رسد، به آن احساس اعتماد کنید و خارج شوید — نیازی به مدرک ندارید. به شخصی که گزارش می‌دهید گفته نمی‌شود که شما بوده‌اید. اگر خسته، مست یا از نظر عاطفی آسیب‌پذیر هستید، صبر کنید تا ذهنتان روشن‌تر شود؛ در آن حالت آسان‌تر بیش از حد حرف می‌زنید یا نشانه هشدار را از دست می‌دهید. اگر غریبه‌ای با یک ضبط تهدیدتان کرد، پول ندهید و چیز دیگری نفرستید — خارج شوید، گزارش دهید و با مقامات محلی تماس بگیرید. حذف یک دوست فقط او را از فهرست شما پاک می‌کند — هر کسی که کد شما را بداند هنوز می‌تواند وقتی YAP باز است تماس بگیرد، پس هر کسی را که نمی‌خواهید با او صحبت کنید رد کنید. اگر غریبه‌ای شما را دچار احساس گناه کرد یا تهدید کرد که اگر بروید گزارشتان می‌دهد، هیچ بدهی به او ندارید — باز هم بروید.", safety2Title: "ناشناس بودن را برای خود نگه دارید", safety2Desc: "هرگز نام واقعی، آدرس، شهر یا محله‌ای که در آن زندگی می‌کنید، مدرسه، محل کار، حساب‌های اجتماعی، رمز عبور یا جزئیات پول خود را با غریبه به اشتراک نگذارید. هرگز پول نفرستید و کد تأیید به اشتراک نگذارید. اگر کسی شما را به رفتن به برنامه‌ای دیگر تحت فشار گذاشت، خارج شوید — این یک نشانه هشدار است. با کسی که اینجا آشنا شده‌اید قرار ملاقات حضوری نگذارید. روی پیوندهایی که غریبه می‌فرستد کلیک نکنید. شماره تلفن و ایمیل‌تان را هم برای خودتان نگه دارید. YAP پیوندها و اطلاعات تماسی را که غریبه در چت می‌فرستد به‌طور خودکار پنهان می‌کند. کد کارت هدیه و رمزارز هم پول‌اند — هرچقدر داستان فوری به نظر برسد، هرگز برای غریبه نفرستید. برنامه روزانه‌تان را هم خصوصی نگه دارید — اینکه چه وقت از خانه بیرون می‌روید، معمولاً کجا می‌روید، یا تنها در خانه هستید یا نه، تکه‌هایی است که می‌تواند هویت شما را آشکار کند. اگر می‌خواهی خودت را معرفی کنی، فقط از یک نام مستعار استفاده کن — هرگز نام کاملت را نگو. عکس خودتان، اتاقتان یا هر سندی را هم نفرستید — عکس می‌تواند بیش از آنچه قصد داشتید فاش کند و پس‌گرفتنی نیست. هرگز به درخواست یک غریبه برنامه نصب نکنید، صفحه‌تان را به اشتراک نگذارید و دسترسی از راه دور ندهید — حساب‌ها این‌طور دزدیده می‌شوند. اگر با این حال با کسی از اینجا قرار ملاقات گذاشتید، هرگز تنها نروید — جای عمومی شلوغی را انتخاب کنید و به دوستی بگویید کجا خواهید بود. اگر غریبه‌ای از شما خواست گفتگوهایتان را از نزدیکانتان پنهان نگه دارید، این نشانه خطر است — خارج شوید. افراد نزدیک تو هم می‌توانند هویتت را لو بدهند — اگر کسی ممکن است نام واقعی‌ات را صدا بزند، پیش از شروع به جای آرام‌تری برو. به پیشنهادهای صفحه‌کلید هم توجه کن — یک ضربه می‌تواند ایمیل یا نشانی‌ات را وارد چت کند، پس پیش از ارسال نگاه کن.", safety3Title: "فقط صدا، فقط 18+", safety3Desc: "بدون دوربین، بدون ضبط و چت تماس ذخیره نمی‌شود. YAP فقط برای بزرگسالان است، پس حتی وقتی گفتگو دوستانه به نظر می‌رسد مراقب باشید. نمی‌توانیم سن هیچ‌کس را تأیید کنیم. غریبه هنوز می‌تواند با دستگاه دیگری ضبط کند، پس چیزی نگویید که نمی‌خواهید نگه داشته شود. فقط چون غریبه‌ای خواسته، جمله یا عددی را با صدای بلند نخوانید — یک قطعه کوتاه از صدای شما هم می‌تواند کپی شود. روی یک پرسش خانوادگی توافق کنید که فقط خودِ واقعی‌تان بتواند پاسخ دهد تا تماس اضطراری جعلی با صدای شما فوراً لو برود. و غریبه را بدون اجازه روشن خودش ضبط نکنید — در بسیاری از جاها این کار غیرقانونی است، نه فقط بی‌ادبانه. <a href=\"/about\">جزئیات صادقانه حریم خصوصی و ایمنی را بخوانید</a>.",
    strangerLeftToast: "طرف مقابل رفت. در حال پیدا کردن فرد جدید…", strangerLeftTitle: "طرف مقابل تماس را ترک کرد.", strangerLeftSub: "اشکالی ندارد. فرد جدید فقط یک لمس فاصله دارد.",
    prefLanguage: "زبان",
    prefRegion: "منطقه",
    prefCountry: "کشور تو",
    start: "شروع صحبت",
    finding: "در حال جستجو…",
    cancel: "لغو",
    connected: "متصل",
    skip: "رد کردن",
    endCall: "پایان",
    report: "گزارش",
    mute: "بی‌صدا",
    unmute: "صدادار",
    hint: "سلام کن. مهربان باش. هر وقت خواستی رد کن.",
    connecting: "در حال اتصال…",
    chatPlaceholder: "پیام بنویس…",
    send: "ارسال",
    stranger: "غریبه",
    settingsTitle: "تنظیمات",
    setMatch: "تطابق", setAudio: "صدا",
    pickTitle: "علایقت را انتخاب کن",
    done: "انجام شد",
    faqTitle: "پرسش‌های رایج",
    faq1q: "YAP رایگان است؟",
    faq1a: "بله. تماس‌های پایه رایگان‌اند — بدون کارت، بدون پرداخت — و هرگز توکن نمی‌خواهند. محدودیت زمانی برای تماس نیست — تا هر وقت هر دو خواستید صحبت کنید.",
    faq2q: "حساب لازم است؟",
    faq2a: "نه. بدون ثبت‌نام، ایمیل، تلفن، پروفایل، دوربین یا دانلود. سایت را باز کن و صحبت کن. هنگام شروع، مرورگرت فقط میکروفون را درخواست می‌کند — می‌توانی هر وقت خواستی این اجازه را در تنظیمات سایت مرورگر پس بگیری.",
    faq3q: "تماس‌ها ضبط می‌شوند؟",
    faq3a: "نه. ضبطی نیست، چت ذخیره نمی‌شود، سابقه‌ای نیست. داده‌های جلسه فقط در حافظه سرور و هنگام اتصال شما وجود دارد. صدا رمزنگاری‌شده منتقل می‌شود (WebRTC DTLS-SRTP)، پس شبکه‌های میانی نمی‌توانند گوش دهند. YAP نمی‌تواند جلوی ضبط کردن طرف مقابل با دستگاهی دیگر را بگیرد، پس چیزی نگویید که نمی‌خواهید نگه داشته شود.",
    faq4q: "طرف مقابل چه می‌بیند؟",
    faq4a: "فقط پرچم، زبان و علایق انتخابی تو — هرگز نام یا مکان دقیق. اگر بیش از یک دقیقه صحبت کنی، کد دوست اختیاری‌ات به اشتراک گذاشته می‌شود. مانند هر سایتی، ارائه‌دهندگان میزبانی و شبکه ممکن است نشانی IP را پردازش کنند؛ سیاست حریم خصوصی ما این را صادقانه توضیح می‌دهد. اما صدایت را می‌شنوند — لهجه و صداهای پس‌زمینه می‌توانند بیش از آنچه می‌خواهی آشکار کنند، پس جزئیاتی که هویتت را لو می‌دهد نگو.",
    faq5q: "با چه کسی جفت می‌شوم؟",
    faq5a: "یک غریبه تصادفی آنلاین. اول زبان، منطقه و علاقه‌های مشترک، بعد گسترده‌تر. اگر هنوز کسی آنلاین نیست، در صف می‌مانید و به‌محض آمدن کسی وصل می‌شوید — هر وقت خواستید لغو کنید. پس از پایان تماس، بلافاصله دوباره با همان شخص جفت نمی‌شوید. YAP برای شلوغ‌تر نشان دادن خود از ربات یا عدد جعلی کاربران آنلاین استفاده نمی‌کند.",
    faq6q: "اگر کسی بی‌ادب بود؟",
    faq6a: "پیش از رد کردن یا پایان دادن روی «گزارش» بزنید — گزارش دادن تماس را هم پایان می‌دهد و متخلفان تکراری محدود می‌شوند. بدون توضیح می‌توانی فوراً رد کنی یا پایان بدهی. YAP فقط برای بزرگسالان (18+) است. هرگز اطلاعات شخصی‌ات را به اشتراک نگذار. هرگز پول نفرستید و کد تأیید به اشتراک نگذارید. به شخصی که گزارش می‌دهید گفته نمی‌شود که شما بوده‌اید. وقتی تماس تمام شود، آن غریبه هیچ راهی برای تماس دوباره با تو ندارد — مگر اینکه هر دوی شما انتخاب کرده باشید یکدیگر را به‌عنوان دوست اضافه کنید.",
    appearance: "ظاهر",
    soundLabel: "صدا هنگام اتصال",
    friendsLabel: "دوستان",
    interestsLabel: "علایق — با هم‌سلیقه‌ها آشنا شو",
    findAnother: "یکی دیگر پیدا کن",
    backHome: "بازگشت به خانه",
    rateQ: "تماس چطور بود؟",
    prefsNote: "طرف مقابلت فقط پرچم کشور و زبانت را می‌بیند — هرگز مکان دقیق‌ات را نه.",
    free: "رایگان",
    noSignup: "بدون ثبت‌نام",
    voiceOnly: "صدا + چت",
    noHistory: "بدون سابقه",
    chatNote: "چت وقتی تماس تمام شود ناپدید می‌شود. چیزی ذخیره نمی‌شود.",
    chatEmpty: "در چت هم سلام کن 👋",
    privacyShort: "حریم خصوصی",
    termsShort: "شرایط",
    scopeStrict: "در حال جستجوی گویندگان {lang} در {region}…",
    scopeGlobal: "در حال جستجوی گویندگان {lang} در سراسر جهان…",
    scopeAny: "در حال گسترش جستجو به هر زبانی…",
    micError: "برای صحبت کردن به دسترسی میکروفون نیاز است. لطفاً اجازه بده و دوباره تلاش کن. اگر قبلاً آن را مسدود کرده‌ای، میکروفون را در تنظیمات سایت مرورگر روشن کن و صفحه را دوباره بارگذاری کن. اگر YAP را داخل برنامه دیگری مثل Instagram یا TikTok باز کرده‌ای، globalyap.live را در مرورگر معمولی خود باز کن — مرورگرهای داخل برنامه اغلب میکروفون را مسدود می‌کنند.",
    rateLimited: "کمی آهسته‌تر — یک دقیقه دیگر دوباره تلاش کن.",
    cooldown: "بعد از چند گزارش، موقتاً متوقف شده‌ای. لطفاً بعداً دوباره تلاش کن.",
    disconnected: "اتصال قطع شد. لطفاً دوباره تلاش کن.",
    reported: "ممنون که گزارش دادی. آن تماس تمام شد.",
    hiccup: "اتصال دچار اختلال شده — اگر صدایشان را نمی‌شنوی، رد کردن را امتحان کن.",
    footerTag: "YAP · با آدمی که آن طرف خط است مهربان باش.",
    footerAbout: "YAP یک چت صوتی ناشناس و رایگان با غریبه‌های واقعی است. بدون حساب، بدون پروفایل، بدون دوربین، بدون ضبط. فقط صحبت کن.",
    shareYAP: "اشتراک‌گذاری YAP", shareInvite: "اشتراک‌گذاری دعوت", shareTitle: "YAP — با یک غریبه صحبت کن", shareText: "دو غریبه. یک صدا. بدون هویت. فقط صحبت کن.", addMeOnYap: "من را در YAP اضافه کن: {code}", aboutLink: "درباره YAP",
    termsOfUse: "شرایط استفاده",
    pickNote: "سعی می‌کنیم تو را با غریبه‌هایی که چیزهای مشابهی دوست دارند جفت کنیم. تا پنج تا انتخاب کن.",
    dark: "🌙 تیره",
    light: "☀️ روشن",
    soundOn: "🔔 روشن", soundOnLabel: "روشن",
    soundOff: "🔕 خاموش", soundOffLabel: "خاموش",
    yourCode: "کد تو:",
    copy: "کپی", copiedMsg: "کپی شد", copyFailedMsg: "کپی ناموفق بود",
    add: "افزودن",
    friendCodePlaceholder: "کد دوست، مثلاً YAP-8K2P",
    friendsNote: "با کسی بیش از یک دقیقه صحبت کن تا بتوانید همدیگر را به‌عنوان دوست اضافه کنید و هر وقت او YAP را باز دارد دوباره تماس بگیرید. کد و فهرست دوستانت فقط در همین مرورگر می‌مانند. کدت را فقط با کسانی به اشتراک بگذار که می‌خواهی از آن‌ها تماس بگیری — هر کسی که کد را داشته باشد می‌تواند وقتی YAP باز است به تو زنگ بزند.",
    reportTitle: "این غریبه را گزارش می‌کنی؟",
    reportBody: "تماس تمام می‌شود. ما ضبط یا متن پیاده‌شده‌ای ذخیره نمی‌کنیم — گزارشت فقط به ما کمک می‌کند سوءاستفاده‌های تکراری را محدود کنیم. به شخصی که گزارش می‌دهید گفته نمی‌شود که شما بوده‌اید.",
    reasonHarassment: "آزار / توهین",
    reasonSpam: "اسپم / کلاهبرداری",
    reasonSexual: "محتوای جنسی ناخواسته",
    reasonOther: "چیز دیگری",
    keepTalking: "ادامه بده",
    privacyTitle: "حریم خصوصی، صادقانه",
    privacyP1: "YAP نام، ایمیل، شماره تلفن یا پروفایلت را نمی‌خواهد. تماس‌ها ضبط نمی‌شوند، چت هنگام تماس ذخیره نمی‌شود و سابقه تماسی وجود ندارد. داده‌های جلسه فقط تا وقتی متصلی در حافظه سرور هستند و وقتی تماس تمام شود حذف می‌شوند. صدا رمزنگاری‌شده منتقل می‌شود (WebRTC DTLS-SRTP)، پس شبکه‌های میانی نمی‌توانند گوش دهند.",
    privacyP2: "دوستان اختیاری‌اند: کد دوست و فهرست دوستانت فقط در مرورگر خودت ذخیره می‌شوند. کدت فقط بعد از اینکه بیش از یک دقیقه صحبت کردید با طرف مقابل به اشتراک گذاشته می‌شود و سرور آن را فقط تا وقتی YAP را باز داری در حافظه نگه می‌دارد تا دوستی بتواند دوباره به تو زنگ بزند. هر کسی کدت را بداند می‌تواند وقتی YAP باز است سعی کند به تو زنگ بزند — همیشه می‌توانی رد کنی.",
    privacyP3: "پرچم کشور و زبانی که طرف مقابلت می‌بیند همان‌هایی هستند که خودت انتخاب کرده‌ای — ما مکان دقیق‌ات را تشخیص نمی‌دهیم یا به اشتراک نمی‌گذاریم. با این حال، این‌طور نیست که هیچ ردی از تو نماند: ارائه‌دهنده میزبانی ما، شبکه‌ات و هر رله TURN که استفاده می‌کنیم می‌توانند مثل هر وب‌سایتی نشانی‌های IP و فراداده‌های اتصال را پردازش کنند. اگر تماس مستقیم وصل شود (همتا‌به‌همتا)، دستگاه طرف مقابل می‌تواند نشانی IP تو را ببیند. ما جمع‌آوری داده را به حداقل می‌رسانیم و هرگز داده‌ها را نمی‌فروشیم.",
    termsBody: "YAP فقط برای بزرگسالان (18+) است. تو به‌صورت تصادفی با غریبه‌ها جفت می‌شوی؛ ما نمی‌توانیم کنترل کنیم چه می‌گویند. اطلاعات شخصی به اشتراک نگذار. آزار، تهدید، اسپم، کلاهبرداری و محتوای غیرقانونی ممنوع‌اند و ممکن است به مسدود شدنت از سرویس منجر شوند. هر وقت لازم بود از رد کردن، پایان تماس و گزارش استفاده کن. سرویس همان‌طور که هست و بدون هیچ ضمانتی ارائه می‌شود.",
    close: "بستن",
    rateThanks: "ممنون از بازخوردت.",
    statDuration: "مدت",
    statCountry: "کشور",
    statLanguage: "زبان",
    addFriend: "＋ به‌عنوان دوست اضافه کن", addFriendLabel: "به‌عنوان دوست اضافه کن",
    friendAdded: "✓ دوست اضافه شد", friendAddedLabel: "دوست اضافه شد", invalidFriendCode: "آن کد درست به نظر نمی‌رسد. از قالب YAP-XXXX استفاده کن.",
    accept: "قبول",
    decline: "رد کردن",
    inviteCalling: "{code} دارد به تو زنگ می‌زند…",
    friendOffline: "دوستت الان آنلاین نیست. برای دریافت تماست باید YAP را باز داشته باشد.",
    friendBusy: "دوستت الان مشغول است. کمی بعد دوباره تلاش کن.",
    friendDeclined: "دوستت تماس را رد کرد.",
    linkCopied: "پیوند کپی شد: ",
    noFriends: "هنوز دوستی نداری. بیش از یک دقیقه صحبت کن تا یکی اضافه کنی.",
    callBtn: "تماس",
    remove: "حذف",
    callingFriend: "در حال تماس با دوستت…",
    you: "تو",
    endedTitle: "تماس تمام شد",
    endedSub: "ممنون که گپ زدی. آماده‌ای با آدم جدیدی آشنا شوی؟",
    regions: { "global": "🌍 جهانی", "asia": "آسیا", "europe": "اروپا", "north-america": "آمریکای شمالی", "south-america": "آمریکای جنوبی", "africa": "آفریقا", "oceania": "اقیانوسیه", "middle-east": "خاورمیانه" },
    interests: { music: "🎵 موسیقی", gaming: "🎮 بازی", movies: "🎬 فیلم", sports: "⚽ ورزش", tech: "💻 فناوری", travel: "✈️ سفر", food: "🍜 غذا", books: "📚 کتاب", crypto: "🪙 رمزارز", life: "💬 زندگی" },
    feedbackBtn: "💬 بازخورد",
    feedbackLabel: "بازخورد",
    feedbackNote: "پیشنهاد، شکایت یا گزارش اشکال — ناشناس، بدون ورود. اطلاعات شخصی ننویسید.",
    fbSuggestion: "💡 پیشنهاد",
    fbSuggestionLabel: "پیشنهاد",
    fbComplaint: "😤 شکایت",
    fbComplaintLabel: "شکایت",
    fbBug: "🐞 اشکال",
    fbBugLabel: "اشکال",
    fbReport: "🚨 گزارش",
    fbReportLabel: "گزارش",
    feedbackPlaceholder: "اینجا بنویسید…",
    feedbackWriteFirst: "اول چیزی بنویسید.",
    feedbackSending: "در حال ارسال…",
    feedbackSent: "✅ ارسال شد، ممنون!",
    feedbackFailed: "⚠️ هنوز ارسال نشد، بعداً دوباره تلاش کنید.",
    privacyP5: "بازخورد اختیاری است. اگر آن را بفرستید، پیامتان از طریق Telegram به تیم YAP می‌رسد یا موقتاً روی سرور YAP نگه داشته می‌شود تا آن را بخوانیم و حذف کنیم (خودکار هم منقضی می‌شود). اطلاعات شخصی ننویسید؛ محتوای تماس یا گفت‌وگو پیوست نمی‌شود. برای بهبود YAP، استفادهٔ تجمیعی ناشناس (بازدید، شروع، تماس‌های متصل، میانگین مدت، کشور انتخاب‌شده توسط خودتان) را در حافظهٔ سرور می‌شماریم؛ در این آمار هویت یا IP خام ذخیره نمی‌شود.",
  },
  pl: {
    skipToContent: "Przejdź do treści",
    pageTitle: "YAP — Porozmawiaj z nieznajomym | Darmowy anonimowy losowy czat głosowy",
    metaDescription: "Porozmawiaj głosowo z losowym nieznajomym, za darmo i anonimowo. Bez rejestracji, bez konta, bez profilu, bez kamery, bez nagrywania, bez pobierania. 25 języków. 18+. Głos szyfrowany.",
    darkTheme: "Ciemny motyw",
    liveCaptions: "Napisy na żywo",
    goodCall: "Dobra rozmowa", badCall: "Zła rozmowa",
    sendReaction: "Wyślij reakcję",
    primaryNav: "Główna",
    footerNav: "Stopka",
    footerMoreNav: "Więcej o YAP",
    menuNav: "Menu",
    callControls: "Sterowanie połączeniem",
    icebreakersLabel: "Tematy na początek rozmowy",
    reactionsLabel: "Napisy i reakcje",
    chatLabel: "Wiadomość czatu",
    partnerTyping: "Rozmówca pisze",
    partnerReaction: "Rozmówca zareagował",
    connectionPing: "Ping połączenia {ms} milisekund", connectionUnknown: "Jakość połączenia nieznana",
    renameFriend: "Zmień nazwę {code}", saveName: "Zapisz",
    helloBtn: "👋 Cześć",
    helloBtnLabel: "Cześć",
    fromWhereBtn: "🌍 Skąd jesteś?",
    fromWhereBtnLabel: "Skąd jesteś?",
    hobbiesBtn: "🎉 Hobby?",
    hobbiesBtnLabel: "Hobby?",
    topicBtn: "🎲 Temat",
    topicBtnLabel: "Temat",
    wyrBtn: "🃏 Co wolisz?",
    wyrBtnLabel: "Co wolisz?",
    partnerVolume: "🔊 Głośność rozmówcy", partnerVolumeLabel: "Głośność rozmówcy",
    micTestLabel: "🎙️ Test mikrofonu", micTestText: "Test mikrofonu",
    testMic: "Przetestuj mikrofon",
    stopTest: "Zatrzymaj test",
    micBlocked: "Mikrofon zablokowany",
    installApp: "📲 Zainstaluj aplikację YAP", installAppLabel: "Zainstaluj aplikację YAP",
    statsLine: "🎙️ Rozmów: {calls} · minut rozmowy: {mins} · spotkanych krajów: {countries}",
    tip1: "Wskazówka: wybierz zainteresowania, aby spotykać ludzi o podobnych gustach.",
    tip2: "Wskazówka: YAP dobiera najpierw według języka, regionu i wspólnych zainteresowań.",
    tip3: "Wskazówka: opcjonalny czat i reakcje pomagają, gdy zapada cisza.",
    tip4: "Wskazówka: rozmawiaj 1 minutę, aby dodać kogoś do znajomych.",
    tip5: "Wskazówka: 🎲 Temat przełamuje ciszę.",
    ccHint: "🎙 Napisy na żywo włączone — napisy pojawią się tutaj",
    ccUnsupported: "🎙 Napisy na żywo nie są obsługiwane w tej przeglądarce — spróbuj Chrome lub Edge",
 privacyP4: "Automatyczne tłumaczenie i napisy na żywo to opcjonalne pomoce: tekst czatu i napisów może być wysyłany do usługi tłumaczenia, a Twoja przeglądarka może używać wbudowanego rozpoznawania mowy do tworzenia napisów. Wyłącz napisy w dowolnej chwili przyciskiem CC. Nie przechowujemy transkrypcji.",
    consent: "Dotykając Start, potwierdzasz, że masz 18+ i zgadzasz się z naszymi", terms: "Warunkami", and: "i", privacy: "Polityką prywatności",
    online: "online", offline: 'offline',
    eyebrow: "Dwoje obcych. Jeden głos. Bez tożsamości.",
    title: "POROZMAWIAJ Z<br />OBCYM.",
    sub: "Otwórz stronę. Łączenie według języka i zainteresowań. Zacznij rozmawiać.<br />Bez konta. Bez profilu. Bez kamery. Bez nagrywania.",
    heroTrust: 'Za darmo. Anonimowo. Bez rejestracji. Bez kamery. Bez nagrywania. Głos szyfrowany. Bez pobierania. 25 języków. Tylko 18+. Tylko twój głos.',
    captionTitle: "Inny kraj. Ten sam język. <span class=\"accent\">Ta sama rozmowa.</span>",
    captionSub: "YAP najpierw łączy według języka, regionu i wspólnych zainteresowań — rozmowa zaczyna się w języku, który oboje rozumiecie.",
    footerAnonLink: "Anonimowy czat głosowy z nieznajomymi", footerHowLink: "Jak działają YAP, prywatność i bezpieczeństwo",
    menuHowTitle: "Jak <span class=\"accent\">działa YAP</span>", menuSafetyTitle: "Anonimowo, <span class=\"accent\">wyjście w twojej ręce.</span>",
    howStep1Title: "1. Otwórz YAP", howStep1Desc: "Bez rejestracji, e-maila, numeru telefonu ani profilu. Za darmo, prosto w przeglądarce — nic do pobrania. Działa na telefonie i komputerze.", howStep2Title: "2. Naciśnij Zacznij rozmawiać", howStep2Desc: "Zezwól na mikrofon. Twoja kamera nigdy nie będzie wymagana. Łączymy Cię z nieznajomym, który jest teraz online — najpierw według języka, regionu i wspólnych zainteresowań, potem szerzej, abyś nie czekał w nieskończoność. Głos zużywa znacznie mniej danych niż wideo, więc zwykłe Wi-Fi lub dane mobilne wystarczą — słaby sygnał może jednak przerywać dźwięk. Twój mikrofon jest proszony dopiero po naciśnięciu Start — nigdy tylko za otwarcie tej strony. Wycisz powiadomienia przed rozpoczęciem — dźwięki alertów słychać u rozmówcy i mogą przerywać rozmowę.", howStep3Title: "3. Po prostu rozmawiaj", howStep3Desc: "Najpierw głos, z opcjonalnym czatem, reakcjami i łamaczami lodów. Pomijaj, kończ lub zgłaszaj w każdej chwili. Słuchawki pomagają uniknąć echa i sprawiają, że osoby w pobliżu nie słyszą rozmówcy. Ciche miejsce pomaga, by Twój głos brzmiał wyraźnie. Głosy i dźwięki w tle mogą zdradzić więcej, niż chcesz udostępnić. Wyciszenie daje chwilę na zastanowienie przed decyzją. Zdecyduj wcześniej, jak ogólnikowo odpowiesz, gdy ktoś zapyta, gdzie mieszkasz — kraj lub region wystarczy. Przywitaj się po połączeniu — milczenie to najszybszy sposób, by zostać pominiętym. Reaguj na głos, gdy słuchasz — rozmówca nie widzi, jak kiwasz głową, więc krótkie „naprawdę?” podtrzymuje rozmowę. Jeśli przez opóźnienie zaczniecie mówić jednocześnie, zatrzymaj się i powiedz „proszę, mów dalej” — mówienie na zmianę jest lepsze niż zagłuszanie się nawzajem. Zadawaj otwarte pytania — „i jak było?” działa lepiej niż tak-albo-nie — i sam też na nie odpowiadaj, żeby to była wymiana, a nie wywiad. Dopasuj się do energii rozmówcy: żartuj, gdy żartuje, a zwolnij, gdy opowiada coś prawdziwego. Jeśli wyciszysz mikrofon z powodu hałasu wokół, włącz go przed odpowiedzią — odpowiedź na wyciszeniu brzmi, jakbyś zniknął. Jeśli jest bariera językowa, mów wolniej i krótkimi zdaniami — proste słowa docierają lepiej niż szybkie mówienie. Nie włączaj obcego na głośnik, żeby słuchali znajomi, ani nie zagłuszaj go głośną muzyką lub telewizorem bez pytania. Gdy dobra rozmowa musi się skończyć, krótkie „miło się rozmawiało, trzymaj się” przed naciśnięciem Zakończ jest lepsze niż zniknięcie w połowie zdania — ale jeśli coś jest nie tak, po prostu wyjdź; nie jesteś nikomu winien pożegnania. Nie zaczynaj od flirtu ani komentarzy seksualnych — to najszybszy sposób, by zostać pominiętym i zgłoszonym. Kilka sekund ciszy też jest normalne — rozmówca prawdopodobnie myśli, a nie się nudzi, więc nie spiesz się z wypełnianiem każdej pauzy. Wybierz też miejsce, w którym osoby w pobliżu nie będą wołać Twojego prawdziwego imienia — obca osoba też to usłyszy.",
    howDiff: "Dlaczego YAP jest inny: bez obserwujących, bez polubień, bez profilu na pokaz. Dwoje nieznajomych, jeden głos, żadnej tożsamości — a podstawowe rozmowy są darmowe, nigdy nieblokowane tokenem. <a href=\"/about\">Przeczytaj, jak działają YAP, prywatność i bezpieczeństwo</a>.", howOmegle: "Szukasz alternatywy dla Omegle zbudowanej do głosu, a nie wideo? YAP to <a href=\"/anonymous-voice-chat\">anonimowy losowy czat głosowy</a>: rozmawiaj z nieznajomymi na całym świecie bez profilu, kamery i rejestracji.", howHonest: "Szczerze: rozmowy nie są nagrywane, a czat nie jest zapisywany, ale żadna strona nie jest bez śladu. Dostawcy hostingu, sieci i TURN mogą przetwarzać IP i metadane połączenia, a bezpośrednia rozmowa peer-to-peer może pokazać twoje IP drugiemu urządzeniu.",
    safety1Title: "Wyjdź jednym dotknięciem", safety1Desc: "Aby kogoś zgłosić, dotknij Zgłoś przed Pomiń lub Zakończ — zgłoszenie też kończy rozmowę. Pomiń lub zakończ dowolną rozmowę od razu, bez wyjaśnień. Zgłaszaj osoby niegrzeczne lub niestosowne; recydywiści są ograniczani. Jeśli ktoś wydaje się mieć mniej niż 18 lat, wyjdź i zgłoś tę osobę. Jeśli poczujesz prawdziwe zagrożenie, skontaktuj się z lokalnymi władzami. Jeśli rozmowa wydaje się dziwna, zaufaj temu odczuciu i wyjdź — nie potrzebujesz dowodu. Osoba, którą zgłaszasz, nie dowiaduje się, że to ty. Jeśli jesteś zmęczony, pijany lub emocjonalnie kruchy, poczekaj, aż będziesz myśleć jaśniej — łatwiej wtedy powiedzieć za dużo albo przeoczyć znak ostrzegawczy. Jeśli obca osoba grozi ci nagraniem, nie płać i nie wysyłaj nic więcej — wyjdź, zgłoś to i skontaktuj się z lokalnymi władzami. Usunięcie znajomego usuwa go tylko z Twojej listy — każdy, kto zna Twój kod, nadal może próbować zadzwonić, gdy YAP jest otwarty, więc odrzucaj osoby, z którymi nie chcesz rozmawiać. Jeśli nieznajomy wywołuje w tobie poczucie winy albo grozi zgłoszeniem, gdy odejdziesz, nic mu nie jesteś winien — odejdź mimo to.", safety2Title: "Zachowaj swoją anonimowość", safety2Desc: "Nigdy nie udostępniaj nieznajomemu prawdziwego imienia, adresu, miasta ani dzielnicy, szkoły, miejsca pracy, kont społecznościowych, haseł ani szczegółów pieniężnych. Nigdy nie wysyłaj pieniędzy ani nie udostępniaj kodów weryfikacyjnych. Jeśli ktoś naciska, by przejść do innej aplikacji, wyjdź — to sygnał ostrzegawczy. Nie umawiaj się na spotkanie na żywo z osobą poznaną tutaj. Nie klikaj w linki wysyłane przez nieznajomego. Zachowaj też numer telefonu i e-mail tylko dla siebie. YAP automatycznie ukrywa linki i dane kontaktowe wysyłane przez nieznajomego na czacie. Kody kart podarunkowych i kryptowaluty to też pieniądze — nigdy nie wysyłaj ich nieznajomemu, jak pilna nie byłaby historia. Zachowaj dla siebie także swój plan dnia: o której wychodzisz z domu, dokąd zwykle chodzisz i czy jesteś sam w domu — z tych kawałków można złożyć, kim jesteś. Jeśli chcesz się przedstawić, użyj tylko pseudonimu — nigdy pełnego imienia i nazwiska. Nie wysyłaj też zdjęcia siebie, swojego pokoju ani żadnych dokumentów — zdjęcie może zdradzić więcej, niż zamierzałeś, i nie da się go cofnąć. Nigdy nie instaluj aplikacji, nie udostępniaj ekranu ani nie dawaj zdalnego dostępu na prośbę obcej osoby — tak przejmuje się konta. Jeśli mimo to spotkasz się z kimś stąd, nigdy nie idź sam — wybierz zatłoczone miejsce publiczne i powiedz znajomemu, gdzie będziesz. Jeśli nieznajomy prosi, byś ukrywał rozmowy przed bliskimi, to sygnał ostrzegawczy — wyjdź. Osoby w pobliżu też mogą cię zdradzić — jeśli ktoś może zawołać cię prawdziwym imieniem, przenieś się w cichsze miejsce, zanim zaczniesz. Uważaj też na podpowiedzi klawiatury — jedno stuknięcie może wstawić twój e-mail lub adres do czatu, więc sprawdź przed wysłaniem.", safety3Title: "Tylko głos, tylko 18+", safety3Desc: "Bez kamery, bez nagrywania, a czat w rozmowie nie jest zapisywany. YAP jest tylko dla dorosłych, więc zachowaj ostrożność, nawet gdy rozmowa wydaje się przyjazna. Nie możemy zweryfikować wieku żadnej osoby. Nieznajomy nadal może nagrywać innym urządzeniem, więc nie mów niczego, czego nie chcesz zachować. Nie czytaj na głos zdań ani liczb tylko dlatego, że prosi o to nieznajomy — krótki fragment Twojego głosu można skopiować. Ustal rodzinne pytanie, na które odpowie tylko prawdziwy Ty, a fałszywy alarmowy telefon Twoim głosem od razu się wysypie. I nie nagrywaj nieznajomego bez jego wyraźnej zgody — w wielu miejscach jest to nielegalne, a nie tylko niegrzeczne. <a href=\"/about\">Przeczytaj uczciwe szczegóły prywatności i bezpieczeństwa</a>.",
    strangerLeftToast: "Rozmówca wyszedł. Szukamy kogoś nowego…", strangerLeftTitle: "Rozmówca opuścił rozmowę.", strangerLeftSub: "Nic się nie stało. Ktoś nowy jest o jedno dotknięcie.",
    prefLanguage: "Język",
    prefRegion: "Region",
    prefCountry: "Twój kraj",
    start: "ZACZNIJ ROZMOWĘ",
    finding: "SZUKAM KOGOŚ…",
    cancel: "ANULUJ",
    connected: "POŁĄCZONO",
    skip: "POMIŃ",
    endCall: "ZAKOŃCZ",
    report: "ZGŁOŚ",
    mute: "WYCISZ",
    unmute: "WŁĄCZ",
    hint: "Przywitaj się. Bądź miły. Pomiń kiedy chcesz.",
    connecting: "Łączenie…",
    chatPlaceholder: "Napisz wiadomość…",
    send: "WYŚLIJ",
    stranger: "Obcy",
    settingsTitle: "Ustawienia",
    setMatch: "Dopasowanie", setAudio: "Dźwięk",
    pickTitle: "Wybierz zainteresowania",
    done: "Gotowe",
    faqTitle: "Częste pytania",
    faq1q: "Czy YAP jest darmowy?",
    faq1a: "Tak. Podstawowe rozmowy są darmowe — bez karty i płatności — i nigdy nie będą wymagać tokenów. Nie ma limitu czasu rozmowy — rozmawiajcie tak długo, jak oboje chcecie.",
    faq2q: "Czy potrzebuję konta?",
    faq2a: "Nie. Bez rejestracji, e-maila, telefonu, profilu, kamery i pobierania. Otwórz stronę i rozmawiaj. Przy starcie przeglądarka poprosi tylko o mikrofon — możesz cofnąć tę zgodę w każdej chwili w ustawieniach witryny w przeglądarce.",
    faq3q: "Czy rozmowy są nagrywane?",
    faq3a: "Nie. Bez nagrywania, czat nie jest zapisywany, brak historii. Dane sesji istnieją tylko w pamięci serwera, dopóki jesteś połączony. Głos jest przesyłany w formie zaszyfrowanej (WebRTC DTLS-SRTP), więc sieci po drodze nie mogą podsłuchiwać. YAP nie może powstrzymać drugiej osoby przed nagraniem rozmowy innym urządzeniem, więc nie mów niczego, czego nie chcesz zachować.",
    faq4q: "Co widzi druga osoba?",
    faq4a: "Tylko flagę, język i wybrane zainteresowania — nigdy imienia ani dokładnej lokalizacji. Jeśli rozmawiacie dłużej niż minutę, udostępniany jest Twój opcjonalny kod znajomego. Jak każda witryna, hosting i dostawcy sieci mogą przetwarzać adresy IP; nasza Polityka prywatności uczciwie to wyjaśnia. Słyszą jednak twój głos — akcent i dźwięki w tle mogą zdradzić więcej, niż zamierzasz, więc unikaj szczegółów, po których można cię rozpoznać.",
    faq5q: "Z kim zostanę połączony?",
    faq5a: "Z losowym obcym online. Najpierw język, region i wspólne zainteresowania, potem szerzej. Jeśli nikt jeszcze nie jest online, zostajesz w kolejce i łączysz się, gdy tylko ktoś się pojawi — możesz anulować w każdej chwili. Po zakończeniu rozmowy nie zostaniesz od razu ponownie połączony z tą samą osobą. YAP nie używa botów ani fałszywych liczb osób online, żeby wydawać się bardziej ruchliwy, niż jest.",
    faq6q: "Jeśli ktoś jest nieuprzejmy?",
    faq6a: "Dotknij Zgłoś przed Pomiń lub Zakończ — zgłoszenie też kończy rozmowę, a osoby łamiące zasady wielokrotnie są ograniczane. Możesz też od razu pominąć lub zakończyć, bez wyjaśnień. YAP jest tylko dla dorosłych (18+). Nigdy nie udostępniaj danych osobowych. Nigdy nie wysyłaj pieniędzy ani nie udostępniaj kodów weryfikacyjnych. Osoba, którą zgłaszasz, nie dowiaduje się, że to ty. Gdy rozmowa się kończy, ta osoba nie ma sposobu, by ponownie się z tobą skontaktować — chyba że oboje zdecydowaliście się dodać siebie nawzajem do znajomych.",
    appearance: "Wygląd",
    soundLabel: "Dźwięk przy połączeniu",
    friendsLabel: "Znajomi",
    interestsLabel: "Zainteresowania — poznaj ludzi o podobnych gustach",
    findAnother: "ZNAJDŹ INNEGO",
    backHome: "Wróć do strony głównej",
    rateQ: "Jak poszła rozmowa?",
    prefsNote: "Twój rozmówca widzi tylko flagę Twojego kraju i język — nigdy Twoją dokładną lokalizację.",
    free: "Za darmo",
    noSignup: "Bez rejestracji",
    voiceOnly: "Głos + czat",
    noHistory: "Bez historii",
    chatNote: "Czat znika, gdy rozmowa się kończy. Nic nie jest zapisywane.",
    chatEmpty: "Przywitaj się też na czacie 👋",
    privacyShort: "Prywatność",
    termsShort: "Warunki",
    scopeStrict: "Szukamy osób mówiących po {lang} w regionie: {region}…",
    scopeGlobal: "Szukamy osób mówiących po {lang} na całym świecie…",
    scopeAny: "Rozszerzamy wyszukiwanie na dowolny język…",
    micError: "Żeby rozmawiać, potrzebny jest dostęp do mikrofonu. Zezwól na niego i spróbuj ponownie. Jeśli wcześniej go zablokowałeś, włącz mikrofon w ustawieniach witryny w przeglądarce i odśwież stronę. Jeśli otworzyłeś YAP w innej aplikacji, np. Instagramie lub TikToku, otwórz globalyap.live w zwykłej przeglądarce — przeglądarki w aplikacjach często blokują mikrofon.",
    rateLimited: "Trochę wolniej — spróbuj ponownie za minutę.",
    cooldown: "Po kilku zgłoszeniach masz tymczasową pauzę. Spróbuj ponownie później.",
    disconnected: "Utracono połączenie. Spróbuj ponownie.",
    reported: "Dziękujemy za zgłoszenie. Ta rozmowa została zakończona.",
    hiccup: "Zakłócenie połączenia — spróbuj „Pomiń”, jeśli nie słyszysz rozmówcy.",
    footerTag: "YAP · bądź miły dla osoby po drugiej stronie.",
    footerAbout: "YAP to darmowy anonimowy czat głosowy z prawdziwymi obcymi. Bez konta, bez profilu, bez kamery, bez nagrywania. Po prostu rozmawiaj.",
    shareYAP: "Udostępnij YAP", shareInvite: "Udostępnij zaproszenie", shareTitle: "YAP — Porozmawiaj z nieznajomym", shareText: "Dwoje nieznajomych. Jeden głos. Bez tożsamości. Po prostu porozmawiaj.", addMeOnYap: "Dodaj mnie na YAP: {code}", aboutLink: "O YAP",
    termsOfUse: "Warunki korzystania",
    pickNote: "Postaramy się połączyć Cię z obcymi, którzy lubią to samo co Ty. Wybierz maksymalnie pięć.",
    dark: "🌙 Ciemny",
    light: "☀️ Jasny",
    soundOn: "🔔 Wł.", soundOnLabel: "Wł.",
    soundOff: "🔕 Wył.", soundOffLabel: "Wył.",
    yourCode: "Twój kod:",
    copy: "Kopiuj", copiedMsg: "Skopiowano", copyFailedMsg: "Nie udało się skopiować",
    add: "Dodaj",
    friendCodePlaceholder: "Kod znajomego, np. YAP-8K2P",
    friendsNote: "Porozmawiaj z kimś dłużej niż minutę, a będziecie mogli dodać się do znajomych i oddzwaniać do siebie, gdy druga osoba ma otwarty YAP. Twój kod i lista znajomych zostają tylko w tej przeglądarce. Udostępniaj swój kod tylko osobom, od których chcesz odbierać połączenia — każdy, kto go ma, może spróbować zadzwonić do ciebie, gdy YAP jest otwarty.",
    reportTitle: "Zgłosić tego obcego?",
    reportBody: "Rozmowa zostanie zakończona. Nie przechowujemy nagrań ani transkrypcji — Twoje zgłoszenie pomaga nam tylko ograniczać powtarzające się nadużycia. Osoba, którą zgłaszasz, nie dowiaduje się, że to ty.",
    reasonHarassment: "Nękanie / wyzwiska",
    reasonSpam: "Spam / oszustwo",
    reasonSexual: "Niechciane treści seksualne",
    reasonOther: "Coś innego",
    keepTalking: "Rozmawiaj dalej",
    privacyTitle: "Prywatność, uczciwie",
    privacyP1: "YAP nie pyta o Twoje imię, e-mail, numer telefonu ani profil. Rozmowy nie są nagrywane, czat podczas rozmowy nie jest zapisywany i nie ma historii połączeń. Dane sesji istnieją tylko w pamięci serwera, dopóki jesteś połączony, i są usuwane po zakończeniu rozmowy. Głos jest przesyłany w formie zaszyfrowanej (WebRTC DTLS-SRTP), więc sieci po drodze nie mogą podsłuchiwać.",
    privacyP2: "Znajomi są opcjonalni: Twój kod znajomego i lista znajomych są przechowywane tylko w Twojej przeglądarce. Twój kod jest udostępniany rozmówcy dopiero po rozmowie dłuższej niż minuta, a serwer trzyma go w pamięci tylko tak długo, jak masz otwarty YAP, żeby znajomy mógł do Ciebie oddzwonić. Każdy, kto zna Twój kod, może spróbować do Ciebie zadzwonić, gdy YAP jest otwarty — zawsze możesz odrzucić połączenie.",
    privacyP3: "Flaga kraju i język, które widzi Twój rozmówca, to te, które sam wybrałeś — nie wykrywamy ani nie udostępniamy Twojej dokładnej lokalizacji. Nie znaczy to jednak, że nie zostawiasz żadnych śladów: nasz dostawca hostingu, Twoja sieć i każdy przekaźnik TURN, którego używamy, mogą przetwarzać adresy IP i metadane połączenia, tak jak na każdej stronie internetowej. Jeśli rozmowa łączy się bezpośrednio (peer-to-peer), urządzenie rozmówcy może widzieć Twój adres IP. Ograniczamy zbieranie danych do minimum i nigdy ich nie sprzedajemy.",
    termsBody: "YAP jest tylko dla dorosłych (18+). Jesteś łączony z losowymi obcymi; nie możemy kontrolować tego, co mówią. Nie udostępniaj informacji osobistych. Nękanie, groźby, spam, oszustwa i nielegalne treści są zabronione i mogą skutkować zablokowaniem w usłudze. Korzystaj z opcji „Pomiń”, „Zakończ” i „Zgłoś”, kiedy ich potrzebujesz. Usługa jest świadczona w stanie, w jakim jest, bez gwarancji.",
    close: "Zamknij",
    rateThanks: "Dziękujemy za opinię.",
    statDuration: "Czas trwania",
    statCountry: "Kraj",
    statLanguage: "Język",
    addFriend: "＋ Dodaj do znajomych", addFriendLabel: "Dodaj do znajomych",
    friendAdded: "✓ Dodano do znajomych", friendAddedLabel: "Dodano do znajomych", invalidFriendCode: "Ten kod wygląda na nieprawidłowy. Użyj formatu YAP-XXXX.",
    accept: "Odbierz",
    decline: "Odrzuć",
    inviteCalling: "{code} dzwoni do Ciebie…",
    friendOffline: "Twój znajomy nie jest teraz online. Żeby odebrać Twoje połączenie, musi mieć otwarty YAP.",
    friendBusy: "Twój znajomy jest teraz zajęty. Spróbuj ponownie za chwilę.",
    friendDeclined: "Twój znajomy odrzucił połączenie.",
    linkCopied: "Skopiowano link: ",
    noFriends: "Nie masz jeszcze znajomych. Porozmawiaj dłużej niż minutę, żeby kogoś dodać.",
    callBtn: "Zadzwoń",
    remove: "Usuń",
    callingFriend: "Dzwonimy do Twojego znajomego…",
    you: "Ty",
    endedTitle: "Rozmowa zakończona",
    endedSub: "Dziękujemy za rozmowę. Gotowy poznać kogoś nowego?",
    regions: { "global": "🌍 Cały świat", "asia": "Azja", "europe": "Europa", "north-america": "Ameryka Północna", "south-america": "Ameryka Południowa", "africa": "Afryka", "oceania": "Oceania", "middle-east": "Bliski Wschód" },
    interests: { music: "🎵 Muzyka", gaming: "🎮 Gry", movies: "🎬 Filmy", sports: "⚽ Sport", tech: "💻 Technologia", travel: "✈️ Podróże", food: "🍜 Jedzenie", books: "📚 Książki", crypto: "🪙 Krypto", life: "💬 Życie" },
    feedbackBtn: "💬 Opinia",
    feedbackLabel: "Opinia",
    feedbackNote: "Sugestie, skargi lub błędy — anonimowo, bez logowania. Nie podawaj danych osobowych.",
    fbSuggestion: "💡 Sugestia",
    fbSuggestionLabel: "Sugestia",
    fbComplaint: "😤 Skarga",
    fbComplaintLabel: "Skarga",
    fbBug: "🐞 Błąd",
    fbBugLabel: "Błąd",
    fbReport: "🚨 Zgłoszenie",
    fbReportLabel: "Zgłoszenie",
    feedbackPlaceholder: "Napisz tutaj…",
    feedbackWriteFirst: "Najpierw coś napisz.",
    feedbackSending: "Wysyłanie…",
    feedbackSent: "✅ Wysłano, dziękujemy!",
    feedbackFailed: "⚠️ Nie udało się wysłać, spróbuj później.",
    privacyP5: "Opinia jest dobrowolna. Po wysłaniu wiadomość trafia do zespołu YAP przez Telegram albo jest tymczasowo przechowywana na serwerze YAP, aż ją przeczytamy i usuniemy (wygasa też automatycznie). Nie podawaj danych osobowych; nie dołączamy treści rozmów ani czatu. Liczymy anonimowe zagregowane użycie (wizyty, starty, połączone rozmowy, średni czas, samodzielnie wybrany kraj) w pamięci serwera, aby ulepszać YAP; w tych statystykach nie przechowujemy tożsamości ani surowego IP.",
  },
  sw: {
    skipToContent: "Ruka hadi kwenye maudhui",
    pageTitle: "YAP — Ongea na mgeni | Gumzo la sauti la nasibu bila jina la bure",
    metaDescription: "Ongea kwa sauti na mgeni wa nasibu, bure na bila jina. Hakuna kujisajili, hakuna akaunti, hakuna wasifu, hakuna kamera, hakuna kurekodi, hakuna kupakua. Lugha 25. 18+. Sauti imesimbwa.",
    darkTheme: "Mandhari ya giza",
    liveCaptions: "Manukuu ya moja kwa moja",
    goodCall: "Simu nzuri", badCall: "Simu mbaya",
    sendReaction: "Tuma mwitikio",
    primaryNav: "Mkuu",
    footerNav: "Chini",
    footerMoreNav: "Zaidi kuhusu YAP",
    menuNav: "Menyu",
    callControls: "Vidhibiti vya simu",
    icebreakersLabel: "Mada za kuanza mazungumzo",
    reactionsLabel: "Manukuu na miitikio",
    chatLabel: "Ujumbe wa gumzo",
    partnerTyping: "Mwenzako anaandika",
    partnerReaction: "Mwenzako ametoa hisia",
    connectionPing: "Ping ya muunganisho {ms} milisekunde", connectionUnknown: "Ubora wa muunganisho haujulikani",
    renameFriend: "Badilisha jina la {code}", saveName: "Hifadhi",
    helloBtn: "👋 Habari",
    helloBtnLabel: "Habari",
    fromWhereBtn: "🌍 Unatoka wapi?",
    fromWhereBtnLabel: "Unatoka wapi?",
    hobbiesBtn: "🎉 Burudani zako?",
    hobbiesBtnLabel: "Burudani zako?",
    topicBtn: "🎲 Mada",
    topicBtnLabel: "Mada",
    wyrBtn: "🃏 Ungependelea lipi?",
    wyrBtnLabel: "Ungependelea lipi?",
    partnerVolume: "🔊 Sauti ya mwenzako", partnerVolumeLabel: "Sauti ya mwenzako",
    micTestLabel: "🎙️ Jaribio la kipaza sauti", micTestText: "Jaribio la kipaza sauti",
    testMic: "Jaribu kipaza sauti",
    stopTest: "Sitisha jaribio",
    micBlocked: "Kipaza sauti kimezuiwa",
    installApp: "📲 Sakinisha programu ya YAP", installAppLabel: "Sakinisha programu ya YAP",
    statsLine: "🎙️ Simu {calls} · dakika {mins} za mazungumzo · nchi {countries} ulizokutana nazo",
    tip1: "Kidokezo: chagua mambo unayopenda ili ukutane na watu wenye ladha kama yako.",
    tip2: "Kidokezo: YAP hulinganisha kwanza kwa lugha, eneo na mambo mnayopenda pamoja.",
    tip3: "Kidokezo: gumzo la hiari na miitikio husaidia kunapokuwa kimya.",
    tip4: "Kidokezo: ongea dakika 1 ili kumwongeza mtu kama rafiki.",
    tip5: "Kidokezo: 🎲 Mada huvunja ukimya.",
    ccHint: "🎙 Manukuu ya moja kwa moja yamewashwa — manukuu itaonekana hapa",
    ccUnsupported: "🎙 Manukuu ya moja kwa moja hayatumiki katika kivinjari hiki — jaribu Chrome au Edge",
 privacyP4: "Tafsiri ya kiotomatiki na manukuu ya moja kwa moja ni visaidizi vya hiari: maandishi ya gumzo na manukuu yanaweza kutumwa kwa huduma ya tafsiri, na kivinjari chako kinaweza kutumia utambuzi wake wa usemi uliojengwa ndani kutengeneza manukuu. Zima manukuu wakati wowote kwa kitufe cha CC. Hatuhifadhi nakala za mazungumzo.",
    consent: "Kwa kugusa Anza, unathibitisha una miaka 18+ na unakubali", terms: "Masharti", and: "na", privacy: "Sera ya Faragha",
    online: "mtandaoni", offline: 'nje ya mtandao',
    eyebrow: "Wageni wawili. Sauti moja. Hakuna utambulisho.",
    title: "ONGEA NA<br />MGENI.",
    sub: "Fungua tovuti. Unganishwa kwa lugha na mambo mnayopenda. Anza kuzungumza.<br />Hakuna akaunti. Hakuna wasifu. Hakuna kamera. Hakuna kurekodi.",
    heroTrust: 'Bure. Bila jina. Hakuna kujisajili. Hakuna kamera. Hakuna kurekodi. Sauti imesimbwa. Hakuna kupakua. Lugha 25. 18+ pekee. Sauti yako tu.',
    captionTitle: "Nchi tofauti. Lugha moja. <span class=\"accent\">Mazungumzo yaleyale.</span>",
    captionSub: "YAP hulinganisha kwanza kwa lugha, eneo na mambo mnayopenda wote — mazungumzo huanza kwa lugha mnayoielewa nyote.",
    footerAnonLink: "Soga ya sauti bila kujulikana na wageni", footerHowLink: "Jinsi YAP, faragha na usalama vinavyofanya kazi",
    menuHowTitle: "Jinsi YAP <span class=\"accent\">inavyofanya kazi</span>", menuSafetyTitle: "Bila kujulikana, <span class=\"accent\">kutoka mikononi mwako.</span>",
    howStep1Title: "1. Fungua YAP", howStep1Desc: "Hakuna kujisajili, barua pepe, nambari ya simu au wasifu. Bila malipo, moja kwa moja kwenye kivinjari chako — hakuna cha kupakua. Inafanya kazi kwenye simu au kompyuta.", howStep2Title: "2. Bonyeza Anza Kuzungumza", howStep2Desc: "Ruhusu kipaza sauti chako. Kamera yako haitawahi kuombwa. Tunakuunganisha na mgeni aliye mtandaoni sasa — kwanza kwa lugha, eneo na mambo mnayopenda pamoja, kisha zaidi ili usisubiri milele. Sauti hutumia data kidogo sana kuliko video, hivyo Wi-Fi au data ya simu ya kawaida inatosha — lakini ishara dhaifu inaweza kukatisha sauti. Maikrofoni yako huombwa tu baada ya kubonyeza Anza — kamwe si kwa kufungua tu ukurasa huu. Nyamazisha arifa zako kabla ya kuanza — sauti za tahadhari humfikia mgeni na zinaweza kukatiza simu.", howStep3Title: "3. Zungumza tu", howStep3Desc: "Sauti kwanza, na gumzo la hiari, miitikio na mada za kuvunja ukimya. Ruka, maliza au ripoti wakati wowote. Vipokea sauti vya masikioni husaidia kuepuka mwangwi na huzuia watu walio karibu kusikia sauti ya mwenzako. Mahali tulivu husaidia sauti yako kusikika wazi. Sauti za watu na kelele za karibu zinaweza kufichua zaidi ya unachotaka kushiriki. Kunyamazisha kunakupa muda wa kufikiria kabla ya kuamua. Amua mapema utajibu kwa ukungu kiasi gani ukiulizwa unaishi wapi — nchi au mkoa unatosha. Salimia unapounganishwa — kukaa kimya ndiyo njia ya haraka zaidi kurukwa. Itikia kwa sauti unaposikiliza — mwenzako hawezi kuona ukitikisa kichwa, hivyo neno fupi kama 'kweli?' huendeleza mazungumzo. Mkianza kuongea kwa wakati mmoja kwa sababu ya ucheleweshaji, simama kidogo useme 'endelea wewe kwanza' — kuongea kwa zamu ni bora kuliko kuingiliana sauti. Uliza maswali wazi — 'ilikuwa vipi?' ni bora kuliko ndiyo-au-hapana — na ujibu mwenyewe pia, ili ihisi kama kubadilishana, si mahojiano. Endana na nishati yake — mchekeshe akichekesha, na polepole akikuambia jambo la kweli. Ukinyamazisha kipaza sauti kwa sababu ya kelele karibu nawe, kiwashe tena kabla ya kujibu — kujibu ukiwa umenyamazisha husikika kama umetoweka. Kama kuna kikwazo cha lugha, zungumza polepole kwa sentensi fupi — maneno rahisi hufika vizuri kuliko kuongea haraka. Usimweke mgeni kwenye spika ili marafiki wasikilize, wala usimzime kwa muziki au TV yenye sauti kubwa bila kuuliza kwanza. Mazungumzo mazuri yanapopaswa kuisha, kusema kwa ufupi 'imekuwa vizuri kuzungumza, jitunze' kabla ya kugusa Maliza ni bora kuliko kutoweka katikati ya sentensi — lakini ukihisi kuna jambo si sawa, ondoka tu; huna wajibu wa kuaga. Usianze kwa kutongoza au maoni ya kingono — hiyo ndiyo njia ya haraka zaidi kurukwa na kuripotiwa. Kimya cha sekunde chache pia ni kawaida — huenda wanafikiria, si kwamba wamechoka, kwa hiyo usiharakishe kujaza kila ukimya. Chagua pia mahali ambapo watu walio karibu hawatakuita kwa jina lako halisi — mgeni atasikia hilo pia.",
    howDiff: "Kwa nini YAP ni tofauti: hakuna wafuasi, hakuna kupenda, hakuna wasifu wa kuonyesha. Wageni wawili, sauti moja, hakuna utambulisho — na simu za msingi hubaki bure, hazijafungwa kamwe na tokeni. <a href=\"/about\">Soma jinsi YAP, faragha na usalama vinavyofanya kazi</a>.", howOmegle: "Unatafuta mbadala wa Omegle uliojengwa kwa sauti badala ya video? YAP ni <a href=\"/anonymous-voice-chat\">gumzo la sauti la nasibu lisilojulikana</a>: zungumza na wageni duniani kote bila wasifu, kamera au kujisajili.", howHonest: "Kwa uaminifu: simu hazirekodiwi na gumzo halihifadhiwi, lakini hakuna tovuti isiyo na alama. Watoa huduma wa upangishaji, mtandao na TURN wanaweza kuchakata IP na metadata ya muunganisho, na simu ya moja kwa moja ya peer-to-peer inaweza kuonyesha IP yako kwa kifaa kingine.",
    safety1Title: "Ondoka kwa mguso mmoja", safety1Desc: "Kuripoti mtu, gusa Ripoti kabla ya Ruka au Maliza — kuripoti pia humaliza simu. Ruka au maliza simu yoyote mara moja, bila maelezo. Ripoti mtu mkorofi au asiyefaa; wakiukaji wa mara kwa mara hupunguzwa. Ikiwa mtu anaonekana chini ya miaka 18, ondoka na umripoti. Ukihisi kutishiwa kweli, wasiliana na mamlaka za eneo lako. Ikiwa simu inahisi ajabu, amini hisia hiyo na uondoke — huhitaji uthibitisho. Mtu unayemripoti haambiwi kuwa ni wewe. Ukiwa umechoka, umelewa au uko dhaifu kihisia, subiri hadi akili yako iwe wazi zaidi — ni rahisi kusema kupita kiasi au kukosa ishara ya onyo. Mgeni akikutishia kwa rekodi, usilipe wala usitume kingine chochote — ondoka, ripoti na uwasiliane na mamlaka za eneo lako. Kumwondoa rafiki humtoa tu kwenye orodha yako — yeyote anayejua msimbo wako bado anaweza kujaribu kupiga simu YAP ikiwa wazi, kwa hiyo kataa yeyote usiyetaka kuzungumza naye. Mgeni akikuweka na hatia au akikutishia kukuripoti ukiondoka, humdai chochote — ondoka tu.", safety2Title: "Weka kutokujulikana kwako", safety2Desc: "Kamwe usishiriki jina lako halisi, anwani, mji au mtaa unakoishi, shule, mahali pa kazi, akaunti za kijamii, nywila au maelezo ya pesa na mgeni. Kamwe usitume pesa wala kushiriki nambari za uthibitisho. Mtu akikulazimisha kuhamia programu nyingine, ondoka — hiyo ni ishara ya onyo. Usipange kukutana ana kwa ana na mtu uliyekutana naye hapa. Usibofye viungo anavyokutumia mgeni. Weka pia nambari yako ya simu na barua pepe kwako mwenyewe. YAP huficha kiotomatiki viungo na maelezo ya mawasiliano anayotuma mgeni kwenye gumzo. Misimbo ya kadi za zawadi na sarafu za kidijitali pia ni pesa — usiwahi kuituma kwa mgeni, hata hadithi ionekane ya dharura kiasi gani. Weka pia ratiba yako ya kila siku kuwa siri — unapotoka nyumbani, unakoenda kwa kawaida, au kama uko peke yako nyumbani, vipande hivyo vinaweza kuonyesha wewe ni nani. Ukitaka kujitambulisha, tumia jina la utani tu — kamwe jina lako kamili. Usitume pia picha yako, ya chumba chako, au ya hati yoyote — picha inaweza kufichua zaidi ya ulivyokusudia na haiwezi kurudishwa. Usisakinishe programu, usishiriki skrini yako wala usitoe ufikiaji wa mbali kwa sababu mgeni ameomba — hivyo ndivyo akaunti huibiwa. Ikiwa bado utakutana na mtu kutoka hapa, usiende peke yako kamwe — chagua mahali pa umma penye watu wengi na mwambie rafiki utakuwa wapi. Mgeni akikuomba ufiche mazungumzo yenu kwa watu wako wa karibu, hiyo ni ishara ya hatari — toka. Watu walio karibu nawe wanaweza kukufichua pia — ikiwa mtu anaweza kukuita kwa jina lako halisi, hamia mahali tulivu zaidi kabla ya kuanza. Kuwa makini pia na mapendekezo ya kibodi yako — mguso mmoja unaweza kuingiza barua pepe au anwani yako kwenye gumzo, kwa hiyo angalia kabla ya kutuma.", safety3Title: "Sauti tu, 18+ tu", safety3Desc: "Hakuna kamera, hakuna kurekodi, na gumzo la simu halihifadhiwi. YAP ni ya watu wazima tu, kwa hiyo kuwa mwangalifu hata mazungumzo yanapoonekana ya kirafiki. Hatuwezi kuthibitisha umri wa mtu yeyote. Mgeni bado anaweza kurekodi kwa kifaa kingine, kwa hiyo usiseme jambo usilotaka lihifadhiwe. Usisome sentensi au namba kwa sauti kwa sababu tu mgeni ameomba — kipande kifupi cha sauti yako kinaweza kunakiliwa. Kubaliana swali la familia ambalo ni wewe halisi tu unaweza kulijibu, ili simu bandia ya dharura kwa sauti yako igundulike mara moja. Na usimrekodi mgeni mwenyewe bila ruhusa yake iliyo wazi — katika maeneo mengi hiyo ni kinyume cha sheria, si ukosefu wa adabu tu. <a href=\"/about\">Soma maelezo ya kweli ya faragha na usalama</a>.",
    strangerLeftToast: "Mgeni ameondoka. Tunatafuta mtu mpya…", strangerLeftTitle: "Mgeni ameondoka kwenye simu.", strangerLeftSub: "Hakuna shida. Mtu mpya ni mguso mmoja tu.",
    prefLanguage: "Lugha",
    prefRegion: "Eneo",
    prefCountry: "Nchi yako",
    start: "ANZA KUONGEA",
    finding: "INATAFUTA MTU…",
    cancel: "GHAIRI",
    connected: "IMEUNGANISHWA",
    skip: "RUKA",
    endCall: "MALIZA",
    report: "RIPOTI",
    mute: "NYAMAZA",
    unmute: "WASHA SAUTI",
    hint: "Salimia. Kuwa mwema. Ruka wakati wowote.",
    connecting: "Inaunganisha…",
    chatPlaceholder: "Andika ujumbe…",
    send: "TUMA",
    stranger: "Mgeni",
    settingsTitle: "Mipangilio",
    setMatch: "Ulinganifu", setAudio: "Sauti",
    pickTitle: "Chagua unachopenda",
    done: "Imekamilika",
    faqTitle: "Maswali ya mara kwa mara",
    faq1q: "Je, YAP ni bure?",
    faq1a: "Ndiyo. Simu za msingi ni bure — hakuna kadi, hakuna malipo — na hazitahitaji tokeni kamwe. Hakuna kikomo cha muda wa simu — zungumzeni kwa muda mnaotaka wote wawili.",
    faq2q: "Nahitaji akaunti?",
    faq2a: "Hapana. Hakuna kujisajili, barua pepe, simu, wasifu, kamera wala kupakua. Fungua tovuti na ongea. Unapoanza, kivinjari chako huomba kipaza sauti chako tu — unaweza kubatilisha ruhusa hiyo wakati wowote katika mipangilio ya tovuti ya kivinjari chako.",
    faq3q: "Simu zinarekodiwa?",
    faq3a: "Hapana. Hakuna kurekodi, gumzo haihifadhiwi, hakuna historia. Data ya kipindi ipo tu kwenye kumbukumbu ya seva ukiwa umeunganishwa. Sauti husafiri ikiwa imesimbwa (WebRTC DTLS-SRTP), kwa hiyo mitandao iliyo katikati haiwezi kusikiliza. YAP haiwezi kumzuia mtu mwingine kurekodi kwa kifaa kingine, kwa hiyo usiseme jambo ambalo hutaki lihifadhiwe.",
    faq4q: "Mtu mwingine anaona nini?",
    faq4a: "Bendera, lugha na mapendeleo uliyochagua tu — kamwe jina au mahali halisi. Mkizungumza zaidi ya dakika moja, msimbo wako wa rafiki wa hiari hushirikiwa. Kama tovuti yoyote, watoa huduma wa hosting na mtandao wanaweza kuchakata anwani za IP; Sera yetu ya Faragha inaeleza hili kwa uaminifu. Lakini wanasikia sauti yako — lafudhi na sauti za mazingira zinaweza kufichua zaidi ya unavyokusudia, kwa hiyo epuka maelezo yanayoweza kukutambulisha.",
    faq5q: "Nitaunganishwa na nani?",
    faq5a: "Mgeni wa nasibu aliye mtandaoni. Lugha, eneo na mambo mnayopenda pamoja kwanza, kisha panua. Kama hakuna aliye mtandaoni bado, unabaki kwenye foleni na unaunganishwa mara mtu anapofika — unaweza kughairi wakati wowote. Baada ya simu kuisha, hutaunganishwa tena mara moja na mtu yule yule. YAP haitumii boti wala namba za uongo za walio mtandaoni ili ionekane yenye watu wengi kuliko ilivyo.",
    faq6q: "Mtu akiwa mkorofi?",
    faq6a: "Gusa Ripoti kabla ya Ruka au Maliza — kuripoti pia humaliza simu, na wanaorudia makosa hupunguzwa. Unaweza pia kuruka au kumaliza mara moja, bila maelezo. YAP ni kwa watu wazima tu (18+). Usishiriki taarifa binafsi. Kamwe usitume pesa wala kushiriki nambari za uthibitisho. Mtu unayemripoti haambiwi kuwa ni wewe. Simu ikimalizika, mgeni huyo hana njia ya kuwasiliana nawe tena — isipokuwa nyote wawili mlichagua kuongezana kama marafiki.",
    appearance: "Muonekano",
    soundLabel: "Sauti ukiunganishwa",
    friendsLabel: "Marafiki",
    interestsLabel: "Mapendeleo — kutana na wenye ladha kama yako",
    findAnother: "TAFUTA MWINGINE",
    backHome: "Rudi nyumbani",
    rateQ: "Simu ilikuwaje?",
    prefsNote: "Mshirika wako anaona bendera ya nchi yako na lugha yako tu — kamwe si mahali ulipo hasa.",
    free: "Bure",
    noSignup: "Hakuna kujisajili",
    voiceOnly: "Sauti + gumzo",
    noHistory: "Hakuna historia",
    chatNote: "Gumzo hupotea simu inapoisha. Hakuna kinachohifadhiwa.",
    chatEmpty: "Salimia kwenye gumzo pia 👋",
    privacyShort: "Faragha",
    termsShort: "Masharti",
    scopeStrict: "Inatafuta wazungumzaji wa {lang} katika {region}…",
    scopeGlobal: "Inatafuta wazungumzaji wa {lang} duniani kote…",
    scopeAny: "Inapanua utafutaji hadi lugha yoyote…",
    micError: "Ufikiaji wa kipaza sauti unahitajika ili kuongea. Tafadhali ruhusu na ujaribu tena. Ikiwa uliiziba awali, washa kipaza sauti katika mipangilio ya tovuti kwenye kivinjari chako, kisha pakia ukurasa upya. Ikiwa umefungua YAP ndani ya programu nyingine kama Instagram au TikTok, fungua globalyap.live kwenye kivinjari chako cha kawaida — vivinjari vya ndani ya programu mara nyingi huziba kipaza sauti.",
    rateLimited: "Punguza mwendo kidogo — jaribu tena baada ya dakika moja.",
    cooldown: "Umesitishwa kwa muda baada ya ripoti nyingi. Tafadhali jaribu tena baadaye.",
    disconnected: "Muunganisho umepotea. Tafadhali jaribu tena.",
    reported: "Asante kwa kuripoti. Simu hiyo imeisha.",
    hiccup: "Muunganisho umekwama — jaribu Ruka kama huwezi kuwasikia.",
    footerTag: "YAP · kuwa mwema kwa mtu aliye upande mwingine.",
    footerAbout: "YAP ni gumzo la sauti la bure lisilojulikana na wageni halisi. Hakuna akaunti, hakuna wasifu, hakuna kamera, hakuna kurekodi. Ongea tu.",
    shareYAP: "Shiriki YAP", shareInvite: "Shiriki mwaliko", shareTitle: "YAP — Ongea na Mgeni", shareText: "Wageni wawili. Sauti moja. Hakuna utambulisho. Ongea tu.", addMeOnYap: "Niongeze kwenye YAP: {code}", aboutLink: "Kuhusu YAP",
    termsOfUse: "Masharti ya Matumizi",
    pickNote: "Tutajaribu kukuunganisha na wageni wanaopenda vitu vilevile. Chagua hadi vitano.",
    dark: "🌙 Giza",
    light: "☀️ Mwanga",
    soundOn: "🔔 Washa", soundOnLabel: "Washa",
    soundOff: "🔕 Zima", soundOffLabel: "Zima",
    yourCode: "Msimbo wako:",
    copy: "Nakili", copiedMsg: "Imenakiliwa", copyFailedMsg: "Kunakili kumeshindwa",
    add: "Ongeza",
    friendCodePlaceholder: "Msimbo wa rafiki, mf. YAP-8K2P",
    friendsNote: "Ongea na mtu kwa zaidi ya dakika moja na mnaweza kuongezana kama marafiki, kisha kupigiana tena wakati wowote wanapofungua YAP. Msimbo wako na orodha ya marafiki hubaki kwenye kivinjari hiki tu. Shiriki msimbo wako tu na watu unaotaka wakupigie — yeyote aliye nao anaweza kujaribu kukupigia YAP ikiwa wazi.",
    reportTitle: "Ripoti mgeni huyu?",
    reportBody: "Simu itaisha. Hatuhifadhi rekodi wala maandishi — ripoti yako hutusaidia tu kupunguza matumizi mabaya yanayorudiwa. Mtu unayemripoti haambiwi kuwa ni wewe.",
    reasonHarassment: "Unyanyasaji / matusi",
    reasonSpam: "Spam / ulaghai",
    reasonSexual: "Maudhui ya ngono yasiyotakiwa",
    reasonOther: "Kitu kingine",
    keepTalking: "Endelea kuongea",
    privacyTitle: "Faragha, kwa uaminifu",
    privacyP1: "YAP haiombi jina lako, barua pepe, nambari ya simu wala wasifu. Simu hazirekodiwi, gumzo la ndani ya simu halihifadhiwi, na hakuna historia ya simu. Data ya kipindi ipo kwenye kumbukumbu ya seva tu ukiwa umeunganishwa na hufutwa simu inapoisha. Sauti husafiri ikiwa imesimbwa (WebRTC DTLS-SRTP), kwa hiyo mitandao iliyo katikati haiwezi kusikiliza.",
    privacyP2: "Marafiki ni wa hiari: msimbo wako wa rafiki na orodha ya marafiki huhifadhiwa kwenye kivinjari chako tu. Msimbo wako hushirikiwa na mtu mwingine baada tu ya kuongea kwa zaidi ya dakika moja, na seva huuhifadhi kwenye kumbukumbu tu ukiwa umefungua YAP ili rafiki aweze kukupigia tena. Mtu yeyote anayejua msimbo wako anaweza kujaribu kukupigia YAP ikiwa wazi — unaweza kukataa wakati wowote.",
    privacyP3: "Bendera ya nchi na lugha anayoona mshirika wako ni ulizochagua mwenyewe — hatutambui wala kushiriki mahali ulipo hasa. Hata hivyo, huachi bila alama kabisa: mtoa huduma wetu wa upangishaji, mtandao wako, na relay yoyote ya TURN tunayotumia inaweza kuchakata anwani za IP na metadata ya muunganisho, kama tovuti yoyote. Simu ikiunganishwa moja kwa moja (peer-to-peer), kifaa cha mtu mwingine kinaweza kuona anwani yako ya IP. Tunapunguza tunachokusanya na hatuzi data kamwe.",
    termsBody: "YAP ni kwa watu wazima tu (18+). Unaunganishwa na wageni kwa nasibu; hatuwezi kudhibiti wanachosema. Usishiriki taarifa binafsi. Unyanyasaji, vitisho, spam, ulaghai na maudhui haramu yamepigwa marufuku na yanaweza kusababisha kuzuiwa kwenye huduma. Tumia Ruka, Maliza na Ripoti wakati wowote unapohitaji. Huduma hutolewa kama ilivyo, bila dhamana.",
    close: "Funga",
    rateThanks: "Asante kwa maoni yako.",
    statDuration: "Muda",
    statCountry: "Nchi",
    statLanguage: "Lugha",
    addFriend: "＋ Ongeza kama rafiki", addFriendLabel: "Ongeza kama rafiki",
    friendAdded: "✓ Rafiki ameongezwa", friendAddedLabel: "Rafiki ameongezwa", invalidFriendCode: "Msimbo huo hauonekani sahihi. Tumia muundo wa YAP-XXXX.",
    accept: "Kubali",
    decline: "Kataa",
    inviteCalling: "{code} anakupigia…",
    friendOffline: "Rafiki yako hayuko mtandaoni sasa. Anahitaji kufungua YAP ili kupokea simu yako.",
    friendBusy: "Rafiki yako ana shughuli sasa. Jaribu tena baada ya muda mfupi.",
    friendDeclined: "Rafiki yako amekataa simu.",
    linkCopied: "Kiungo kimenakiliwa: ",
    noFriends: "Hakuna marafiki bado. Ongea kwa zaidi ya dakika moja ili kuongeza mmoja.",
    callBtn: "Piga",
    remove: "Ondoa",
    callingFriend: "Inampigia rafiki yako…",
    you: "Wewe",
    endedTitle: "Simu Imeisha",
    endedSub: "Asante kwa kuongea. Uko tayari kukutana na mtu mpya?",
    regions: { "global": "🌍 Duniani kote", "asia": "Asia", "europe": "Ulaya", "north-america": "Amerika Kaskazini", "south-america": "Amerika Kusini", "africa": "Afrika", "oceania": "Oceania", "middle-east": "Mashariki ya Kati" },
    interests: { music: "🎵 Muziki", gaming: "🎮 Michezo", movies: "🎬 Filamu", sports: "⚽ Michezo ya riadha", tech: "💻 Teknolojia", travel: "✈️ Kusafiri", food: "🍜 Chakula", books: "📚 Vitabu", crypto: "🪙 Crypto", life: "💬 Maisha" },
    feedbackBtn: "💬 Maoni",
    feedbackLabel: "Maoni",
    feedbackNote: "Mapendekezo, malalamiko au hitilafu — bila jina, bila kuingia. Usiandike taarifa binafsi.",
    fbSuggestion: "💡 Pendekezo",
    fbSuggestionLabel: "Pendekezo",
    fbComplaint: "😤 Malalamiko",
    fbComplaintLabel: "Malalamiko",
    fbBug: "🐞 Hitilafu",
    fbBugLabel: "Hitilafu",
    fbReport: "🚨 Ripoti",
    fbReportLabel: "Ripoti",
    feedbackPlaceholder: "Andika hapa…",
    feedbackWriteFirst: "Andika kitu kwanza.",
    feedbackSending: "Inatuma…",
    feedbackSent: "✅ Imetumwa, asante!",
    feedbackFailed: "⚠️ Bado haijatumwa, jaribu tena baadaye.",
    privacyP5: "Maoni ni ya hiari. Ukituma, ujumbe wako hufikishwa kwa timu ya YAP kupitia Telegram au huhifadhiwa kwa muda kwenye seva ya YAP hadi tuusome kisha tuufute (pia huisha muda wake kiotomatiki). Usiandike taarifa binafsi; hatuambatanishi maudhui ya simu au gumzo. Tunahesabu matumizi ya jumla yasiyotambulisha (ziara, kuanza, simu zilizounganishwa, muda wa wastani, nchi uliyojichagulia) kwenye kumbukumbu ya seva ili kuboresha YAP; hakuna utambulisho wala IP ghafi inayohifadhiwa katika takwimu hizi.",
  },
  tr: {
    skipToContent: "İçeriğe geç",
    pageTitle: "YAP — Bir yabancıyla konuş | Ücretsiz anonim rastgele sesli sohbet",
    metaDescription: "Rastgele bir yabancıyla sesli konuş, ücretsiz ve anonim. Kayıt yok, hesap yok, profil yok, kamera yok, kayıt yok, indirme yok. 25 dil. 18+. Ses şifreli.",
    darkTheme: "Koyu tema",
    liveCaptions: "Canlı altyazı",
    goodCall: "İyi görüşme", badCall: "Kötü görüşme",
    sendReaction: "Tepki gönder",
    primaryNav: "Ana",
    footerNav: "Alt bilgi",
    footerMoreNav: "YAP hakkında daha fazla",
    menuNav: "Menü",
    callControls: "Arama kontrolleri",
    icebreakersLabel: "Sohbet başlatıcılar",
    reactionsLabel: "Altyazı ve tepkiler",
    chatLabel: "Sohbet mesajı",
    partnerTyping: "Karşı taraf yazıyor",
    partnerReaction: "Karşı taraf tepki verdi",
    connectionPing: "Bağlantı pingi {ms} milisaniye", connectionUnknown: "Bağlantı kalitesi bilinmiyor",
    renameFriend: "{code} adını değiştir", saveName: "Kaydet",
    helloBtn: "👋 Merhaba",
    helloBtnLabel: "Merhaba",
    fromWhereBtn: "🌍 Nerelisin?",
    fromWhereBtnLabel: "Nerelisin?",
    hobbiesBtn: "🎉 Hobilerin neler?",
    hobbiesBtnLabel: "Hobilerin neler?",
    topicBtn: "🎲 Konu",
    topicBtnLabel: "Konu",
    wyrBtn: "🃏 Hangisini tercih edersin?",
    wyrBtnLabel: "Hangisini tercih edersin?",
    partnerVolume: "🔊 Karşı tarafın sesi", partnerVolumeLabel: "Karşı tarafın sesi",
    micTestLabel: "🎙️ Mikrofon testi", micTestText: "Mikrofon testi",
    testMic: "Mikrofonu test et",
    stopTest: "Testi durdur",
    micBlocked: "Mikrofon engellendi",
    installApp: "📲 YAP uygulamasını yükle", installAppLabel: "YAP uygulamasını yükle",
    statsLine: "🎙️ {calls} arama · {mins} dk konuşma · {countries} ülkeyle tanıştın",
    tip1: "İpucu: aynı şeyleri seven insanlarla tanışmak için ilgi alanları seç.",
    tip2: "İpucu: YAP önce dil, bölge ve ortak ilgi alanlarına göre eşleştirir.",
    tip3: "İpucu: sessizlik olursa isteğe bağlı sohbet ve tepkiler yardımcı olur.",
    tip4: "İpucu: birini arkadaş eklemek için 1 dakika konuş.",
    tip5: "İpucu: sessizlik olunca 🎲 Konu buzu kırar.",
    ccHint: "🎙 Canlı altyazı açık — altyazı burada görünecek",
    ccUnsupported: "🎙 Canlı altyazı bu tarayıcıda desteklenmiyor — Chrome veya Edge'i deneyin",
 privacyP4: "Otomatik çeviri ve canlı altyazılar isteğe bağlı yardımcılar: sohbet ve altyazı metni bir çeviri hizmetine gönderilebilir ve tarayıcın altyazı oluşturmak için yerleşik konuşma tanımasını kullanabilir. Altyazıları istediğin zaman CC düğmesiyle kapat. Konuşma dökümlerini saklamıyoruz.",
    consent: "Başla'ya dokunarak 18+ olduğunu ve", terms: "Şartlarımızı", and: "ve", privacy: "Gizlilik Politikamızı kabul ettiğini onaylarsın",
    online: "çevrimiçi", offline: 'çevrimdışı',
    eyebrow: "İki yabancı. Tek ses. Kimlik yok.",
    title: "BİR YABANCIYLA<br />KONUŞ.",
    sub: "Siteyi aç. Dil ve ilgi alanlarına göre eşleş. Konuşmaya başla.<br />Hesap yok. Profil yok. Kamera yok. Kayıt yok.",
    heroTrust: 'Ücretsiz. Anonim. Kayıt yok. Kamera yok. Ses kaydı yok. Ses şifreli. İndirme yok. 25 dil. Sadece 18+. Sadece sesin.',
    captionTitle: "Farklı ülke. Aynı dil. <span class=\"accent\">Aynı sohbet.</span>",
    captionSub: "YAP önce dil, bölge ve ortak ilgi alanlarına göre eşleştirir — sohbet, ikinizin de anladığı bir dille başlar.",
    footerAnonLink: "Yabancılarla anonim sesli sohbet", footerHowLink: "YAP, gizlilik ve güvenlik nasıl çalışır",
    menuHowTitle: "YAP <span class=\"accent\">nasıl çalışır</span>", menuSafetyTitle: "Anonim, <span class=\"accent\">çıkış senin elinde.</span>",
    howStep1Title: "1. YAP'ı aç", howStep1Desc: "Kayıt, e-posta, telefon numarası veya profil yok. Ücretsiz, doğrudan tarayıcında — indirilecek bir şey yok. Telefonda veya bilgisayarda çalışır.", howStep2Title: "2. Konuşmaya Başla'ya bas", howStep2Desc: "Mikrofonuna izin ver. Kameran asla istenmez. Seni şu anda çevrimiçi olan bir yabancıyla eşleştiriyoruz — önce dil, bölge ve ortak ilgi alanlarına göre, sonra sonsuza kadar beklememen için daha geniş. Ses, videodan çok daha az veri kullanır; sıradan Wi-Fi veya mobil veri yeterlidir — ancak zayıf sinyal sesi kesintiye uğratabilir. Mikrofonunuz yalnızca Başla'ya bastıktan sonra istenir — asla yalnızca bu sayfayı açtığınız için değil. Başlamadan önce bildirimlerini sessize al — uyarı sesleri yabancıya da gider ve görüşmeyi bölebilir.", howStep3Title: "3. Sadece konuş", howStep3Desc: "Önce ses; isteğe bağlı sohbet, tepkiler ve buz kırıcı konularla. İstediğin zaman atla, bitir veya bildir. Kulaklık, yankıyı önlemeye yardımcı olur ve yakındakilerin karşındakini duymasını engeller. Sakin bir yer, sesinin net duyulmasına yardımcı olur. Arka plandaki sesler ve gürültüler, paylaşmak istediğinden fazlasını ele verebilir. Sessize almak, karar vermeden önce düşünmek için bir an kazandırır. Nerede yaşadığın sorulursa ne kadar belirsiz cevap vereceğine önceden karar ver — ülke ya da bölge yeterli. Bağlandığında merhaba de — sessiz kalmak atlanmanın en hızlı yoludur. Dinlerken sesli tepki ver — karşındaki başını salladığını göremez, bu yüzden kısa bir 'gerçekten mi?' sohbeti canlı tutar. Gecikme yüzünden ikiniz de aynı anda konuşmaya başlarsanız durup «buyur, sen devam et» deyin — sırayla konuşmak birbirinin sesini bastırmaktan iyidir. Açık uçlu sorular sor — 'nasıl bir şeydi?' evet-hayırdan iyidir — ve kendin de cevapla, böylece röportaj değil karşılıklı sohbet olur. Karşındakinin enerjisine uy: şaka yapıyorsa sen de şaka yap, gerçek bir şey anlatıyorsa yavaşla. Çevrendeki gürültü yüzünden sessize aldıysan, cevap vermeden önce sesi aç — sessizken konuşmak kaybolmuşsun gibi duyulur. Dil engeli varsa yavaşla ve kısa cümleler kur — basit kelimeler hızlı konuşmaktan daha iyi ulaşır. Yabancıyı arkadaşların dinlesin diye hoparlöre alma, izin vermeden yüksek müzik veya TV ile sesini bastırma. Güzel bir sohbetin bitmesi gerektiğinde, Bitir'e dokunmadan önce kısa bir 'konuşmak güzeldi, kendine iyi bak' demek, cümlenin ortasında kaybolmaktan çok daha iyidir — ama bir şeyler ters geliyorsa öylece ayrıl; veda borçlu değilsin. Flörtle veya cinsel yorumlarla başlama — atlanmanın ve şikayet edilmenin en hızlı yolu budur. Birkaç saniyelik sessizlik de normaldir — karşı taraf muhtemelen düşünüyordur, sıkılmıyordur; her duraklamayı doldurmak için acele etme. Yakınınızdaki insanların gerçek adınızı söylemeyeceği bir yer de seçin — yabancı bunu da duyar.",
    howDiff: "YAP neden farklı: takipçi yok, beğeni yok, gösterilecek profil yok. İki yabancı, tek ses, kimlik yok — ve temel aramalar ücretsiz kalır, asla tokenle kilitlenmez. <a href=\"/about\">YAP, gizlilik ve güvenliğin nasıl çalıştığını oku</a>.", howOmegle: "Video yerine ses için yapılmış bir Omegle alternatifi mi arıyorsun? YAP, <a href=\"/anonymous-voice-chat\">anonim rastgele sesli sohbet</a>tir: profil, kamera veya kayıt olmadan dünya çapında yabancılarla konuş.", howHonest: "Dürüstçe: aramalar kaydedilmez ve sohbet saklanmaz, ama hiçbir site izsiz değildir. Barındırma, ağ ve TURN sağlayıcıları IP ve bağlantı meta verilerini işleyebilir, doğrudan eşler arası arama IP'ni diğer cihaza gösterebilir.",
    safety1Title: "Tek dokunuşla çık", safety1Desc: "Birini bildirmek için Atla veya Bitir’den önce Bildir’e dokun — bildirmek aramayı da bitirir. Açıklama gerekmeden her aramayı anında atla veya bitir. Kaba ya da uygunsuz kişileri bildir; tekrar edenler sınırlanır. Biri 18 yaşından küçük görünüyorsa ayrıl ve bildir. Gerçekten tehdit altında hissedersen yerel yetkililere başvur. Bir arama tuhaf gelirse bu duyguya güven ve ayrıl — kanıta ihtiyacın yok. Şikâyet ettiğin kişiye bunu senin yaptığın söylenmez. Yorgun, sarhoş veya duygusal olarak kırılgansan zihnin berraklaşana kadar bekle; böyle anlarda gereğinden fazla paylaşmak ya da uyarı işaretini kaçırmak kolaydır. Bir yabancı sizi kayıtla tehdit ederse ödeme yapmayın ve başka bir şey göndermeyin — ayrılın, bildirin ve yerel makamlarla iletişime geçin. Bir arkadaşı kaldırmak onu yalnızca listenden siler — kodunu bilen herkes YAP açıkken hâlâ aramayı deneyebilir, bu yüzden konuşmak istemediğin herkesi reddet. Bir yabancı seni suçlu hissettirir ya da gidersen seni bildirmekle tehdit ederse, ona hiçbir şey borçlu değilsin — yine de ayrıl.", safety2Title: "Anonimliğini koru", safety2Desc: "Gerçek adını, adresini, şehrini veya mahalleni, okulunu, iş yerini, sosyal hesaplarını, şifrelerini veya para bilgilerini asla bir yabancıyla paylaşma. Asla para gönderme veya doğrulama kodlarını paylaşma. Biri seni başka bir uygulamaya geçmeye zorlarsa ayrıl — bu bir uyarı işaretidir. Buradan biriyle yüz yüze buluşmak için sözleşme. Bir yabancının gönderdiği bağlantılara tıklama. Telefon numaranı ve e-postanı da kendine sakla. YAP, yabancının sohbette gönderdiği bağlantıları ve iletişim bilgilerini otomatik olarak gizler. Hediye kartı kodları ve kripto da paradır — hikâye ne kadar acil görünürse görünsün, bir yabancıya asla gönderme. Günlük rutininizi de gizli tutun: evden ne zaman çıktığınız, genellikle nereye gittiğiniz veya evde yalnız olup olmadığınız, kim olduğunuzu parça parça ortaya çıkarabilir. Kendini tanıtmak istersen yalnızca takma ad kullan — asla tam adını söyleme. Kendinin, odanın ya da herhangi bir belgenin fotoğrafını da gönderme — bir fotoğraf amaçladığından fazlasını açığa çıkarabilir ve geri alınamaz. Bir yabancı istedi diye asla uygulama kurma, ekranını paylaşma veya uzaktan erişim verme — hesaplar böyle ele geçirilir. Yine de buradan biriyle buluşursan asla yalnız gitme — kalabalık bir kamusal alan seç ve bir arkadaşına nerede olacağını söyle. Bir yabancı, konuşmalarınızı yakınlarınızdan gizli tutmanızı isterse bu bir uyarı işaretidir — ayrılın. Yakınındaki insanlar da seni ele verebilir — biri gerçek adınla seslenebilecekse başlamadan önce daha sessiz bir yere geç. Klavye önerilerine de dikkat et — tek dokunuş e-postanı veya adresini sohbete ekleyebilir, göndermeden önce bir göz at.", safety3Title: "Sadece ses, sadece 18+", safety3Desc: "Kamera yok, kayıt yok ve arama içi sohbet saklanmaz. YAP sadece yetişkinler içindir, sohbet dostane görünse bile dikkatli ol. Kimsenin yaşını doğrulayamayız. Bir yabancı yine de başka bir cihazla kayıt yapabilir, bu yüzden saklanmasını istemediğin bir şeyi söyleme. Bir yabancı istedi diye cümleleri veya sayıları yüksek sesle okuma — sesinin kısa bir kaydı bile kopyalanabilir. Yalnızca gerçek senin cevaplayabileceğin bir aile sorusu belirle; böylece sesinle yapılan sahte acil durum araması hemen ortaya çıkar. Ve yabancıyı açık izni olmadan kendin kaydetme — birçok yerde bu sadece kabalık değil, yasa dışıdır. <a href=\"/about\">Dürüst gizlilik ve güvenlik ayrıntılarını oku</a>.",
    strangerLeftToast: "Karşı taraf ayrıldı. Yeni birini arıyoruz…", strangerLeftTitle: "Karşı taraf aramadan ayrıldı.", strangerLeftSub: "Sorun değil. Yeni biri bir dokunuş uzağında.",
    prefLanguage: "Dil",
    prefRegion: "Bölge",
    prefCountry: "Ülken",
    start: "KONUŞMAYA BAŞLA",
    finding: "BİRİ ARANIYOR…",
    cancel: "İPTAL",
    connected: "BAĞLANDI",
    skip: "GEÇ",
    endCall: "BİTİR",
    report: "BİLDİR",
    mute: "SESSİZ",
    unmute: "SESİ AÇ",
    hint: "Merhaba de. Nazik ol. İstediğinde geç.",
    connecting: "Bağlanıyor…",
    chatPlaceholder: "Mesaj yaz…",
    send: "GÖNDER",
    stranger: "Yabancı",
    settingsTitle: "Ayarlar",
    setMatch: "Eşleştirme", setAudio: "Ses",
    pickTitle: "İlgi alanlarını seç",
    done: "Tamam",
    faqTitle: "Sık sorulanlar",
    faq1q: "YAP ücretsiz mi?",
    faq1a: "Evet. Temel aramalar ücretsizdir — kart yok, ödeme yok — ve asla token gerektirmez. Aramada süre sınırı yok — ikiniz de istediğiniz kadar konuşun.",
    faq2q: "Hesap gerekli mi?",
    faq2a: "Hayır. Kayıt, e-posta, telefon, profil, kamera veya indirme yok. Siteyi aç ve konuş. Başladığında tarayıcın yalnızca mikrofonunu ister — bu izni tarayıcının site ayarlarından istediğin zaman geri alabilirsin.",
    faq3q: "Aramalar kaydediliyor mu?",
    faq3a: "Hayır. Kayıt yok, sohbet saklanmaz, geçmiş yok. Oturum verileri yalnızca bağlıyken sunucu belleğinde bulunur. Ses şifreli gider (WebRTC DTLS-SRTP), bu yüzden aradaki ağlar dinleyemez. YAP, karşı tarafın başka bir cihazla kayıt yapmasını engelleyemez; bu yüzden saklanmasını istemediğiniz bir şey söylemeyin.",
    faq4q: "Diğer kişi ne görür?",
    faq4a: "Sadece bayrağın, dilin ve seçtiğin ilgi alanları — asla adın veya tam konumun. Bir dakikadan uzun konuşursan isteğe bağlı arkadaş kodun paylaşılır. Her site gibi barındırma ve ağ sağlayıcıları IP adreslerini işleyebilir; Gizlilik Politikamız bunu dürüstçe açıklar. Ama sesini duyuyorlar — aksanın ve arka plan sesleri istediğinden fazlasını açığa çıkarabilir, bu yüzden seni tanıtabilecek ayrıntılardan kaçın.",
    faq5q: "Kiminle eşleşeceğim?",
    faq5a: "Çevrimiçi rastgele bir yabancı. Önce dil, bölge ve ortak ilgi alanları, sonra genişletiriz. Henüz kimse çevrimiçi değilse sırada kalırsın ve biri geldiğinde hemen bağlanırsın — istediğin an iptal edebilirsin. Bir görüşme bittikten sonra aynı kişiyle hemen tekrar eşleştirilmezsin. YAP, olduğundan daha kalabalık görünmek için bot veya sahte çevrimiçi sayıları kullanmaz.",
    faq6q: "Biri kaba olursa?",
    faq6a: "Atla veya Bitir’den önce Bildir’e dokun — bildirmek aramayı da bitirir ve tekrar edenler kısıtlanır. Açıklama gerekmeden anında atlayabilir veya bitirebilirsin de. YAP yalnızca yetişkinler içindir (18+). Kişisel bilgilerini asla paylaşma. Asla para gönderme veya doğrulama kodlarını paylaşma. Şikâyet ettiğin kişiye bunu senin yaptığın söylenmez. Arama bittiğinde o yabancının seninle yeniden iletişim kurmasının hiçbir yolu yoktur — ikiniz de birbirinizi arkadaş olarak eklemeyi seçmediyseniz.",
    appearance: "Görünüm",
    soundLabel: "Bağlantıda ses",
    friendsLabel: "Arkadaşlar",
    interestsLabel: "İlgi alanları — benzer zevkleri olanlarla tanış",
    findAnother: "BAŞKASINI BUL",
    backHome: "Ana sayfaya dön",
    rateQ: "Arama nasıldı?",
    prefsNote: "Karşındaki kişi yalnızca ülke bayrağını ve dilini görür — tam konumunu asla görmez.",
    free: "Ücretsiz",
    noSignup: "Kayıt yok",
    voiceOnly: "Ses + sohbet",
    noHistory: "Geçmiş yok",
    chatNote: "Arama bitince sohbet kaybolur. Hiçbir şey saklanmaz.",
    chatEmpty: "Sohbetten de merhaba de 👋",
    privacyShort: "Gizlilik",
    termsShort: "Şartlar",
    scopeStrict: "{region} içinde {lang} konuşanlar aranıyor…",
    scopeGlobal: "Dünya çapında {lang} konuşanlar aranıyor…",
    scopeAny: "Arama her dile genişletiliyor…",
    micError: "Konuşmak için mikrofon erişimi gerekli. Lütfen izin ver ve tekrar dene. Daha önce engellediysen, tarayıcının site ayarlarından mikrofonu aç ve sayfayı yenile. YAP'ı Instagram veya TikTok gibi başka bir uygulamanın içinde açtıysan, globalyap.live adresini normal tarayıcında aç — uygulama içi tarayıcılar mikrofonu sık sık engeller.",
    rateLimited: "Biraz yavaşla — bir dakika sonra tekrar dene.",
    cooldown: "Birden fazla bildirim sonrası geçici olarak duraklatıldın. Lütfen daha sonra tekrar dene.",
    disconnected: "Bağlantı koptu. Lütfen tekrar dene.",
    reported: "Bildirdiğin için teşekkürler. O arama sona erdi.",
    hiccup: "Bağlantı takıldı — onları duyamıyorsan Geç'i dene.",
    footerTag: "YAP · diğer taraftaki kişiye nazik ol.",
    footerAbout: "YAP, gerçek yabancılarla ücretsiz anonim sesli sohbettir. Hesap yok, profil yok, kamera yok, kayıt yok. Sadece konuş.",
    shareYAP: "YAP'ı paylaş", shareInvite: "Daveti paylaş", shareTitle: "YAP — Bir Yabancıyla Konuş", shareText: "İki yabancı. Tek ses. Kimlik yok. Sadece konuş.", addMeOnYap: "Beni YAP'a ekle: {code}", aboutLink: "YAP Hakkında",
    termsOfUse: "Kullanım Şartları",
    pickNote: "Seni aynı şeyleri seven yabancılarla eşleştirmeye çalışacağız. En fazla beş tane seç.",
    dark: "🌙 Koyu",
    light: "☀️ Açık",
    soundOn: "🔔 Açık", soundOnLabel: "Açık",
    soundOff: "🔕 Kapalı", soundOffLabel: "Kapalı",
    yourCode: "Kodun:",
    copy: "Kopyala", copiedMsg: "Kopyalandı", copyFailedMsg: "Kopyalama başarısız",
    add: "Ekle",
    friendCodePlaceholder: "Arkadaş kodu, örn. YAP-8K2P",
    friendsNote: "Biriyle bir dakikadan uzun konuşursanız birbirinizi arkadaş olarak ekleyebilir, o kişi YAP'ı açtığında geri arayabilirsiniz. Kodun ve arkadaş listen yalnızca bu tarayıcıda kalır. Kodunu yalnızca aramasını istediğin kişilerle paylaş — kodu olan herkes, YAP açıkken seni aramayı deneyebilir.",
    reportTitle: "Bu yabancı bildirilsin mi?",
    reportBody: "Arama sona erecek. Kayıt veya döküm saklamıyoruz — bildirimin yalnızca tekrarlanan kötüye kullanımı sınırlamamıza yardımcı olur. Şikâyet ettiğin kişiye bunu senin yaptığın söylenmez.",
    reasonHarassment: "Taciz / kötüye kullanım",
    reasonSpam: "Spam / dolandırıcılık",
    reasonSexual: "İstenmeyen cinsel içerik",
    reasonOther: "Başka bir şey",
    keepTalking: "Konuşmaya devam et",
    privacyTitle: "Gizlilik, dürüstçe",
    privacyP1: "YAP adını, e-postanı, telefon numaranı veya profilini istemez. Aramalar kaydedilmez, arama içi sohbet saklanmaz ve arama geçmişi yoktur. Oturum verileri yalnızca bağlı olduğun sürece sunucu belleğinde bulunur ve arama bitince silinir. Ses şifreli gider (WebRTC DTLS-SRTP), bu yüzden aradaki ağlar dinleyemez.",
    privacyP2: "Arkadaşlar isteğe bağlıdır: arkadaş kodun ve arkadaş listen yalnızca kendi tarayıcında saklanır. Kodun, bir dakikadan uzun konuştuktan sonra karşı tarafla paylaşılır ve sunucu, bir arkadaşının seni geri arayabilmesi için YAP'ı açık tuttuğun sürece kodu yalnızca bellekte tutar. Kodunu bilen herkes, YAP açıkken seni aramayı deneyebilir — her zaman reddedebilirsin.",
    privacyP3: "Karşındaki kişinin gördüğü ülke bayrağı ve dil, senin kendin seçtiklerindir — hassas konumunu tespit etmeyiz veya paylaşmayız. Yine de hiç iz bırakmıyor değilsin: barındırma sağlayıcımız, ağın ve kullandığımız TURN aktarıcısı, her web sitesinde olduğu gibi IP adreslerini ve bağlantı meta verilerini işleyebilir. Bir arama doğrudan bağlanırsa (peer-to-peer), diğer kişinin cihazı IP adresini görebilir. Topladıklarımızı en aza indiririz ve verileri asla satmayız.",
    termsBody: "YAP yalnızca yetişkinler (18+) içindir. Yabancılarla rastgele eşleşirsin; ne söylediklerini kontrol edemeyiz. Kişisel bilgilerini paylaşma. Taciz, tehdit, spam, dolandırıcılık ve yasa dışı içerik yasaktır ve hizmetten engellenmene yol açabilir. Gerektiğinde Geç, Bitir ve Bildir'i kullan. Hizmet, garanti olmaksızın olduğu gibi sunulur.",
    close: "Kapat",
    rateThanks: "Geri bildirimin için teşekkürler.",
    statDuration: "Süre",
    statCountry: "Ülke",
    statLanguage: "Dil",
    addFriend: "＋ Arkadaş olarak ekle", addFriendLabel: "Arkadaş olarak ekle",
    friendAdded: "✓ Arkadaş eklendi", friendAddedLabel: "Arkadaş eklendi", invalidFriendCode: "O kod doğru görünmüyor. YAP-XXXX biçimini kullan.",
    accept: "Kabul et",
    decline: "Reddet",
    inviteCalling: "{code} seni arıyor…",
    friendOffline: "Arkadaşın şu anda çevrimiçi değil. Aramanı alması için YAP'ı açık tutması gerekir.",
    friendBusy: "Arkadaşın şu anda meşgul. Biraz sonra tekrar dene.",
    friendDeclined: "Arkadaşın aramayı reddetti.",
    linkCopied: "Bağlantı kopyalandı: ",
    noFriends: "Henüz arkadaş yok. Birini eklemek için bir dakikadan uzun konuş.",
    callBtn: "Ara",
    remove: "Kaldır",
    callingFriend: "Arkadaşın aranıyor…",
    you: "Sen",
    endedTitle: "Arama Sona Erdi",
    endedSub: "Sohbet için teşekkürler. Yeni biriyle tanışmaya hazır mısın?",
    regions: { "global": "🌍 Küresel", "asia": "Asya", "europe": "Avrupa", "north-america": "Kuzey Amerika", "south-america": "Güney Amerika", "africa": "Afrika", "oceania": "Okyanusya", "middle-east": "Orta Doğu" },
    interests: { music: "🎵 Müzik", gaming: "🎮 Oyun", movies: "🎬 Filmler", sports: "⚽ Spor", tech: "💻 Teknoloji", travel: "✈️ Seyahat", food: "🍜 Yemek", books: "📚 Kitaplar", crypto: "🪙 Kripto", life: "💬 Hayat" },
    feedbackBtn: "💬 Geri bildirim",
    feedbackLabel: "Geri bildirim",
    feedbackNote: "Öneri, şikayet veya hata bildirimi — anonim, giriş yok. Kişisel bilgi yazmayın.",
    fbSuggestion: "💡 Öneri",
    fbSuggestionLabel: "Öneri",
    fbComplaint: "😤 Şikayet",
    fbComplaintLabel: "Şikayet",
    fbBug: "🐞 Hata",
    fbBugLabel: "Hata",
    fbReport: "🚨 Bildirim",
    fbReportLabel: "Bildirim",
    feedbackPlaceholder: "Buraya yazın…",
    feedbackWriteFirst: "Önce bir şey yazın.",
    feedbackSending: "Gönderiliyor…",
    feedbackSent: "✅ Gönderildi, teşekkürler!",
    feedbackFailed: "⚠️ Henüz gönderilemedi, sonra tekrar deneyin.",
    privacyP5: "Geri bildirim isteğe bağlıdır. Gönderirseniz mesajınız Telegram üzerinden YAP ekibine iletilir veya biz okuyup silene kadar YAP sunucusunda geçici olarak saklanır (kendiliğinden de sona erer). Kişisel bilgi yazmayın; arama veya sohbet içeriği eklenmez. YAP'yi iyileştirmek için anonim toplu kullanımı (ziyaretler, başlatmalar, bağlanan aramalar, ortalama süre, kendi seçtiğiniz ülke) sunucu belleğinde sayarız; bu istatistiklerde kimlik veya ham IP saklanmaz.",
  },
  uk: {
    skipToContent: "Перейти до вмісту",
    pageTitle: "YAP — Поговори з незнайомцем | Безкоштовний анонімний випадковий голосовий чат",
    metaDescription: "Поговори голосом із випадковим незнайомцем — безкоштовно й анонімно. Без реєстрації, акаунта, профілю, камери, запису та завантаження. 25 мов. 18+. Голос зашифровано.",
    darkTheme: "Темна тема",
    liveCaptions: "Живі субтитри",
    goodCall: "Хороший дзвінок", badCall: "Поганий дзвінок",
    sendReaction: "Надіслати реакцію",
    primaryNav: "Основна",
    footerNav: "Підвал",
    footerMoreNav: "Більше про YAP",
    menuNav: "Меню",
    callControls: "Елементи керування дзвінком",
    icebreakersLabel: "Теми для початку розмови",
    reactionsLabel: "Субтитри та реакції",
    chatLabel: "Повідомлення чату",
    partnerTyping: "Співрозмовник друкує",
    partnerReaction: "Співрозмовник відреагував",
    connectionPing: "Пінг з'єднання {ms} мілісекунд", connectionUnknown: "Якість з'єднання невідома",
    renameFriend: "Перейменувати {code}", saveName: "Зберегти",
    helloBtn: "👋 Привіт",
    helloBtnLabel: "Привіт",
    fromWhereBtn: "🌍 Звідки ти?",
    fromWhereBtnLabel: "Звідки ти?",
    hobbiesBtn: "🎉 Хобі?",
    hobbiesBtnLabel: "Хобі?",
    topicBtn: "🎲 Тема",
    topicBtnLabel: "Тема",
    wyrBtn: "🃏 Що обереш?",
    wyrBtnLabel: "Що обереш?",
    partnerVolume: "🔊 Гучність співрозмовника", partnerVolumeLabel: "Гучність співрозмовника",
    micTestLabel: "🎙️ Перевірка мікрофона", micTestText: "Перевірка мікрофона",
    testMic: "Перевірити мікрофон",
    stopTest: "Зупинити перевірку",
    micBlocked: "Мікрофон заблоковано",
    installApp: "📲 Встановити застосунок YAP", installAppLabel: "Встановити застосунок YAP",
    statsLine: "🎙️ Дзвінків: {calls} · хвилин розмови: {mins} · країн зустріто: {countries}",
    tip1: "Порада: обери інтереси, щоб зустрічати людей із тими самими вподобаннями.",
    tip2: "Порада: YAP спочатку підбирає за мовою, регіоном і спільними інтересами.",
    tip3: "Порада: необов’язковий чат і реакції допоможуть, коли стане тихо.",
    tip4: "Порада: поговори 1 хвилину, щоб додати людину в друзі.",
    tip5: "Порада: 🎲 Тема розрядить тишу.",
    ccHint: "🎙 Субтитри увімкнено — субтитри з'являться тут",
    ccUnsupported: "🎙 Субтитри не підтримуються в цьому браузері — спробуйте Chrome або Edge",
 privacyP4: "Автопереклад і живі субтитри — необов'язкові помічники: текст чату й субтитрів може надсилатися до служби перекладу, а твій браузер може використовувати вбудоване розпізнавання мовлення для створення субтитрів. Вимкни субтитри будь-коли кнопкою CC. Ми не зберігаємо розшифровки.",
    consent: "Натискаючи «Почати», ти підтверджуєш, що тобі 18+, і погоджуєшся з", terms: "Умовами", and: "та", privacy: "Політикою конфіденційності",
    online: "онлайн", offline: 'офлайн',
    eyebrow: "Двоє незнайомців. Один голос. Без особистості.",
    title: "ПОГОВОРИ З<br />НЕЗНАЙОМЦЕМ.",
    sub: "Відкрий сайт. Підбір за мовою та інтересами. Почни говорити.<br />Без акаунта. Без профілю. Без камери. Без запису.",
    heroTrust: 'Безкоштовно. Анонімно. Без реєстрації. Без камери. Без запису. Голос зашифровано. Без завантажень. 25 мов. Лише 18+. Лише твій голос.',
    captionTitle: "Різні країни. Одна мова. <span class=\"accent\">Одна розмова.</span>",
    captionSub: "YAP спочатку підбирає за мовою, регіоном і спільними інтересами — розмова починається мовою, зрозумілою обом.",
    footerAnonLink: "Анонімний голосовий чат із незнайомцями", footerHowLink: "Як працюють YAP, приватність і безпека",
    menuHowTitle: "Як <span class=\"accent\">працює YAP</span>", menuSafetyTitle: "Анонімно, <span class=\"accent\">вихід у твоїх руках.</span>",
    howStep1Title: "1. Відкрийте YAP", howStep1Desc: "Без реєстрації, пошти, номера телефону та профілю. Безкоштовно, просто у браузері — нічого завантажувати не треба. Працює на телефоні й комп’ютері.", howStep2Title: "2. Натисніть «Почати розмову»", howStep2Desc: "Дозвольте мікрофон. Доступ до камери ніколи не запитується. Ми підберемо незнайомця, який зараз онлайн, — спочатку за мовою, регіоном і спільними інтересами, потім ширше, щоб не чекати вічно. Голос витрачає набагато менше трафіку, ніж відео, тож звичайного Wi-Fi чи мобільного інтернету достатньо — але слабкий сигнал може переривати звук. Доступ до мікрофона запитується лише після натискання «Почати» — ніколи просто за відкриття цієї сторінки. Вимкніть сповіщення перед початком — звуки сповіщень чує співрозмовник, і вони можуть переривати розмову.", howStep3Title: "3. Просто говоріть", howStep3Desc: "Голос насамперед, плюс необов'язковий чат, реакції та айсбрейкери. Пропускайте, завершуйте або скаржтеся будь-коли. Навушники допомагають уникнути відлуння і не дають людям поруч почути співрозмовника. Тихе місце допоможе вашому голосу звучати чіткіше. Голоси й звуки навколо можуть видати більше, ніж ви хотіли розповісти. Вимкнення мікрофона дає хвилину подумати, перш ніж вирішувати. Заздалегідь виріши, наскільки розпливчасто відповідатимеш, якщо спитають, де ти живеш, — країни чи регіону цілком досить. Привітайся після підключення — мовчання найшвидше призводить до пропуску. Реагуйте вголос, коли слухаєте, — співрозмовник не бачить, як ви киваєте, тож коротке «справді?» підтримує розмову. Якщо через затримку ви почали говорити одночасно, зупиніться і скажіть «будь ласка, продовжуй» — говорити по черзі краще, ніж перебивати одне одного. Став відкриті питання — «і як це було?» краще, ніж так-або-ні, — і сам теж відповідай на них, щоб це був обмін, а не інтерв'ю. Підлаштовуйся під співрозмовника: на жарт відповідай жартом, а якщо він розповідає щось справжнє — сповільнись. Якщо ти вимкнув мікрофон через шум навколо, увімкни його перед відповіддю — відповідь із вимкненим мікрофоном звучить так, ніби ти зник. Якщо є мовний бар'єр, говоріть повільніше й короткими реченнями — прості слова доходять краще, ніж швидка мова. Не вмикайте незнайомця на гучний зв'язок, щоб слухали друзі, і не заглушайте його гучною музикою чи телевізором без дозволу. Коли хорошу розмову треба завершувати, коротке «було приємно поспілкуватися, бережи себе» перед натисканням «Завершити» краще, ніж зникнути на півслові, — але якщо щось не так, просто йди: ти нікому не винен прощання. Не починай із флірту чи сексуальних коментарів — це найшвидший спосіб, щоб тебе пропустили й на тебе поскаржилися. Кілька секунд тиші — це теж нормально: співрозмовник, імовірно, думає, а не нудьгує, тож не поспішайте заповнювати кожну паузу. Також оберіть місце, де люди поруч не називатимуть ваше справжнє ім’я, — незнайомець це теж почує.",
    howDiff: "Чим YAP відрізняється: жодних підписників, лайків і профілю напоказ. Двоє незнайомців, один голос, жодної особистості — а базові дзвінки безкоштовні й ніколи не закриті токеном. <a href=\"/about\">Читати, як працюють YAP, приватність і безпека</a>.", howOmegle: "Шукаєте альтернативу Omegle, створену для голосу, а не відео? YAP — це <a href=\"/anonymous-voice-chat\">анонімний випадковий голосовий чат</a>: говоріть із незнайомцями по всьому світу без профілю, камери й реєстрації.", howHonest: "Чесно: дзвінки не записуються, а чат не зберігається, але жоден сайт не буває без слідів. Хостинг, мережа й провайдери TURN можуть обробляти IP і метадані з’єднання, а прямий дзвінок peer-to-peer може показати ваш IP іншому пристрою.",
    safety1Title: "Вийти одним дотиком", safety1Desc: "Щоб поскаржитися, натисніть «Скарга» до «Пропустити» або завершення — скарга теж завершує дзвінок. Пропускайте або завершуйте будь-який дзвінок миттєво, без пояснень. Скаржтеся на грубих або недоречних людей; повторних порушників обмежують. Якщо співрозмовник здається молодшим за 18 років, вийдіть і поскаржтеся на нього. Якщо відчуєте справжню загрозу, зверніться до місцевих органів влади. Якщо дзвінок здається дивним, довіртеся цьому відчуттю і йдіть — докази не потрібні. Людині, на яку ви поскаржилися, не повідомляють, що це були ви. Якщо ви втомлені, п'яні або емоційно вразливі, зачекайте, доки думки проясняться, — так легше сказати зайве або пропустити тривожний знак. Якщо незнайомець погрожує вам записом, не платіть і не надсилайте нічого ще — вийдіть, поскаржтеся та зверніться до місцевої влади. Видалення друга прибирає його лише з вашого списку — будь-хто, хто знає ваш код, все ще може спробувати зателефонувати, поки YAP відкрито, тож відхиляйте тих, з ким не хочете говорити. Якщо незнайомець викликає у вас почуття провини або погрожує поскаржитися, якщо ви підете, ви йому нічого не винні — ідіть усе одно.", safety2Title: "Зберігайте свою анонімність", safety2Desc: "Ніколи не повідомляйте незнайомцю справжнє ім’я, адресу, місто чи район, школу, місце роботи, соцмережі, паролі чи грошові деталі. Ніколи не надсилайте гроші й не повідомляйте коди підтвердження. Якщо вас вмовляють перейти в інший застосунок, ідіть — це тривожний знак. Не домовляйтеся про особисту зустріч із людиною звідси. Не переходьте за посиланнями, які надсилає незнайомець. Номер телефону й електронну пошту теж тримайте при собі. YAP автоматично приховує посилання та контактні дані, які незнайомець надсилає в чаті. Коди подарункових карток і криптовалюта — теж гроші: ніколи не надсилайте їх незнайомцю, якою б терміновою не була історія. Тримайте в таємниці й свій розпорядок дня: коли виходите з дому, куди зазвичай ходите і чи ви самі вдома — із цих шматочків можна скласти, хто ви. Якщо хочете представитися, використовуйте лише прізвисько — ніколи не називайте повне імʼя. Не надсилайте також фото себе, своєї кімнати чи будь-яких документів — фото може видати більше, ніж ви хотіли, і його не можна повернути. Ніколи не встановлюйте застосунок, не діліться екраном і не давайте віддалений доступ на прохання незнайомця — так викрадають акаунти. Якщо ви все ж зустрінетеся з кимось звідси, ніколи не йдіть наодинці — оберіть людне громадське місце й скажіть другу, де будете. Якщо незнайомець просить тримати ваші розмови в таємниці від близьких, це тривожний знак — ідіть геть. Люди поруч теж можуть вас видати: якщо хтось може покликати вас справжнім ім'ям, перейдіть у тихіше місце перед початком. Слідкуйте й за підказками клавіатури: одне торкання може вставити вашу пошту або адресу в чат, тож перевіряйте перед надсиланням.", safety3Title: "Лише голос, лише 18+", safety3Desc: "Без камери, без запису, чат під час дзвінка не зберігається. YAP лише для дорослих, тож будьте обережні, навіть якщо розмова здається дружньою. Ми не можемо перевірити нічий вік. Незнайомець усе одно може записати розмову на інший пристрій, тож не кажіть того, що не хотіли б зберегти. Не читайте вголос речення чи числа лише тому, що про це просить незнайомець, — короткий фрагмент вашого голосу можна скопіювати. Домовтеся про сімейне питання, на яке відповість лише справжній ви, — тоді фальшивий тривожний дзвінок вашим голосом одразу розвалиться. І не записуйте незнайомця самі без його чіткого дозволу — у багатьох місцях це незаконно, а не просто неввічливо. <a href=\"/about\">Читати чесні деталі про приватність і безпеку</a>.",
    strangerLeftToast: "Співрозмовник пішов. Шукаємо когось нового…", strangerLeftTitle: "Співрозмовник залишив дзвінок.", strangerLeftSub: "Нічого страшного. Хтось новий — за один дотик.",
    prefLanguage: "Мова",
    prefRegion: "Регіон",
    prefCountry: "Твоя країна",
    start: "ПОЧАТИ РОЗМОВУ",
    finding: "ШУКАЄМО КОГОСЬ…",
    cancel: "СКАСУВАТИ",
    connected: "ПІДКЛЮЧЕНО",
    skip: "ПРОПУСТИТИ",
    endCall: "ЗАВЕРШИТИ",
    report: "СКАРГА",
    mute: "ВИМК. МІК",
    unmute: "УВІМК. МІК",
    hint: "Привітайся. Будь добрим. Пропускай будь-коли.",
    connecting: "Підключення…",
    chatPlaceholder: "Напиши повідомлення…",
    send: "НАДІСЛАТИ",
    stranger: "Незнайомець",
    settingsTitle: "Налаштування",
    setMatch: "Підбір", setAudio: "Аудіо",
    pickTitle: "Обери інтереси",
    done: "Готово",
    faqTitle: "Питання та відповіді",
    faq1q: "YAP безкоштовний?",
    faq1a: "Так. Базові дзвінки безкоштовні — без картки й оплати — й ніколи не потребуватимуть токенів. Обмеження часу дзвінка немає — спілкуйтеся стільки, скільки хочете обоє.",
    faq2q: "Потрібен акаунт?",
    faq2a: "Ні. Без реєстрації, пошти, телефону, профілю, камери та завантажень. Відкрий сайт і говори. При старті браузер попросить лише мікрофон — цей дозвіл можна будь-коли відкликати в налаштуваннях сайту в браузері.",
    faq3q: "Дзвінки записуються?",
    faq3a: "Ні. Без запису, чат не зберігається, історії немає. Дані сесії існують лише в пам'яті сервера, поки ви підключені. Голос передається зашифрованим (WebRTC DTLS-SRTP), тож мережі посередині не можуть підслухати. YAP не може завадити співрозмовнику записати розмову на інший пристрій, тож не кажіть того, що не хотіли б зберегти.",
    faq4q: "Що бачить співрозмовник?",
    faq4a: "Лише прапор, мову та обрані інтереси — ніколи ім’я чи точне місце. Якщо розмова триває понад хвилину, ділиться твій необов’язковий код друга. Як і будь-який сайт, хостинг і мережеві провайдери можуть обробляти IP-адреси; наша Політика конфіденційності чесно це пояснює. Але твій голос чутно: акцент і фонові звуки можуть видати більше, ніж ти хочеш, тож не згадуй деталей, за якими тебе можна впізнати.",
    faq5q: "З ким мене з’єднають?",
    faq5a: "З випадковим незнайомцем онлайн. Спочатку мова, регіон і спільні інтереси, потім ширше. Якщо ще нікого немає онлайн, ви залишаєтеся в черзі й під’єднаєтеся, щойно хтось з’явиться, — скасувати можна будь-коли. Одразу після завершення дзвінка вас не з’єднають знову з тією самою людиною. YAP не використовує ботів чи фальшиві цифри онлайну, щоб здаватися жвавішим, ніж є.",
    faq6q: "Якщо хтось грубий?",
    faq6a: "Натисніть «Скарга» до «Пропустити» або завершення — скарга теж завершує дзвінок, а порушників-рецидивістів обмежують. Можна також одразу пропустити або завершити, без пояснень. YAP лише для дорослих (18+). Ніколи не ділися особистою інформацією. Ніколи не надсилайте гроші й не повідомляйте коди підтвердження. Людині, на яку ви поскаржилися, не повідомляють, що це були ви. Коли дзвінок завершується, у цього незнайомця немає способу знову зв’язатися з вами — хіба що ви обоє вирішили додати одне одного в друзі.",
    appearance: "Вигляд",
    soundLabel: "Звук при підключенні",
    friendsLabel: "Друзі",
    interestsLabel: "Інтереси — зустрічай людей зі схожими смаками",
    findAnother: "ЗНАЙТИ ІНШОГО",
    backHome: "На головну",
    rateQ: "Як пройшов дзвінок?",
    prefsNote: "Співрозмовник бачить лише прапор твоєї країни та мову — ніколи твоє точне місцезнаходження.",
    free: "Безкоштовно",
    noSignup: "Без реєстрації",
    voiceOnly: "Голос + чат",
    noHistory: "Без історії",
    chatNote: "Чат зникає, коли дзвінок завершується. Нічого не зберігається.",
    chatEmpty: "Привітайся і в чаті 👋",
    privacyShort: "Конфіденційність",
    termsShort: "Умови",
    scopeStrict: "Шукаємо співрозмовників мовою {lang} у регіоні: {region}…",
    scopeGlobal: "Шукаємо співрозмовників мовою {lang} по всьому світу…",
    scopeAny: "Розширюємо пошук на будь-яку мову…",
    micError: "Щоб говорити, потрібен доступ до мікрофона. Дозволь його і спробуй ще раз. Якщо ти блокував його раніше, увімкни мікрофон у налаштуваннях сайту в браузері й перезавантаж сторінку. Якщо ти відкрив YAP всередині іншого застосунку, наприклад Instagram чи TikTok, відкрий globalyap.live у звичайному браузері — вбудовані браузери часто блокують мікрофон.",
    rateLimited: "Трохи повільніше — спробуй ще раз за хвилину.",
    cooldown: "Тебе тимчасово поставили на паузу після кількох скарг. Спробуй пізніше.",
    disconnected: "З’єднання втрачено. Спробуй ще раз.",
    reported: "Дякуємо за скаргу. Цей дзвінок завершено.",
    hiccup: "Збій з’єднання — спробуй «Пропустити», якщо не чуєш співрозмовника.",
    footerTag: "YAP · будь добрим до людини на іншому кінці.",
    footerAbout: "YAP — безкоштовний анонімний голосовий чат зі справжніми незнайомцями. Без акаунта, без профілю, без камери, без запису. Просто говори.",
    shareYAP: "Поділитися YAP", shareInvite: "Поділитися запрошенням", shareTitle: "YAP — поговори з незнайомцем", shareText: "Двоє незнайомців. Один голос. Без особистості. Просто поговори.", addMeOnYap: "Додай мене в YAP: {code}", aboutLink: "Про YAP",
    termsOfUse: "Умови використання",
    pickNote: "Ми спробуємо з’єднати тебе з незнайомцями, яким подобається те саме, що й тобі. Обери до п’яти.",
    dark: "🌙 Темна",
    light: "☀️ Світла",
    soundOn: "🔔 Увімк.", soundOnLabel: "Увімк.",
    soundOff: "🔕 Вимк.", soundOffLabel: "Вимк.",
    yourCode: "Твій код:",
    copy: "Копіювати", copiedMsg: "Скопійовано", copyFailedMsg: "Не вдалося скопіювати",
    add: "Додати",
    friendCodePlaceholder: "Код друга, напр. YAP-8K2P",
    friendsNote: "Поговори з кимось понад хвилину — і ви зможете додати одне одного в друзі, а потім передзвонюватися, коли у друга відкритий YAP. Твій код і список друзів зберігаються лише в цьому браузері. Ділися кодом лише з тими, від кого хочеш отримувати дзвінки, — будь-хто, у кого він є, може спробувати зателефонувати тобі, поки YAP відкритий.",
    reportTitle: "Поскаржитися на цього незнайомця?",
    reportBody: "Дзвінок завершиться. Ми не зберігаємо записи чи розшифровки — твоя скарга лише допомагає нам обмежувати повторні порушення. Людині, на яку ви поскаржилися, не повідомляють, що це були ви.",
    reasonHarassment: "Цькування / образи",
    reasonSpam: "Спам / шахрайство",
    reasonSexual: "Небажаний сексуальний контент",
    reasonOther: "Щось інше",
    keepTalking: "Продовжити розмову",
    privacyTitle: "Конфіденційність, чесно",
    privacyP1: "YAP не запитує твоє ім’я, пошту, номер телефону чи профіль. Дзвінки не записуються, чат під час дзвінка не зберігається, історії дзвінків немає. Дані сесії існують лише в пам’яті сервера, поки ти підключений, і видаляються, коли дзвінок завершується. Голос передається зашифрованим (WebRTC DTLS-SRTP), тож мережі посередині не можуть підслухати.",
    privacyP2: "Друзі — за бажанням: твій код друга і список друзів зберігаються лише у твоєму власному браузері. Твій код показується співрозмовнику лише після того, як ви поговорили понад хвилину, а сервер тримає його в пам’яті лише поки у тебе відкритий YAP, щоб друг міг тобі передзвонити. Будь-хто, хто знає твій код, може спробувати зателефонувати тобі, поки YAP відкритий, — ти завжди можеш відхилити дзвінок.",
    privacyP3: "Прапор країни та мова, які бачить співрозмовник, — ті, що ти обрав сам: ми не визначаємо і не передаємо твоє точне місцезнаходження. Водночас не можна сказати, що ти зовсім не залишаєш слідів: наш хостинг-провайдер, твоя мережа і будь-який TURN-ретранслятор, який ми використовуємо, можуть обробляти IP-адреси та метадані з’єднання, як і на будь-якому сайті. Якщо дзвінок з’єднується напряму (peer-to-peer), пристрій співрозмовника може бачити твою IP-адресу. Ми зводимо збір даних до мінімуму і ніколи не продаємо дані.",
    termsBody: "YAP — лише для дорослих (18+). Тебе з’єднують із випадковими незнайомцями; ми не можемо контролювати, що вони кажуть. Не ділися особистою інформацією. Цькування, погрози, спам, шахрайство та незаконний контент заборонені й можуть призвести до блокування в сервісі. Використовуй «Пропустити», «Завершити» та «Скарга», коли це потрібно. Сервіс надається як є, без гарантій.",
    close: "Закрити",
    rateThanks: "Дякуємо за відгук.",
    statDuration: "Тривалість",
    statCountry: "Країна",
    statLanguage: "Мова",
    addFriend: "＋ Додати в друзі", addFriendLabel: "Додати в друзі",
    friendAdded: "✓ Друга додано", friendAddedLabel: "Друга додано", invalidFriendCode: "Цей код виглядає неправильно. Використовуй формат YAP-XXXX.",
    accept: "Прийняти",
    decline: "Відхилити",
    inviteCalling: "{code} телефонує тобі…",
    friendOffline: "Твій друг зараз не онлайн. Щоб прийняти твій дзвінок, у нього має бути відкритий YAP.",
    friendBusy: "Твій друг зараз зайнятий. Спробуй трохи пізніше.",
    friendDeclined: "Твій друг відхилив дзвінок.",
    linkCopied: "Посилання скопійовано: ",
    noFriends: "Поки немає друзів. Поговори понад хвилину, щоб когось додати.",
    callBtn: "Зателефонувати",
    remove: "Видалити",
    callingFriend: "Телефонуємо твоєму другу…",
    you: "Ти",
    endedTitle: "Дзвінок завершено",
    endedSub: "Дякуємо за розмову. Готовий познайомитися з кимось новим?",
    regions: { "global": "🌍 Весь світ", "asia": "Азія", "europe": "Європа", "north-america": "Північна Америка", "south-america": "Південна Америка", "africa": "Африка", "oceania": "Океанія", "middle-east": "Близький Схід" },
    interests: { music: "🎵 Музика", gaming: "🎮 Ігри", movies: "🎬 Кіно", sports: "⚽ Спорт", tech: "💻 Технології", travel: "✈️ Подорожі", food: "🍜 Їжа", books: "📚 Книжки", crypto: "🪙 Крипта", life: "💬 Життя" },
    feedbackBtn: "💬 Відгук",
    feedbackLabel: "Відгук",
    feedbackNote: "Пропозиції, скарги або помилки — анонімно, без входу. Не вказуйте особисті дані.",
    fbSuggestion: "💡 Пропозиція",
    fbSuggestionLabel: "Пропозиція",
    fbComplaint: "😤 Скарга",
    fbComplaintLabel: "Скарга",
    fbBug: "🐞 Помилка",
    fbBugLabel: "Помилка",
    fbReport: "🚨 Порушення",
    fbReportLabel: "Порушення",
    feedbackPlaceholder: "Напишіть тут…",
    feedbackWriteFirst: "Спочатку щось напишіть.",
    feedbackSending: "Надсилання…",
    feedbackSent: "✅ Надіслано, дякуємо!",
    feedbackFailed: "⚠️ Поки не вдалося надіслати, спробуйте пізніше.",
    privacyP5: "Відгук необов'язковий. Якщо ви надішлете його, повідомлення надійде команді YAP через Telegram або тимчасово зберігатиметься на сервері YAP, доки ми його не прочитаємо й не видалимо (воно також завершується автоматично). Не вказуйте особисті дані; вміст дзвінків і чату не додається. Ми рахуємо анонімне агреговане використання (візити, старти, з'єднані дзвінки, середня тривалість, обрана вами країна) у пам'яті сервера, щоб покращувати YAP; у цій статистиці не зберігаються особа чи сирий IP.",
  },
  ur: {
    skipToContent: "مواد پر جائیں",
    pageTitle: "YAP — کسی اجنبی سے بات کریں | مفت گمنام بے ترتیب وائس چیٹ",
    metaDescription: "کسی بے ترتیب اجنبی سے آواز میں بات کریں، مفت اور گمنام۔ سائن اپ نہیں، کوئی اکاؤنٹ نہیں، کوئی پروفائل نہیں، کوئی کیمرہ نہیں، کوئی ریکارڈنگ نہیں، کوئی ڈاؤن لوڈ نہیں۔ 25 زبانیں۔ 18+. آواز خفیہ کاری شدہ ہے۔",
    darkTheme: "ڈارک تھیم",
    liveCaptions: "لائیو کیپشن",
    goodCall: "اچھی کال", badCall: "بری کال",
    sendReaction: "ردعمل بھیجیں",
    primaryNav: "بنیادی",
    footerNav: "فوٹر",
    footerMoreNav: "YAP کے بارے میں مزید",
    menuNav: "مینو",
    callControls: "کال کنٹرولز",
    icebreakersLabel: "گفتگو شروع کرنے کے موضوعات",
    reactionsLabel: "کیپشن اور ردعمل",
    chatLabel: "چیٹ پیغام",
    partnerTyping: "ساتھی ٹائپ کر رہا ہے",
    partnerReaction: "ساتھی نے ردعمل دیا",
    connectionPing: "کنکشن پنگ {ms} ملی سیکنڈ", connectionUnknown: "کنکشن کا معیار معلوم نہیں",
    renameFriend: "{code} کا نام بدلیں", saveName: "محفوظ کریں",
    helloBtn: "👋 السلام علیکم",
    helloBtnLabel: "السلام علیکم",
    fromWhereBtn: "🌍 آپ کہاں سے ہیں؟",
    fromWhereBtnLabel: "آپ کہاں سے ہیں؟",
    hobbiesBtn: "🎉 آپ کے مشاغل کیا ہیں؟",
    hobbiesBtnLabel: "آپ کے مشاغل کیا ہیں؟",
    topicBtn: "🎲 موضوع",
    topicBtnLabel: "موضوع",
    wyrBtn: "🃏 آپ کیا پسند کریں گے؟",
    wyrBtnLabel: "آپ کیا پسند کریں گے؟",
    partnerVolume: "🔊 ساتھی کی آواز", partnerVolumeLabel: "ساتھی کی آواز",
    micTestLabel: "🎙️ مائیکروفون ٹیسٹ", micTestText: "مائیکروفون ٹیسٹ",
    testMic: "مائیک آزمائیں",
    stopTest: "ٹیسٹ روکیں",
    micBlocked: "مائیک بلاک ہے",
    installApp: "📲 YAP ایپ انسٹال کریں", installAppLabel: "YAP ایپ انسٹال کریں",
    statsLine: "🎙️ {calls} کالز · {mins} منٹ گفتگو · {countries} ممالک سے ملاقات",
    tip1: "مشورہ: دلچسپیاں منتخب کریں تاکہ ایک جیسی پسند والے لوگوں سے مل سکیں۔",
    tip2: "مشورہ: YAP پہلے زبان، علاقے اور مشترکہ دلچسپیوں کے مطابق ملاتا ہے۔",
    tip3: "مشورہ: جب بات چیت خاموش ہو جائے تو اختیاری چیٹ اور ردعمل مدد کرتے ہیں۔",
    tip4: "مشورہ: کسی کو دوست بنانے کے لیے 1 منٹ بات کریں۔",
    tip5: "مشورہ: خاموشی ہو جائے تو 🎲 موضوع سے بات شروع کریں۔",
    ccHint: "🎙 لائیو کیپشن آن ہیں — کیپشن یہاں نظر آئے گا",
    ccUnsupported: "🎙 اس براؤزر میں لائیو کیپشن سپورٹ نہیں ہیں — Chrome یا Edge آزمائیں",
 privacyP4: "خودکار ترجمہ اور لائیو کیپشن اختیاری سہولتیں ہیں: چیٹ اور کیپشن کا متن ترجمہ سروس کو بھیجا جا سکتا ہے، اور آپ کا براؤزر کیپشن بنانے کے لیے اپنی بلٹ ان تقریر شناخت استعمال کر سکتا ہے۔ CC بٹن سے کسی بھی وقت کیپشن بند کریں۔ ہم ٹرانسکرپٹ محفوظ نہیں کرتے۔",
    consent: "شروع دبا کر تم تصدیق کرتے ہو کہ تم 18+ ہو اور ہماری", terms: "شرائط", and: "اور", privacy: "رازداری پالیسی سے متفق ہو",
    online: "آن لائن", offline: 'آف لائن',
    eyebrow: "دو اجنبی۔ ایک آواز۔ کوئی شناخت نہیں۔",
    title: "کسی اجنبی سے<br />بات کرو۔",
    sub: "سائٹ کھولو۔ زبان اور دلچسپیوں کے مطابق ملاپ۔ بات شروع کرو۔<br />کوئی اکاؤنٹ نہیں۔ کوئی پروفائل نہیں۔ کوئی کیمرہ نہیں۔ کوئی ریکارڈنگ نہیں۔",
    heroTrust: 'مفت۔ گمنام۔ سائن اپ نہیں۔ کوئی کیمرہ نہیں۔ کوئی ریکارڈنگ نہیں۔ آواز خفیہ کاری شدہ ہے۔ کوئی ڈاؤن لوڈ نہیں۔ 25 زبانیں۔ صرف 18+۔ صرف آپ کی آواز۔',
    captionTitle: "مختلف ملک۔ ایک ہی زبان۔ <span class=\"accent\">وہی گفتگو۔</span>",
    captionSub: "YAP پہلے زبان، علاقے اور مشترکہ دلچسپیوں کے مطابق ملاتا ہے — تاکہ گفتگو اسی زبان میں شروع ہو جو دونوں سمجھتے ہیں۔",
    footerAnonLink: "اجنبیوں کے ساتھ گمنام وائس چیٹ", footerHowLink: "YAP، پرائیویسی اور حفاظت کیسے کام کرتے ہیں",
    menuHowTitle: "YAP <span class=\"accent\">کیسے کام کرتا ہے</span>", menuSafetyTitle: "گمنام، <span class=\"accent\">نکلنا آپ کے ہاتھ میں۔</span>",
    howStep1Title: "۱۔ YAP کھولیں", howStep1Desc: "کوئی سائن اپ، ای میل، فون نمبر یا پروفائل نہیں۔ مفت ہے، سیدھا آپ کے براؤزر میں — کچھ ڈاؤن لوڈ نہیں کرنا۔ فون یا کمپیوٹر پر چلتا ہے۔", howStep2Title: "۲۔ بات شروع کریں دبائیں", howStep2Desc: "اپنے مائیکروفون کی اجازت دیں۔ آپ کا کیمرہ کبھی نہیں مانگا جائے گا۔ ہم آپ کو ابھی آن لائن کسی اجنبی سے ملاتے ہیں — پہلے زبان، علاقے اور مشترکہ دلچسپیوں کے مطابق، پھر وسیع تر تاکہ آپ ہمیشہ انتظار نہ کریں۔ آواز ویڈیو سے کہیں کم ڈیٹا استعمال کرتی ہے، اس لیے عام Wi-Fi یا موبائل ڈیٹا کافی ہے — البتہ کمزور سگنل سے آواز کٹ سکتی ہے۔ آپ کا مائیکروفون صرف Start دبانے کے بعد مانگا جاتا ہے — صرف یہ صفحہ کھولنے پر کبھی نہیں۔ شروع کرنے سے پہلے اطلاعات خاموش کر دیں — الرٹ کی آواز اجنبی تک جاتی ہے اور کال میں خلل ڈال سکتی ہے۔", howStep3Title: "۳۔ بس بات کریں", howStep3Desc: "آواز پہلے، اختیاری چیٹ، ردعمل اور آئس بریکر کے ساتھ۔ کسی بھی وقت چھوڑیں، ختم کریں یا رپورٹ کریں۔ ہیڈ فون گونج سے بچنے میں مدد کرتے ہیں اور قریب موجود لوگوں کو دوسرے فریق کی آواز سننے سے روکتے ہیں۔ پرسکون جگہ آپ کی آواز واضح سنائی دینے میں مدد دیتی ہے۔اردگرد کی آوازیں اور شور آپ کی مرضی سے زیادہ معلومات ظاہر کر سکتے ہیں۔ خاموش کرنا فیصلہ کرنے سے پہلے سوچنے کا ایک لمحہ دیتا ہے۔ پہلے سے طے کر لو کہ اگر کوئی پوچھے تم کہاں رہتے ہو تو کتنا مبہم جواب دو گے — ملک یا علاقہ ہی کافی ہے۔ جڑتے ہی سلام کہیں — خاموش رہنا اسکپ ہونے کا تیز ترین طریقہ ہے۔ سنتے ہوئے آواز سے ردعمل دیں — دوسرا فریق آپ کا سر ہلانا نہیں دیکھ سکتا، اس لیے مختصر 'واقعی؟' گفتگو کو زندہ رکھتا ہے۔ اگر تاخیر کی وجہ سے تم دونوں ایک ساتھ بولنے لگو تو رکو اور کہو 'پہلے تم بولو' — باری باری بولنا ایک دوسرے کی آواز دبانے سے بہتر ہے۔ کھلے سوال پوچھو — 'وہ کیسا تھا؟' ہاں-یا-نہ سے بہتر ہے — اور خود بھی جواب دو، تاکہ یہ تبادلہ لگے، انٹرویو نہیں۔ اس کے موڈ کے ساتھ چلو — وہ مذاق کرے تو مذاق میں جواب دو، اور کوئی سچی بات بتا رہا ہو تو آہستہ ہو جاؤ۔ اگر آس پاس کے شور کی وجہ سے مائیک بند کیا ہے تو جواب دینے سے پہلے اسے دوبارہ کھولو — بند مائیک کے ساتھ بولنا ایسا لگتا ہے جیسے تم غائب ہو گئے ہو۔ اگر زبان کی رکاوٹ ہو تو آہستہ اور چھوٹے جملوں میں بولو — تیز بولنے سے سادہ الفاظ بہتر پہنچتے ہیں۔ اجنبی کو دوستوں کے سننے کے لیے اسپیکر پر نہ رکھیں، اور اجازت کے بغیر تیز موسیقی یا ٹی وی سے اس کی آواز نہ دبائیں۔ جب اچھی گفتگو ختم کرنی ہو تو جملے کے درمیان غائب ہونے سے بہتر ہے کہ ختم کریں دبانے سے پہلے مختصر سا 'بات کر کے اچھا لگا، اپنا خیال رکھنا' کہہ دیں — لیکن اگر کچھ ٹھیک نہ لگے تو بس چلے جائیں؛ الوداع کہنا لازم نہیں۔ چھیڑ چھاڑ یا جنسی تبصروں سے آغاز نہ کریں — یہ اسکپ اور رپورٹ ہونے کا سب سے تیز طریقہ ہے۔ چند سیکنڈ کی خاموشی بھی معمول کی بات ہے — دوسرا شخص غالباً سوچ رہا ہوتا ہے، بور نہیں ہو رہا، اس لیے ہر وقفے کو بھرنے کی جلدی نہ کریں۔ ایسی جگہ بھی منتخب کریں جہاں قریبی لوگ آپ کا اصل نام نہ پکاریں — اجنبی وہ بھی سن لے گا۔",
    howDiff: "YAP کیوں مختلف ہے: کوئی فالوور نہیں، کوئی لائک نہیں، دکھانے کے لیے کوئی پروفائل نہیں۔ دو اجنبی، ایک آواز، کوئی شناخت نہیں — اور بنیادی کالیں مفت رہتی ہیں، کبھی ٹوکن سے بند نہیں ہوتیں۔ <a href=\"/about\">پڑھیں YAP، پرائیویسی اور حفاظت کیسے کام کرتے ہیں</a>۔", howOmegle: "ویڈیو کے بجائے آواز کے لیے بنا Omegle متبادل تلاش کر رہے ہیں؟ YAP <a href=\"/anonymous-voice-chat\">گمنام بے ترتیب وائس چیٹ</a> ہے: پروفائل، کیمرا یا سائن اپ کے بغیر دنیا بھر کے اجنبیوں سے بات کریں۔", howHonest: "ایمانداری سے: کالیں ریکارڈ نہیں ہوتیں اور چیٹ محفوظ نہیں ہوتی، لیکن کوئی ویب سائٹ مکمل بے نشان نہیں ہوتی۔ ہوسٹنگ، نیٹ ورک اور TURN فراہم کنندہ IP اور کنکشن میٹا ڈیٹا پراسیس کر سکتے ہیں، اور براہ راست پیئر ٹو پیئر کال آپ کا IP دوسرے ڈیوائس کو دکھا سکتی ہے۔",
    safety1Title: "ایک ٹیپ سے باہر نکلیں", safety1Desc: "کسی کی رپورٹ کرنے کے لیے، چھوڑنے یا ختم کرنے سے پہلے رپورٹ دبائیں — رپورٹ کرنے سے کال بھی ختم ہو جاتی ہے۔ بغیر وضاحت کسی بھی کال کو فوراً چھوڑیں یا ختم کریں۔ بدتمیز یا نامناسب شخص کی رپورٹ کریں؛ بار بار خلاف ورزی کرنے والوں کو محدود کیا جاتا ہے۔ اگر کوئی 18 سال سے کم عمر لگے تو کال چھوڑیں اور رپورٹ کریں۔ اگر کبھی واقعی خطرہ محسوس ہو تو مقامی حکام سے رابطہ کریں۔ اگر کال عجیب لگے تو اس احساس پر بھروسہ کریں اور نکل جائیں — ثبوت کی ضرورت نہیں۔ جس شخص کی آپ رپورٹ کرتے ہیں، اسے نہیں بتایا جاتا کہ وہ آپ تھے۔ اگر آپ تھکے ہوئے، نشے میں یا جذباتی طور پر کمزور ہیں تو ذہن صاف ہونے تک انتظار کریں — ایسے میں ضرورت سے زیادہ بتانا یا انتباہ کی علامت چھوڑ دینا آسان ہوتا ہے۔اگر کوئی اجنبی ریکارڈنگ کی دھمکی دے تو ادائیگی نہ کریں اور مزید کچھ نہ بھیجیں — نکل جائیں، رپورٹ کریں اور مقامی حکام سے رابطہ کریں۔ دوست کو ہٹانا اسے صرف آپ کی فہرست سے ہٹاتا ہے — جو بھی آپ کا کوڈ جانتا ہے وہ YAP کھلا ہونے پر اب بھی کال کرنے کی کوشش کر سکتا ہے، اس لیے جس سے بات نہیں کرنا چاہتے اسے مسترد کر دیں۔ اگر کوئی اجنبی آپ کو قصوروار محسوس کرائے یا دھمکی دے کہ گئے تو رپورٹ کرے گا، تو آپ اس کے مقروض نہیں ہیں — پھر بھی چلے جائیں۔", safety2Title: "اپنی گمنامی اپنے پاس رکھیں", safety2Desc: "اپنا اصل نام، پتہ، شہر یا محلہ، اسکول، کام کی جگہ، سوشل اکاؤنٹس، پاس ورڈ یا پیسے کی تفصیلات کسی اجنبی کے ساتھ کبھی شیئر نہ کریں۔. کبھی پیسے نہ بھیجیں اور تصدیقی کوڈ شیئر نہ کریں۔ اگر کوئی آپ کو دوسری ایپ پر جانے کے لیے دباؤ ڈالے تو نکل جائیں — یہ انتباہ کی علامت ہے۔ یہاں ملے کسی شخص سے بالمشافہ ملنے کا وعدہ نہ کریں۔ اجنبی کے بھیجے گئے لنکس پر کلک نہ کریں۔ اپنا فون نمبر اور ای میل بھی اپنے تک رکھیں۔ YAP چیٹ میں اجنبی کے بھیجے گئے لنکس اور رابطے کی تفصیلات خودکار طور پر چھپا دیتا ہے۔ گفٹ کارڈ کوڈ اور کرپٹو بھی پیسہ ہیں — کہانی کتنی ہی فوری کیوں نہ لگے، کسی اجنبی کو کبھی نہ بھیجیں۔ اپنا روزمرہ معمول بھی نجی رکھیں — آپ گھر سے کب نکلتے ہیں، عام طور پر کہاں جاتے ہیں، یا گھر میں اکیلے ہیں یا نہیں، ان ٹکڑوں سے آپ کی پہچان جوڑی جا سکتی ہے۔ اگر اپنا تعارف کرانا چاہیں تو صرف عرفی نام استعمال کریں — پورا نام کبھی نہ بتائیں۔ اپنی، اپنے کمرے یا کسی دستاویز کی تصویر بھی نہ بھیجیں — تصویر آپ کے ارادے سے زیادہ ظاہر کر سکتی ہے اور واپس نہیں لی جا سکتی۔ کسی اجنبی کے کہنے پر کبھی ایپ انسٹال نہ کریں، اسکرین شیئر نہ کریں اور ریموٹ رسائی نہ دیں — اکاؤنٹ اسی طرح چوری ہوتے ہیں۔ پھر بھی اگر آپ یہاں کے کسی شخص سے ملیں تو کبھی اکیلے نہ جائیں — بھیڑ والی عوامی جگہ چنیں اور کسی دوست کو بتائیں کہ آپ کہاں ہوں گے۔ اگر کوئی اجنبی کہے کہ اپنی بات چیت قریبی لوگوں سے چھپا کر رکھو تو یہ خطرے کی علامت ہے — نکل جائیں۔ آپ کے قریب موجود لوگ بھی آپ کی شناخت ظاہر کر سکتے ہیں — اگر کوئی آپ کا اصل نام پکار سکتا ہے تو شروع کرنے سے پہلے کسی پرسکون جگہ چلے جائیں۔ اپنے کی بورڈ کی تجاویز پر بھی دھیان دیں — ایک ٹیپ سے آپ کا ای میل یا پتہ چیٹ میں آ سکتا ہے، اس لیے بھیجنے سے پہلے دیکھ لیں۔", safety3Title: "صرف آواز، صرف 18+", safety3Desc: "کوئی کیمرا نہیں، کوئی ریکارڈنگ نہیں، اور کال چیٹ محفوظ نہیں ہوتی۔ YAP صرف بالغوں کے لیے ہے، اس لیے گفتگو دوستانہ لگے تب بھی محتاط رہیں۔ ہم کسی کی عمر کی تصدیق نہیں کر سکتے۔ اجنبی پھر بھی کسی اور ڈیوائس سے ریکارڈ کر سکتا ہے، اس لیے ایسی بات نہ کہیں جسے آپ محفوظ رکھنا نہ چاہیں۔ کسی اجنبی کے کہنے پر جملے یا اعداد بلند آواز سے نہ پڑھیں — آپ کی آواز کا مختصر حصہ بھی نقل کیا جا سکتا ہے۔ خاندان کے ساتھ ایسا سوال طے کریں جس کا جواب صرف اصل آپ دے سکیں، تاکہ آپ کی آواز میں کی گئی جعلی ہنگامی کال فوراً پکڑی جائے۔ اور اجنبی کی واضح اجازت کے بغیر خود ریکارڈ نہ کریں — کئی جگہوں پر یہ صرف بدتمیزی نہیں، غیر قانونی بھی ہے۔ <a href=\"/about\">ایماندارانہ پرائیویسی اور حفاظت کی تفصیلات پڑھیں</a>۔",
    strangerLeftToast: "دوسرا شخص چلا گیا۔ نئے شخص کی تلاش جاری ہے…", strangerLeftTitle: "دوسرا شخص کال چھوڑ گیا۔", strangerLeftSub: "کوئی بات نہیں۔ نیا شخص بس ایک ٹیپ کی دوری پر ہے۔",
    prefLanguage: "زبان",
    prefRegion: "علاقہ",
    prefCountry: "تمہارا ملک",
    start: "بات شروع کرو",
    finding: "کسی کو تلاش کر رہے ہیں…",
    cancel: "منسوخ",
    connected: "منسلک",
    skip: "چھوڑو",
    endCall: "ختم کرو",
    report: "رپورٹ",
    mute: "خاموش",
    unmute: "آواز کھولو",
    hint: "سلام کہو۔ اچھے بنو۔ کبھی بھی چھوڑو۔",
    connecting: "منسلک ہو رہا ہے…",
    chatPlaceholder: "پیغام لکھو…",
    send: "بھیجو",
    stranger: "اجنبی",
    settingsTitle: "ترتیبات",
    setMatch: "ملاپ", setAudio: "آڈیو",
    pickTitle: "اپنی دلچسپیاں چنو",
    done: "ہو گیا",
    faqTitle: "عام سوالات",
    faq1q: "کیا YAP مفت ہے؟",
    faq1a: "ہاں۔ بنیادی کالیں مفت ہیں — کوئی کارڈ نہیں، کوئی ادائیگی نہیں — اور کبھی ٹوکن نہیں چاہیے۔ کال کی کوئی وقت کی حد نہیں — جتنی دیر دونوں چاہیں بات کریں۔",
    faq2q: "اکاؤنٹ چاہیے؟",
    faq2a: "نہیں۔ رجسٹریشن، ای میل، فون، پروفائل، کیمرہ یا ڈاؤن لوڈ نہیں۔ سائٹ کھولو اور بات کرو۔ شروع کرتے وقت تمہارا براؤزر صرف مائیکروفون کی اجازت مانگے گا — تم براؤزر کی سائٹ سیٹنگز میں کسی بھی وقت یہ اجازت واپس لے سکتے ہو۔",
    faq3q: "کالیں ریکارڈ ہوتی ہیں؟",
    faq3a: "نہیں۔ ریکارڈنگ نہیں، چیٹ محفوظ نہیں، تاریخ نہیں۔ سیشن ڈیٹا صرف اس وقت تک سرور میموری میں رہتا ہے جب آپ منسلک ہوں۔ آواز خفیہ کاری کے ساتھ سفر کرتی ہے (WebRTC DTLS-SRTP)، اس لیے درمیانی نیٹ ورک سن نہیں سکتے۔ YAP دوسرے شخص کو کسی اور ڈیوائس سے ریکارڈ کرنے سے نہیں روک سکتا، اس لیے ایسی بات نہ کہیں جسے آپ محفوظ نہیں رکھنا چاہتے۔",
    faq4q: "دوسرا شخص کیا دیکھتا ہے؟",
    faq4a: "صرف تمہارا جھنڈا، زبان اور چنی دلچسپیاں — نام یا درست مقام کبھی نہیں۔ اگر ایک منٹ سے زیادہ بات ہو تو تمہارا اختیاری فرینڈ کوڈ شیئر ہوتا ہے۔ کسی بھی سائٹ کی طرح ہوسٹنگ اور نیٹ ورک فراہم کنندگان IP ایڈریس پروسیس کر سکتے ہیں؛ ہماری پرائیویسی پالیسی یہ ایمانداری سے بتاتی ہے۔ لیکن وہ تمہاری آواز سنتے ہیں — تمہارا لہجہ اور پس منظر کی آوازیں تمہارے ارادے سے زیادہ ظاہر کر سکتی ہیں، اس لیے شناخت ظاہر کرنے والی باتیں نہ کہو۔",
    faq5q: "مجھے کس سے جوڑا جائے گا؟",
    faq5a: "آن لائن کسی بے ترتیب اجنبی سے۔ پہلے زبان، علاقہ اور مشترکہ دلچسپیاں، پھر تلاش بڑھاتے ہیں۔ اگر ابھی کوئی آن لائن نہیں ہے تو آپ قطار میں رہتے ہیں اور کسی کے آتے ہی جڑ جاتے ہیں — کسی بھی وقت منسوخ کر سکتے ہیں۔ کال ختم ہونے کے بعد آپ کو اسی شخص سے فوراً دوبارہ نہیں ملایا جائے گا۔ YAP اصل سے زیادہ مصروف نظر آنے کے لیے بوٹس یا جعلی آن لائن تعداد استعمال نہیں کرتا۔",
    faq6q: "کوئی بدتمیز ہو تو؟",
    faq6a: "چھوڑنے یا ختم کرنے سے پہلے رپورٹ دبائیں — رپورٹ کرنے سے کال بھی ختم ہو جاتی ہے، اور بار بار خلاف ورزی کرنے والوں کو محدود کر دیا جاتا ہے۔ بغیر وضاحت کے تم فوراً چھوڑ یا ختم بھی کر سکتے ہو۔ YAP صرف بالغوں (18+) کے لیے ہے۔ اپنی ذاتی معلومات کبھی شیئر نہ کرو۔ کبھی پیسے نہ بھیجیں اور تصدیقی کوڈ شیئر نہ کریں۔ جس شخص کی آپ رپورٹ کرتے ہیں، اسے نہیں بتایا جاتا کہ وہ آپ تھے۔ کال ختم ہوتے ہی اس اجنبی کے پاس تم سے دوبارہ رابطہ کرنے کا کوئی طریقہ نہیں رہتا — جب تک تم دونوں نے ایک دوسرے کو دوست کے طور پر شامل کرنے کا فیصلہ نہ کیا ہو۔",
    appearance: "ظاہری شکل",
    soundLabel: "منسلک ہونے پر آواز",
    friendsLabel: "دوست",
    interestsLabel: "دلچسپیاں — ہم ذوق لوگوں سے ملو",
    findAnother: "دوسرا تلاش کرو",
    backHome: "ہوم پر واپس",
    rateQ: "کال کیسی رہی؟",
    prefsNote: "تمہارا ساتھی صرف تمہارے ملک کا جھنڈا اور زبان دیکھتا ہے — تمہارا درست مقام کبھی نہیں۔",
    free: "مفت",
    noSignup: "رجسٹریشن کے بغیر",
    voiceOnly: "آواز + چیٹ",
    noHistory: "کوئی تاریخ نہیں",
    chatNote: "کال ختم ہوتے ہی چیٹ غائب ہو جاتی ہے۔ کچھ بھی محفوظ نہیں ہوتا۔",
    chatEmpty: "چیٹ میں بھی سلام کہو 👋",
    privacyShort: "رازداری",
    termsShort: "شرائط",
    scopeStrict: "{region} میں {lang} بولنے والوں کو تلاش کر رہے ہیں…",
    scopeGlobal: "دنیا بھر میں {lang} بولنے والوں کو تلاش کر رہے ہیں…",
    scopeAny: "تلاش کو کسی بھی زبان تک بڑھا رہے ہیں…",
    micError: "بات کرنے کے لیے مائیکروفون کی اجازت چاہیے۔ براہ کرم اجازت دو اور دوبارہ کوشش کرو۔ اگر تم نے پہلے اسے بلاک کیا تھا تو براؤزر کی سائٹ سیٹنگز میں مائیک آن کر کے صفحہ دوبارہ لوڈ کرو۔ اگر تم نے YAP کسی اور ایپ جیسے Instagram یا TikTok کے اندر کھولا ہے تو globalyap.live اپنے عام براؤزر میں کھولو — ایپ کے اندر والے براؤزر اکثر مائیکروفون بلاک کر دیتے ہیں۔",
    rateLimited: "تھوڑا آہستہ — ایک منٹ بعد دوبارہ کوشش کرو۔",
    cooldown: "متعدد رپورٹوں کے بعد تمہیں عارضی طور پر روکا گیا ہے۔ براہ کرم بعد میں دوبارہ کوشش کرو۔",
    disconnected: "کنکشن ختم ہو گیا۔ براہ کرم دوبارہ کوشش کرو۔",
    reported: "رپورٹ کرنے کا شکریہ۔ وہ کال ختم ہو گئی ہے۔",
    hiccup: "کنکشن میں رکاوٹ آ گئی ہے — اگر ان کی آواز نہ آئے تو چھوڑو آزماؤ۔",
    footerTag: "YAP · دوسری طرف موجود شخص سے اچھے سے پیش آؤ۔",
    footerAbout: "YAP اصل اجنبیوں کے ساتھ مفت گمنام آواز چیٹ ہے۔ کوئی اکاؤنٹ نہیں، کوئی پروفائل نہیں، کوئی کیمرہ نہیں، کوئی ریکارڈنگ نہیں۔ بس بات کرو۔",
    shareYAP: "YAP شیئر کرو", shareInvite: "دعوت شیئر کرو", shareTitle: "YAP — اجنبی سے بات کریں", shareText: "دو اجنبی۔ ایک آواز۔ کوئی شناخت نہیں۔ بس بات کریں۔", addMeOnYap: "مجھے YAP پر شامل کریں: {code}", aboutLink: "YAP کے بارے میں",
    termsOfUse: "استعمال کی شرائط",
    pickNote: "ہم تمہیں ایسے اجنبیوں سے جوڑنے کی کوشش کریں گے جنہیں وہی چیزیں پسند ہیں۔ پانچ تک چنو۔",
    dark: "🌙 گہرا",
    light: "☀️ روشن",
    soundOn: "🔔 آن", soundOnLabel: "آن",
    soundOff: "🔕 آف", soundOffLabel: "آف",
    yourCode: "تمہارا کوڈ:",
    copy: "کاپی", copiedMsg: "کاپی ہو گیا", copyFailedMsg: "کاپی نہیں ہو سکی",
    add: "شامل کرو",
    friendCodePlaceholder: "دوست کا کوڈ، مثلاً YAP-8K2P",
    friendsNote: "کسی سے ایک منٹ سے زیادہ بات کرو اور تم ایک دوسرے کو دوست بنا سکتے ہو، پھر جب بھی اس کے پاس YAP کھلا ہو واپس کال کر سکتے ہو۔ تمہارا کوڈ اور دوستوں کی فہرست صرف اسی براؤزر میں رہتے ہیں۔ اپنا کوڈ صرف انہی لوگوں کو دو جن سے تم کال وصول کرنا چاہتے ہو — جس کے پاس کوڈ ہوگا وہ YAP کھلا ہونے پر تمہیں کال کرنے کی کوشش کر سکتا ہے۔",
    reportTitle: "اس اجنبی کی رپورٹ کرو؟",
    reportBody: "کال ختم ہو جائے گی۔ ہم ریکارڈنگ یا تحریری نقل محفوظ نہیں کرتے — تمہاری رپورٹ صرف بار بار ہونے والی بدسلوکی کو محدود کرنے میں ہماری مدد کرتی ہے۔ جس شخص کی آپ رپورٹ کرتے ہیں، اسے نہیں بتایا جاتا کہ وہ آپ تھے۔",
    reasonHarassment: "ہراسانی / بدسلوکی",
    reasonSpam: "اسپام / دھوکا",
    reasonSexual: "ناپسندیدہ جنسی مواد",
    reasonOther: "کچھ اور",
    keepTalking: "بات جاری رکھو",
    privacyTitle: "رازداری، ایمانداری سے",
    privacyP1: "YAP تمہارا نام، ای میل، فون نمبر یا پروفائل نہیں مانگتا۔ کالیں ریکارڈ نہیں ہوتیں، کال کے دوران چیٹ محفوظ نہیں ہوتی، اور کال کی کوئی تاریخ نہیں ہوتی۔ سیشن کا ڈیٹا صرف اس وقت تک سرور کی میموری میں رہتا ہے جب تک تم منسلک ہو، اور کال ختم ہوتے ہی حذف ہو جاتا ہے۔ آواز خفیہ کاری کے ساتھ سفر کرتی ہے (WebRTC DTLS-SRTP)، اس لیے درمیانی نیٹ ورک سن نہیں سکتے۔",
    privacyP2: "دوست اختیاری ہیں: تمہارا دوست کوڈ اور دوستوں کی فہرست صرف تمہارے اپنے براؤزر میں محفوظ ہوتے ہیں۔ تمہارا کوڈ دوسرے شخص کے ساتھ صرف اس وقت شیئر ہوتا ہے جب تم ایک منٹ سے زیادہ بات کر چکے ہو، اور سرور اسے صرف اس وقت تک میموری میں رکھتا ہے جب تک تمہارے پاس YAP کھلا ہو تاکہ کوئی دوست تمہیں واپس کال کر سکے۔ جو بھی تمہارا کوڈ جانتا ہو، YAP کھلا ہونے پر تمہیں کال کرنے کی کوشش کر سکتا ہے — تم ہمیشہ انکار کر سکتے ہو۔",
    privacyP3: "تمہارے ساتھی کو نظر آنے والا ملک کا جھنڈا اور زبان وہی ہیں جو تم نے خود چنے ہیں — ہم تمہارا درست مقام معلوم یا شیئر نہیں کرتے۔ پھر بھی، ایسا نہیں کہ تم کوئی نشان ہی نہیں چھوڑتے: ہماری ہوسٹنگ فراہم کرنے والی کمپنی، تمہارا نیٹ ورک، اور ہم جو بھی TURN ریلے استعمال کریں، کسی بھی ویب سائٹ کی طرح IP ایڈریس اور کنکشن میٹا ڈیٹا پراسیس کر سکتے ہیں۔ اگر کال براہ راست منسلک ہو (پیئر ٹو پیئر)، تو دوسرے شخص کا آلہ تمہارا IP ایڈریس دیکھ سکتا ہے۔ ہم جمع کی جانے والی معلومات کم سے کم رکھتے ہیں اور ڈیٹا کبھی نہیں بیچتے۔",
    termsBody: "YAP صرف بالغوں (18+) کے لیے ہے۔ تمہیں بے ترتیب اجنبیوں سے جوڑا جاتا ہے؛ وہ کیا کہتے ہیں، اس پر ہمارا کنٹرول نہیں۔ ذاتی معلومات شیئر نہ کرو۔ ہراسانی، دھمکیاں، اسپام، دھوکے اور غیر قانونی مواد ممنوع ہیں اور ان سے تمہیں سروس سے بلاک کیا جا سکتا ہے۔ جب بھی ضرورت ہو چھوڑو، کال ختم کرو اور رپورٹ استعمال کرو۔ سروس جیسی ہے ویسی ہی فراہم کی جاتی ہے، بغیر کسی ضمانت کے۔",
    close: "بند کرو",
    rateThanks: "تمہاری رائے کا شکریہ۔",
    statDuration: "مدت",
    statCountry: "ملک",
    statLanguage: "زبان",
    addFriend: "＋ دوست کے طور پر شامل کرو", addFriendLabel: "دوست کے طور پر شامل کرو",
    friendAdded: "✓ دوست شامل ہو گیا", friendAddedLabel: "دوست شامل ہو گیا", invalidFriendCode: "وہ کوڈ درست نہیں لگ رہا۔ YAP-XXXX فارمیٹ استعمال کرو۔",
    accept: "قبول کرو",
    decline: "انکار کرو",
    inviteCalling: "{code} تمہیں کال کر رہا ہے…",
    friendOffline: "تمہارا دوست ابھی آن لائن نہیں ہے۔ تمہاری کال وصول کرنے کے لیے اس کے پاس YAP کھلا ہونا چاہیے۔",
    friendBusy: "تمہارا دوست ابھی مصروف ہے۔ تھوڑی دیر بعد دوبارہ کوشش کرو۔",
    friendDeclined: "تمہارے دوست نے کال رد کر دی۔",
    linkCopied: "لنک کاپی ہو گیا: ",
    noFriends: "ابھی کوئی دوست نہیں۔ ایک منٹ سے زیادہ بات کر کے ایک دوست شامل کرو۔",
    callBtn: "کال",
    remove: "ہٹاؤ",
    callingFriend: "تمہارے دوست کو کال کر رہے ہیں…",
    you: "تم",
    endedTitle: "کال ختم ہو گئی",
    endedSub: "بات کرنے کا شکریہ۔ کسی نئے شخص سے ملنے کے لیے تیار ہو؟",
    regions: { "global": "🌍 عالمی", "asia": "ایشیا", "europe": "یورپ", "north-america": "شمالی امریکہ", "south-america": "جنوبی امریکہ", "africa": "افریقہ", "oceania": "اوشیانا", "middle-east": "مشرق وسطیٰ" },
    interests: { music: "🎵 موسیقی", gaming: "🎮 گیمنگ", movies: "🎬 فلمیں", sports: "⚽ کھیل", tech: "💻 ٹیک", travel: "✈️ سفر", food: "🍜 کھانا", books: "📚 کتابیں", crypto: "🪙 کرپٹو", life: "💬 زندگی" },
    feedbackBtn: "💬 رائے",
    feedbackLabel: "رائے",
    feedbackNote: "تجویز، شکایت یا بگ رپورٹ — گمنام، لاگ ان نہیں۔ ذاتی معلومات نہ لکھیں۔",
    fbSuggestion: "💡 تجویز",
    fbSuggestionLabel: "تجویز",
    fbComplaint: "😤 شکایت",
    fbComplaintLabel: "شکایت",
    fbBug: "🐞 بگ",
    fbBugLabel: "بگ",
    fbReport: "🚨 رپورٹ",
    fbReportLabel: "رپورٹ",
    feedbackPlaceholder: "یہاں لکھیں…",
    feedbackWriteFirst: "پہلے کچھ لکھیں۔",
    feedbackSending: "بھیجا جا رہا ہے…",
    feedbackSent: "✅ بھیج دیا، شکریہ!",
    feedbackFailed: "⚠️ ابھی نہیں بھیجا جا سکا، بعد میں دوبارہ کوشش کریں۔",
    privacyP5: "رائے اختیاری ہے۔ بھیجنے پر آپ کا پیغام Telegram کے ذریعے YAP ٹیم تک پہنچتا ہے یا ہمارے پڑھ کر حذف کرنے تک YAP سرور پر عارضی طور پر رکھا جاتا ہے (یہ خودکار طور پر ختم بھی ہو جاتا ہے)۔ ذاتی معلومات نہ لکھیں؛ کال یا چیٹ کا مواد شامل نہیں کیا جاتا۔ YAP کو بہتر بنانے کے لیے ہم سرور میموری میں گمنام مجموعی استعمال (وزٹ، آغاز، جڑی کالیں، اوسط دورانیہ، خود منتخب کردہ ملک) گنتے ہیں؛ ان اعداد و شمار میں شناخت یا خام IP محفوظ نہیں ہوتا۔",
  },
};

function uiLang() {
  // Object.hasOwn, bukan truthiness: kunci warisan prototype
  // ('toString'/'constructor'/'__proto__' dari ?lang=, storage lama,
  // atau metadata lawan) truthy di objek biasa — lolos validasi,
  // mengosongkan select bahasa, dan tampil sebagai teks fungsi.
  const lang = $('prefLanguage').value;
  return Object.hasOwn(I18N, lang) ? lang : 'en';
}
function t(key) {
  return (I18N[uiLang()] && I18N[uiLang()][key]) || I18N.en[key] || key;
}
function flagEmoji(code) {
  if (!code || code.length !== 2) return '🌍';
  return String.fromCodePoint(...[...code].map((c) => 127397 + c.charCodeAt(0)));
}
function countryName(code) {
  try {
    return new Intl.DisplayNames([uiLang()], { type: 'region' }).of(code) || code;
  } catch (_) {
    return code;
  }
}
function prefs() {
  return {
    language: $('prefLanguage').value,
    region: $('prefRegion').value,
    country: $('prefCountry').value,
    interests: [...document.querySelectorAll('#interestChips .chip.on')].map((c) => c.dataset.value),
  };
}

function populateCountries() {
  const select = $('prefCountry');
  const current = select.value;
  const names = COUNTRIES.map((code) => ({ code, name: countryName(code) }))
    .sort((a, b) => a.name.localeCompare(b.name, uiLang()));
  select.innerHTML = '';
  for (const { code, name } of names) {
    const opt = document.createElement('option');
    opt.value = code;
    opt.textContent = `${flagEmoji(code)} ${name}`;
    select.appendChild(opt);
  }
  select.value = COUNTRIES.includes(current) ? current : 'ID';
}

// Pill online menyebut konteksnya di nama aksesibel + title, diperbarui
// tiap jumlah online atau bahasa berubah (isi visualnya aria-hidden).
function updateOnlineLabel() {
  const pill = $('onlinePill'); if (!pill) return;
  const label = `${$('onlineCount').textContent} ${t('online')}: ${t('footerAnonLink')}`;
  pill.setAttribute('aria-label', label); pill.title = label;
}

// Petunjuk layar panggilan punya tiga keadaan (connecting/hint/hiccup):
// data-i18n harus ikut keadaan yang tampil, kalau tidak applyI18n
// menulis ulang "hint" saat ganti bahasa selagi masih connecting atau
// koneksi tersendat, sehingga statusnya terlihat sudah normal padahal belum.
function setCallHint(key) {
  const el = $('callHint'); if (!el) return;
  el.dataset.i18n = key; el.textContent = t(key);
}

// Judul/sub layar selesai punya dua keadaan (kita yang mengakhiri vs
// lawan yang pergi): data-i18n harus ikut keadaan yang tampil, kalau
// tidak applyI18n menulis ulang "Call Ended" saat ganti bahasa di
// layar "Stranger left", sehingga alasannya hilang.
function setEndedText(titleKey, subKey) {
  const title = $('endedTitle'), sub = $('endedSub');
  if (title) { title.dataset.i18n = titleKey; title.textContent = t(titleKey); }
  if (sub) { sub.dataset.i18n = subKey; sub.textContent = t(subKey); }
}

// Banner error beranda dirender dari kunci i18n-nya, bukan teks jadi:
// ganti bahasa selagi error tampil (mic ditolak, rate limit, putus)
// harus ikut menerjemahkannya, bukan tertinggal bahasa lama.
let homeErrorKey = '';
// Baris status Finding saat menelepon teman ("Calling friend…") tidak
// punya interval 1 detik seperti pencarian acak, jadi applyI18n harus
// me-render ulangnya sendiri saat bahasa diganti selagi menunggu.
let findingFriendCall = false;
let friendCallTimer = null; // batas tunggu telepon teman keluar (lihat handler Call)
let friendCallDeadline = 0; // tenggatnya, untuk cek seketika saat balik ke tab
let pendingInviteFrom = '';
// Kotak undangan mengambil fokus saat datang (inviteBox.focus()).
// Bila undangan batal/timeout/decline/putus selagi fokus masih di
// kotak/Accept/Decline, menyembunyikannya menjatuhkan fokus keyboard
// ke body dan pengguna pembaca layar kehilangan tempatnya. Ingat
// elemen sebelum undangan datang dan kembalikan fokus ke sana;
// cadangan tombol START di beranda.
let invitePrevFocus = null;
// Match yang datang saat tab di latar juga tidak terlihat: pengguna
// menunggu di Finding lalu pindah tab/app, lawan menunggu sendirian
// sampai batas connecting 25 detik men-skip-nya. Penanda judul yang
// sama dipakai (kunci hint yang sudah ada di 25 bahasa), dibersihkan
// saat balik ke tab / panggilan ditutup (closePeerConnection).
// Undangan masuk saat tab YAP di latar tidak terlihat sama sekali:
// kotak + fokus hanya bekerja di tab aktif, dan tidak ada getaran.
// Judul tab jadi penandanya (kunci inviteCalling yang sudah ada di
// 25 bahasa); semua jalur sembunyi lewat hideInviteBox mengembalikan
// judul normal, ganti bahasa selagi undangan tampil ikut memperbarui.
let matchTitleAlert = false;
// Chat lawan yang masuk saat tab di latar juga tidak terlihat: bubble
// hanya menunggu di layar panggilan, judul tab tetap biasa dan HP tidak
// bergetar, padahal lawan mungkin menulis karena suara tidak terdengar.
// Penanda judul yang sama dipakai (kunci chatLabel yang sudah ada di
// 25 bahasa), hanya pesan pertama yang belum terbaca yang menggetarkan
// (pesan berikutnya tidak spam getaran), dibersihkan saat balik ke tab /
// panggilan ditutup (closePeerConnection). Undangan teman tetap
// didahulukan di judul; sesudah undangan hilang penanda chat kembali.
let chatTitleAlert = false;
// Reaksi emoji lawan umurnya hanya 2,4 detik melayang: masuk saat tab
// di latar, reaksi itu hilang sebelum pengguna balik dan tidak ada tanda
// apa pun (judul tab biasa, HP diam). Penanda judul yang sama dipakai
// (kunci partnerReaction yang sudah ada di 25 bahasa + emoji terakhir),
// hanya reaksi pertama yang belum terlihat yang menggetarkan, dibersihkan
// saat balik ke tab / panggilan ditutup (closePeerConnection). Undangan
// teman dan chat tetap didahulukan di judul.
let reactionTitleAlert = '';
// Lawan pergi saat tab di latar: layar selesai + getaran 60ms saja tidak
// memberi tahu pengguna yang sedang di app lain bahwa panggilan sudah
// berakhir — ia bisa terus bicara ke panggilan kosong. Penanda judul
// yang sama dipakai (kunci strangerLeftTitle yang sudah ada di 25
// bahasa), dibersihkan saat balik ke tab / panggilan berikutnya ditutup
// (closePeerConnection). Undangan teman tetap didahulukan di judul.
let endedTitleAlert = false;
// Telepon teman gagal (offline/sibuk/ditolak) saat tab di latar: banner
// error hanya menunggu di beranda, judul tab biasa dan HP diam, jadi
// penelepon yang pindah app tidak tahu panggilannya sudah gagal.
// Penanda judul yang sama dipakai (kunci friendOffline/friendBusy/
// friendDeclined yang sudah ada di 25 bahasa), dibersihkan saat balik
// ke tab / panggilan berikutnya ditutup (closePeerConnection).
// Undangan teman dan lawan-pergi tetap didahulukan di judul.
let friendFailTitleAlert = '';
// Undangan teman yang batal/kedaluwarsa saat tab di latar: penanda
// judul undangan aktif hilang bersama kotaknya, jadi pengguna yang
// pindah app tidak pernah tahu ada teman yang menelepon lalu batal
// (panggilan tak terjawab tanpa jejak). Penanda judul yang sama
// dipakai (kunci cancel/inviteCalling yang sudah ada di 25 bahasa +
// kode penelepon), dibersihkan saat balik ke tab / panggilan ditutup /
// undangan baru datang. Undangan aktif tetap didahulukan di judul.
let missedInviteTitleAlert = '';
// Caption lawan umurnya hanya 6 detik: masuk saat tab di latar, ucapan
// yang diterjemahkan itu hilang sebelum pengguna balik — padahal CC
// dinyalakan justru karena ia mengandalkan teksnya. Penanda judul yang
// sama dipakai (kunci liveCaptions yang sudah ada di 25 bahasa), hanya
// caption pertama yang belum terbaca yang menggetarkan (ucapan berikutnya
// tidak spam getaran), dibersihkan saat balik ke tab / panggilan ditutup
// (closePeerConnection). Undangan teman dan chat tetap didahulukan.
let captionTitleAlert = false;
// Tombol Add as friend baru terbuka sesudah ngobrol ~60 detik (server
// mengirim partner_code di detik ke-60): terbuka saat tab di latar,
// pengguna tidak tahu kesempatan menyimpannya sudah ada dan lawan bisa
// pergi sebelum ia balik. Penanda judul yang sama dipakai (kunci
// addFriendLabel yang sudah ada di 25 bahasa) + getaran sekali,
// dibersihkan saat balik ke tab / panggilan ditutup
// (closePeerConnection). Undangan teman dan chat tetap didahulukan.
let addFriendTitleAlert = false;
// Indikator lawan mengetik umurnya hanya 2,6 detik: muncul saat tab
// di latar, tanda pesan chat yang akan datang itu hilang sebelum
// pengguna balik — judul tab biasa, HP diam. Penanda judul yang sama
// dipakai (kunci partnerTyping yang sudah ada di 25 bahasa), hanya
// awal mengetik pertama yang belum terlihat yang menggetarkan (sinyal
// ulang 1,8 detik tidak spam), dibersihkan saat balik ke tab /
// panggilan ditutup (closePeerConnection). Undangan teman dan chat
// tetap didahulukan di judul.
let typingTitleAlert = false;
// Titik hijau teman baru online hanya terlihat di tab aktif: pengguna
// yang membuka Friends lalu pindah app menunggu temannya tidak tahu
// teman itu sudah bisa ditelepon. Penanda judul yang sama dipakai
// (nama/kode teman + kunci online yang sudah ada di 25 bahasa), hanya
// teman pertama yang baru online yang menggetarkan, dibersihkan saat
// balik ke tab / panggilan ditutup (closePeerConnection) / teman itu
// offline lagi. Undangan teman dan chat tetap didahulukan.
let friendOnlineTitleAlert = null;
// Match yang gagal tersambung dalam 25 detik di tab latar diam-diam
// ditutup lalu pencarian dimulai ulang: penanda match di judul ikut
// terhapus closePeerConnection, jadi pengguna di app lain mengira
// panggilan masih menyambung padahal sudah antre lagi dari awal.
// Penanda judul yang sama dipakai (kunci finding yang sudah ada di
// 25 bahasa) + getaran sekali, dibersihkan saat balik ke tab /
// panggilan ditutup / match berikutnya datang. Undangan teman, chat,
// dan kegagalan yang memulangkan ke beranda tetap didahulukan.
let connectRetryTitleAlert = false;
// Koneksi panggilan tersendat (failed/disconnected) saat tab di latar
// hanya mengganti teks petunjuk di layar panggilan: pengguna di app lain
// terus bicara mengira lawan mendengar, padahal suara putus. Penanda
// judul yang sama dipakai (kunci hiccup yang sudah ada di 25 bahasa) +
// getaran sekali per episode, dibersihkan saat koneksi pulih / balik ke
// tab / panggilan ditutup. Undangan dan kegagalan pulang ke beranda
// tetap didahulukan di judul.
let hiccupTitleAlert = false;
// Track mic bisa mati di tengah panggilan (headset dicabut, izin
// dicabut OS/browser): tanpa handler ended pengguna terus bicara
// mengira lawan mendengar padahal suaranya senyap total. Penanda
// judul yang sama dipakai (kunci micBlocked yang sudah ada di 25
// bahasa) + getaran bila tab di latar, dibersihkan saat mic pulih /
// balik ke tab / panggilan ditutup. Undangan dan kegagalan pulang
// ke beranda tetap didahulukan di judul.
let micTitleAlert = false;
// Suara lawan bisa senyap walau WebRTC tersambung: play() remoteAudio
// ditolak autoplay atau elemen ter-pause interupsi OS/Bluetooth, dan
// catch kosong lama membiarkan layar in-call normal tanpa suara.
// Coba putar lagi saat balik ke tab / gestur berikutnya (gestur membuka
// kunci autoplay); selama masih terblokir beri tahu jujur memakai
// petunjuk hiccup yang sudah ada di 25 bahasa + judul/getaran di latar.
let remoteAudioBlocked = false;
function markRemoteAudioBlocked() {
  if (state !== 'connecting' && state !== 'in-call') return;
  setCallHint('hiccup');
  if (remoteAudioBlocked) return;
  remoteAudioBlocked = true;
  announceStatus(t('hiccup'));
  if (document.hidden) { hiccupTitleAlert = true; syncInviteTitle(); try { navigator.vibrate && navigator.vibrate([60, 40, 60]); } catch (_) {} }
}
function ensureRemoteAudio() {
  const a = $('remoteAudio');
  if (!a || !a.srcObject || (state !== 'connecting' && state !== 'in-call')) return;
  if (!a.paused) return;
  const p = a.play();
  if (p && p.catch) p.catch(markRemoteAudioBlocked);
}
document.addEventListener('pointerdown', () => { if (remoteAudioBlocked) ensureRemoteAudio(); }, true);
document.addEventListener('keydown', () => { if (remoteAudioBlocked) ensureRemoteAudio(); }, true);
$('remoteAudio')?.addEventListener('pause', () => {
  const a = $('remoteAudio');
  if (a && a.srcObject && pc && (state === 'connecting' || state === 'in-call')) ensureRemoteAudio();
});
$('remoteAudio')?.addEventListener('playing', () => {
  if (!remoteAudioBlocked) return;
  remoteAudioBlocked = false; hiccupTitleAlert = false; syncInviteTitle();
  const hint = $('callHint');
  if (hint && hint.dataset.i18n === 'hiccup' && state === 'in-call' && !hiccupShown) setCallHint('hint');
});
function markMissedInvite(from) {
  if (from && document.hidden) { missedInviteTitleAlert = from; syncInviteTitle(); }
}
function syncInviteTitle() {
  const box = document.getElementById('inviteBox');
  document.title = (pendingInviteFrom && box && !box.hidden)
    ? '\u{1F514} ' + t('inviteCalling').replace('{code}', pendingInviteFrom) + ' — YAP'
    : missedInviteTitleAlert
      ? '\u{1F514} ' + t('cancel') + ': ' + t('inviteCalling').replace('{code}', missedInviteTitleAlert) + ' — YAP'
    : endedTitleAlert
      ? '\u{1F514} ' + t('strangerLeftTitle') + ' — YAP'
      : friendFailTitleAlert
        ? '\u{1F514} ' + t(friendFailTitleAlert) + ' — YAP'
        : hiccupTitleAlert
          ? '\u{1F514} ' + t('hiccup') + ' — YAP'
        : micTitleAlert
          ? '\u{1F514} ' + t('micBlocked') + ' — YAP'
        : chatTitleAlert
          ? '\u{1F514} ' + t('chatLabel') + ' — YAP'
          : captionTitleAlert
            ? '\u{1F514} ' + t('liveCaptions') + ' — YAP'
            : addFriendTitleAlert
              ? '\u{1F514} ' + t('addFriendLabel') + ' — YAP'
            : typingTitleAlert
              ? '\u{1F514} ' + t('partnerTyping') + ' — YAP'
          : reactionTitleAlert
        ? '\u{1F514} ' + t('partnerReaction') + ' ' + reactionTitleAlert + ' — YAP'
        : friendOnlineTitleAlert
          ? '\u{1F514} ' + friendOnlineTitleAlert.label + ': ' + t('online') + ' — YAP'
        : connectRetryTitleAlert
          ? '\u{1F514} ' + t('finding') + ' — YAP'
        : matchTitleAlert
          ? '\u{1F514} ' + t('hint') + ' — YAP'
          : t('pageTitle');
}
function hideInviteBox(box) {
  if (!box) return;
  const hadFocus = box.contains(document.activeElement);
  box.hidden = true;
  syncInviteTitle();
  if (!hadFocus) return;
  const prev = invitePrevFocus; invitePrevFocus = null;
  if (prev && prev !== document.body && prev.isConnected && !prev.closest('[hidden]')) prev.focus();
  else if (document.body.dataset.screen === 'home') document.getElementById('btnStart')?.focus();
}
// Undangan yang hilang bukan karena pilihan pengguna (penelepon
// batal/timeout 45 detik/kedaluwarsa saat balik ke tab) hanya terlihat
// dari kotak yang hilang + fokus pindah: umumkan siapa yang batal agar
// pengguna pembaca layar tahu kenapa fokusnya berpindah (pola tolak
// undangan, kunci cancel/inviteCalling yang sudah ada di 25 bahasa).
function announceInviteCancelled(from) {
  if (from) announceStatus(t('cancel') + ': ' + t('inviteCalling').replace('{code}', from));
}
function renderInviteText() {
  if (!pendingInviteFrom) return;
  const inviteMsg = t('inviteCalling').replace('{code}', pendingInviteFrom);
  document.getElementById('inviteText').textContent = inviteMsg;
  $('inviteAccept').setAttribute('aria-label', `${t('accept')}: ${inviteMsg}`);
  $('inviteDecline').setAttribute('aria-label', `${t('decline')}: ${inviteMsg}`);
}
function applyI18n() {
  document.documentElement.lang = uiLang();
  // Judul tab/bookmark juga teks pengguna: ikut bahasa UI, jangan
  // tertinggal Inggris saat seluruh halaman sudah berganti bahasa.
  syncInviteTitle(); // judul tab ikut bahasa, awalan undangan (bila tampil) tidak hilang
  // Deskripsi meta (pratinjau share/bookmark) juga ikut bahasa UI,
  // sama seperti judul tab; teks Inggris awal tetap untuk SEO.
  document.querySelectorAll('meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]')
    .forEach((m) => { m.content = t('metaDescription'); });
  // Judul pratinjau share juga ikut bahasa UI, memakai pageTitle penuh
  // 25 bahasa (sama seperti og:title statis dan varian ?lang=id server);
  // shareTitle pendek tanpa kata kunci tidak dipakai lagi untuk share:
  // navigator.share memakai pageTitle + metaDescription (gratis/anonim/
  // tanpa akun/18+), jangan menimpa og:title setelah JS jalan.
  document.querySelectorAll('meta[property="og:title"], meta[name="twitter:title"]')
    .forEach((m) => { m.content = t('pageTitle'); });
  // Teks alt gambar share + og:locale juga ikut bahasa UI, memakai
  // pageTitle + shareText yang sudah 25 bahasa (gratis/chat suara
  // anonim ikut terbaca, bukan slogan saja); Inggris awal untuk crawler.
  document.querySelectorAll('meta[property="og:image:alt"], meta[name="twitter:image:alt"]')
    .forEach((m) => { m.content = `${t('pageTitle')}. ${t('shareText')}`; });
  const OG_LOCALES = { en:'en_US', id:'id_ID', ja:'ja_JP', ko:'ko_KR', ru:'ru_RU', es:'es_ES', fr:'fr_FR', de:'de_DE', pt:'pt_BR', zh:'zh_CN', ar:'ar_EG', hi:'hi_IN', th:'th_TH', vi:'vi_VN', bn:'bn_BD', nl:'nl_NL', tl:'tl_PH', it:'it_IT', ms:'ms_MY', fa:'fa_IR', pl:'pl_PL', sw:'sw_KE', tr:'tr_TR', uk:'uk_UA', ur:'ur_PK' };
  const ogLocale = document.querySelector('meta[property="og:locale"]');
  if (ogLocale) ogLocale.content = OG_LOCALES[uiLang()] || 'en_US';
  // Locale alternatif tidak boleh sama dengan locale utama: saat UI
  // Indonesia, alternate statis id_ID jadi dobel; tukar ke en_US
  // (halaman About/404 sudah menukar, beranda tertinggal).
  const ogAlt = document.querySelector('meta[property="og:locale:alternate"]');
  if (ogAlt) ogAlt.content = uiLang() === 'en' ? 'id_ID' : 'en_US';
  document.documentElement.dir = ['ar', 'fa', 'ur'].includes(uiLang()) ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  // Input yang hanya ber-placeholder tidak punya nama yang andal untuk
  // pembaca layar (placeholder hilang saat mengetik); pakai teks
  // placeholder terjemahan yang sama sebagai aria-label.
  document.querySelectorAll('[data-i18n-aria-label]').forEach((el) => {
    // Tombol reaksi emoji: nama aksesibel = aksi terjemahan + emoji-nya
    // + konteks kontrol panggilan, agar tiap tombol bisa dibedakan dan
    // tidak lepas konteks di daftar tombol pembaca layar.
    const suffix = el.dataset.emoji ? ` ${el.dataset.emoji}: ${t('callControls')}` : '';
    el.setAttribute('aria-label', t(el.dataset.i18nAriaLabel) + suffix);
  });
  // Tombol Close tiap modal menyebut modalnya (Close: Friends dst):
  // daftar tombol pembaca layar tidak berisi enam "Close" identik.
  document.querySelectorAll('[data-close-context]').forEach((el) => {
    el.setAttribute('aria-label', `${t('close')}: ${t(el.dataset.closeContext)}`);
  });
  // Tombol SEND menyebut tujuannya (SEND: Chat message vs SEND: Feedback):
  // dua aksi berbeda tidak bernama identik di daftar tombol pembaca layar,
  // dan nama aksesibel tetap diawali teks visualnya (label-in-name).
  document.querySelectorAll('[data-send-context]').forEach((el) => {
    el.setAttribute('aria-label', `${t('send')}: ${t(el.dataset.sendContext)}`);
  });
  // Tombol Copy/Add teman menyebut objeknya (Copy: Your code /
  // Add: Friend code...): kata kerja saja tidak menjelaskan tujuannya
  // di daftar tombol pembaca layar, nama tetap diawali teks visualnya.
  document.querySelectorAll('[data-action-context]').forEach((el) => {
    const [verb, object] = el.dataset.actionContext.split(':');
    el.setAttribute('aria-label', `${t(verb).replace(/<[^>]+>/g, '')}: ${t(object).replace(/<[^>]+>/g, '').replace(/[:：]\s*$/, '')}`);
  });
  // Chip suara menyebut konteksnya (On/Off: Sound when connected):
  // "On"/"Off" saja tidak menjelaskan apa yang dinyalakan di daftar
  // tombol pembaca layar, teks visual tetap pendek.
  // Kontrol FAQ menyebut judul seksi tujuannya (FAQ: Questions,
  // answered): "FAQ" saja generik di daftar tautan/tombol pembaca
  // layar, nama tetap diawali teks visualnya (label-in-name).
  // Tombol CC: nama aksesibel diawali teks visualnya "CC"
  // (CC: Live captions), agar voice control "click CC" bekerja
  // (label-in-name) dan tujuannya tetap jelas di daftar tombol SR.
  document.querySelectorAll('[data-cc-label]').forEach((el) => {
    el.setAttribute('aria-label', `CC: ${t('liveCaptions')}`);
  });
  document.querySelectorAll('[data-faq-link]').forEach((el) => {
    el.setAttribute('aria-label', `FAQ: ${t('faqTitle')}`);
  });
  document.querySelectorAll('[data-logo-home]').forEach((el) => {
    el.setAttribute('aria-label', `YAP — ${t('backHome')}: ${t('footerAnonLink').replace(/[:：]\s*$/, '')}`);
  });
  document.querySelectorAll('[data-sound-context]').forEach((el) => {
    el.setAttribute('aria-label', `${t(el.dataset.soundContext)}: ${t('soundLabel')}`);
  });
  // Tooltip title tombol ikon juga teks pengguna: ikut bahasa UI,
  // jangan tertinggal Inggris saat aria-label-nya sudah diterjemahkan.
  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    el.setAttribute('title', t(el.dataset.i18nTitle));
  });
  [...$('prefRegion').options].forEach((opt) => {
    opt.textContent = t('regions')[opt.value] || opt.value;
  });
  populateCountries();
  document.querySelectorAll('#interestChips .chip, #interestChipsHome .chip').forEach((c) => {
    const label = t('interests')[c.dataset.value];
    if (label) {
      setChipLabel(c, label);
      // Chip minat menyebut konteksnya (Music: Pick your interests):
      // nama minat saja tidak menjelaskan ini pilihan minat di daftar
      // tombol pembaca layar, nama tetap diawali teks visualnya.
      c.setAttribute('aria-label', `${label.slice(label.indexOf(' ') + 1)}: ${t('pickTitle')}`);
    }
  });
  // Sedang ganti nama teman: render ulang daftar menghancurkan input +
  // nama yang belum disimpan (ganti bahasa di drawer yang sama, atau dari
  // tab YAP lain lewat storage yap-prefs). Lewati seperti handler storage
  // yap-friends — Simpan/Batal render ulang dari storage terbaru dengan
  // bahasa baru, jadi daftar ikut berganti sesudahnya.
  try {
    if (!document.querySelector('.friend-rename')) renderFriends();
    else {
      // Render dilewati demi input rename, tetapi label baris teman +
      // form rename-nya jangan tertinggal bahasa lama: perbarui di
      // tempat dari dataset baris (nama/kode), input tidak disentuh.
      document.querySelectorAll('.friend-row').forEach((row) => {
        const name = row.dataset.name || row.dataset.code || '';
        const dot = row.querySelector('.presence-dot');
        if (dot) { const lbl = name + ': ' + t(dot.classList.contains('online') ? 'online' : 'offline'); dot.setAttribute('aria-label', lbl); dot.title = lbl; }
        const call = row.querySelector('.btn-send');
        if (call) { const txt = [...call.childNodes].find((n) => n.nodeType === 3); if (txt) txt.textContent = ' ' + t('callBtn'); call.setAttribute('aria-label', t('callBtn') + ' ' + name); }
        const edit = row.querySelector('.friend-edit');
        if (edit) { edit.title = t('renameFriend').replace('{code}', row.dataset.code || ''); edit.setAttribute('aria-label', edit.title); }
        const del = row.querySelector('.friend-remove');
        if (del) { del.textContent = t('remove'); del.setAttribute('aria-label', t('remove') + ' ' + name); }
        const input = row.querySelector('.friend-rename input');
        if (input) input.setAttribute('aria-label', t('renameFriend').replace('{code}', row.dataset.code || ''));
        const save = row.querySelector('.friend-rename-save');
        if (save) { save.setAttribute('aria-label', t('saveName') + ' ' + name); save.title = save.getAttribute('aria-label'); }
        const cancel = row.querySelector('.friend-rename-cancel');
        if (cancel) { cancel.setAttribute('aria-label', t('cancel') + ' ' + name); cancel.title = cancel.getAttribute('aria-label'); }
      });
    }
  } catch (_) { /* friends UI not built yet */ }
  try { updateInterestsEntry(); } catch (_) { /* entry not built yet */ }
  try { renderStats(); } catch (_) { /* stats not built yet */ }
  updateOnlineLabel();
  // Tombol install dibuat dinamis saat beforeinstallprompt dengan bahasa
  // saat itu; ganti bahasa sesudahnya harus ikut menerjemahkan labelnya,
  // bukan tertinggal bahasa lama di beranda (ikon aria-hidden dipertahankan).
  const installBtn = document.querySelector('.install-btn');
  if (installBtn) {
    const txt = [...installBtn.childNodes].find((n) => n.nodeType === 3);
    if (txt) txt.textContent = ' ' + t('installAppLabel');
  }
  if (homeErrorKey) $('homeError').textContent = t(homeErrorKey);
  if (findingFriendCall) { const l=$('findingScopeLine'); if (l) l.textContent = t('callingFriend'); }
  else if (typeof state !== 'undefined' && state === 'finding') {
    // Baris cakupan + tips Finding dirender interval 1 detik dengan bahasa
    // saat itu; ganti bahasa (drawer Pengaturan selagi Finding, atau dari
    // tab YAP lain lewat storage yap-prefs) harus langsung menerjemahkan
    // keduanya, bukan tertinggal bahasa lama sampai tick berikutnya
    // sementara seluruh halaman sudah berganti (pola label ping/status).
    try { updateFindingScope(); } catch (_) { /* belum siap saat boot awal */ }
    try { updateFindingTip(); } catch (_) { /* belum siap saat boot awal */ }
  }
  // Kotak undangan teman dirender sekali saat undangan masuk; ganti bahasa
  // selagi undangan menunggu harus ikut menerjemahkan teks + nama
  // aksesibel Accept/Decline, bukan tertinggal bahasa lama.
  const inviteBoxEl = document.getElementById('inviteBox');
  if (inviteBoxEl && !inviteBoxEl.hidden) renderInviteText();
  // Petunjuk CC adalah teks sistem, bukan ucapan lawan: ganti bahasa
  // selagi petunjuk itu tampil harus ikut menerjemahkannya. Caption
  // ucapan lawan tidak ditandai hint, jadi tidak pernah ditimpa.
  const captionBoxEl = document.getElementById('captionBox');
  if (captionBoxEl && !captionBoxEl.hidden && captionBoxEl.dataset.hint === '1') {
    document.getElementById('captionText').textContent = t('ccHint');
  }
  // Toast "stranger left" dirender sekali saat lawan pergi; ganti bahasa
  // di Pengaturan selagi toast itu masih tampil (6 detik) harus ikut
  // menerjemahkannya, bukan tertinggal bahasa lama.
  const leftToastEl = document.getElementById('leftToast');
  if (leftToastEl && !leftToastEl.hidden) {
    document.getElementById('leftToastText').textContent = t('strangerLeftToast');
  }
  // Status feedback dirender sekali saat kirim (Mengirim/Terkirim/gagal);
  // ganti bahasa (termasuk dari tab lain) selagi modal terbuka harus ikut
  // menerjemahkannya dari kuncinya, bukan tertinggal bahasa lama.
  const fbStatusEl = document.getElementById('feedbackStatus');
  if (fbStatusEl && fbStatusEl.dataset.statusKey) {
    fbStatusEl.textContent = t(fbStatusEl.dataset.statusKey);
  }
  // Label ping kualitas koneksi dirender interval 3 detik dengan bahasa
  // saat itu; ganti bahasa selagi panggilan berjalan harus langsung
  // menerjemahkannya dari nilai ms terakhir, bukan menunggu tick berikut
  // dengan title/aria-label bahasa lama.
  const qualityEl = document.getElementById('qualityDot');
  if (qualityEl && !qualityEl.hidden && 'rtt' in qualityEl.dataset) {
    const rtt = qualityEl.dataset.rtt;
    const pingLabel = (rtt === '' ? t('connectionUnknown')
      : t('connectionPing').replace('{ms}', rtt)) + ': ' + t('callControls');
    qualityEl.title = pingLabel;
    qualityEl.setAttribute('aria-label', pingLabel);
  }
  updateMuteUI();
  renderChatEmpty();
  // Nama negara lawan dirender sekali saat match dengan bahasa UI saat
  // itu (countryName memakai uiLang, fallback "Stranger" diterjemahkan
  // saat itu juga): ganti bahasa selagi panggilan berjalan / di layar
  // selesai harus ikut menerjemahkannya, bukan tertinggal bahasa lama
  // sementara seluruh halaman sudah berganti. Nama bahasa lawan tetap
  // nama aslinya (LANGUAGE_NAMES), jadi tidak disentuh.
  const partnerMeta = window._partnerMeta;
  if (partnerMeta && ('country' in partnerMeta || 'language' in partnerMeta)) {
    const partnerName = partnerMeta.country ? countryName(partnerMeta.country) : t('stranger');
    $('partnerCountry').textContent = partnerName;
    $('partnerCountryBig').textContent = partnerName;
    const endedCountry = $('endedCountry');
    if (endedCountry && endedCountry.textContent && endedCountry.textContent !== '—') {
      endedCountry.textContent = partnerName;
    }
  }
  // Tautan internal yang baru dirender ulang i18n (mis. di safety3Desc)
  // harus ikut membawa tema kunjungan ini, bukan polos.
  try { syncVisitLinks(); } catch (_) { /* belum terdefinisi saat boot awal */ }
}

const store = {
  get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (_) {} },
};
// Tema dari ?theme= (tautan kiriman orang) hanya untuk kunjungan ini dan
// tidak disimpan (lihat applyTheme), tetapi kunjungan itu termasuk pindah
// ke /about atau /anonymous-voice-chat: tautan internal polos membuat tema
// tiba-tiba balik ke preferensi tersimpan di tengah kunjungan. Bawa
// ?theme= di tautan internal selama belum diganti sendiri; toggle tema
// menghapusnya (di bawah) agar pilihan sendiri yang tersimpan menang,
// termasuk sesudah reload URL yang sama.
let visitTheme = (() => { const q = new URLSearchParams(location.search).get('theme'); return (q === 'dark' || q === 'light') ? q : null; })();
// Bahasa kunjungan dari ?lang= pola yang sama: tidak disimpan permanen
// (persistedLanguage di bawah), tetapi harus bertahan pindah ke /about
// atau /anonymous-voice-chat dan pulang — tautan polos membuat halaman
// tujuan jatuh ke bahasa tersimpan dan bahasa kunjungan hilang di tengah
// kunjungan. Pilihan bahasa sendiri di Pengaturan menghapusnya (di bawah)
// agar reload URL yang sama tidak mengembalikan bahasa kiriman orang.
let visitLanguage = (() => { const q = new URLSearchParams(location.search).get('lang'); return Object.hasOwn(LANGUAGE_NAMES, q) ? q : null; })();
function syncVisitLinks() {
  document.querySelectorAll('a[href^="/"]').forEach((a) => {
    const h = new URL(a.getAttribute('href'), location.origin);
    if (!['/', '/about', '/anonymous-voice-chat'].includes(h.pathname)) return;
    if (visitTheme) h.searchParams.set('theme', visitTheme); else h.searchParams.delete('theme');
    if (visitLanguage) h.searchParams.set('lang', visitLanguage); else h.searchParams.delete('lang');
    a.setAttribute('href', h.pathname + h.search + h.hash);
  });
}
// Bahasa yang boleh tersimpan permanen: pilihan tersimpan/deteksi browser
// saat muat, atau yang dipilih sendiri di Pengaturan. Bahasa dari ?lang=
// (tautan kiriman orang, pola sama dengan ?theme=) hanya untuk kunjungan
// ini — tanpa ini dispatch change programatis di bawah ikut savePrefs dan
// menimpa bahasa pilihan pengguna selamanya; savePrefs lain (START, minat,
// wilayah) pun akan ikut menyimpan bahasa URL itu.
let persistedLanguage = null;
function savePrefs() {
  const p = prefs();
  if (persistedLanguage) p.language = persistedLanguage;
  try { localStorage.setItem('yap-prefs', JSON.stringify(p)); } catch (_) { /* private mode */ }
}
function loadPrefs() {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem('yap-prefs')); } catch (_) { /* ignore */ }
  // Tag bahasa browser bukan selalu "xx-YY": Filipino dilaporkan
  // "fil-PH" (potongan 2 hurufnya "fi", bukan "tl" yang dipakai YAP),
  // Indonesia lama "in-ID", dan tag berskrip "zh-Hans-CN" menaruh
  // negara di subtag ketiga, bukan kedua. Baca daftar bahasa browser
  // apa adanya: bahasa pertama yang didukung YAP (alias fil/in
  // dinormalkan), negara dari subtag 2 huruf pertama yang dikenal.
  const browserTags = (navigator.languages && navigator.languages.length
    ? navigator.languages : [navigator.language || 'en']);
  const langAliases = { fil: 'tl', in: 'id' };
  let browserLang = '', browserCountry = '';
  for (const tag of browserTags) {
    const parts = String(tag || '').split('-');
    const primary = (parts[0] || '').toLowerCase();
    const lang = langAliases[primary] || primary;
    if (!browserLang && Object.hasOwn(LANGUAGE_NAMES, lang)) browserLang = lang;
    if (!browserCountry) {
      for (const part of parts.slice(1)) {
        if (/^[A-Za-z]{2}$/.test(part) && COUNTRIES.includes(part.toUpperCase())) {
          browserCountry = part.toUpperCase(); break;
        }
      }
    }
    if (browserLang && browserCountry) break;
  }
  $('prefLanguage').value =
    (saved && Object.hasOwn(LANGUAGE_NAMES, saved.language) && saved.language) ||
    browserLang || 'en';
  persistedLanguage = $('prefLanguage').value;
  $('prefRegion').value = (saved && REGION_KEYS.includes(saved.region) && saved.region) || 'global';
  populateCountries();
  $('prefCountry').value =
    (saved && COUNTRIES.includes(saved.country) && saved.country) ||
    (COUNTRIES.includes(browserCountry) ? browserCountry : 'ID');
}

// ---------------------------------------------------------------------------
// Call state
// ---------------------------------------------------------------------------
let socket = null;
let localStream = null;
let pc = null;
let pendingIce = [];
let state = 'idle'; // idle | finding | connecting | in-call
let callEpoch = 0; // naik tiap panggilan ditutup: hasil async lawan lama dibuang
let matchedAt = 0; // waktu match panggilan ini, untuk menolak kode teman lawan lama
let inviteSeq = 0; // naik tiap undangan teman baru/batal: Accept yang telat dibuang
let muted = false;
let timerInterval = null;
let callStartedAt = null;
let findingSince = null;
let findingInterval = null;
let audioCtx = null;
let analyser = null;
let levelRaf = null;
let rtcConfig = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };

function show(name) {
  const prev = document.body.dataset.screen;
  document.body.dataset.screen = name;
  // Wake lock mengikuti state, bukan hanya panggilan tersambung: layar
  // Finding (antre acak bisa lama, telepon teman berdering sampai 50
  // detik) sebelumnya tidak menahan layar, jadi HP bisa tidur selagi
  // menunggu dan match/undangan terlewat. Idle (beranda/selesai,
  // termasuk layar hash pratinjau) melepasnya. closePeerConnection
  // tidak lagi melepas sendiri: Skip/connect-timeout/startPeerConnection
  // menutup pc lama tepat sebelum Finding/connecting berikutnya, dan
  // melepas di sana membuat layar bisa tidur di tengah penantian.
  if (typeof keepAwake === 'function') keepAwake(state !== 'idle');
  Object.entries(screens).forEach(([key, el]) => el.classList.toggle('active', key === name));
  // Focus management (2026-12-21): ganti layar menyembunyikan tombol yang
  // sedang fokus (START/SKIP/END), fokus jatuh ke body dan pengguna
  // keyboard/pembaca layar tidak tahu layar sudah berganti. Pindahkan
  // fokus ke judul layar baru (tabindex=-1), kecuali fokus sedang di
  // modal atau sudah di layar tujuan, dan hanya saat layar benar-benar
  // berganti (show() bisa terpanggil ulang saat reconnect).
  if (prev !== name) {
    const ae = document.activeElement;
    const inModal = ae && ae.closest && ae.closest('.modal,[role="dialog"]');
    const target = screens[name];
    if (!inModal && target && !(ae && target.contains(ae))) {
      const head = target.querySelector('h1[tabindex],h2[tabindex],.partner-header[tabindex]');
      if (head) head.focus({ preventScroll: true });
    }
  }
}
function setError(key) { homeErrorKey = key || ''; $('homeError').textContent = homeErrorKey ? t(homeErrorKey) : ''; }

async function loadConfig() {
  try {
    // Tanpa timeout, /config.json yang menggantung membuat
    // loadConfig().then(connectSocket) tidak pernah jalan: socket mati,
    // START tidak berfungsi, padahal fallback STUN sudah siap.
    // 8 detik memberi ruang spin-up server lambat sebelum menyerah.
    const res = await fetchTimeout('/config.json', null, 8000);
    if (res.ok) {
      // Respons 200 yang bentuknya rusak (proxy/error page JSON, server
      // salah konfigurasi) jangan menimpa fallback STUN: iceServers
      // bukan array / urls bukan stun-turn membuat RTCPeerConnection
      // melempar atau panggilan tanpa jalur ICE sama sekali. Hanya
      // server ICE yang valid yang dipakai; tidak ada yang valid =
      // fallback bawaan tetap hidup.
      const cfg = await res.json();
      const servers = cfg && Array.isArray(cfg.iceServers) ? cfg.iceServers.flatMap((srv) => {
        if (!srv || typeof srv !== 'object') return [];
        const urls = (Array.isArray(srv.urls) ? srv.urls : [srv.urls])
          .filter((u) => typeof u === 'string' && /^(stun|turn|turns):/i.test(u));
        if (!urls.length) return [];
        const clean = { urls: urls.length === 1 ? urls[0] : urls };
        if (typeof srv.username === 'string') clean.username = srv.username;
        if (typeof srv.credential === 'string') clean.credential = srv.credential;
        return [clean];
      }) : [];
      if (servers.length) {
        rtcConfig = { iceServers: servers };
        if (cfg.iceTransportPolicy === 'relay' || cfg.iceTransportPolicy === 'all') {
          rtcConfig.iceTransportPolicy = cfg.iceTransportPolicy;
        }
      }
    }
  } catch (_) { /* fall back to default STUN */ }
}

function updateFindingScope() {
  const elapsed = (Date.now() - findingSince) / 1000;
  const lang = Object.hasOwn(LANGUAGE_NAMES, prefs().language) ? LANGUAGE_NAMES[prefs().language] : prefs().language;
  const region = t('regions')[prefs().region];
  let text, tier;
  if (elapsed > 18) { tier = 'any'; text = t('scopeAny'); }
  else if (elapsed > 8 || prefs().region === 'global') { tier = 'global'; text = t('scopeGlobal').replace('{lang}', lang); }
  else { tier = 'strict'; text = t('scopeStrict').replace('{lang}', lang).replace('{region}', region); }
  // Hanya baris status di atas judul: menulis teks yang sama ke elemen
  // kedua membuat status pencarian tampil dobel di layar Finding.
  const line=$('findingScopeLine'); if(line) line.textContent=text;
  // Pelebaran cakupan (8/18 detik) adalah status message WCAG 4.1.3:
  // umumkan perubahan pertamanya lewat live region permanen, bukan tiap
  // tick 1 detik. Teks awal tidak diumumkan (judul Finding sudah fokus).
  // Yang dibandingkan tingkat cakupannya, bukan teksnya: ganti bahasa/
  // wilayah selagi Finding mengubah teks tanpa melebarkan cakupan, dan
  // itu jangan diumumkan seolah cakupan baru saja melebar.
  if (lastFindingScopeTier && tier !== lastFindingScopeTier) announceStatus(text);
  lastFindingScopeTier = tier;
}
let lastFindingScopeTier = '';
function startFinding() {
  findingFriendCall = false;
  state = 'finding';
  lastFindingScopeTier = '';
  findingSince = Date.now();
  show('finding');
  updateFindingScope();
  clearInterval(findingInterval);
  findingInterval = setInterval(updateFindingScope, 1000);
}
function stopFinding() { clearInterval(findingInterval); clearTimeout(friendCallTimer); friendCallTimer = null; friendCallDeadline = 0; findingFriendCall = false; }

let partnerLangCode = null;
function showPartner(partner) {
  // Payload matched yang rusak (negara/bahasa bukan kode sah) jangan
  // tampil mentah sebagai "[object Object]", jangan diteruskan ke
  // terjemahan caption/chat, dan jangan tersimpan sebagai meta teman
  // (jalur lain memanggil .toUpperCase() pada negara itu).
  const country = partner && typeof partner.country === 'string' && /^[A-Z]{2}$/.test(partner.country) ? partner.country : null;
  const language = partner && typeof partner.language === 'string' && Object.hasOwn(LANGUAGE_NAMES, partner.language) ? partner.language : null;
  partnerLangCode = language; window._partnerMeta = { country: country || undefined, language: language || undefined };
  $('partnerFlag').textContent = flagEmoji(country);
  $('partnerCountry').textContent = country ? countryName(country) : t('stranger');
  $('partnerLanguage').textContent = language ? LANGUAGE_NAMES[language] : '';
  $('partnerFlagBig').textContent = flagEmoji(country);
  $('partnerCountryBig').textContent = country ? countryName(country) : t('stranger');
}

// ---------------------------------------------------------------------------
// Chat (ephemeral, in-call only)
// ---------------------------------------------------------------------------
function renderChatEmpty() {
  const box = $('chatMessages');
  if (box.children.length === 0 || box.querySelector('.chat-empty')) {
    box.innerHTML = '';
    const div = document.createElement('div');
    div.className = 'chat-empty';
    div.textContent = t('chatEmpty');
    box.appendChild(div);
  }
}
function addChatBubble(text, mine, original) {
  const box = $('chatMessages');
  // Pesan lawan jangan menarik scroll ke bawah bila pengguna sedang
  // membaca pesan lama di atas; hanya ikuti bila sudah dekat dasar
  // (atau pesan sendiri, yang memang baru dikirim dari dasar).
  const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
  const empty = box.querySelector('.chat-empty');
  if (empty) empty.remove();
  const div = document.createElement('div');
  div.className = 'bubble ' + (mine ? 'mine' : 'theirs');
  div.dir = 'auto'; // arah teks mengikuti isi pesan, bukan bahasa UI
  div.textContent = text;
  if (original) {
    const small = document.createElement('div');
    small.className = 'bubble-original';
    small.dir = 'auto';
    small.textContent = original;
    div.appendChild(small);
  }
  box.appendChild(div);
  // Umumkan hanya pesan lawan, sekali, teks finalnya saja (terjemahan
  // bila ada; teks asli di .bubble-original tidak ikut dibacakan).
  // Pesan sendiri tidak diumumkan balik — pengguna baru mengetiknya.
  if (!mine) announceStatus(t('stranger') + ': ' + text);
  if (mine || nearBottom) box.scrollTop = box.scrollHeight;
  if (!mine && document.hidden && !chatTitleAlert) {
    chatTitleAlert = true; syncInviteTitle();
    try { navigator.vibrate && navigator.vibrate([60, 40, 60]); } catch (_) {}
  }
}
function clearChat() {
  $('chatMessages').innerHTML = '';
  $('chatInput').value = '';
  renderChatEmpty();
}
function sendChat() {
  const input = $('chatInput');
  const text = input.value.trim().slice(0, 500);
  if (!text || (state !== 'in-call' && state !== 'connecting')) return;
  // Socket putus: jangan tampilkan bubble seolah terkirim dan jangan
  // hapus ketikan pengguna — tidak ada yang menerima pesan itu
  // (pola sama dengan reaksi). Teks tetap di input agar bisa dikirim
  // ulang, dan keadaan koneksi diumumkan (kunci hiccup 25 bahasa).
  if (!socket || !socket.connected) { announceStatus(t('hiccup')); return; }
  socket.emit('chat', { text });
  addChatBubble(text, true);
  input.value = '';
  input.focus();
}

// ---------------------------------------------------------------------------
// Socket + WebRTC
// ---------------------------------------------------------------------------
function statsEvent(type){ try{ fetch('/stats/event',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type,country:prefs().country}),keepalive:true}).catch(()=>{}); }catch(_){} }
function joinQueue() {
  // START bisa ditekan sebelum /config.json selesai (socket belum dibuat):
  // tanpa ini joinQueue melempar, layar macet di Finding dengan mic menyala
  // dan tombol Cancel ikut melempar. Buat socket-nya di sini bila perlu.
  if (!socket) connectSocket();
  socket.emit('join_queue', prefs());
}
// Ganti bahasa/wilayah/negara/minat selagi Finding: teks cakupan membaca
// prefs() terbaru tiap detik, tetapi antrean server masih memegang prefs
// saat START ditekan — tanpa re-join ini pengguna terlihat mencari dengan
// pilihan baru padahal matchmaking memakai pilihan lama. Server memang
// mendukung re-join selagi antre (prefs diperbarui, jam pelebaran tidak
// direset). Saat menelepon teman jangan re-join: join_queue membatalkan
// undangan teman yang sedang menunggu di server.
function refreshQueuePrefs() {
  if (state === 'finding' && !findingFriendCall && socket) socket.emit('join_queue', prefs());
}

function connectSocket() {
  // Satu socket saja: jalur teman/START bisa membuatnya duluan sebelum
  // loadConfig selesai; panggilan kedua dari loadConfig.then tidak boleh
  // membuat socket baru yang menimpa yang lama (yang lama tetap terhubung
  // di server: hitungan online dobel, undangan bisa nyasar ke socket lama).
  if (socket) return;
  socket = io({ transports: ['websocket', 'polling'] });

  // Pill online harus jujur: angka rusak (objek/string/negatif dari
  // respons server yang tidak beres) jangan tampil mentah sebagai
  // "[object Object] online", dan saat socket putus angka terakhir
  // jangan menetap seolah masih live — kembali ke "—" seperti awal.
  socket.on('online_count', (n) => {
    if (!Number.isInteger(n) || n < 0) return;
    $('onlineCount').textContent = n; updateOnlineLabel();
  });
  socket.on('connect', () => {
    socket.emit('register_code', { code: myFriendCode() });
    // Reconnect selagi Pengaturan/Friends terbuka: titik hijau sudah
    // dimatikan saat disconnect, jangan tunggu interval presence 4 detik
    // berikutnya untuk menyalakannya lagi (pola buka Pengaturan/Friends).
    if (typeof checkPresence === 'function') checkPresence();
  });
  socket.on('partner_code', ({ code } = {}) => {
    // Kode rusak (objek/string bebas dari payload tidak beres) jangan
    // disimpan: tombol Add akan tampil dan mengaku "added", padahal
    // friendList membuang kode tak berformat saat dibaca lagi.
    if (!/^YAP-[A-Z0-9]{4}$/.test(code || '') || code === myFriendCode()) return;
    // Kode hanya sah untuk panggilan yang sudah berjalan ~60 detik (server
    // mengirimnya di detik ke-60 pairing). Kode lawan lama yang telat
    // datang setelah skip ke orang baru tiba saat match baru masih muda:
    // tanpa cek ini ia tersimpan, lalu tombol Add di menit pertama
    // panggilan baru menyimpan kode orang sebelumnya dengan negara/bahasa
    // orang baru. Ambang 50 detik memberi margin latensi/jam.
    if ((state === 'in-call' || state === 'connecting') && Date.now() - matchedAt >= 50000) {
      partnerCode = code;
      if (document.hidden && !addFriendTitleAlert) {
        addFriendTitleAlert = true; syncInviteTitle();
        try { navigator.vibrate?.([60, 40, 60]); } catch (_) {}
      }
    }
  });
  socket.on('friend_invite', ({ from } = {}) => {
    // Penelepon tanpa kode sah (payload rusak / kode sendiri) jangan
    // ditampilkan sebagai "[object Object] is calling": tolak di server
    // agar undangan pending-nya bersih, kotak tidak pernah muncul.
    if (!/^YAP-[A-Z0-9]{4}$/.test(from || '') || from === myFriendCode()) { socket.emit('friend_decline'); return; }
    if (state === 'in-call' || state === 'connecting') { socket.emit('friend_decline'); return; }
    inviteSeq++; // undangan baru: Accept undangan sebelumnya tidak sah lagi
    missedInviteTitleAlert = ''; // undangan aktif menggantikan penanda tak terjawab lama
    pendingInviteFrom = from;
    // Accept/Decline menyebut peneleponnya di nama aksesibel, bukan
    // kata generik tanpa objek di daftar tombol pembaca layar.
    renderInviteText();
    const inviteBox = document.getElementById('inviteBox');
    inviteBox.hidden = false;
    syncInviteTitle();
    try { navigator.vibrate && navigator.vibrate([60, 40, 60]); } catch (_) {}
    // Server mengakhiri undangan di 45 detik dan mengirim cancelled,
    // tetapi sinyal itu bisa terlewat (tab latar/socket tersendat):
    // kotak jangan tetap "memanggil" untuk undangan yang sudah mati.
    // Tenggat klien sama 45 detik; visibilitychange menutup yang lewat.
    inviteBox._goneAt = Date.now() + 45000;
    clearTimeout(inviteBox._t);
    inviteBox._t = setTimeout(() => {
      inviteBox._goneAt = 0;
      if (!inviteBox.hidden) { inviteSeq++; const goneFrom = pendingInviteFrom; pendingInviteFrom = ''; hideInviteBox(inviteBox); announceInviteCancelled(goneFrom); markMissedInvite(goneFrom); }
    }, 45000);
    if (!inviteBox.contains(document.activeElement)) invitePrevFocus = document.activeElement;
    inviteBox.focus();
  });
  // Panggilan teman gagal: banner error beranda yang menetap (role=alert,
  // bahasa pengguna), bukan alert() yang memblokir dan kasar di HP.
  const friendCallFailed = (key) => {
    // Sinyal gagal yang telat (kita sudah match acak) jangan menarik
    // keluar dari panggilan yang sedang jalan.
    if (state === 'in-call' || state === 'connecting') return;
    if (state === 'finding' && document.hidden) { friendFailTitleAlert = key; syncInviteTitle(); try { navigator.vibrate?.([60, 40, 60]); } catch (_) {} }
    // Mic yang sudah diambil untuk telepon teman harus mati juga:
    // tanpa ini indikator mic tetap menyala di beranda tanpa batas.
    state = 'idle'; stopFinding(); stopMic(); show('home'); setError(key);
    const err = $('homeError');
    if (err) err.scrollIntoView({ block: 'center',
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  // Penelepon membatalkan/timeout/putus: kotak undangan harus hilang,
  // bukan tetap "memanggil" selamanya lalu Accept-nya diam saja.
  socket.on('friend_invite_cancelled', () => { inviteSeq++; const goneFrom = pendingInviteFrom; pendingInviteFrom = ''; const b = document.getElementById('inviteBox'); const wasVisible = !b.hidden; clearTimeout(b._t); b._goneAt = 0; hideInviteBox(b); if (wasVisible) { announceInviteCancelled(goneFrom); markMissedInvite(goneFrom); } });
  socket.on('friend_offline', () => friendCallFailed('friendOffline'));
  socket.on('friend_busy', () => friendCallFailed('friendBusy'));
  socket.on('friend_declined', () => friendCallFailed('friendDeclined'));
  let captionSeq = 0;
  socket.on('caption', async ({ text } = {}) => {
    // Caption telat (kita sudah end/skip) jangan ditampilkan: cabang
    // bahasa-sama di bawah tidak melewati cek epoch cabang terjemahan,
    // jadi tanpa cek state ini caption lawan lama muncul lagi di
    // panggilan berikutnya sampai timer 6 detiknya habis.
    if (!ccOn || typeof text !== 'string' || !text.trim()) return;
    if (state !== 'in-call' && state !== 'connecting') return;
    if (document.hidden && !captionTitleAlert) {
      captionTitleAlert = true; syncInviteTitle();
      try { navigator.vibrate && navigator.vibrate([60, 40, 60]); } catch (_) {}
    }
    // Caption masuk = teks dari lawan (klien jahat bisa mengirim event
    // caption berisi link/handle/nomor/wallet, bukan hasil ucapan):
    // saring sama seperti chat masuk sebelum diterjemahkan/ditampilkan,
    // kalau tidak jalur scam yang sudah ditutup di chat terbuka lagi
    // lewat caption + teks aslinya.
    const clean = maskProfanity(maskChatLinks(text.slice(0, 500)));
    if (!clean.trim()) return;
    const seq = ++captionSeq;
    const epoch = callEpoch;
    const mine = $('prefLanguage').value;
    showCaption(clean);
    const translated = await translateText(clean, partnerLangCode, mine, true);
    // Terjemahan yang telat datang setelah skip/lawan pergi/CC dimatikan
    // tidak boleh nongol di layar selesai atau panggilan orang berikutnya.
    if (translated && translated.trim().toLowerCase() !== clean.trim().toLowerCase() &&
        seq === captionSeq && epoch === callEpoch && ccOn &&
        (state === 'in-call' || state === 'connecting')) showCaption(translated, clean);
  });
  socket.on('typing', () => {
    // Sinyal lawan lama yang telat (skip/lawan pergi) jangan menyalakan
    // indikator mengetik di layar selesai atau panggilan orang berikutnya.
    if (state !== 'in-call' && state !== 'connecting') return;
    const note = document.getElementById('typingNote');
    if (!note) return;
    // Indikator mengetik hanya titik visual (isi aria-hidden, nama di
    // aria-label): live region tidak mengumumkan aria-label, dan
    // melepas hidden saja tidak terpercaya dibacakan. Umumkan lewat
    // #statusLive hanya saat indikator baru muncul, bukan tiap sinyal
    // ulang 1,8 detik selagi lawan terus mengetik.
    if (note.hidden) announceStatus(t('partnerTyping'));
    if (document.hidden && !typingTitleAlert) {
      typingTitleAlert = true; syncInviteTitle();
      try { navigator.vibrate && navigator.vibrate([60, 40, 60]); } catch (_) {}
    }
    note.hidden = false;
    // Tenggat disimpan agar balik ke tab sesudah 2,6 detik lewat bisa
    // menyembunyikan seketika (timeout tab latar diperlambat browser).
    note._goneAt = Date.now() + 2600;
    clearTimeout(note._t); note._t = setTimeout(() => { note._goneAt = 0; note.hidden = true; }, 2600);
  });
  socket.on('reaction', ({ emoji } = {}) => {
    if (state !== 'in-call' && state !== 'connecting') return;
    // Whitelist dicek SEBELUM melayang: payload rusak (teks bebas/objek)
    // tidak boleh tampil mentah di layar panggilan sebagai reaksi.
    if (!['👍','😂','❤️','🔥','👏'].includes(emoji)) return;
    floatReaction(emoji);
    if (document.hidden) {
      const firstUnread = !reactionTitleAlert;
      reactionTitleAlert = emoji; syncInviteTitle();
      if (firstUnread) { try { navigator.vibrate && navigator.vibrate([60, 40, 60]); } catch (_) {} }
    }
    // Reaksi lawan hanya melayang visual; umumkan lewat live region agar
    // pengguna screen reader tahu lawan bereaksi.
    announceStatus(t('partnerReaction') + ' ' + emoji);
  });

  socket.on('waiting', () => {
    if (state === 'finding' || state === 'connecting') show('finding');
  });

  socket.on('matched', async (payload) => {
    // Payload kosong/rusak jangan membuka layar panggilan hantu atau
    // melempar saat destrukturisasi: tetap di antrean seperti belum match.
    if (!payload || typeof payload !== 'object') return;
    // Matched dobel/telat selagi panggilan berjalan jangan merobohkan
    // panggilan yang sehat: handler ini mereset timer/kode teman dan
    // startPeerConnection menutup pc lama. Match sah hanya datang saat
    // finding (acak/skip/telepon teman) atau idle (terima undangan).
    if (state === 'connecting' || state === 'in-call') return;
    const { partner } = payload;
    const initiator = payload.initiator === true;
    stopFinding();
    connectRetryTitleAlert = false;
    matchedAt = Date.now();
    state = 'connecting';
    clearTimeout(window._connectTimer);
    // Tenggat disimpan: timeout 25 detik diperlambat di tab latar, jadi
    // handler visibilitychange menjalankannya seketika saat balik ke tab
    // sesudah tenggat lewat (pola caption/typing/toast).
    window._connectDeadline = Date.now() + 25000;
    window._connectTimer = setTimeout(() => {
      window._connectDeadline = 0;
      if (state === 'connecting') { closePeerConnection(); startFinding(); socket.emit('skip'); if (document.hidden) { connectRetryTitleAlert = true; syncInviteTitle(); try { navigator.vibrate && navigator.vibrate([60, 40, 60]); } catch (_) {} } }
    }, 25000);
    clearChat();
    // Kode teman + tombol Add milik panggilan sebelumnya tidak boleh
    // terbawa: panggilan baru yang putus cepat (<60 dtk) akan menampilkan
    // tombol Add di layar selesai untuk orang lama (dengan negara/bahasa
    // orang baru), dan tombol in-call yang sudah ✓+disabled tidak pernah
    // bisa dipakai lagi untuk orang berikutnya. onConnected mereset
    // variabelnya, tetapi itu terlambat untuk jalur putus-cepat ini.
    partnerCode = null; callSeconds = 0; codeShared = false; addedPartnerCode = null;
    const addCallBtn = document.getElementById('btnAddPartnerCall');
    if (addCallBtn) { addCallBtn.hidden = true; addCallBtn.disabled = false; setAddFriendBtn(addCallBtn, '＋', 'addFriendLabel'); }
    // Pembuka obrolan mulai segar tiap match baru: tanpa ini kelas 'gone'
    // dari panggilan sebelumnya (mengetik chat / 45 detik lewat) menetap,
    // sehingga skip ke orang berikutnya tidak pernah menampilkannya lagi.
    if (typeof resetIcebreakers === 'function') resetIcebreakers();
    showPartner(partner);
    show('call');
    setCallHint('connecting');
    if (document.hidden) {
      matchTitleAlert = true; syncInviteTitle();
      try { navigator.vibrate && navigator.vibrate([60, 40, 60]); } catch (_) {}
    }
    await startPeerConnection(initiator);
    // Lawan bisa pergi selagi offer dibuat: jangan nyalakan caption
    // (pendengaran mic) di layar selesai/beranda setelah panggilan mati.
    if (pc && (state === 'connecting' || state === 'in-call')) startCaptions();
  });

  let chatChain = Promise.resolve();
  socket.on('chat', ({ text } = {}) => {
    const epoch = callEpoch;
    chatChain = chatChain.then(() => handleChat(text, epoch)).catch(() => {});
  });
  async function handleChat(text, epoch) {
    if (typeof text !== 'string') return;
    const clean = maskProfanity(maskChatLinks(text.slice(0, 500)));
    const mine = $('prefLanguage').value;
    if (partnerLangCode && partnerLangCode !== mine) {
      try {
        const translated = await translateText(clean, partnerLangCode, mine);
        if (epoch !== callEpoch) return; // chat lawan lama, panggilan sudah berganti
        if (translated && translated.trim().toLowerCase() !== clean.trim().toLowerCase()) {
          addChatBubble(translated, false, clean);
          return;
        }
      } catch {}
    }
    if (epoch !== callEpoch) return;
    addChatBubble(clean, false);
  }

  socket.on('signal', async (data) => {
    if (!pc) return;
    // Ikat ke pc panggilan ini: skip/lawan pergi selagi await berjalan
    // mengganti pc global, dan sinyal lama tidak boleh diterapkan ke
    // (atau dijawab atas nama) panggilan orang berikutnya.
    const currentPc = pc;
    try {
      if (data.type === 'offer') {
        await currentPc.setRemoteDescription(data.sdp);
        if (pc !== currentPc) return;
        await flushIce(currentPc);
        if (pc !== currentPc) return;
        const answer = await currentPc.createAnswer();
        if (pc !== currentPc) return;
        await currentPc.setLocalDescription(answer);
        if (pc !== currentPc) return;
        socket.emit('signal', { type: 'answer', sdp: currentPc.localDescription });
      } else if (data.type === 'answer') {
        await currentPc.setRemoteDescription(data.sdp);
        if (pc !== currentPc) return;
        await flushIce(currentPc);
      } else if (data.type === 'ice' && data.candidate) {
        if (currentPc.remoteDescription) await currentPc.addIceCandidate(data.candidate);
        // Antrean kandidat sebelum remote description dibatasi: lawan
        // rusak/jahat yang tidak pernah mengirim offer/answer bisa
        // menumpuk kandidat 240/menit tanpa batas (memori tumbuh, dan
        // flushIce nanti mencoba semuanya berurutan menunda jawaban).
        // Panggilan normal hanya belasan kandidat; 64 sudah longgar.
        else if (pc === currentPc && pendingIce.length < 64) pendingIce.push(data.candidate);
      }
    } catch (err) {
      console.error('signaling error', err);
    }
  });

  socket.on('partner_left', () => {
    // Ambil durasi/negara/bahasa SEBELUM closePeerConnection: penutupan itu
    // mereset callTimer ke 00:00, jadi membaca sesudahnya membuat layar
    // selesai selalu menampilkan 00:00 walau ngobrolnya lama (jalur btnEnd
    // sudah membaca sebelum menutup, jalur lawan-pergi ini yang tertinggal).
    const endedDuration = $('callTimer').textContent;
    const endedCountry = $('partnerCountry').textContent;
    const endedLanguage = $('partnerLanguage').textContent || '—';
    closePeerConnection();
    if (state === 'finding' && localStream) { joinQueue(); return; }
    if (state === 'in-call' || state === 'connecting') {
      $('endedDuration').textContent = endedDuration;
      $('endedCountry').textContent = endedCountry;
      $('endedLanguage').textContent = endedLanguage;
      setEndedText('strangerLeftTitle', 'strangerLeftSub');
      resetRate();
      state = 'idle'; stopFinding(); clearChat(); stopMic();
      show('ended');
      if (document.hidden) { endedTitleAlert = true; syncInviteTitle(); }
      try { navigator.vibrate && navigator.vibrate(60); } catch (_) {}
    }
  });

  socket.on('rate_limited', () => goHome('rateLimited'));
  socket.on('cooldown', () => goHome('cooldown'));
  socket.on('disconnect', () => {
    $('onlineCount').textContent = '—'; updateOnlineLabel();
    // Titik hijau teman sama tidak jujurnya dengan angka online basi:
    // socket putus berarti status teman tidak diketahui lagi, jadi
    // matikan titiknya (label ikut offline) sampai reconnect mengecek
    // ulang — jangan biarkan teman terlihat online padahal kita offline.
    document.querySelectorAll('.presence-dot.online').forEach((d) => {
      d.classList.remove('online');
      const lbl = (d.dataset.name || d.dataset.code) + ': ' + t('offline');
      d.setAttribute('aria-label', lbl); d.title = lbl;
    });
    // Kotak undangan masuk ikut mati saat socket KITA putus: undangan di
    // server menunjuk socket lama, jadi Accept sesudahnya hanya ter-buffer
    // socket.io lalu terkirim dari socket baru yang tidak dikenal server —
    // tidak terjadi apa-apa dan mic tertinggal menyala di beranda.
    // inviteSeq++ juga membatalkan Accept yang sedang menunggu izin mic
    // (jalur seq-mismatch-nya mematikan mic + memberi tahu pengguna).
    inviteSeq++; const inviteGoneFrom = pendingInviteFrom; pendingInviteFrom = '';
    const ib = document.getElementById('inviteBox'); const inviteWasVisible = !ib.hidden;
    clearTimeout(ib._t); ib._goneAt = 0; hideInviteBox(ib);
    // Undangan ikut hilang karena socket kita putus selagi idle: tanpa
    // ini kotak hilang + fokus pindah tanpa penjelasan (goHome di bawah
    // hanya jalan untuk state bukan idle).
    if (inviteWasVisible) markMissedInvite(inviteGoneFrom);
    if (inviteWasVisible && state === 'idle') announceStatus(t('disconnected'));
    if (state !== 'idle') goHome('disconnected');
  });
}

async function flushIce(targetPc) {
  const queue = pendingIce;
  pendingIce = [];
  for (const candidate of queue) {
    if (pc !== targetPc) return; // panggilan berganti: kandidat lama dibuang
    try { await targetPc.addIceCandidate(candidate); } catch (_) { /* stale candidate */ }
  }
}

let isInitiator=false;
let hiccupShown=false; // satu episode tersendat diumumkan sekali, bukan tiap event state
async function startPeerConnection(initiator) {
  isInitiator=initiator; hiccupShown=false;
  closePeerConnection();
  pendingIce = [];
  const currentPc = new RTCPeerConnection(rtcConfig);
  pc = currentPc;
  localStream.getTracks().forEach((track) => currentPc.addTrack(track, localStream));

  currentPc.onicecandidate = (event) => {
    // Kandidat pc lama tidak boleh terkirim ke lawan panggilan baru.
    if (event.candidate && pc === currentPc) socket.emit('signal', { type: 'ice', candidate: event.candidate });
  };
  currentPc.ontrack = (event) => {
    if (pc !== currentPc) return;
    const [remoteStream] = event.streams;
    $('remoteAudio').srcObject = remoteStream;
    ensureRemoteAudio();
    watchLevels(remoteStream);
    onConnected();
  };
  currentPc.onconnectionstatechange = () => {
    if (pc !== currentPc) return;
    if (currentPc.connectionState === 'connected') {
      // Pulih dari tersendat: kembalikan teks petunjuk (sebelumnya teks
      // hiccup menetap walau suara sudah balik) + umumkan ke SR.
      if (hiccupShown && state === 'in-call') { hiccupShown = false; hiccupTitleAlert = false; syncInviteTitle(); setCallHint('hint'); announceStatus(t('hint')); }
      onConnected();
    }
    if (['failed', 'disconnected', 'closed'].includes(currentPc.connectionState) && state === 'in-call') {
      setCallHint('hiccup');
      // Status koneksi hanya visual: umumkan sekali per episode (WCAG 4.1.3).
      if (!hiccupShown) { hiccupShown = true; announceStatus(t('hiccup')); if (document.hidden) { hiccupTitleAlert = true; syncInviteTitle(); try { navigator.vibrate && navigator.vibrate([60, 40, 60]); } catch (_) {} } }
      if (currentPc.connectionState === 'failed' && isInitiator) {
        currentPc.createOffer({ iceRestart: true }).then(async (offer) => {
          if (pc !== currentPc) return;
          await currentPc.setLocalDescription(offer);
          if (pc !== currentPc) return;
          socket.emit('signal', { type: 'offer', sdp: currentPc.localDescription });
        }).catch(() => {});
      }
    }
  };

  if (initiator) {
    const offer = await currentPc.createOffer();
    if (pc !== currentPc) return;
    await currentPc.setLocalDescription(offer);
    if (pc !== currentPc) return;
    socket.emit('signal', { type: 'offer', sdp: currentPc.localDescription });
  }
}

function onConnected() {
  if (state === 'in-call') return;
  clearTimeout(window._connectTimer); window._connectDeadline = 0;
  state = 'in-call';
  if(typeof keepAwake==='function')keepAwake(true);
  playConnectSound();
  partnerCode = null; callSeconds = 0; codeShared = false; statsRecorded=false;
  setCallHint('hint');
  callStartedAt = Date.now();
  clearInterval(timerInterval);
  timerInterval = setInterval(updateTimer, 500);
  updateTimer();
}
function updateTimer() {
  const s = Math.floor((Date.now() - callStartedAt) / 1000);
  callSeconds = s;
  // >= (not ===): a throttled background timer can jump past 60 entirely.
  if (s >= 60 && !codeShared && socket) { codeShared = true; socket.emit('share_code'); }
  const addBtn = document.getElementById('btnAddPartnerCall');
  if (addBtn) addBtn.hidden = !(s >= 60 && partnerCode);
  $('callTimer').textContent =
    String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}

let levelToken = 0;
let levelSource = null;
function watchLevels(remoteStream) {
  const token = ++levelToken;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    // Lepas node panggilan sebelumnya: konteks dipakai bersama, jadi source
    // lama yang tetap terhubung menumpuk graph audio tiap panggilan baru.
    if (levelSource) { try { levelSource.disconnect(); } catch (_) {} levelSource = null; }
    const source = audioCtx.createMediaStreamSource(remoteStream);
    levelSource = source;
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);
    const data = new Uint8Array(analyser.frequencyBinCount);
    const bars = document.querySelectorAll('.bars span');
    const orb = $('voiceOrb');
    const tick = () => {
      if (!analyser || token !== levelToken) return;
      analyser.getByteFrequencyData(data);
      const level = data.reduce((a, b) => a + b, 0) / data.length / 255;
      orb.classList.toggle('speaking', level > 0.06);
      const pct = Math.min(100, Math.round(level * 100));
      if (orb.getAttribute('aria-valuenow') !== String(pct)) { orb.setAttribute('aria-valuenow', String(pct)); orb.setAttribute('aria-valuetext', pct + '%'); }
      bars.forEach((bar, i) => {
        const v = data[Math.floor((i + 1) * data.length / 8)] / 255;
        bar.style.height = Math.max(14, v * 56) + 'px';
      });
      levelRaf = requestAnimationFrame(tick);
    };
    tick();
  } catch (_) { /* level meter is decorative */ }
}

function closePeerConnection() {
  if (matchTitleAlert || chatTitleAlert || captionTitleAlert || addFriendTitleAlert || typingTitleAlert || reactionTitleAlert || endedTitleAlert || friendFailTitleAlert || missedInviteTitleAlert || friendOnlineTitleAlert || connectRetryTitleAlert || hiccupTitleAlert || micTitleAlert || remoteAudioBlocked) { remoteAudioBlocked = false; matchTitleAlert = false; chatTitleAlert = false; captionTitleAlert = false; addFriendTitleAlert = false; typingTitleAlert = false; reactionTitleAlert = ''; endedTitleAlert = false; friendFailTitleAlert = ''; missedInviteTitleAlert = ''; friendOnlineTitleAlert = null; connectRetryTitleAlert = false; hiccupTitleAlert = false; micTitleAlert = false; syncInviteTitle(); }
  callEpoch++;
  if(typeof recordStats==='function')recordStats();
  if (pc) { pc.close(); pc = null; } if (typeof stopCaptions === 'function') stopCaptions(); // wake lock disinkronkan show() dari state (lihat di sana)
  pendingIce = [];
  $('remoteAudio').srcObject = null;
  clearInterval(timerInterval);
  const qualityDot=document.getElementById('qualityDot'); if(qualityDot)qualityDot.hidden=true;
  const typingNote=document.getElementById('typingNote'); if(typingNote){clearTimeout(typingNote._t);typingNote._goneAt=0;typingNote.hidden=true;}
  // Reaksi melayang hidup 2,4 detik: tanpa dibersihkan, reaksi lawan lama
  // masih melayang di layar panggilan orang berikutnya setelah skip cepat.
  document.querySelectorAll('.float-reaction').forEach((el) => el.remove());
  $('callTimer').textContent = '00:00';
  if (levelRaf) cancelAnimationFrame(levelRaf);
  levelToken++;
  if (levelSource) { try { levelSource.disconnect(); } catch (_) {} levelSource = null; }
  analyser = null;
  $('voiceOrb').classList.remove('speaking');
  $('voiceOrb').setAttribute('aria-valuenow', '0'); $('voiceOrb').setAttribute('aria-valuetext', '0%');
  // Bar waveform jangan tertinggal setinggi suara lawan terakhir:
  // orb sudah 0% tetapi bar membeku tinggi, lalu panggilan berikutnya
  // dibuka dengan waveform lawan lama sebelum tick meter pertama
  // (atau selamanya bila analyser panggilan itu gagal dibuat).
  // Kosongkan tinggi inline agar kembali ke tinggi dasar CSS.
  document.querySelectorAll('.bars span').forEach((bar) => { bar.style.height = ''; });
}

function stopMic() {
  if (localStream) {
    localStream.getTracks().forEach((track) => track.stop());
    localStream = null;
  }
  muted = false;
  updateMuteUI();
}

function goHome(message) {
  const wasActive = state !== 'idle';
  state = 'idle';
  stopFinding();
  closePeerConnection();
  clearChat();
  stopMic();
  show('home');
  setError(message || '');
  // Kegagalan yang memulangkan pengguna ke beranda (koneksi putus selagi
  // Finding/panggilan, rate-limit, cooldown, batas 50 detik telepon teman)
  // saat tab di latar hanya jadi banner yang menunggu: judul tab biasa dan
  // HP diam, jadi pengguna di app lain tidak tahu pencariannya sudah mati
  // (pola telepon-teman-gagal, kunci yang sama sudah ada di 25 bahasa).
  // Hanya dari keadaan aktif: goHome saat idle (mis. sinyal telat) tidak
  // menggetarkan HP untuk kejadian yang tidak sedang ditunggu pengguna.
  // closePeerConnection di atas membersihkan penanda lama, jadi penanda
  // ini dipasang sesudahnya; dibersihkan saat balik ke tab.
  if (wasActive && document.hidden && ['disconnected', 'rateLimited', 'cooldown', 'friendOffline'].includes(message)) {
    friendFailTitleAlert = message; syncInviteTitle();
    try { navigator.vibrate && navigator.vibrate([60, 40, 60]); } catch (_) {}
  }
}

// Satu permintaan mic bersama: Start dan telepon/terima teman bisa
// bersamaan selagi izin mic ditunggu; tanpa ini dua getUserMedia jalan,
// yang terakhir menimpa localStream dan stream pertama bocor (mic tetap
// menyala, tidak pernah ada yang menghentikannya).
let micRequest = null;
async function acquireMic() {
  // Track mic bisa mati di luar kendali kita (headset dicabut, izin
  // dicabut OS/browser): readyState-nya jadi 'ended' dan tidak bisa
  // dihidupkan lagi. Stream mati itu jangan dipakai ulang — panggilan
  // berikutnya akan bisu total tanpa error apa pun. Buang dan minta
  // getUserMedia baru di bawah.
  if (localStream && !localStream.getAudioTracks().some((tr) => tr.readyState === 'live')) {
    localStream.getTracks().forEach((track) => track.stop());
    localStream = null;
  }
  if (localStream) return localStream;
  if (!micRequest) {
    micRequest = navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      video: false,
    }).then((stream) => {
      if (localStream && localStream !== stream) {
        stream.getTracks().forEach((track) => track.stop());
        return localStream;
      }
      localStream = stream;
      // Stream pengganti (track lama mati) lahir dengan track menyala:
      // keadaan mute pengguna yang masih berlaku harus ikut diterapkan,
      // kalau tidak tombol terlihat UNMUTE padahal suara terkirim.
      stream.getAudioTracks().forEach((track) => { track.enabled = !muted; });
      // Mic mati di luar kendali kita selagi Finding/panggilan (headset
      // dicabut, izin dicabut OS): track.stop() dari stopMic tidak
      // memicu ended, jadi event ini murni kematian eksternal. Beri
      // tahu jujur (petunjuk panggilan + pengumuman + judul tab/getaran
      // bila di latar), lalu coba pulihkan sendiri: stream baru dari
      // acquireMic (keadaan mute ikut diterapkan di sana) dipasang ke
      // sender panggilan yang sama lewat replaceTrack. Gagal pulih =
      // penanda tetap menyala sampai pengguna balik/berakhir.
      stream.getAudioTracks().forEach((track) => {
        track.onended = () => {
          if (localStream !== stream) return;
          if (state !== 'finding' && state !== 'connecting' && state !== 'in-call') return;
          announceStatus(t('micBlocked'));
          if (state === 'connecting' || state === 'in-call') setCallHint('micBlocked');
          if (document.hidden && !micTitleAlert) {
            micTitleAlert = true; syncInviteTitle();
            try { navigator.vibrate && navigator.vibrate([60, 40, 60]); } catch (_) {}
          }
          const pcAtEnd = pc; const epoch = callEpoch;
          acquireMic().then(async (ns) => {
            if (epoch !== callEpoch) return;
            const nt = ns.getAudioTracks()[0];
            if (pcAtEnd && pc === pcAtEnd && nt) {
              const sender = pc.getSenders().find((sd) => sd.track && sd.track.kind === 'audio');
              if (sender) await sender.replaceTrack(nt);
            }
            if (epoch !== callEpoch) return;
            micTitleAlert = false; syncInviteTitle();
            const hint = $('callHint');
            if (hint && hint.dataset.i18n === 'micBlocked' && (state === 'connecting' || state === 'in-call')) setCallHint('hint');
          }).catch(() => {});
        };
      });
      return stream;
    }).finally(() => { micRequest = null; });
  }
  return micRequest;
}

let starting = false;
async function startTalking() {
  if (starting || state === 'finding' || state === 'connecting' || state === 'in-call') return;
  starting = true;
  try { await startTalkingInner(); } finally { starting = false; }
}
async function startTalkingInner() {
  setError('');
  savePrefs();
  statsEvent('start');
  // Socket yang tadinya terhubung lalu putus selagi izin mic ditunggu
  // harus dibedakan dari socket baru yang memang belum terhubung (emit
  // pertamanya sah terbuffer sampai connect, pola Call teman).
  const wasConnected = !!(socket && socket.connected);
  try {
    await acquireMic();
  } catch (_) {
    // Mic ditolak selagi telepon/undangan teman sudah jalan: jangan
    // menimpa layar panggilan itu dengan error beranda.
    if (state === 'idle') setError('micError');
    return;
  }
  // Izin mic bisa lama: bila selagi ditunggu pengguna menelepon/menerima
  // teman dan sudah finding/match, START ini batal — tanpa cek ini
  // antrean acak ikut masuk dan layar/state ditimpa jadi Finding
  // padahal panggilan teman masih berjalan (kebalikan guard telepon
  // teman run sebelumnya).
  if (state !== 'idle') return;
  // Socket putus selagi izin mic ditunggu: handler disconnect sudah
  // jalan saat state masih idle, jadi tidak ada yang memulangkan kita
  // sesudah ini — join_queue terbuffer dan layar Finding mengklaim
  // sedang mencari (cakupannya ikut melebar) padahal kita offline,
  // mic menyala tanpa batas waktu bila reconnect tidak pernah datang.
  // Jangan masuk antrean; matikan mic + beri tahu jujur (pola Call
  // teman/Accept undangan).
  if (wasConnected && (!socket || !socket.connected)) { goHome('disconnected'); return; }
  startFinding();
  joinQueue();
}

function updateMuteUI() {
  // Label tombol ini berubah mengikuti keadaan (MUTE<->UNMUTE), jadi
  // aria-pressed tidak dipakai: label berubah + pressed membuat SR
  // mengumumkan keadaan dobel yang membingungkan ("UNMUTE, pressed").
  // Pola yang sama untuk Tes mic di bawah; tombol berlabel tetap
  // (CC, tema) tetap memakai aria-pressed.
  $('muteLabel').textContent = muted ? t('unmute') : t('mute');
  // Nama aksesibel diawali teks visual keadaan saat ini + konteks grup,
  // sama seperti SKIP/END CALL/REPORT; tanpa ini MUTE/UNMUTE lepas konteks
  // di daftar tombol pembaca layar.
  $('btnMute').setAttribute('aria-label', `${muted ? t('unmute') : t('mute')}: ${t('callControls')}`);
  $('muteIcon').classList.toggle('muted', muted);
}


// --- Overlay history: tombol kembali HP menutup drawer/modal, bukan keluar
// situs. Buka overlay = pushState satu entri; back = popstate menutup yang
// paling atas; tutup lewat UI mengonsumsi entri itu (history.back teredam).
const overlayStack = [];
const overlayReturnFocus = new Map();
const overlayClosedAt = new Map();
let overlaySuppressPop = false;
let overlayTransfer = false;
function overlayFocusable(el) {
  return [...el.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])')]
    .filter((n) => !n.hidden && n.getClientRects().length && getComputedStyle(n).visibility !== 'hidden');
}
// aria-modal saja tidak cukup: pembaca layar masih bisa menjelajah
// halaman di belakang modal (dukungan aria-modal tidak konsisten).
// inert membuat latar benar-benar tidak terjangkau keyboard/pointer/
// pembaca layar selama modal terbuka. Script/audio dan live-region
// pengumuman (salin kode teman) dikecualikan agar tetap bekerja.
function syncOverlayInert() {
  const open = document.querySelector('.modal-backdrop:not([hidden])');
  for (const child of document.body.children) {
    const exempt = child === open || child.tagName === 'SCRIPT' ||
      child.tagName === 'AUDIO' || child.hasAttribute('aria-live');
    child.inert = !!open && !exempt;
  }
}
function restoreOverlayFocus(el) {
  if (!el) return;
  const target = overlayReturnFocus.get(el.id);
  overlayReturnFocus.delete(el.id);
  // Jangan kembalikan fokus ke tombol di dalam modal yang baru ditutup
  // (mis. Call di daftar Teman) atau elemen yang sudah tidak terlihat.
  if (target && document.contains(target) && !target.closest('.modal-backdrop[hidden]') && target.getClientRects().length) {
    target.focus({ preventScroll: true });
  }
}
function openOverlay(el) {
  if (!el || !el.hidden) return;
  // Ketukan dobel tombol tutup/backdrop: ketukan pertama menutup modal,
  // ketukan kedua mendarat di tombol pembuka di bawahnya (gear Pengaturan
  // persis di bawah tombol tutup drawer) dan modal yang baru ditutup
  // terbuka lagi seolah tombol tutupnya rusak. Pembukaan ulang modal yang
  // sama dalam 350ms sesudah ditutup dianggap ketukan hantu itu; ketukan
  // sengaja berikutnya tetap membuka seperti biasa.
  if (Date.now() - (overlayClosedAt.get(el.id) || 0) < 350) return;
  // Ingat pemicu untuk fokus kembali. Pindah drawer -> modal mewarisi
  // pemicu drawer, bukan item menu di dalam drawer yang disembunyikan.
  const active = document.activeElement;
  let target = active && active !== document.body ? active : null;
  const fromBackdrop = target && target.closest ? target.closest('.modal-backdrop') : null;
  if (fromBackdrop && fromBackdrop !== el) target = overlayReturnFocus.get(fromBackdrop.id) || null;
  if (target && !el.contains(target)) overlayReturnFocus.set(el.id, target);
  else overlayReturnFocus.delete(el.id);
  el.hidden = false;
  // Drawer Pengaturan juga berisi daftar teman + titik hijau, tetapi
  // membuka Pengaturan tidak pernah memicu cek presence (Friends sudah):
  // titiknya basi/mati semua sampai interval 4 detik berikutnya.
  if (el.id === 'settingsModal' && typeof checkPresence === 'function') checkPresence();
  syncOverlayInert();
  try {
    if (overlayTransfer) {
      overlayTransfer = false;
      if (overlayStack.length) overlayStack[overlayStack.length - 1] = el.id;
      else overlayStack.push(el.id);
      history.replaceState({ yapOverlay: el.id }, '');
    } else {
      overlayStack.push(el.id);
      history.pushState({ yapOverlay: el.id }, '');
    }
  } catch (_) {}
  // Fokus masuk ke dialog (bukan tetap di tombol belakang modal);
  // Tab pertama lalu mendarat di kontrol pertama di dalamnya.
  const dialog = el.querySelector('.modal');
  if (dialog) { dialog.tabIndex = -1; dialog.focus({ preventScroll: true }); }
}
function closeOverlay(el) {
  if (!el || el.hidden) return;
  el.hidden = true;
  overlayClosedAt.set(el.id, Date.now());
  // Tes mic hidup di dalam Pengaturan: menutup drawer harus mematikan mic-nya,
  // bukan membiarkannya menyala di belakang layar sampai tombol Stop ditekan.
  if (el.id === 'settingsModal') stopMicTest();
  syncOverlayInert();
  const i = overlayStack.lastIndexOf(el.id);
  if (i >= 0) {
    const wasTop = i === overlayStack.length - 1;
    overlayStack.splice(i, 1);
    if (wasTop) {
      try { overlaySuppressPop = true; history.back(); } catch (_) { overlaySuppressPop = false; }
    }
  }
  restoreOverlayFocus(el);
}
function closeAllOverlays() {
  stopMicTest();
  const topId = overlayStack[overlayStack.length - 1];
  document.querySelectorAll('.modal-backdrop:not([hidden])').forEach((m) => { m.hidden = true; overlayClosedAt.set(m.id, Date.now()); });
  syncOverlayInert();
  const depth = overlayStack.length;
  overlayStack.length = 0;
  if (depth) {
    try { overlaySuppressPop = true; history.go(-depth); } catch (_) { overlaySuppressPop = false; }
  }
  if (topId) restoreOverlayFocus(document.getElementById(topId));
  overlayReturnFocus.clear();
}
window.addEventListener('popstate', () => {
  if (overlaySuppressPop) { overlaySuppressPop = false; return; }
  const topId = overlayStack.pop();
  if (topId) {
    const el = document.getElementById(topId);
    if (el) { el.hidden = true; overlayClosedAt.set(topId, Date.now()); if (topId === 'settingsModal') stopMicTest(); syncOverlayInert(); restoreOverlayFocus(el); }
  }
});

// --- UI wiring -------------------------------------------------------------
loadPrefs();
applyI18n();

// Nilai pref yang terakhir benar-benar diterapkan: perubahan select yang
// terantre sesudah drawer ditutup dikembalikan ke nilai ini (di bawah).
const appliedPrefValues = {
  prefLanguage: $('prefLanguage').value,
  prefRegion: $('prefRegion').value,
  prefCountry: $('prefCountry').value,
};
['prefLanguage', 'prefRegion', 'prefCountry'].forEach((id) => {
  $(id).addEventListener('change', (e) => {
    // Select bahasa/wilayah/negara hanya ada di drawer Pengaturan:
    // perubahan terantre yang mendarat sesudah drawer ditutup lalu
    // START/panggilan jalan mengganti bahasa UI + antrean + caption
    // di tengah panggilan tanpa sebab yang terlihat. Hanya sah selagi
    // drawer memang terbuka (pola penjaga slider volume/tema); nilai
    // yang terlanjur diganti browser dikembalikan. Event programatis
    // (?lang= saat muat, drawer memang tertutup) tetap jalan.
    if (e.isTrusted && $('settingsModal').hidden) { $(id).value = appliedPrefValues[id]; return; }
    appliedPrefValues[id] = $(id).value;
    // Hanya pilihan bahasa sendiri (event tepercaya di drawer) yang
    // jadi bahasa tersimpan; ?lang= programatis tidak.
    if (id === 'prefLanguage' && e.isTrusted) {
      persistedLanguage = $(id).value;
      // Pilihan sendiri menggantikan bahasa kunjungan dari ?lang=:
      // tanpa ini reload URL yang sama mengembalikan bahasa kiriman
      // orang dan pilihan di Pengaturan terasa tidak menempel.
      visitLanguage = null;
      try { const u = new URL(location.href); u.searchParams.delete('lang'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); } catch (_) {}
      syncVisitLinks();
    }
    savePrefs(); applyI18n(); refreshQueuePrefs();
    // Bahasa pengenalan suara caption dibaca sekali saat startCaptions:
    // ganti bahasa di Pengaturan selagi panggilan berjalan membuat
    // caption saya tetap ditranskrip dengan bahasa lama, padahal UI dan
    // terjemahan caption/chat masuk sudah memakai bahasa baru. Restart
    // diam-diam (tanpa petunjuk CC lagi) agar recognition.lang ikut.
    // Saat mute/CC mati tidak perlu: start berikutnya membaca prefs baru.
    if (id === 'prefLanguage' && (state === 'in-call' || state === 'connecting') &&
        !muted && ccOn) startCaptions(true);
  });
});
function updatePrefSummary() {
  const lang = $('prefLanguage').selectedOptions[0]?.textContent || '';
  const region = $('prefRegion').selectedOptions[0]?.textContent || '';
  updateInterestsEntry();
}
['prefLanguage', 'prefRegion', 'prefCountry'].forEach((id) =>
  $(id).addEventListener('change', updatePrefSummary));
updatePrefSummary();
// Bahasa/wilayah/negara/minat diganti di tab YAP lain (storage event
// hanya terpicu di tab lain): tab ini ikut seketika, bukan tetap pilihan
// lama sampai reload — tema/suara/volume/CC sudah sinkron antar-tab,
// yap-prefs belum. Tanpa ini tab basi yang antre/START memakai bahasa,
// wilayah, dan minat lama, dan savePrefs berikutnya di tab ini menimpa
// pilihan terbaru tab sebelah. Nilai sudah tersimpan tab asal, jadi
// tidak savePrefs lagi; persistedLanguage tetap diperbarui agar
// savePrefs lain di tab ini tidak mengembalikan bahasa lama. Bahasa
// kunjungan ?lang= tetap menang untuk UI tab ini (pola ?theme=), tetapi
// wilayah/negara/minat tetap ikut. Nilai rusak dari storage diabaikan
// per-field, sama seperti loadPrefs.
window.addEventListener('storage', (e) => {
  if (e.key !== 'yap-prefs' || !e.newValue) return;
  let saved = null;
  try { saved = JSON.parse(e.newValue); } catch (_) { return; }
  if (!saved || typeof saved !== 'object') return;
  const langChanged = Object.hasOwn(LANGUAGE_NAMES, saved.language) &&
    !visitLanguage && $('prefLanguage').value !== saved.language;
  if (Object.hasOwn(LANGUAGE_NAMES, saved.language)) {
    persistedLanguage = saved.language;
    if (!visitLanguage) $('prefLanguage').value = saved.language;
  }
  if (REGION_KEYS.includes(saved.region)) $('prefRegion').value = saved.region;
  if (COUNTRIES.includes(saved.country)) $('prefCountry').value = saved.country;
  if (Array.isArray(saved.interests)) {
    const picked = saved.interests.filter((v) => INTEREST_LIST.some(([k]) => k === v));
    document.querySelectorAll('#interestChips .chip, #interestChipsHome .chip').forEach((c) => {
      const on = picked.includes(c.dataset.value);
      c.classList.toggle('on', on); c.setAttribute('aria-pressed', String(on));
    });
  }
  appliedPrefValues.prefLanguage = $('prefLanguage').value;
  appliedPrefValues.prefRegion = $('prefRegion').value;
  appliedPrefValues.prefCountry = $('prefCountry').value;
  applyI18n(); updatePrefSummary(); refreshQueuePrefs();
  // Pola handler change bahasa: caption saya yang sedang jalan ikut
  // bahasa baru, bukan tetap ditranskrip bahasa lama.
  if (langChanged && (state === 'in-call' || state === 'connecting') &&
      !muted && ccOn) startCaptions(true);
});
$('btnSettings').addEventListener('click', () => { openOverlay($('settingsModal')); });
$('prefSummary').addEventListener('click', () => {
  // Tombol ini hanya ada di beranda: ketukan yang terantre bisa mendarat
  // sesudah START + izin mic cepat (layar sudah Finding/panggilan), dan
  // modal minat terbuka menutupi Cancel/kontrol panggilan dengan latar
  // inert. Hanya sah selagi beranda memang tampil (pola penjaga rating).
  if (document.body.dataset.screen !== 'home') return;
  openOverlay($('interestsModal'));
});
$('btnStart').addEventListener('click', () => {
  // START hanya ada di beranda, Find Another hanya di layar selesai,
  // tapi keduanya memanggil startTalking yang sama dan penjaganya hanya
  // state: ketukan Find Another yang terantre bisa mendarat sesudah
  // Home (state kembali idle, layar beranda) dan pengguna yang baru
  // memilih pulang malah masuk antrean lagi + mic menyala. Tiap tombol
  // hanya sah dari layarnya sendiri (pola penjaga rating/Add as friend).
  if (document.body.dataset.screen !== 'home') return;
  startTalking();
});
// Socket bisa belum ada (layar Finding dari hash sebelum /config.json
// selesai): Cancel/Skip/End jangan melempar dan meninggalkan pengguna
// macet di layar itu — emit-nya saja yang dilewati, alur lokal jalan.
$('btnCancel').addEventListener('click', () => {
  // Ketukan Cancel yang terantre bisa mendarat sesudah matched tiba
  // (state sudah connecting/in-call, layar sudah pindah ke panggilan):
  // tanpa penjaga ini goHome membunuh panggilan yang baru jalan tanpa
  // end_call, lawan dibiarkan menggantung. Cancel hanya sah selagi
  // masih Finding (atau layar Finding dari hash, state masih idle).
  if (state === 'connecting' || state === 'in-call') return;
  socket?.emit('leave_queue'); socket?.emit('cancel_invite'); goHome('');
});
$('btnMute').addEventListener('click', () => {
  // Ketukan Mute yang terantre bisa mendarat sesudah Skip (state finding,
  // mic masih hidup) atau End + Find Another yang cepat (panggilan baru,
  // muted sudah direset): tanpa penjaga ini panggilan berikutnya mulai
  // dalam keadaan bisu padahal pengguna tidak memute-nya, lawan mendengar
  // sunyi. Mute hanya sah selagi panggilan berjalan (sama seperti
  // shortcut M yang sudah dijaga state sebelum mengklik tombol ini).
  if (state !== 'in-call' && state !== 'connecting') return;
  if (!localStream) return;
  muted = !muted;
  localStream.getAudioTracks().forEach((track) => { track.enabled = !muted; });
  updateMuteUI();
  // Keadaan mute hanya mengganti label/ikon tombol (dan lewat shortcut M
  // fokus bahkan tidak di tombol itu): umumkan keadaan barunya lewat
  // live region agar pengguna pembaca layar tahu mic-nya benar-benar
  // bisu/hidup lagi — ini soal privasi, bukan sekadar label.
  announceStatus(`${muted ? t('mute') : t('unmute')}: ${t('callControls')}`);
  // Mute harus benar-benar berhenti mendengarkan: SpeechRecognition caption
  // memakai tangkapan mic sendiri, jadi tanpa ini ia tetap memproses suara
  // (ke layanan speech browser) selagi pengguna merasa mic-nya mati —
  // hasilnya memang tidak dikirim, tapi pendengarannya jalan terus.
  if (muted) stopCaptions(true);
  else if (ccOn && (state === 'in-call' || state === 'connecting')) startCaptions(true);
});
$('btnSkip').addEventListener('click', () => {
  // Klik dobel/ketukan kedua yang terantre: klik pertama sudah pindah ke
  // Finding dan server memasukkan kita ke antrean; klik kedua mengirim
  // skip lagi, dan endPairing server membuang kita dari antrean itu —
  // layar Finding menetap selamanya tanpa pernah match. Skip hanya sah
  // dari panggilan yang berjalan (sama seperti shortcut S dan report).
  if (state !== 'in-call' && state !== 'connecting') return;
  closePeerConnection();
  clearChat();
  startFinding();
  socket?.emit('skip');
});
$('btnEnd').addEventListener('click', () => {
  // Ketukan kedua yang terantre sesudah End pertama + Find Another yang
  // cepat: state sudah finding dan server sudah memasukkan kita ke
  // antrean, lalu end_call kedua membuat endPairing server membuang kita
  // dari antrean itu — layar Finding menetap selamanya (pola sama
  // dengan penjaga SKIP). End hanya sah dari panggilan yang berjalan.
  if (state !== 'in-call' && state !== 'connecting') return;
  socket?.emit('end_call');
  setEndedText('endedTitle', 'endedSub');
  $('endedDuration').textContent = $('callTimer').textContent;
  $('endedCountry').textContent = $('partnerCountry').textContent;
  $('endedLanguage').textContent = $('partnerLanguage').textContent || '—';
  state = 'idle'; stopFinding(); closePeerConnection(); clearChat(); stopMic();
  // Rating layar selesai harus mulai kosong tiap panggilan: jalur
  // partner_left sudah resetRate(), jalur End ini belum — tanpa ini
  // bintang + "terima kasih" dari panggilan sebelumnya terbawa dan
  // layar selesai berikutnya tampil seolah sudah dinilai.
  resetRate();
  show('ended');
});
$('btnAgain').addEventListener('click', () => {
  if (document.body.dataset.screen !== 'ended') return;
  startTalking();
});
$('btnHome').addEventListener('click', () => {
  // Ketukan Home yang terantre dari layar selesai bisa mendarat sesudah
  // Find Another yang cepat (state finding/connecting/in-call): goHome
  // membunuh antrean/panggilan baru itu secara lokal tanpa leave_queue/
  // end_call, server masih menganggap kita antre/berpasangan dan lawan
  // dibiarkan menggantung. Home hanya sah dari layar selesai (idle).
  if (state !== 'idle') return;
  goHome('');
});
$('btnReport').addEventListener('click', () => {
  // Ketukan Report yang terantre bisa mendarat sesudah lawan pergi / End +
  // Find Another yang cepat (state idle/finding): modal report terbuka di
  // layar selesai/Finding, menutupi Cancel, dan klik alasannya diam saja
  // karena handler alasan sudah dijaga. Report hanya sah selagi panggilan
  // berjalan (pola sama dengan penjaga SKIP/END/CANCEL/HOME).
  if (state !== 'in-call' && state !== 'connecting') return;
  openOverlay($('reportModal'));
});
$('reportCancel').addEventListener('click', () => { closeOverlay($('reportModal')); });
document.querySelectorAll('.report-reasons button').forEach((btn) => {
  btn.addEventListener('click', () => {
    // Ketukan alasan yang terantre bisa mendarat sesudah modal ditutup
    // (Cancel) lalu Skip/End + match baru jalan: state kembali in-call,
    // jadi penjaga state di bawah lolos dan lawan BARU yang dilaporkan
    // + kita ditarik pulang. Alasan hanya sah selagi modal report memang
    // masih terbuka; ketukan pertama menutupnya dan mengonsumsi laporan.
    if ($('reportModal').hidden) return;
    closeOverlay($('reportModal'));
    // Lawan bisa pergi selagi modal report terbuka: report hanya sah
    // untuk panggilan yang masih berjalan. Tanpa cek ini klik alasan
    // setelah partner_left melaporkan (atau menarik pulang dari layar
    // selesai) padahal orangnya sudah tidak ada.
    if (state !== 'in-call' && state !== 'connecting') return;
    // Socket putus: emit terbuffer socket.io bisa terkirim sesudah
    // reconnect saat pasangan sudah berganti, dan "Thanks for
    // reporting" jadi bohong. Panggilan tetap diakhiri demi keamanan,
    // tetapi pesannya jujur koneksi hilang (pola chat/reaksi).
    if (!socket || !socket.connected) { goHome('disconnected'); announceStatus(t('disconnected')); return; }
    socket.emit('report', { reason: btn.dataset.reason });
    goHome('reported');
  });
});
$('btnSendChat').addEventListener('click', sendChat);
$('chatInput').addEventListener('keydown', (e) => {
  // Enter saat komposisi IME (Jepang/Cina/Korea) adalah konfirmasi
  // kandidat huruf, bukan kirim: tanpa cek ini chat terkirim setengah
  // jadi tiap pengguna IME menekan Enter untuk memilih kanji/hanzi.
  if (e.isComposing || e.keyCode === 229) return;
  if (e.key === 'Enter') { e.preventDefault(); sendChat(); }
});
document.addEventListener('keydown', (e) => {
  const topId = overlayStack[overlayStack.length - 1];
  const top = topId ? document.getElementById(topId) : document.querySelector('.modal-backdrop:not([hidden])');
  if (!top || top.hidden) return;
  // Esc saat komposisi IME membatalkan kandidat huruf dulu, bukan
  // menutup modal; Tab tetap dijaga focus trap di bawah.
  if (e.key === 'Escape' && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); closeOverlay(top); return; }
  if (e.key !== 'Tab') return;
  // Modal aria-modal: Tab/Shift+Tab berputar di dalam, tidak kabur
  // ke START/gear/chat di belakang backdrop.
  const items = overlayFocusable(top);
  if (!items.length) { e.preventDefault(); return; }
  const first = items[0], last = items[items.length - 1];
  const active = document.activeElement;
  if (e.shiftKey && (active === first || !top.contains(active))) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && (active === last || !top.contains(active))) { e.preventDefault(); first.focus(); }
});
document.querySelectorAll('[data-open]').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    // Tautan Privacy/Terms di footer + baris persetujuan hanya ada di
    // beranda (footer disembunyikan di layar lain): ketukan yang
    // terantre bisa mendarat sesudah START + izin mic cepat (layar
    // sudah Finding/panggilan), dan modal Privacy/Terms terbuka
    // menutupi Cancel/kontrol panggilan. Hanya sah selagi beranda
    // tampil (pola penjaga Share/Feedback footer); tautan yang sama
    // di topbar tetap terlihat di semua layar, jadi yang itu tetap
    // bisa dibuka kapan pun seperti sebelumnya.
    if (!btn.closest('.topbar') && document.body.dataset.screen !== 'home') return;
    openOverlay($(btn.dataset.open + 'Modal'));
  });
});
// Logo topbar di halaman lain adalah tautan pulang, di beranda tadinya
// div mati: pengguna yang mengetuknya (kebiasaan semua situs) tidak
// terjadi apa-apa. Sekarang tautan pulang juga, tapi dijaga: navigasi
// native ke "/" akan me-reload dan membunuh Finding/panggilan yang
// berjalan (lawan ditinggal menggantung), jadi klik biasa ditahan —
// di beranda cukup gulir ke atas, di layar selesai pulang seperti
// tombol Home, di Finding/panggilan tidak melakukan apa-apa. Klik
// modifier (tab baru) dibiarkan, tidak membunuh panggilan ini.
document.querySelector('[data-logo-home]')?.addEventListener('click', (e) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  const screen = document.body.dataset.screen;
  if (screen === 'home') {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  } else if (screen === 'ended' && state === 'idle') {
    goHome('');
  }
});
document.querySelectorAll('[data-faq-link]').forEach((el) => {
  el.addEventListener('click', (e) => {
    // Tautan FAQ topbar terlihat di semua layar, tapi seksi FAQ hanya
    // ada di beranda (.block disembunyikan di layar lain): klik di
    // Finding/panggilan/selesai tidak menggulir ke mana pun, hanya
    // menambah hash #faq + entri history — tombol kembali berikutnya
    // habis untuk menghapus hash itu, dan sesudah kembali ke beranda
    // halaman bisa melompat sendiri ke FAQ. Di luar beranda kliknya
    // ditahan; di beranda anchor native jalan seperti sebelumnya.
    if (document.body.dataset.screen !== 'home') e.preventDefault();
  });
});
// Tautan halaman (/about, /anonymous-voice-chat) di footer hanya ada di
// beranda (footer disembunyikan di layar lain) dan di drawer/modal hanya
// ada selagi modalnya terbuka: ketukan yang terantre bisa mendarat
// sesudah START/panggilan jalan atau sesudah drawer ditutup, lalu
// navigasi native-nya membuang pengguna dari Finding/panggilan yang
// sedang berjalan (lawan ditinggal menggantung). Tautan footer hanya
// sah selagi beranda tampil, tautan modal hanya selagi modalnya memang
// terbuka; tautan About topbar terlihat di semua layar, tetap bisa
// dibuka kapan pun. Klik modifier (tab/jendela baru) tidak membunuh
// panggilan ini, jadi dibiarkan (pola penjaga tautan FAQ/data-open).
document.querySelectorAll('footer a[href^="/"], .modal-backdrop a[href^="/"]').forEach((el) => {
  el.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const modal = el.closest('.modal-backdrop');
    if (modal ? modal.hidden : document.body.dataset.screen !== 'home') e.preventDefault();
  });
});
document.querySelectorAll('[data-close]').forEach((btn) => {
  btn.addEventListener('click', () => { closeOverlay(btn.closest('.modal-backdrop')); });
});
document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeOverlay(backdrop);
  });
});
// pagehide, bukan beforeunload: handler beforeunload menggugurkan bfcache
// Chrome (tombol Back jadi muat ulang penuh, bukan pulih seketika) dan di
// HP sering tidak terpicu sama sekali saat tab ditutup/digeser, jadi socket
// menggantung di server sampai timeout. pagehide terpicu andal di keduanya.
// Pulih dari bfcache (pageshow persisted): socket yang tadi diputus harus
// disambung lagi, kalau tidak halaman hidup tapi online count/teman mati.
window.addEventListener('pagehide', () => { if (socket) socket.disconnect(); });
window.addEventListener('pageshow', (e) => {
  if (!e.persisted) return;
  if (socket && !socket.connected) socket.connect();
  // Timer dibekukan selama halaman di bfcache, bukan diperlambat:
  // caption/toast/undangan teman yang tenggatnya lewat selagi halaman
  // tersimpan tampil lagi sampai sisa timernya jalan (undangan yang
  // sudah mati di server bisa diterima sia-sia). visibilitychange
  // tidak terpicu pada pulih bfcache, jadi jalankan handler balik-ke-tab
  // yang sama: ia menyegarkan timer/presence dan menghapus yang
  // kedaluwarsa seketika dari tenggat Date.now() yang tersimpan.
  document.dispatchEvent(new Event('visibilitychange'));
  // Event storage dari tab YAP lain juga bisa terlewat selagi halaman
  // dibekukan di bfcache: tema/bahasa/minat/CC/suara/volume/teman/kode/
  // statistik yang diganti di tab sebelah jangan tampil basi sesudah
  // tombol Back (halaman About sudah menutup kelas ini untuk tema/
  // bahasa). Putar ulang handler storage yang sama dengan nilai
  // tersimpan terbaru — penjaga visitTheme/visitLanguage/rename di
  // handler itu tetap berlaku, jadi override kunjungan tidak tertimpa.
  ['yap-theme','yap-prefs','yap-cc','yap-sound','yap-volume','yap-friends','yap-code','yap-stats']
    .forEach((key) => {
      let value = null;
      try { value = localStorage.getItem(key); } catch (_) { return; }
      window.dispatchEvent(new StorageEvent('storage', { key, newValue: value }));
    });
});

loadConfig().then(connectSocket);

// --- Skeleton loading + stagger reveal (shadcn skeleton/accordion language) ---
window.addEventListener('load', () => {
  setTimeout(() => document.getElementById('skeleton')?.classList.add('done'), 650);
});
// Tenggat fallback disimpan: halaman yang dibuka di tab latar timer-nya
// diperlambat browser (bisa semenit), jadi skeleton jangan tetap menutupi
// landing saat tab pertama kali dilihat sesudah tenggat lewat — handler
// visibilitychange menyelesaikannya seketika (pola caption/toast).
const skeletonEl = document.getElementById('skeleton');
if (skeletonEl) skeletonEl._goneAt = Date.now() + 2600;
setTimeout(() => document.getElementById('skeleton')?.classList.add('done'), 2600);
(function staggerReveal() {
  document.querySelectorAll('.faq details').forEach((el, i) => el.style.setProperty('--i', i % 7));
  document.querySelectorAll('.features .feature, .steps li').forEach((el, i) => {
    el.classList.add('reveal'); el.style.setProperty('--i', i % 4);
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('revealed'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('.faq details, .reveal').forEach((el) => io.observe(el));
})();


// --- Partner-left notification ---------------------------------------------
let leftToastTimer = null, leftToastHideTimer = null;
// Pengumuman status lewat live-region permanen #statusLive (sudah ada
// sejak halaman dimuat); region yang dibuat+diisi di tick yang sama
// sering tidak diumumkan pembaca layar. Kosongkan dulu agar pesan
// yang sama terulang tetap terdengar.
let announceSeq = 0;
function announceStatus(msg) {
  const live = document.getElementById('statusLive');
  if (!live) return;
  const seq = ++announceSeq;
  const queuedAt = Date.now();
  live.textContent = '';
  // Dua pengumuman dalam 50ms (mis. reaksi lalu lawan pergi): timer
  // pengumuman pertama tidak boleh menimpa yang kedua sesudahnya,
  // kalau tidak pembaca layar mendengar status lama yang sudah lewat.
  // Timer 50ms ini juga diperlambat browser di tab latar (bisa semenit):
  // pengumuman yang baru jalan jauh sesudah kejadiannya (mis. reaksi
  // lawan lama, selagi panggilan berikutnya sudah jalan) jangan lagi
  // dibacakan seolah baru terjadi — lewati yang sudah basi.
  setTimeout(() => { if (seq === announceSeq && Date.now() - queuedAt < 2000) live.textContent = msg; }, 50);
}
function showLeftToast() {
  const toast = document.getElementById('leftToast');
  if (!toast) return;
  const msg = t('strangerLeftToast');
  document.getElementById('leftToastText').textContent = msg;
  announceStatus(msg);
  toast.hidden = false;
  clearTimeout(leftToastTimer);
  // Batalkan juga timer sembunyi fade-out toast sebelumnya: toast baru
  // yang muncul dalam 400ms fade itu tidak boleh ikut disembunyikan.
  clearTimeout(leftToastHideTimer);
  // Tenggat toast disimpan: timer 6 detik diperlambat di tab latar,
  // jadi handler visibilitychange menyembunyikannya seketika saat
  // balik ke tab sesudah tenggat lewat (pola caption/typing).
  toast._goneAt = Date.now() + 6000;
  // rAF ikut berhenti di tab latar: toast yang muncul selagi tab
  // disembunyikan baru menerima kelas 'show' saat balik ke tab —
  // sesudah handler visibilitychange menyembunyikan toast yang sudah
  // kedaluwarsa. Tanpa penjaga tenggat ini 'show' menempel di toast
  // tersembunyi, dan toast berikutnya tampil seketika tanpa transisi
  // fade/slide karena kelasnya sudah ada sejak awal.
  const goneAt = toast._goneAt;
  requestAnimationFrame(() => {
    if (!toast.hidden && toast._goneAt === goneAt) toast.classList.add('show');
  });
  leftToastTimer = setTimeout(() => {
    toast._goneAt = 0;
    toast.classList.remove('show');
    leftToastHideTimer = setTimeout(() => { toast.hidden = true; }, 400);
  }, 6000);
  try { navigator.vibrate && navigator.vibrate(60); } catch (_) {}
}


function resetRate() {
  document.getElementById('rateThanks').hidden = true;
  document.querySelectorAll('.rate-btn').forEach((b) => { b.classList.remove('picked'); b.setAttribute('aria-pressed', 'false'); });
}
document.querySelectorAll('.rate-btn').forEach((b) => b.addEventListener('click', () => {
  // Ketukan rating yang terantre bisa mendarat sesudah Find Another/Home
  // yang cepat (layar sudah finding/home): tanpa penjaga ini bintang +
  // teks terima kasih layar selesai yang tersembunyi ikut tertandai
  // untuk panggilan yang bukan dinilai. Rating hanya sah selagi layar
  // selesai memang tampil (pola sama dengan penjaga HOME/REPORT).
  if (document.body.dataset.screen !== 'ended') return;
  document.querySelectorAll('.rate-btn').forEach((x) => { x.classList.remove('picked'); x.setAttribute('aria-pressed', 'false'); });
  b.classList.add('picked'); b.setAttribute('aria-pressed', 'true');
  document.getElementById('rateThanks').hidden = false;
  // Teks terima kasih role=status yang cuma dilepas hidden-nya tidak
  // terpercaya dibacakan, dan mengganti pilihan (👍 ke 👎) tidak
  // mengubah teksnya sama sekali jadi pasti diam: umumkan pilihan +
  // terima kasih lewat live region permanen tiap ketukan.
  announceStatus(`${b.id === 'rateUp' ? t('goodCall') : t('badCall')}: ${t('rateThanks')}`);
}));


// --- Interests, typing, reactions, share -----------------------------------
const INTEREST_LIST = [['music','🎵 Music'],['gaming','🎮 Gaming'],['movies','🎬 Movies'],
  ['sports','⚽ Sports'],['tech','💻 Tech'],['travel','✈️ Travel'],['food','🍜 Food'],
  ['books','📚 Books'],['crypto','🪙 Crypto'],['life','💬 Life']];
// Emoji chip minat dekoratif: bungkus aria-hidden agar screen reader
// mendengar labelnya saja, bukan nama emoji sebelum label tiap chip.
function setChipLabel(chip, label) {
  const sp = label.indexOf(' ');
  if (sp <= 0) { chip.textContent = label; return; }
  const icon = document.createElement('span');
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = label.slice(0, sp);
  chip.replaceChildren(icon, document.createTextNode(label.slice(sp)));
}
(function buildInterests() {
  const boxes = [document.getElementById('interestChips'), document.getElementById('interestChipsHome')].filter(Boolean);
  if (!boxes.length) return;
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem('yap-prefs'))?.interests || []; } catch (_) {}
  // Bentuk rusak (angka/objek/string dari storage lama) jangan sampai
  // melempar di saved.includes() — IIFE ini top-level, lemparannya
  // menghentikan sisa app.js (tema, teman, dst). String juga bisa
  // false-positive substring ("musical" mengandung "music").
  saved = Array.isArray(saved) ? saved.filter((v) => INTEREST_LIST.some(([k]) => k === v)) : [];
  INTEREST_LIST.forEach(([value, label]) => boxes.forEach((box) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip' + (saved.includes(value) ? ' on' : '');
    b.dataset.value = value; setChipLabel(b, label);
    b.setAttribute('aria-label', `${label.slice(label.indexOf(' ') + 1)}: ${t('pickTitle')}`);
    b.setAttribute('aria-pressed', String(saved.includes(value)));
    b.addEventListener('click', () => {
      // Chip minat hanya ada di modal minat/Pengaturan: ketukan yang
      // terantre bisa mendarat sesudah modalnya ditutup lalu START/
      // panggilan jalan, dan minat berubah diam-diam di tengah Finding/
      // panggilan (refreshQueuePrefs ikut mengantre ulang dengan minat
      // yang tidak pernah dipilih pengguna untuk antrean itu). Chip
      // hanya sah selagi modalnya memang terbuka (pola penjaga tema).
      if (b.closest('.modal-backdrop')?.hidden) return;
      const on = !b.classList.contains('on');
      document.querySelectorAll(`#interestChips .chip[data-value="${value}"], #interestChipsHome .chip[data-value="${value}"]`)
        .forEach((x) => { x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
      savePrefs(); updateInterestsEntry(); refreshQueuePrefs();
    });
    box.appendChild(b);
  }));
})();
let typingSentAt = 0;
document.getElementById('chatInput')?.addEventListener('input', () => {
  // Event input yang terantre bisa mendarat sesudah Skip/End dan match
  // berikutnya jalan: server meneruskan typing ke pasangan saat ini,
  // jadi indikator mengetik untuk lawan lama menyala di panggilan orang
  // baru padahal chat-nya kosong. Typing hanya sah selagi panggilan
  // berjalan (pola sama dengan reaksi/sendChat; sisi terima sudah dijaga).
  if (state !== 'in-call' && state !== 'connecting') return;
  const now = Date.now();
  if (socket && now - typingSentAt > 1800) { typingSentAt = now; socket.emit('typing'); }
});
// Hanya tombol ber-data-emoji yang reaksi: btnCC satu baris visual tapi fungsinya caption, jangan ikut mengirim reaksi kosong.
document.querySelectorAll('#reactions button[data-emoji]').forEach((b) =>
  b.addEventListener('click', () => {
    // Ketukan reaksi yang terantre bisa mendarat sesudah Skip/End dan
    // match berikutnya jalan: tanpa penjaga ini emoji untuk lawan lama
    // terkirim ke orang baru (server meneruskan ke pasangan saat ini)
    // dan melayang di panggilan yang salah. Reaksi hanya sah selagi
    // panggilan berjalan (pola sama dengan sendPhrase/report).
    if (state !== 'in-call' && state !== 'connecting') return;
    // Socket putus: jangan melayangkan emoji seolah terkirim padahal
    // tidak ada yang menerimanya — umpan balik visualnya bohong.
    if (!socket || !socket.connected) return;
    socket.emit('reaction', { emoji: b.dataset.emoji });
    floatReaction(b.dataset.emoji);
    // Reaksi sendiri hanya melayang visual (reaksi lawan sudah
    // diumumkan): umumkan agar pengguna pembaca layar tahu reaksinya
    // benar-benar terkirim, bukan cuma tombol yang tertekan.
    announceStatus(t('sendReaction') + ' ' + b.dataset.emoji);
  }));
function floatReaction(emoji) {
  const el = document.createElement('div');
  el.className = 'float-reaction'; el.textContent = emoji;
  el.style.left = (42 + Math.random() * 16) + '%';
  document.getElementById('screen-call').appendChild(el);
  // Timeout hapus 2,4 detik diperlambat browser di tab latar; animasi
  // floatUp memang berakhir opacity 0, tetapi mode reduced-motion
  // mematikan animasinya sehingga emoji tetap terlihat penuh sampai
  // timer tertunda jalan. Simpan tenggatnya agar handler
  // visibilitychange menghapus yang kedaluwarsa seketika saat balik
  // ke tab (pola caption/typing/toast).
  el._goneAt = Date.now() + 2400;
  setTimeout(() => el.remove(), 2400);
}
// Satu share sheet saja: ketukan kedua selagi sheet pertama masih terbuka
// membuat navigator.share menolak (share lain sedang berjalan), dan
// penolakan non-Abort itu jatuh ke salin link — clipboard tertimpa dan
// tombol menunjukkan ✓ padahal pengguna masih memilih tujuan share.
// Penjaga yang sama dipakai Share YAP dan Share kode teman.
let shareInFlight = false;
async function shareYAP(btn) {
  if (shareInFlight) return;
  shareInFlight = true;
  try {
    // Penerima share (mis. WhatsApp) sering hanya melihat text+url,
    // judul diabaikan: slogan saja tidak memberi tahu YAP itu gratis,
    // anonim, tanpa akun/kamera/rekaman, dan 18+. Pakai pageTitle penuh
    // + slogan + metaDescription yang sudah 25 bahasa.
    // URL ikut membawa bahasa UI pengirim: teks share di atas berbahasa
    // itu, jadi penerima harus mendarat di bahasa yang sama, bukan bahasa
    // browser/simpanannya sendiri yang tidak nyambung dengan teksnya.
    // ?lang= hanya untuk kunjungan penerima (tidak menimpa preferensinya).
    const data = { title: t('pageTitle'),
      text: `${t('shareText')} ${t('metaDescription')}`,
      url: 'https://globalyap.live/?lang=' + prefs().language };
    // Batal share (AbortError) diam saja; share gagal lain / tanpa Web Share
    // jatuh ke salin link dengan umpan balik ✓/⚠ di tombol, bukan alert().
    if (navigator.share) {
      try { await navigator.share(data); return; }
      catch (err) { if (err && err.name === 'AbortError') return; }
    }
    // Fallback salin jangan hanya URL: teks informatif di atas ikut
    // tersalin agar tempelan (mis. WhatsApp) tetap menjelaskan YAP.
    copyText(btn, `${data.text} ${data.url}`, null);
  } finally { shareInFlight = false; }
}
document.getElementById('btnShare')?.addEventListener('click', (e) => {
  // Tombol Share YAP hanya ada di footer beranda (footer disembunyikan di
  // layar lain): ketukan yang terantre bisa mendarat sesudah START + izin
  // mic cepat (layar sudah Finding/panggilan), dan share sheet muncul
  // menutupi Cancel/kontrol panggilan. Tombol footer hanya sah selagi
  // beranda tampil; Share dari menu drawer memanggil shareYAP() langsung
  // jadi tetap bisa dari layar mana pun (pola penjaga Feedback footer).
  if (document.body.dataset.screen !== 'home') return;
  shareYAP(e.currentTarget);
});

// --- Theme, sound, friends --------------------------------------------------
const yapSettings = {
  // ?theme= rusak (link kiriman orang) jangan menimpa tema tersimpan:
  // applyTheme menyimpan hasil normalisasi, jadi nilai sampah di URL
  // permanen mengganti preferensi gelap pengguna jadi terang.
  get theme() { const q = new URLSearchParams(location.search).get('theme'); return (q === 'dark' || q === 'light') ? q : (store.get('yap-theme') || 'light'); },
  get sound() { return store.get('yap-sound') !== 'off'; },
};
function applyTheme(theme, persist = true) {
  // Nilai tema dari ?theme= / localStorage bisa tidak valid (link rusak,
  // storage lama): boot script sudah menormalkannya, tetapi di sini nilai
  // mentah itu menimpa dataset + ikut tersimpan, sehingga override tema
  // terang hilang tiap muat sampai pengguna menekan toggle. Normalkan
  // seperti boot script: hanya 'dark' yang gelap, sisanya terang.
  theme = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  // Native UI (scrollbars, form controls, overscroll) must follow the toggle too:
  // the inline boot script set color-scheme once, so without this a dark->light
  // switch kept dark native widgets over the cream page (and vice versa).
  document.documentElement.style.colorScheme = theme;
  const scheme = document.querySelector('meta[name="color-scheme"]');
  if (scheme) scheme.content = theme;
  // Tema dari ?theme= (tautan kiriman orang) hanya untuk kunjungan ini:
  // boot tidak menyimpannya, jadi preferensi tersimpan pengguna tidak
  // tertimpa permanen. Toggle di Pengaturan tetap menyimpan.
  if (persist) store.set('yap-theme', theme);
  // Browser chrome must follow YAP's chosen theme, not the OS: the media-based
  // theme-color tags track prefers-color-scheme, so a dark-OS visitor on YAP's
  // default light theme got a black address/status bar over a cream page.
  const chrome = theme === 'dark' ? '#0a0a0b' : '#faf6f0';
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => { m.content = chrome; });
  const bar = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
  if (bar) bar.content = theme === 'dark' ? 'black-translucent' : 'default';
  const tg = document.getElementById('btnThemeToggle');
  if (tg) tg.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
}
function applySound(on, persist = true) {
  if (persist) store.set('yap-sound', on ? 'on' : 'off');
  document.querySelectorAll('#soundChips .chip').forEach((c) => {
    const sel = (c.dataset.sound === 'on') === on;
    c.classList.toggle('on', sel); c.setAttribute('aria-pressed', String(sel));
  });
}
// Toggle tema + chip suara hanya ada di drawer Pengaturan: ketukan yang
// terantre bisa mendarat sesudah drawer ditutup (lalu START/panggilan
// jalan), dan tema/suara berubah di tengah panggilan tanpa sebab yang
// terlihat. Keduanya hanya sah selagi drawer memang terbuka (pola
// penjaga Tes mic/item menu).
document.getElementById('btnThemeToggle')?.addEventListener('click', () => {
  if (document.getElementById('settingsModal').hidden) return;
  // Pilihan sendiri menggantikan tema kunjungan dari ?theme=: tanpa ini
  // reload URL yang sama (atau klik tautan internal) mengembalikan tema
  // kiriman orang dan toggle terasa tidak menempel.
  visitTheme = null;
  try { const u = new URL(location.href); u.searchParams.delete('theme'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); } catch (_) {}
  syncVisitLinks();
  applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
});
document.querySelectorAll('#soundChips .chip').forEach((c) =>
  c.addEventListener('click', () => {
    if (document.getElementById('settingsModal').hidden) return;
    applySound(c.dataset.sound === 'on');
  }));
applyTheme(yapSettings.theme, false); applySound(yapSettings.sound, false);
// Tema diganti di tab YAP lain (storage event hanya terpicu di tab
// lain, bukan tab asal): tab ini ikut berubah seketika, bukan tetap
// tema lama sampai reload lalu toggle di sini menimpa pilihan tab
// sebelah. Override kunjungan ?theme= tetap menang di tab ini.
// persist=false: nilai sudah tersimpan oleh tab asal.
window.addEventListener('storage', (e) => {
  if (e.key === 'yap-theme' && !visitTheme) {
    applyTheme(e.newValue === 'dark' ? 'dark' : 'light', false);
  } else if (e.key === 'yap-sound') {
    // Suara koneksi diganti di tab YAP lain: bunyinya memang membaca
    // storage langsung, tetapi chip On/Off di drawer tab ini basi —
    // terlihat On padahal mati (atau sebaliknya), dan menekan chip
    // yang terlihat aktif membalik pilihan tab sebelah tanpa sadar.
    // persist=false: nilai sudah tersimpan oleh tab asal.
    applySound(e.newValue !== 'off', false);
  }
});
function playConnectSound() {
  if (!yapSettings.sound) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [660, 880].forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = f; o.type = 'sine';
      g.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.14);
      g.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + i * 0.14 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.14 + 0.32);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + i * 0.14); o.stop(ctx.currentTime + i * 0.14 + 0.36);
      // Nada terakhir selesai = tutup context seketika lewat onended:
      // timer penutup saja diperlambat browser di tab latar (bisa
      // semenit), jadi context sekali-pakai ini menumpuk memakan jatah
      // AudioContext hidup (Chrome ~6) selagi panggilan jalan di latar,
      // lalu suara koneksi + meter tes mic mati diam-diam.
      if (i === 1) o.onended = () => { if (ctx.state !== 'closed') ctx.close().catch(() => {}); };
    });
    // Cadangan bila onended tidak terpicu (context suspended): tutup
    // tetap dijadwalkan seperti sebelumnya.
    setTimeout(() => { if (ctx.state !== 'closed') ctx.close().catch(() => {}); }, 700);
  } catch (_) {}
}
// friend code
let _myCode = null;
function myFriendCode() {
  if (_myCode) return _myCode;
  let code = store.get('yap-code');
  if (!/^YAP-[A-Z0-9]{4}$/.test(code || '')) {
    const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    const rnd = new Uint8Array(4); crypto.getRandomValues(rnd);
    code = 'YAP-' + Array.from(rnd, (n) => chars[n % chars.length]).join('');
    store.set('yap-code', code);
  }
  _myCode = code;
  return code;
}
function friendList() {
  try {
    const raw = JSON.parse(store.get('yap-friends'));
    if (!Array.isArray(raw)) return [];
    // Storage lama/rusak jangan tampil apa adanya: kode bukan format
    // YAP-XXXX, duplikat kode yang sama, atau field bukan string/angka
    // (nama objek jadi "[object Object]", calls string) membuat daftar
    // teman berantakan dan tombol Call mengirim kode yang tidak valid.
    // Normalkan di pintu masuk, sama seperti statistik/minat tersimpan.
    const seen = new Set(); const out = [];
    for (const item of raw) {
      const f = typeof item === 'string' ? { code: item } : item;
      if (!f || typeof f !== 'object' || typeof f.code !== 'string') continue;
      const code = f.code.trim().toUpperCase();
      // Kode sendiri bukan teman: entri lama yang memuatnya jangan tampil
      // di daftar (tombol Call-nya menelepon diri sendiri).
      if (!/^YAP-[A-Z0-9]{4}$/.test(code) || seen.has(code) || code === myFriendCode()) continue;
      seen.add(code);
      const clean = { code };
      if (typeof f.name === 'string' && f.name.trim()) clean.name = f.name.trim().slice(0, 24);
      if (COUNTRIES.includes(f.country)) clean.country = f.country;
      if (Object.hasOwn(LANGUAGE_NAMES, f.language)) clean.language = f.language;
      if (Number.isFinite(f.calls) && f.calls > 0) clean.calls = Math.floor(f.calls);
      if (Number.isFinite(f.addedAt)) clean.addedAt = f.addedAt;
      if (Number.isFinite(f.lastTalked)) clean.lastTalked = f.lastTalked;
      out.push(clean);
    }
    return out;
  } catch (_) { return []; }
}
function storeFriends(list) { store.set('yap-friends', JSON.stringify(list)); }
function saveFriend(code, meta, fromCall) {
  const list = friendList();
  if (!code || code === myFriendCode()) return;
  // Meta lawan yang kosong berbentuk {country: undefined, language:
  // undefined}: Object.assign mentah menimpa negara/bahasa teman lama
  // yang sudah dikenal jadi hilang, dan kunci lain di meta bisa
  // menimpa code/addedAt/calls. Ambil hanya negara/bahasa yang sah.
  const cleanMeta = {};
  if (meta && COUNTRIES.includes(meta.country)) cleanMeta.country = meta.country;
  if (meta && Object.hasOwn(LANGUAGE_NAMES, meta.language)) cleanMeta.language = meta.language;
  const found = list.find((f) => f.code === code);
  if (found) {
    Object.assign(found, cleanMeta);
    if (fromCall) { found.lastTalked = Date.now(); found.calls = (found.calls || 0) + 1; }
  } else {
    list.push(Object.assign({ code, addedAt: Date.now(), calls: fromCall ? 1 : 0 },
      fromCall ? { lastTalked: Date.now() } : {}, cleanMeta));
  }
  storeFriends(list); renderFriends();
}
let friendCallStarting = false; // satu telepon teman dalam proses saja
let lastFriendRemovedAt = 0; // jeda anti double-tap Remove (lihat handler del)
function renderFriends() {
  // Render ulang (ganti bahasa, tambah/hapus/ganti nama, sinkron antar-tab)
  // membuat titik presence baru yang semuanya offline: teman yang sedang
  // online terlihat pergi sampai cek presence berikutnya (≤4 detik).
  // Pertahankan kode yang sedang hijau, labelnya ikut bahasa saat ini;
  // cek berikutnya tetap mengoreksi bila statusnya memang berubah.
  const onlineCodes = new Set([...document.querySelectorAll('.presence-dot.online')].map((d) => d.dataset.code));
  // Render ulang dari luar (ganti bahasa tab lain, sinkron teman antar-tab,
  // tambah teman) menghancurkan tombol Call/edit/Remove yang sedang fokus:
  // fokus jatuh ke body di belakang modal. Ingat tombolnya (daftar + kode +
  // jenis) dan pulihkan ke tombol setara sesudah render; bila barisnya
  // sudah hilang, ke field kode modal yang sama. Jalur Simpan/Batal/Remove
  // lokal sudah memindahkan fokusnya sendiri sesudah render, jadi tidak
  // tertimpa (fokusnya sudah bukan di tombol lama saat render berjalan...
  // kecuali Remove: tombolnya masih fokus, pemulihan ke field kode di
  // handler-nya berjalan sesudah ini dan tetap menang).
  const ae = document.activeElement;
  const aeRow = ae?.closest?.('.friend-row');
  const aeBox = ae?.closest?.('#friendsList, #friendsList2');
  const aeKind = ae?.classList?.contains('btn-send') ? '.btn-send'
    : ae?.classList?.contains('friend-edit') ? '.friend-edit'
    : ae?.classList?.contains('friend-remove') ? '.friend-remove' : '';
  const focusBack = (aeRow && aeBox && aeKind && !aeBox.closest('.modal-backdrop')?.hidden)
    ? { boxId: aeBox.id, code: aeRow.dataset.code, kind: aeKind } : null;
  const list = friendList();
  const count = document.getElementById('friendsCount');
  if (count) count.textContent = list.length ? '(' + list.length + ')' : '';
  ['friendsList', 'friendsList2'].forEach((id) => {
    const box = document.getElementById(id); if (!box) return;
    box.innerHTML = '';
    if (!list.length) {
      const p = document.createElement('li'); p.className = 'prefs-note'; // li: wadahnya <ul>, keadaan kosong tetap item daftar yang valid
      p.textContent = t('noFriends'); box.appendChild(p); return;
    }
    list.forEach((f) => {
      const row = document.createElement('li'); row.className = 'friend-row'; row.dataset.code = f.code; row.dataset.name = f.name || f.code; // dataset: applyI18n memperbarui label baris di tempat selagi rename terbuka // li asli: screen reader mengumumkan posisi+jumlah teman
      const info = document.createElement('span'); info.className = 'friend-info';
      const dot = document.createElement('i'); dot.className = 'presence-dot'; dot.dataset.code = f.code;
      // Titik hijau/abu cuma visual: beri nama aksesibel agar status
      // online/offline teman juga terbaca screen reader, bukan warna saja.
      // Sebut nama/kode temannya: "online" saja identik di tiap baris dan
      // tidak menjelaskan siapa yang online, konsisten tombol Call/Hapus.
      dot.dataset.name = f.name || f.code;
      dot.setAttribute('role', 'img');
      const isOnline = onlineCodes.has(f.code);
      if (isOnline) dot.classList.add('online');
      dot.setAttribute('aria-label', dot.dataset.name + ': ' + t(isOnline ? 'online' : 'offline')); dot.title = dot.getAttribute('aria-label');
      const name = document.createElement('b');
      name.dir = 'auto'; // nama teman bisa aksara RTL walau UI LTR (dan sebaliknya)
      // Bendera/🧑 dekoratif aria-hidden: SR cukup mendengar nama teman
      // (negara+bahasa sudah terbaca di baris kecil bawahnya).
      const nameIcon = document.createElement('span'); nameIcon.setAttribute('aria-hidden', 'true');
      nameIcon.textContent = f.country ? flagEmoji(f.country) : '🧑';
      name.append(nameIcon, ' ' + (f.name || f.code));
      const sub = document.createElement('small');
      sub.textContent = [f.name ? f.code : '', f.language ? (Object.hasOwn(LANGUAGE_NAMES, f.language) ? LANGUAGE_NAMES[f.language] : f.language) : '',
        f.calls ? f.calls + '×' : ''].filter(Boolean).join(' · ');
      info.append(dot, name, sub);
      const call = document.createElement('button'); call.type = 'button'; call.className = 'btn-send';
      // Emoji dekoratif aria-hidden: SR cukup mendengar label Call-nya.
      const callIcon = document.createElement('span'); callIcon.setAttribute('aria-hidden', 'true'); callIcon.textContent = '📞';
      call.append(callIcon, ' ' + t('callBtn'));
      // Label Call/Hapus berulang identik di tiap baris: sebut nama/kode
      // teman di nama aksesibelnya agar SR tahu tombol ini untuk siapa
      // (WCAG 2.4.4), tampilan teksnya tetap pendek.
      call.setAttribute('aria-label', t('callBtn') + ' ' + (f.name || f.code));
      call.addEventListener('click', async () => {
        // Tombol baris teman hanya ada di modal Pengaturan/Friends:
        // ketukan terantre yang mendarat sesudah modal ditutup (atau
        // barisnya sudah diganti render ulang) lalu START/panggilan
        // jalan bisa menelepon teman, membuka rename + mencuri fokus,
        // atau menghapus teman diam-diam. Hanya sah selagi barisnya
        // masih terpasang dan modalnya memang terbuka (pola penjaga
        // Add friend/Copy kode).
        if (!row.isConnected || row.closest('.modal-backdrop')?.hidden) return;
        // Ketukan Call dobel (atau dua teman sekaligus): state masih idle
        // selagi izin mic ditunggu, jadi dua handler sama-sama lolos dan
        // mengirim call_friend dua kali. Yang kedua menabrak undangan
        // sendiri di server (alreadyInvited) -> friend_busy -> layar
        // pulang + mic mati padahal undangan pertama masih berdering dan
        // teman bisa menerima ke pengguna yang sudah di beranda.
        if (friendCallStarting || state !== 'idle') return;
        friendCallStarting = true;
        closeAllOverlays();
        // Socket yang tadinya terhubung lalu putus selagi izin mic
        // ditunggu harus dibedakan dari socket baru yang memang belum
        // terhubung (emit pertamanya sah terbuffer sampai connect).
        const wasConnected = !!(socket && socket.connected);
        try { await ensureMicAndSocket(); } catch (_) {
          friendCallStarting = false;
          // Mic ditolak selagi pengguna sudah START/match acak: jangan
          // menariknya pulang dari panggilan yang sedang jalan.
          if (state === 'idle') { show('home'); setError('micError'); }
          return;
        }
        // Izin mic bisa lama: bila selagi ditunggu pengguna menekan START
        // dan sudah finding/match acak, telepon teman ini batal — tanpa
        // cek ini call_friend terkirim dari dalam panggilan acak dan
        // state/layar ditimpa jadi Finding padahal lawan masih terhubung.
        if (state !== 'idle') { friendCallStarting = false; return; }
        friendCallStarting = false;
        // Socket putus selagi izin mic ditunggu (pola Accept undangan):
        // call_friend terbuffer baru terkirim sesudah reconnect — bisa
        // menelepon teman puluhan detik terlambat, atau tidak pernah
        // sampai dan layar Finding menetap 50 detik dengan mic menyala
        // lalu menyalahkan teman (friendOffline) padahal koneksi kita
        // yang putus. Jangan emit; matikan mic + beri tahu jujur.
        if (wasConnected && (!socket || !socket.connected)) {
          stopMic(); show('home'); setError('disconnected'); return;
        }
        setError('');
        socket.emit('call_friend', { code: f.code, prefs: prefs() });
        state = 'finding'; findingSince = Date.now();
        show('finding');
        findingFriendCall = true;
        document.getElementById('findingScopeLine').textContent = t('callingFriend');
        // Server membatalkan undangan tak terjawab dalam 45 detik, tetapi
        // bila socket kita putus sebelum call_friend terkirim, emit-nya
        // ter-buffer dan tidak ada jawaban yang akan datang: layar
        // Finding "Calling friend…" menetap selamanya dengan mic menyala.
        // Batas klien 50 detik memulangkan pengguna + membatalkan undangan
        // yang mungkin baru terkirim sesudah reconnect; timer dibersihkan
        // stopFinding() di jalur matched/gagal/Cancel/disconnect.
        clearTimeout(friendCallTimer);
        // Tenggat disimpan seperti _connectDeadline: timeout 50 detik
        // diperlambat di tab latar, handler visibilitychange
        // menjalankannya seketika saat balik ke tab sesudah lewat.
        friendCallDeadline = Date.now() + 50000;
        friendCallTimer = setTimeout(() => {
          friendCallDeadline = 0;
          if (state === 'finding' && findingFriendCall) { socket?.emit('cancel_invite'); goHome('friendOffline'); }
        }, 50000);
      });
      const edit = document.createElement('button'); edit.type = 'button'; edit.className = 'link friend-edit'; edit.textContent = '✏️';
      edit.title = t('renameFriend').replace('{code}', f.code); edit.setAttribute('aria-label', edit.title);
      edit.addEventListener('click', () => {
        if (!row.isConnected || row.closest('.modal-backdrop')?.hidden) return;
        // Ganti nama inline di barisnya, bukan prompt() bawaan browser
        // yang memblokir layar dan terlihat amatir di HP.
        if (row.querySelector('.friend-rename')) return;
        const form = document.createElement('span'); form.className = 'friend-rename';
        const input = document.createElement('input');
        input.type = 'text'; input.maxLength = 24; input.value = f.name || '';
        input.autocomplete = 'off'; input.autocapitalize = 'words';
        input.setAttribute('autocorrect','off'); input.spellcheck = false;
        input.enterKeyHint = 'done';
        input.placeholder = f.code; input.setAttribute('aria-label', t('renameFriend').replace('{code}', f.code));
        const save = document.createElement('button'); save.type = 'button'; save.className = 'friend-rename-save';
        // Simpan/Batal ganti nama menyebut teman yang sedang diganti namanya
        // di nama aksesibel (WCAG 2.4.6): label generik identik di daftar
        // tombol SR tidak menjelaskan nama siapa yang disimpan/dibatalkan,
        // konsisten tombol Call/Hapus/edit di baris yang sama.
        save.textContent = '✓'; save.setAttribute('aria-label', t('saveName') + ' ' + (f.name || f.code)); save.title = save.getAttribute('aria-label');
        const cancel = document.createElement('button'); cancel.type = 'button'; cancel.className = 'friend-rename-cancel';
        cancel.textContent = '✕'; cancel.setAttribute('aria-label', t('cancel') + ' ' + (f.name || f.code)); cancel.title = cancel.getAttribute('aria-label');
        const done = (commit) => {
          if (!row.isConnected || row.closest('.modal-backdrop')?.hidden) return;
          let savedName = null;
          if (commit) {
            const l = friendList(); const x = l.find((y) => y.code === f.code);
            if (x) { x.name = input.value.trim().slice(0, 24); storeFriends(l); savedName = x.name || f.code; }
          }
          renderFriends();
          // Simpan nama hanya terlihat dari baris yang berubah + fokus
          // kembali ke tombol edit (labelnya "Rename {code}", bukan nama
          // baru): umumkan hasil simpan agar pengguna pembaca layar tahu
          // nama barunya tercatat (pola hapus teman, kunci saveName yang
          // sudah ada di 25 bahasa). Batal tidak diumumkan; teman yang
          // sudah hilang di tab lain tidak diklaim tersimpan.
          if (savedName) announceStatus(t('saveName') + ': ' + savedName);
          // Render ulang menghancurkan input/tombol yang sedang fokus:
          // tanpa ini fokus keyboard jatuh ke body di belakang modal dan
          // pengguna pembaca layar kehilangan tempatnya di daftar.
          // Kembalikan ke tombol edit teman yang sama di daftar yang sama;
          // bila barisnya sudah hilang (dihapus tab lain), ke field kode.
          const again = box.querySelector('.friend-row[data-code="' + f.code + '"] .friend-edit')
            || document.getElementById(box.id === 'friendsList2' ? 'friendCodeInput2' : 'friendCodeInput');
          again?.focus();
        };
        save.addEventListener('click', () => done(true));
        cancel.addEventListener('click', () => done(false));
        input.addEventListener('keydown', (e) => {
          if (e.isComposing || e.keyCode === 229) return; // Enter/Esc IME: konfirmasi/batal kandidat, bukan simpan/batal rename
          if (e.key === 'Enter') { e.preventDefault(); done(true); }
          if (e.key === 'Escape') { e.preventDefault(); done(false); }
        });
        form.append(input, save, cancel);
        info.replaceWith(form);
        input.focus(); input.select();
      });
      const del = document.createElement('button'); del.type = 'button'; del.className = 'link friend-remove'; del.textContent = t('remove');
      del.setAttribute('aria-label', t('remove') + ' ' + (f.name || f.code));
      del.addEventListener('click', () => {
        if (!row.isConnected || row.closest('.modal-backdrop')?.hidden) return;
        // Remove tanpa undo/konfirmasi dan daftar langsung render ulang:
        // teman berikutnya geser naik ke posisi tombol yang sama, jadi
        // ketukan kedua dari double-tap (hit-test di koordinat yang sama
        // saat dispatch) mendarat di Remove teman lain dan menghapusnya
        // juga. Jeda singkat sesudah satu penghapusan menyerap ketukan
        // terantre itu; hapus berurutan yang disengaja cukup menunggu
        // sebentar.
        const now = Date.now();
        if (now - lastFriendRemovedAt < 700) return;
        lastFriendRemovedAt = now;
        storeFriends(friendList().filter((c) => c.code !== f.code)); renderFriends();
        // Penghapusan hanya terlihat dari baris yang hilang + fokus pindah
        // ke field kode: umumkan siapa yang dihapus agar pengguna pembaca
        // layar tahu tindakannya berhasil (pola mute/rating, kunci remove
        // yang sudah ada di 25 bahasa).
        announceStatus(t('remove') + ': ' + (f.name || f.code));
        // Tombol Remove yang ditekan ikut terhapus render ulang: fokus
        // jangan jatuh ke body di belakang modal. Pindah ke field kode
        // modal yang sama (bukan Remove teman berikutnya, agar Enter
        // berikutnya tidak ikut menghapus teman lain).
        document.getElementById(box.id === 'friendsList2' ? 'friendCodeInput2' : 'friendCodeInput')?.focus();
      });
      row.append(info, call, edit, del); box.appendChild(row);
    });
  });
  if (focusBack) {
    const box = document.getElementById(focusBack.boxId);
    const again = box?.querySelector('.friend-row[data-code="' + focusBack.code + '"] ' + focusBack.kind)
      || document.getElementById(focusBack.boxId === 'friendsList2' ? 'friendCodeInput2' : 'friendCodeInput');
    again?.focus();
  }
}
async function ensureMicAndSocket() {
  await acquireMic();
  if (!socket) connectSocket();
  socket.emit('register_code', { code: myFriendCode() });
}
document.getElementById('myCode').textContent = myFriendCode();
// Copy feedback: tombol Copy/Share tidak lagi diam — ✓ saat berhasil,
// ⚠ + teks kode terseleksi saat clipboard ditolak. Screen reader
// diumumkan kata hasilnya ("Tersalin"/"Gagal menyalin", 25 bahasa),
// bukan simbol ✓/⚠ saja yang namanya tidak menjelaskan apa-apa
// (referensi copy-button guidance: umumkan "Copied"/"Copy failed").
let _copyLive=null;
function copyFeedback(btn,ok,codeEl){
  if(!btn) return;
  btn.classList.remove('copied','copy-failed');
  void btn.offsetWidth;
  btn.classList.add(ok?'copied':'copy-failed');
  announceStatus(t(ok?'copiedMsg':'copyFailedMsg'));
  if(!ok&&codeEl){try{const r=document.createRange();r.selectNodeContents(codeEl);
    const sel=getSelection();sel.removeAllRanges();sel.addRange(r);}catch(_){}}
  // Timer per tombol: timer global membuat tombol pertama tetap ✓/⚠
  // selamanya bila tombol Copy/Share lain ditekan dalam 2 detik (timer
  // lama dibatalkan, yang baru hanya membersihkan tombol kedua).
  clearTimeout(btn._copyTimer);
  // Tenggat disimpan: timeout 2 detik diperlambat di tab latar, jadi
  // handler visibilitychange melepas tanda kedaluwarsa seketika saat
  // balik ke tab (pola caption/typing/toast/reaksi).
  btn._goneAt=Date.now()+2000;
  btn._copyTimer=setTimeout(()=>{btn._goneAt=0;btn.classList.remove('copied','copy-failed');},2000);
}
// Salin berurutan cepat (Copy kode lalu Share-fallback salin link, atau
// sebaliknya): writeText async yang selesai belakangan bisa menimpa
// clipboard + umpan balik salinan terakhir, jadi yang ditempel pengguna
// bukan yang terakhir ia minta. Antrekan tulisannya dan hanya salinan
// terakhir yang memberi umpan balik ✓/⚠ + pengumuman.
let copySeq=0, copyChain=Promise.resolve();
function copyText(btn,text,codeEl){
  const seq=++copySeq;
  copyChain=copyChain.then(async()=>{
    try{await navigator.clipboard.writeText(text);if(seq===copySeq)copyFeedback(btn,true,codeEl);}
    catch(_){if(seq===copySeq)copyFeedback(btn,false,codeEl);}
  });
  return copyChain;
}

document.getElementById('copyCode')?.addEventListener('click', (e) => {
  // Copy kode hanya ada di Pengaturan: ketukan terantre yang mendarat
  // sesudah modal ditutup lalu START/panggilan jalan menimpa clipboard
  // diam-diam. Hanya sah selagi modalnya memang terbuka (pola penjaga
  // Share invite/chip minat).
  if (e.currentTarget.closest('.modal-backdrop')?.hidden) return;
  copyText(e.currentTarget, myFriendCode(), document.getElementById('myCode'));
});

// Add-by-code: kode salah ketik tidak lagi diam total — terima juga
// tanpa awalan YAP-/dengan spasi, yang tidak valid digoyang + ring
// merah + aria-invalid + diumumkan (referensi form-validation:
// error terlihat di field-nya, jangan hanya warna, fokus tetap).
function addFriendByInput(input){
  if(!input) return;
  // Tombol Add + Enter hanya ada di modal Pengaturan/Friends: ketukan
  // terantre yang mendarat sesudah modal ditutup (pengguna batal
  // menambah, lalu START/panggilan jalan) tetap menambah kode yang
  // batal itu diam-diam, dan kode tidak valid mengumumkan error di
  // tengah panggilan. Hanya sah selagi modalnya memang terbuka
  // (pola penjaga Copy kode/Share invite).
  if(input.closest('.modal-backdrop')?.hidden) return;
  let v=input.value.trim().toUpperCase().replace(/\s+/g,'');
  // Double-tap Add / Enter dobel: ketukan pertama berhasil dan
  // mengosongkan field, ketukan kedua membaca field kosong lalu
  // menimpa ring hijau + pengumuman "Friend added" dengan error
  // kode tidak valid. Serap kiriman kosong sesaat sesudah sukses;
  // kiriman kosong yang disengaja sesudah itu tetap dapat error.
  if(!v && Date.now()-(input._codeOkAt||0)<700) return;
  if(/^[A-Z0-9]{4}$/.test(v)) v='YAP-'+v;
  // Batalkan timer tanda hasil sebelumnya: tanpa ini, kode kedua yang
  // dimasukkan cepat kehilangan ring hijau/merahnya saat timer kode
  // pertama jatuh tempo, bukan 2/1,6 detik setelah hasil kedua.
  clearTimeout(input._codeTimer);
  input.classList.remove('code-ok','code-bad');void input.offsetWidth;
  // Kode sendiri formatnya valid tetapi saveFriend menolaknya diam-diam:
  // tanpa cek ini UI tetap ring hijau + mengumumkan "Friend added"
  // padahal tidak ada yang masuk daftar.
  if(/^YAP-[A-Z0-9]{4}$/.test(v)&&v!==myFriendCode()){
    saveFriend(v);input.value='';input._codeOkAt=Date.now();input.removeAttribute('aria-invalid');
    input.classList.add('code-ok');
    // Sukses jangan hanya ring hijau: umumkan sebagai kata ke SR
    // (WCAG 4.1.3 status message), sama seperti hasil salin kode.
    announceStatus(t('friendAddedLabel')+' '+v);
    input._goneAt=Date.now()+2000;
    input._codeTimer=setTimeout(()=>{input._goneAt=0;input.classList.remove('code-ok');},2000);
  }else{
    input.classList.add('code-bad');input.setAttribute('aria-invalid','true');
    input.focus();try{input.select();}catch(_){}
    // Error diumumkan sebagai kata + saran formatnya (WCAG 3.3.1/3.3.3),
    // bukan simbol ⚠ + placeholder yang tidak menjelaskan apa-apa.
    announceStatus(v===myFriendCode()?t('yourCode')+' '+v:t('invalidFriendCode'));
    input._goneAt=Date.now()+1600;
    input._codeTimer=setTimeout(()=>{input._goneAt=0;input.classList.remove('code-bad');},1600);
  }
}
// Begitu pengguna mulai memperbaiki kode yang salah, status invalid
// lama harus hilang (sama seperti textarea feedback) — kalau tidak,
// screen reader tetap mengumumkan field invalid padahal isinya sudah
// diganti, dan ring merah bertahan sampai timeout. Ring sukses
// (code-ok) juga harus ikut hilang: handler ini membatalkan timer
// penghapusnya, jadi tanpa remove di sini ring "berhasil" nempel
// selamanya di kode baru yang belum tentu valid, sampai submit
// berikutnya.
['friendCodeInput','friendCodeInput2'].forEach((id)=>document.getElementById(id)?.addEventListener('input',(e)=>{clearTimeout(e.currentTarget._codeTimer);e.currentTarget._goneAt=0;e.currentTarget.classList.remove('code-bad','code-ok');e.currentTarget.removeAttribute('aria-invalid');}));
document.getElementById('btnAddFriend')?.addEventListener('click', () => addFriendByInput(document.getElementById('friendCodeInput')));
document.getElementById('friendCodeInput')?.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) addFriendByInput(e.currentTarget); });
renderFriends();
// Teman + kode sendiri sinkron antar-tab: tema/suara/volume/CC/prefs
// sudah (run-run sebelumnya), tetapi daftar teman belum. Teman
// ditambah/dihapus/diganti nama di tab YAP lain, daftar + hitungan di
// tab ini tetap lama sampai reload — tombol Call/Remove baris basi
// bisa menelepon/menghapus teman yang sudah tidak ada. Kode sendiri
// lebih parah: dua tab pertama sama-sama membuat kode, yang kalah
// tetap menampilkan + mendaftarkan kode cache-nya yang tidak tersimpan,
// jadi undangan dari tab itu tidak akan pernah sampai. Ikuti storage
// seketika tanpa menulis ulang; nilai rusak/dihapus diabaikan (jangan
// membuat kode baru dari handler ini, itu melawan penghapusan).
window.addEventListener('storage', (e) => {
  if (e.key === 'yap-friends') {
    // Sedang ganti nama di tab ini: render ulang menghancurkan input +
    // nama yang belum disimpan. Lewati — Simpan/Batal render ulang dari
    // storage terbaru, jadi perubahan tab sebelah ikut tampil sesudahnya.
    if (document.querySelector('.friend-rename')) return;
    renderFriends(); checkPresence();
  } else if (e.key === 'yap-code' && /^YAP-[A-Z0-9]{4}$/.test(e.newValue || '') && e.newValue !== _myCode) {
    _myCode = e.newValue;
    ['myCode', 'myCode2'].forEach((id) => { const el = document.getElementById(id); if (el) el.textContent = _myCode; });
    if (!document.querySelector('.friend-rename')) renderFriends(); // kode sendiri baru bukan teman
    if (socket && socket.connected) socket.emit('register_code', { code: _myCode });
  }
});
// partner code sharing after 60s together
let partnerCode = null, callSeconds = 0, codeShared = false;
let addedPartnerCode = null; // kode yang sudah ditambah dari panggilan ini (layar panggilan/selesai)
// Tanda ＋/✓ tombol Add as friend dekoratif aria-hidden: SR cukup mendengar
// labelnya. Sekalian memperbaiki ✓ dobel di tombol Call (kunci friendAdded
// sudah mengandung ✓, dulu ditambah '✓ ' lagi di depannya).
function setAddFriendBtn(btn, symbol, labelKey) {
  const deco = document.createElement('span'); deco.setAttribute('aria-hidden', 'true'); deco.textContent = symbol;
  const label = document.createElement('span'); label.setAttribute('data-i18n', labelKey); label.textContent = t(labelKey);
  btn.replaceChildren(deco, document.createTextNode(' '), label);
  // Nama aksesibel harus mengikuti label visualnya: sesudah ditambah,
  // tombol terbaca "Friend added", bukan tetap "Add as friend" dari
  // data-action-context statis (applyI18n pun akan menuliskannya lagi
  // dari dataset ini saat bahasa diganti).
  btn.dataset.actionContext = labelKey + ':friendCodePlaceholder';
  btn.setAttribute('aria-label', t(labelKey) + ': ' + t('friendCodePlaceholder').replace(/[:：]\s*$/, ''));
}
// Tombol Add as friend menonaktifkan dirinya sesudah berhasil: bila
// sedang fokus (keyboard/pembaca layar), disabled menjatuhkan fokus
// ke body dan label barunya ("Friend added") tidak pernah terdengar.
// Umumkan hasilnya lewat live region dan kembalikan fokus ke judul
// layar yang sama (pola show()), bukan ke tombol aksi berikutnya
// agar Enter berikutnya tidak ikut memulai panggilan baru.
function finishAddFriendBtn(btn, focusEl) {
  const hadFocus = document.activeElement === btn;
  setAddFriendBtn(btn, '✓', 'friendAddedLabel');
  btn.disabled = true;
  announceStatus(t('friendAddedLabel'));
  if (hadFocus) focusEl?.focus({ preventScroll: true });
}
document.getElementById('btnAddPartner')?.addEventListener('click', () => {
  const btn = document.getElementById('btnAddPartner');
  // Ketukan terantre yang mendarat sesudah Find Another/Home: layar
  // selesai sudah pergi dan partnerCode bisa sudah milik lawan
  // berikutnya — menambahnya sebagai teman tanpa niat dan sebelum
  // 60 detik. Hanya sah selagi layar selesai tampil & tombolnya ada
  // (pola sama dengan penjaga rating).
  if (document.body.dataset.screen !== 'ended' || btn.hidden) return;
  // Sama seperti tombol Add as friend di layar panggilan: sekali ditambah
  // tombolnya mati. Tanpa ini double-tap di layar selesai memanggil
  // saveFriend(fromCall) berulang dan penghitung "×" panggilan teman itu
  // naik tiap ketukan padahal panggilannya cuma satu.
  if (partnerCode && !btn.disabled) { saveFriend(partnerCode, window._partnerMeta, true); addedPartnerCode = partnerCode; finishAddFriendBtn(btn, document.getElementById('endedTitle')); }
});


document.getElementById('inviteAccept')?.addEventListener('click', async () => {
  // Kotak undangan adalah tanda undangan masih hidup: ketukan Accept
  // terantre yang mendarat sesudah undangan batal/timeout (kotak sudah
  // disembunyikan handler cancel) atau ketukan kedua jangan jalan —
  // tanpa ini mic dinyalakan di beranda untuk undangan yang sudah mati
  // dan friend_accept terkirim percuma. Accept/Decline pertama yang
  // menyembunyikan kotak mengonsumsi undangannya.
  const _ib = document.getElementById('inviteBox');
  if (_ib.hidden) return;
  // Tenggat 45 detik sudah lewat tapi timernya tertunda di tab latar:
  // undangan sudah mati di server, Accept jangan menyalakan mic percuma.
  if (_ib._goneAt && Date.now() >= _ib._goneAt) {
    clearTimeout(_ib._t); _ib._goneAt = 0; inviteSeq++; const goneFrom = pendingInviteFrom; pendingInviteFrom = ''; hideInviteBox(_ib); announceInviteCancelled(goneFrom); return;
  }
  clearTimeout(_ib._t); _ib._goneAt = 0;
  // Accept yang sah pun menyembunyikan kotak selagi fokus masih di
  // kotak/tombol Accept: jalur langsung hidden=true menjatuhkan fokus
  // ke body, dan bila izin mic ditolak/dibatalkan show('home') tidak
  // memindahkannya lagi karena layar memang sudah beranda. Lewat
  // helper yang sama dengan Decline/timeout agar fokus kembali ke
  // elemen sebelum undangan datang (cadangan START) selagi mic
  // ditunggu; match yang berhasil tetap memindahkan fokus ke layar
  // panggilan lewat show('call').
  hideInviteBox(_ib);
  const seq = inviteSeq;
  try { await ensureMicAndSocket(); } catch (_) {
    if (socket && seq === inviteSeq) socket.emit('friend_decline');
    show('home'); setError('micError'); return;
  }
  // Penelepon batal/timeout/putus selagi izin mic ditunggu: undangan
  // sudah mati di server, Accept ini akan diam saja dan mic tertinggal
  // menyala di beranda. Batalkan, matikan mic, beri tahu pengguna.
  // Bila kita sudah match acak selagi menunggu, mic justru dibutuhkan
  // panggilan itu — jangan dimatikan, cukup jangan kirim Accept.
  if (seq !== inviteSeq) {
    if (state === 'idle' && document.getElementById('inviteBox').hidden) {
      stopMic(); show('home'); setError('friendOffline');
    }
    return;
  }
  // Socket putus selagi izin mic ditunggu (disconnect belum sempat
  // diproses handler-nya): undangan di server menunjuk socket lama,
  // jadi friend_accept terbuffer yang terkirim sesudah reconnect
  // mendarat di socket baru yang tidak dikenal server — tidak terjadi
  // apa-apa dan mic tertinggal menyala di beranda tanpa batas waktu
  // (jalur Call teman punya timer 50 detik, jalur Accept ini tidak).
  // Jangan emit; matikan mic + beri tahu pengguna jujur.
  if (!socket || !socket.connected) {
    if (state === 'idle') { stopMic(); show('home'); setError('disconnected'); }
    return;
  }
  socket.emit('friend_accept', { prefs: prefs() });
});
document.getElementById('inviteDecline')?.addEventListener('click', () => {
  // Sama seperti Accept: Decline terantre dari undangan lama jangan
  // membunuh undangan baru yang kotaknya sudah tampil lagi... kotak
  // tampil berarti undangan baru, jadi yang dijaga di sini adalah
  // Decline saat tidak ada undangan sama sekali (kotak tersembunyi):
  // inviteSeq++-nya akan membatalkan Accept yang sedang menunggu mic.
  const _ib2 = document.getElementById('inviteBox');
  if (_ib2.hidden) return;
  clearTimeout(_ib2._t); _ib2._goneAt = 0;
  inviteSeq++;
  const declinedFrom = pendingInviteFrom; pendingInviteFrom = '';
  hideInviteBox(_ib2);
  // Hasil Decline jangan hanya kotak yang hilang + fokus pindah:
  // umumkan siapa yang ditolak agar pengguna pembaca layar tahu
  // tindakannya tercatat (pola hapus/simpan teman). Socket putus =
  // jangan emit: emit terbuffer socket.io bisa terkirim sesudah
  // reconnect untuk undangan yang sudah mati, dan pengumuman
  // "ditolak" jadi bohong — umumkan koneksi putus apa adanya.
  if (socket && socket.connected) {
    socket.emit('friend_decline');
    announceStatus(t('decline') + ': ' + t('inviteCalling').replace('{code}', declinedFrom));
  } else {
    announceStatus(t('disconnected'));
  }
  // Mic sisa Accept yang batal jangan tertinggal menyala di beranda;
  // saat finding acak mic masih dibutuhkan antrean, jadi hanya idle.
  if (state === 'idle') stopMic();
});
const _show = show;
show = function (name) {
  _show(name);
  if (name === 'ended') {
    const btn = document.getElementById('btnAddPartner');
    const eligible = partnerCode && callSeconds >= 60;
    btn.hidden = !eligible;
    // Sudah ditambah selagi panggilan berjalan: layar selesai jangan
    // menghidupkan tombolnya lagi — ketukan kedua memanggil
    // saveFriend(fromCall) untuk panggilan yang sama dan penghitung
    // "×" teman itu naik dua kali padahal panggilannya cuma satu.
    const already = eligible && partnerCode === addedPartnerCode;
    btn.disabled = !!already;
    setAddFriendBtn(btn, already ? '✓' : '＋', already ? 'friendAddedLabel' : 'addFriendLabel');
  }
};
if (location.hash === '#settings') openOverlay(document.getElementById('settingsModal'));
document.querySelectorAll('#settingsModal details.acc').forEach(d=>d.addEventListener('toggle',()=>{
  if(d.open)document.querySelectorAll('#settingsModal details.acc[open]').forEach(o=>{if(o!==d)o.open=false;});
}));
// FAQ landing eksklusif juga (name="faq-acc" di HTML untuk browser modern,
// handler toggle ini cadangannya seperti accordion Pengaturan di atas):
// membuka satu jawaban menutup yang lain, landing tidak memanjang oleh
// enam jawaban terbuka sekaligus di HP.
document.querySelectorAll('.faq details').forEach(d=>d.addEventListener('toggle',()=>{
  if(d.open)document.querySelectorAll('.faq details[open]').forEach(o=>{if(o!==d)o.open=false;});
}));
// Ketukan summary yang terantre bisa mendarat sesudah layarnya pergi:
// FAQ hanya ada di beranda (ketukan sesudah START membuka/menutup
// pertanyaan di belakang Finding/panggilan, pulang ke beranda keadaannya
// berubah sendiri), seksi accordion hanya ada di drawer Pengaturan
// (ketukan sesudah drawer ditutup membuka seksi itu + menutup seksi lain,
// drawer berikutnya tampil dengan seksi yang tidak dipilih). Klik summary
// hanya sah selagi layarnya memang tampil; preventDefault menahan toggle
// native-nya. Jalur programatis hash #settings-how menyetel .open
// langsung, tidak lewat klik, jadi tetap jalan (pola penjaga tautan FAQ).
document.querySelectorAll('.faq summary').forEach(sm=>sm.addEventListener('click',(e)=>{
  if(document.body.dataset.screen!=='home')e.preventDefault();
}));
document.querySelectorAll('#settingsModal details.acc > summary').forEach(sm=>sm.addEventListener('click',(e)=>{
  if(document.getElementById('settingsModal').hidden)e.preventDefault();
}));
if (location.hash === '#settings-how') { openOverlay(document.getElementById('settingsModal'));
  const h=document.querySelector('#settingsModal details.acc:has(#howTitle)');
  // Scroll 50ms ini diperlambat browser di tab latar (bisa semenit):
  // kalau drawer sudah ditutup / seksi How ditutup saat timer akhirnya
  // jalan, scrollIntoView tetap melompatkan halaman/drawer ke seksi
  // yang tidak lagi dipilih. Hanya scroll bila masih segar, drawer
  // masih terbuka, dan seksinya masih terbuka (pola fokus feedback).
  if(h){h.open=true;const queuedAt=Date.now();setTimeout(()=>{if(Date.now()-queuedAt<2000&&h.open&&!document.getElementById('settingsModal')?.hidden)h.scrollIntoView();},50);} }
if (location.hash === '#interests') openOverlay(document.getElementById('interestsModal'));


function updateInterestsEntry() {
  const picked = [...document.querySelectorAll('#interestChipsHome .chip.on')].map((c) => c.textContent);
  const btn = document.getElementById('prefSummary');
  // Emoji dekoratif (✨ + emoji tiap chip minat) dibungkus aria-hidden agar
  // screen reader mendengar labelnya saja, bukan nama-nama emoji; tampilan sama.
  const deco = (txt) => { const sp = document.createElement('span'); sp.setAttribute('aria-hidden', 'true'); sp.textContent = txt; return sp; };
  btn.replaceChildren(deco('✨'), document.createTextNode(' '));
  if (!picked.length) { btn.append(document.createTextNode(t('pickTitle'))); btn.setAttribute('aria-label', t('pickTitle') + ': ' + t('interestsLabel')); return; }
  // Setelah minat dipilih teks visual tombol tinggal daftar minatnya
  // ("Music · Gaming"): nama aksesibel tetap memuat teks visual itu
  // di awal lalu menyebut tujuannya, agar daftar tombol SR tidak
  // berisi daftar topik tanpa keterangan ini tombol apa (WCAG 2.4.6/2.5.3).
  const clean = picked.map((label) => { const i = label.indexOf(' '); return i > 0 ? label.slice(i + 1) : label; });
  btn.setAttribute('aria-label', clean.join(' · ') + ': ' + t('pickTitle'));
  picked.forEach((label, i) => {
    if (i) btn.append(document.createTextNode(' · '));
    const sp = label.indexOf(' ');
    if (sp > 0) { btn.append(deco(label.slice(0, sp)), document.createTextNode(label.slice(sp))); }
    else btn.append(document.createTextNode(label));
  });
}
updateInterestsEntry();
const langParam = new URLSearchParams(location.search).get('lang');
if (langParam && Object.hasOwn(LANGUAGE_NAMES, langParam)) {
  document.getElementById('prefLanguage').value = langParam;
  document.getElementById('prefLanguage').dispatchEvent(new Event('change'));
}
if (location.hash === '#finding') show('finding');
if (location.hash === '#call') show('call');
if (location.hash === '#ended') show('ended');


document.getElementById('btnAddPartnerCall')?.addEventListener('click', () => {
  const btn = document.getElementById('btnAddPartnerCall');
  // Sama seperti tombol di layar selesai: ketukan terantre sesudah
  // panggilan berakhir/panggilan baru mulai jangan menambah lawan
  // berikutnya. Hanya sah selagi layar panggilan tampil & tombolnya
  // memang dimunculkan (sudah lewat 60 detik).
  if (document.body.dataset.screen !== 'call' || btn.hidden) return;
  if (partnerCode && !btn.disabled) {
    saveFriend(partnerCode, window._partnerMeta, true);
    addedPartnerCode = partnerCode; // layar selesai tahu sudah ditambah
    finishAddFriendBtn(btn, document.querySelector('.partner-header'));
  }
});

// --- Auto-translate + live captions -----------------------------------------
async function fetchTimeout(url, opts, ms) {
  const ctl = new AbortController();
  // Timer JANGAN dimatikan saat fetch selesai: fetch selesai begitu
  // header datang, sedangkan pemanggil masih membaca body lewat
  // r.json() sesudahnya. clearTimeout di finally membuat body yang
  // menggantung lolos dari batas waktu — config.json menggantung di
  // body tetap mematikan socket, feedback terkunci "Mengirim…", dan
  // terjemahan macet, persis yang mau dicegah timeout ini. Timer yang
  // dibiarkan hidup akan meng-abort pembacaan body yang kelewat batas;
  // abort sesudah body selesai dibaca tidak berpengaruh apa-apa.
  setTimeout(() => ctl.abort(), ms || 6000);
  return fetch(url, { ...(opts || {}), signal: ctl.signal });
}
async function translateText(text, from, to, detect) {
  if (!to || (!from && !detect) || (from === to && !detect)) return text;
  try {
    const r = await fetchTimeout('https://translate.googleapis.com/translate_a/single?client=gtx&sl=' + (detect ? 'auto' : from) + '&tl=' + to + '&dt=t&q=' + encodeURIComponent(text));
    const j = await r.json();
    // Segmen bukan array/string (respons rusak/proxy) jangan dirangkai
    // jadi teks sampah: hanya segmen string yang dipakai.
    const out = j && Array.isArray(j[0])
      ? j[0].map((x) => (Array.isArray(x) && typeof x[0] === 'string' ? x[0] : '')).join('') : '';
    if (out) return out;
  } catch {}
  if (!from || from === to) return null;
  try {
    const r = await fetchTimeout('/translate', { method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, from, to }) });
    const out = (await r.json()).translated;
    // Bukan string (objek/angka dari respons rusak) jangan diteruskan:
    // bubble sendiri jadi "[object Object]" dan chat ke lawan dibuang
    // server karena text bukan string — jatuh ke jalur berikutnya saja.
    if (typeof out === 'string' && out) return out;
  } catch {}
  try {
    const r = await fetchTimeout('https://api.mymemory.translated.net/get?q=' +
      encodeURIComponent(text) + '&langpair=' + from + '|' + to);
    const j = await r.json();
    const out = j && j.responseData && j.responseData.translatedText;
    if (typeof out === 'string' && out && !/MYMEMORY WARNING|QUERY LENGTH LIMIT|SELECT TWO DISTINCT/i.test(out)) return out;
  } catch {}
  return null;
}

const BCP47 = { en:'en-US', id:'id-ID', ms:'ms-MY', ja:'ja-JP', ko:'ko-KR', zh:'zh-CN',
  ar:'ar-SA', bn:'bn-IN', nl:'nl-NL', tl:'fil-PH', fr:'fr-FR', de:'de-DE', hi:'hi-IN',
  it:'it-IT', fa:'fa-IR', pl:'pl-PL', pt:'pt-BR', ru:'ru-RU', es:'es-ES', sw:'sw-KE',
  th:'th-TH', tr:'tr-TR', uk:'uk-UA', ur:'ur-PK', vi:'vi-VN' };
let recognition = null, ccOn = store.get('yap-cc') !== 'off', recognitionDead = false;
let recognitionRestartTimer = null, recognitionRestartAt = 0;
function paintCC() {
  const b = document.getElementById('btnCC');
  b.classList.toggle('cc-off', !ccOn);
  b.setAttribute('aria-pressed', String(ccOn));
}
function showCaption(main, original, isHint) {
  const box = $('captionBox'); if (!box) return;
  box.dataset.hint = isHint ? '1' : '';
  box.hidden = false;
  $('captionText').textContent = main;
  $('captionOriginal').textContent = original && original !== main ? original : '';
  // Teks visual tampil seketika, tetapi pengumuman pembaca layar
  // menunggu teks menetap: caption interim datang tiap ~1 detik lalu
  // diganti terjemahannya, dan live region langsung mengumumkan
  // keduanya (dobel, beda bahasa, berisik). Debounce 1,5 detik
  // menggabungkan interim->terjemahan jadi satu pengumuman final.
  clearTimeout(box._announceT);
  box._announceT = setTimeout(() => {
    const live = $('captionLive');
    if (live && !box.hidden) live.textContent = main;
  }, 1500);
  clearTimeout(box._t);
  // Tenggat disimpan: timeout tab latar diperlambat browser, jadi
  // caption ucapan lawan bisa menetap jauh lewat 6 detik saat balik
  // ke tab — handler visibilitychange menyembunyikannya seketika.
  box._goneAt = Date.now() + 6000;
  box._t = setTimeout(() => { box._goneAt = 0; box.hidden = true; const live = $('captionLive'); if (live) live.textContent = ''; }, 6000);
}
function startCaptions(quiet) {
  if (!ccOn || muted) return;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  // Browser tanpa SpeechRecognition (mis. Firefox Android): dulu hint
  // "caption aktif" tetap tampil lalu fungsi diam-diam berhenti, jadi
  // pengguna menunggu terjemahan yang tidak akan pernah datang.
  // Katakan terus terang sekali (jalur quiet tidak mengulanginya).
  if (!SR) { if (!quiet) showCaption(t('ccUnsupported'), null, true); return; }
  if (!quiet) showCaption(t('ccHint'), null, true);
  recognitionDead = false;
  stopCaptions(true);
  recognition = new SR();
  recognition.lang = BCP47[$('prefLanguage').value] || 'en-US';
  recognition.interimResults = true;
  recognition.continuous = !/Android/i.test(navigator.userAgent);
  recognition.maxAlternatives = 1;
  let lastCaptionSent = '', lastCaptionAt = 0;
  recognition.onresult = (e) => {
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const text = e.results[i][0].transcript.trim();
      if (!text || muted || (state !== 'in-call' && state !== 'connecting')) continue;
      // Hasil yang telat datang setelah end/skip jangan dikirim:
      // server akan meneruskannya ke lawan panggilan berikutnya.
      // Interim ikut dikirim (maks 1x/detik, hanya bila berubah):
      // di Android hasil final sering tidak pernah datang, dan dulu
      // interim dibuang sehingga caption tidak terkirim sama sekali.
      const now = Date.now();
      if (e.results[i].isFinal || (text !== lastCaptionSent && now - lastCaptionAt >= 1000)) {
        lastCaptionSent = text; lastCaptionAt = now;
        socket.emit('caption', { text });
      }
    }
  };
  let restartDelay = 300;
  recognition.onresult = ((orig) => (e) => { restartDelay = 300; orig(e); })(recognition.onresult);
  recognition.onend = () => {
    if (!recognitionDead && ccOn && !muted && (state === 'in-call' || state === 'connecting')) {
      const rec = recognition;
      // Tenggat restart disimpan: timeout tab latar diperlambat browser,
      // jadi caption bisa mati semenit sesudah balik ke tab — handler
      // visibilitychange menyalakannya seketika bila tenggat lewat.
      recognitionRestartAt = Date.now() + restartDelay;
      clearTimeout(recognitionRestartTimer);
      recognitionRestartTimer = setTimeout(() => {
        recognitionRestartTimer = null; recognitionRestartAt = 0;
        if (recognition === rec && ccOn && !muted && (state === 'in-call' || state === 'connecting')) { try { rec.start(); } catch {} }
      }, restartDelay);
      restartDelay = Math.min(restartDelay * 2, 5000);
    }
  };
  recognition.onerror = (e) => {
    if (e && (e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'audio-capture')) recognitionDead = true;
  };
  try { recognition.start(); } catch {}
}
function stopCaptions(keepBox) {
  clearTimeout(recognitionRestartTimer); recognitionRestartTimer = null; recognitionRestartAt = 0;
  if (recognition) { recognition.onend = null; try { recognition.abort(); } catch {} recognition = null; }
  if (!keepBox) { const box = $('captionBox'); if (box) { clearTimeout(box._t); clearTimeout(box._announceT); box._goneAt = 0; box.hidden = true; const live = $('captionLive'); if (live) live.textContent = ''; } }
}
document.getElementById('btnCC').addEventListener('click', () => {
  // Ketukan CC yang terantre bisa mendarat sesudah End/Skip (state
  // idle/finding) atau di panggilan berikutnya: tanpa penjaga ini
  // preferensi CC tersimpan terbalik untuk panggilan yang salah, dan
  // startCaptions menyalakan SpeechRecognition di luar panggilan —
  // mic didengarkan padahal tidak ada lawan. CC hanya sah selagi
  // panggilan berjalan (pola sama dengan MUTE/REPORT/reaksi).
  if (state !== 'in-call' && state !== 'connecting') return;
  ccOn = !ccOn;
  store.set('yap-cc', ccOn ? 'on' : 'off');
  paintCC();
  if (ccOn) startCaptions();
  else {
    stopCaptions();
    // Menyalakan CC mengumumkan hint lewat live region caption, tetapi
    // mematikannya hanya menyembunyikan kotak + mengubah aria-pressed:
    // pengguna pembaca layar tidak tahu pengenal suara benar-benar
    // berhenti (soal privasi, sama seperti mute). Umumkan keadaan mati.
    announceStatus(`${t('liveCaptions')}: ${t('soundOffLabel')}`);
  }
});
paintCC();
// CC diganti di tab YAP lain (storage event hanya terpicu di tab lain):
// tanpa ini tombol CC tab ini basi, dan yang lebih buruk — CC dimatikan
// di tab sebelah selagi tab ini teleponan, pengenal suara di sini tetap
// jalan dan caption tetap terkirim ke lawan padahal preferensi tersimpan
// sudah off. Ikuti seketika: matikan pengenal + sembunyikan kotak, atau
// nyalakan lagi hanya selagi panggilan berjalan (di luar panggilan cukup
// tombolnya yang ikut, mic tidak boleh didengarkan tanpa lawan).
window.addEventListener('storage', (e) => {
  if (e.key !== 'yap-cc') return;
  const wasOn = ccOn;
  ccOn = e.newValue !== 'off';
  paintCC();
  if (!ccOn) {
    stopCaptions();
    // CC dimatikan dari tab lain selagi tab ini teleponan: pengenal
    // berhenti tanpa ketukan di sini, jadi umumkan seperti jalur lokal
    // agar pengguna pembaca layar tahu caption benar-benar mati.
    if (wasOn && (state === 'in-call' || state === 'connecting')) announceStatus(`${t('liveCaptions')}: ${t('soundOffLabel')}`);
  }
  else if (state === 'in-call' || state === 'connecting') startCaptions(true);
});


// --- PWA + wake lock ---------------------------------------------------------
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(()=>{});
let wakeLock=null,wakeWanted=false,wakePending=false;
async function keepAwake(on){
  try{
    if(on){
      wakeWanted=true;
      if(!('wakeLock' in navigator))return;
      if(wakeLock&&!wakeLock.released)return; // sudah pegang, jangan minta lagi
      // Request pertama belum selesai (mis. panggilan mulai lalu tab kembali
      // terlihat): jangan minta kedua — lock pertama akan tertimpa di
      // wakeLock dan tidak pernah dilepas, layar menyala terus sesudah
      // panggilan selesai. Request yang berjalan membaca wakeWanted
      // terbaru saat tiba, jadi cukup satu.
      if(wakePending)return;
      wakePending=true;
      let lock;
      try{lock=await navigator.wakeLock.request('screen');}finally{wakePending=false;}
      // Request bisa selesai SETELAH panggilan berakhir (keepAwake(false)
      // jalan duluan saat wakeLock masih kosong): lock yang telat datang
      // itu harus langsung dilepas, bukan disimpan — kalau disimpan layar
      // tetap menyala terus padahal panggilan sudah selesai.
      if(!wakeWanted){try{await lock.release();}catch{}return;}
      wakeLock=lock;
      lock.addEventListener('release',()=>{if(wakeLock===lock)wakeLock=null;});
    }else{
      wakeWanted=false;
      const lock=wakeLock;wakeLock=null;
      if(lock)await lock.release();
    }
  }catch{}
}
document.addEventListener('visibilitychange',()=>{
  // Tes mic hanya meter visual di drawer Pengaturan: tab disembunyikan
  // (pindah app/tab) meternya tidak terlihat, jadi mic tes jangan tetap
  // menangkap suara di belakang layar — pola sama dengan menutup drawer.
  // Panggilan/Finding tidak disentuh: itu memang jalan di latar.
  if(document.visibilityState!=='visible'){if(typeof stopMicTest==='function')stopMicTest();return;}
  if(matchTitleAlert||chatTitleAlert||captionTitleAlert||addFriendTitleAlert||typingTitleAlert||reactionTitleAlert||endedTitleAlert||friendFailTitleAlert||missedInviteTitleAlert||friendOnlineTitleAlert||connectRetryTitleAlert||hiccupTitleAlert||micTitleAlert){matchTitleAlert=false;chatTitleAlert=false;captionTitleAlert=false;addFriendTitleAlert=false;typingTitleAlert=false;reactionTitleAlert='';endedTitleAlert=false;friendFailTitleAlert='';missedInviteTitleAlert='';friendOnlineTitleAlert=null;connectRetryTitleAlert=false;hiccupTitleAlert=false;micTitleAlert=false;syncInviteTitle();} // sudah balik ke tab, penanda match/chat/reaksi/lawan-pergi/telepon-teman-gagal selesai tugasnya
  if(state!=='idle')keepAwake(true); // termasuk Finding: lock lepas saat tab disembunyikan browser
  if(remoteAudioBlocked)ensureRemoteAudio(); // balik ke tab: suara lawan terblokir dicoba lagi
  // Timer tab latar diperlambat browser (interval presence 4 detik bisa
  // jadi semenit): balik ke tab dengan Pengaturan/Friends terbuka, titik
  // hijau teman jangan basi sampai interval berikutnya — cek seketika,
  // pola buka Pengaturan/reconnect. checkPresence menjaga sendiri
  // socket tersambung + modal terbuka.
  if(typeof checkPresence==='function')checkPresence();
  // Interval timer panggilan (500ms) + status Finding (1 detik) ikut
  // diperlambat di tab latar (bisa semenit): balik ke tab, jam panggilan,
  // tombol Add as friend (>=60 detik), dan tingkat cakupan Finding jangan
  // basi sampai tick berikutnya — segarkan seketika dari Date.now().
  // Finding telepon teman teksnya "Calling friend…", bukan cakupan acak.
  // Restart pengenal suara caption (backoff 300ms–5 detik) ikut
  // diperlambat di tab latar: balik ke tab selagi panggilan jalan,
  // caption jangan mati sampai timer tertunda akhirnya jalan.
  if(recognition&&recognitionRestartAt&&Date.now()>=recognitionRestartAt&&!recognitionDead&&ccOn&&!muted&&(state==='in-call'||state==='connecting')){
    clearTimeout(recognitionRestartTimer);recognitionRestartTimer=null;recognitionRestartAt=0;
    try{recognition.start();}catch{}
  }
  if(state==='in-call'){updateTimer();
    // Indikator ping (interval 3 detik) ikut diperlambat di tab latar:
    // balik ke tab selagi panggilan jalan, angka ms/warna jangan basi
    // semenit — ukur ulang seketika, pola timer di atas.
    if(typeof updateConnectionQuality==='function')updateConnectionQuality();}
  else if(state==='finding'&&!findingFriendCall)updateFindingScope();
  // Tips Finding (interval 1 detik, ganti tiap 4 detik) ikut diperlambat
  // di tab latar: balik ke tab selagi Finding, tipsnya jangan basi.
  if(state==='finding'&&typeof updateFindingTip==='function')updateFindingTip();
  // Timeout icebreaker 45 detik ikut diperlambat di tab latar: balik ke
  // tab sesudah tenggatnya lewat, pembuka jangan tetap nongol sampai
  // timer yang tertunda akhirnya jalan — sembunyikan seketika.
  const ice=document.getElementById('icebreakers');
  if(ice&&!ice.classList.contains('gone')&&ice._goneAt&&Date.now()>=ice._goneAt){
    clearTimeout(ice._t);ice._goneAt=0;ice.classList.add('gone');
  }
  // Sama untuk caption: timeout sembunyi 6 detiknya diperlambat di tab
  // latar, jadi ucapan lawan jangan tetap terbaca saat balik ke tab
  // sesudah tenggatnya lewat — sembunyikan seketika.
  const cap=document.getElementById('captionBox');
  if(cap&&!cap.hidden&&cap._goneAt&&Date.now()>=cap._goneAt){
    clearTimeout(cap._t);cap._goneAt=0;cap.hidden=true;
  }
  // Sama untuk indikator mengetik: timeout 2,6 detiknya diperlambat di
  // tab latar, jadi "lawan mengetik" jangan tetap tampil saat balik ke
  // tab lama sesudah lawan berhenti — sembunyikan seketika.
  const typing=document.getElementById('typingNote');
  if(typing&&!typing.hidden&&typing._goneAt&&Date.now()>=typing._goneAt){
    clearTimeout(typing._t);typing._goneAt=0;typing.hidden=true;
  }
  // Sama untuk toast "lawan pergi": timeout 6 detik + fade 400ms-nya
  // diperlambat di tab latar, jadi toast lama jangan tetap nongol
  // saat balik ke tab sesudah tenggatnya lewat — sembunyikan seketika.
  const toast=document.getElementById('leftToast');
  if(toast&&!toast.hidden&&toast._goneAt&&Date.now()>=toast._goneAt){
    clearTimeout(leftToastTimer);clearTimeout(leftToastHideTimer);
    toast._goneAt=0;toast.classList.remove('show');toast.hidden=true;
  }
  // Sama untuk emoji reaksi melayang: timeout hapus 2,4 detiknya
  // diperlambat di tab latar, dan tanpa animasi (reduced-motion)
  // emojinya tetap terlihat penuh — hapus yang kedaluwarsa seketika.
  document.querySelectorAll('.float-reaction').forEach((el)=>{
    if(el._goneAt&&Date.now()>=el._goneAt)el.remove();
  });
  // Sama untuk tanda hasil salin (✓/⚠, 2 detik) dan ring hasil kode
  // teman (hijau 2 detik/merah 1,6 detik) di Pengaturan/Friends:
  // timeout-nya diperlambat di tab latar, jadi tanda lama jangan
  // tetap tampil seolah baru terjadi saat balik ke tab.
  document.querySelectorAll('.copied,.copy-failed').forEach((btn)=>{
    if(btn._goneAt&&Date.now()>=btn._goneAt){
      clearTimeout(btn._copyTimer);btn._goneAt=0;
      btn.classList.remove('copied','copy-failed');
    }
  });
  document.querySelectorAll('.code-ok,.code-bad').forEach((input)=>{
    if(input._goneAt&&Date.now()>=input._goneAt){
      clearTimeout(input._codeTimer);input._goneAt=0;
      input.classList.remove('code-ok','code-bad');
    }
  });
  // Sama untuk skeleton loading (fallback 2,6 detik): halaman dibuka di
  // tab latar, balik sesudah tenggat lewat jangan disambut skeleton.
  const skel=document.getElementById('skeleton');
  if(skel&&!skel.classList.contains('done')&&skel._goneAt&&Date.now()>=skel._goneAt){
    skel._goneAt=0;skel.classList.add('done');
  }
  // Sama untuk kotak undangan teman masuk (45 detik, sama dengan
  // server): sinyal cancelled bisa terlewat di tab latar, jadi kotak
  // undangan yang sudah mati jangan tetap tampil saat balik ke tab.
  const inv=document.getElementById('inviteBox');
  if(inv&&!inv.hidden&&inv._goneAt&&Date.now()>=inv._goneAt){
    clearTimeout(inv._t);inv._goneAt=0;inviteSeq++;const goneFrom=pendingInviteFrom;pendingInviteFrom='';hideInviteBox(inv);announceInviteCancelled(goneFrom);
  }
  // Batas connecting 25 detik + telepon teman 50 detik ikut diperlambat
  // di tab latar: balik ke tab sesudah tenggatnya lewat, jangan tetap
  // macet di layar Connecting/Calling friend sampai timer tertunda
  // akhirnya jalan — jalankan batasnya seketika, sama seperti timernya.
  if(state==='connecting'&&window._connectDeadline&&Date.now()>=window._connectDeadline){
    clearTimeout(window._connectTimer);window._connectDeadline=0;
    closePeerConnection();startFinding();socket?.emit('skip');
  }else if(state==='finding'&&findingFriendCall&&friendCallDeadline&&Date.now()>=friendCallDeadline){
    clearTimeout(friendCallTimer);friendCallTimer=null;friendCallDeadline=0;
    socket?.emit('cancel_invite');goHome('friendOffline');
  }
});


// --- Icebreakers, topics, shortcuts, profanity mask --------------------------
const TOPICS=['If you could live anywhere, where?','What song is stuck in your head?','Best food from your country?','What did you want to be as a kid?','Cats or dogs?','What is your dream trip?','Tell me something funny that happened this week','What movie can you watch forever?','Morning person or night owl?','If money did not matter, what would you do?','What is the weirdest food you tried?','Your favorite word in your language?'];
let phraseInFlight=false;
async function sendPhrase(text){
  if(state!=='in-call'&&state!=='connecting')return;
  // Double-tap icebreaker/Topic/Game selagi terjemahan frasa pertama
  // masih ditunggu mengirim frasa kedua (topik/game acak lain) juga:
  // lawan menerima dua pembuka sekaligus. Satu frasa dalam proses saja,
  // pola sama dengan penjaga Share; dilepas di finally di bawah.
  if(phraseInFlight)return;
  phraseInFlight=true;
  try{
  const epoch=callEpoch; // frasa untuk lawan ini saja, bukan orang berikutnya
  // Frasa icebreaker/topik aslinya Inggris: lawan menerima bahasanya sendiri
  // (termasuk bila bahasa kami sama tapi bukan Inggris), bubble sendiri
  // menampilkan bahasa sendiri — bukan bahasa lawan.
  const mine=$('prefLanguage').value;
  const forPartner=partnerLangCode&&partnerLangCode!=='en'
    ? (await translateText(text,'en',partnerLangCode))||text : text;
  const forMe=mine===partnerLangCode ? forPartner
    : mine&&mine!=='en' ? (await translateText(text,'en',mine))||text : text;
  // Terjemahan bisa telat: bila skip/lawan pergi selagi ditunggu, frasa
  // ini jangan terkirim ke orang berikutnya atau nongol di chat-nya.
  if(epoch!==callEpoch||(state!=='in-call'&&state!=='connecting'))return;
  // Socket putus selagi frasa diterjemahkan: jangan tampilkan bubble
  // seolah terkirim padahal tidak ada yang menerimanya (pola chat/
  // reaksi di atas); umumkan keadaan koneksinya.
  if(!socket||!socket.connected){announceStatus(t('hiccup'));return;}
  socket.emit('chat',{text:forPartner});
  addChatBubble(forMe,true);
  }finally{phraseInFlight=false;}
}
document.querySelectorAll('#icebreakers [data-phrase]').forEach(b=>
  b.addEventListener('click',()=>sendPhrase(b.dataset.phrase)));
document.getElementById('btnTopic').addEventListener('click',()=>{
  const topic=TOPICS[Math.floor(Math.random()*TOPICS.length)];
  sendPhrase('🎲 '+topic);
});
const BADWORDS=['fuck','shit','bitch','asshole','kontol','memek','anjing','bangsat','ngentot','pussy','dickhead','motherfucker'];
function maskProfanity(text){
  let out=text;
  for(const w of BADWORDS) out=out.replace(new RegExp(w,'gi'),m=>m[0]+'•'.repeat(Math.max(2,m.length-1)));
  return out;
}
// Chat lawan adalah jalur scam/pindah-platform paling gampang (referensi
// Chitmet/Random Talker: filter link + jangan pindah app/minta uang):
// URL, domain telanjang, dan email di pesan MASUK disamarkan seperti kata
// kasar sebelum diterjemahkan, jadi bubble terjemahan maupun teks asli
// kecil di bawahnya sama-sama tidak menampilkan tujuannya. Bubble sendiri
// tidak diubah (pengguna tahu apa yang ia ketik), kode teman YAP-XXXX
// tidak kena pola ini, dan kalimat biasa tanpa domain utuh lolos.
function maskChatLinks(text){
  const hide=(m)=>m[0]+'•••';
  // Nilai nama berlabel (nama lengkap/belakang/gadis ibu): ambil sampai
  // 4 kata nama, berhenti di kata sambung, dan jangan samarkan jawaban
  // aman satu kata ("private"/"rahasia"/"hard to pronounce").
  const nameStop=new Set(['and','dan','but','tapi','from','dari','i','saya','aku','to','untuk','is','adalah','the','a','an','in','di','at','on','please','tolong']);
  const nameSafe=new Set(['private','rahasia','secret','unknown','hard','difficult','susah','baik','kind','long','panjang','short','pendek','none','tidak','bukan','not','no','yes','ya','visible','terlihat','required','needed','optional','wajib','kosong','empty','blank','sama','same','different','berbeda']);
  const hideName=(p,val,minTokens)=>{
    const tokens=val.match(/^[\p{L}][\p{L}'\u2019-]*(?:\s+[\p{L}][\p{L}'\u2019-]*)*/u);
    if(!tokens)return null;
    const words=tokens[0].split(/\s+/);
    let n=0;while(n<words.length&&n<4&&!nameStop.has(words[n].toLowerCase()))n++;
    if(!n)return null;
    const nameWords=words.slice(0,n);
    if(nameSafe.has(nameWords[0].toLowerCase()))return null;
    if(n<minTokens&&!/^[A-Z\u00c0-\u00d6\u00d8-\u00de]/.test(nameWords[0]))return null;
    let pos=0;for(const w of nameWords)pos=val.indexOf(w,pos)+w.length;
    return p+hide(val.slice(0,pos))+val.slice(pos);
  };
  // Nama sekolah/kampus/tempat kerja: teks Safety sendiri melarang
  // membagikannya, tapi "I work at Google"/"kuliah di Universitas
  // Indonesia" sebelumnya tampil utuh. Berlabel eksplisit disamarkan
  // walau huruf kecil; bentuk kata kerja wajib nama diri/kata
  // institusi agar "work at home", "kerja di rumah", "study at night",
  // dan "work at a hospital" lolos utuh.
  const orgStop=new Set([...nameStop,'since','sejak','as','sebagai','near','dekat','every','setiap','now','sekarang','today','besok','tomorrow','yesterday','kemarin']);
  const orgSafe=new Set([...nameSafe,'home','rumah','online','night','malam','remote','remotely','here','there','sini','sana','a','an','the','my','best','terbaik','bagus','good','great','far','jauh','close','dekat','small','kecil','big','besar','large','new','baru','old','lama']);
  const orgWord=new Set(['sma','smk','smp','sd','mi','mts','ma','universitas','university','school','college','institut','institute','politeknik','akademi','pt','cv','bank']);
  const hideOrg=(p,val,strict)=>{
    const tokens=val.match(/^[\p{L}\p{N}][\p{L}\p{N}&'’-]*(?:\s+[\p{L}\p{N}][\p{L}\p{N}&'’-]*)*/u);
    if(!tokens)return null;
    const words=tokens[0].split(/\s+/);
    const cap=(w)=>/^[A-ZÀ-ÖØ-Þ]/.test(w)||orgWord.has(w.toLowerCase())||/^\d+$/.test(w);
    if(/^\d/.test(words[0])||orgSafe.has(words[0].toLowerCase())||orgStop.has(words[0].toLowerCase()))return null;
    if(strict&&!cap(words[0]))return null;
    const instFirst=orgWord.has(words[0].toLowerCase());
    let n=0;
    while(n<words.length&&n<5){
      const w=words[n],lw=w.toLowerCase();
      if(orgStop.has(lw))break;
      if(n>0&&['of','the','dan','&'].includes(lw)){
        if(!(words[n+1]&&cap(words[n+1])))break;
      }else if(strict&&n>0&&!cap(w)&&!instFirst)break;
      n++;
    }
    if(!n)return null;
    let pos=0;for(const w of words.slice(0,n))pos=val.indexOf(w,pos)+w.length;
    return p+hide(val.slice(0,pos))+val.slice(pos);
  };
  // Lingkungan/kecamatan/kelurahan/desa/kampung halaman: lebih presisi
  // dari kota besar (yang boleh disebut), sama seperti alamat jalan.
  // Kata sifat aman ("quiet", "aman", "sepi") tidak disamarkan.
  const placeSafe=new Set([...orgSafe,'quiet','safe','nice','beautiful','clean','dirty','busy','calm','peaceful','crowded','aman','nyaman','tenang','bersih','kotor','ramai','sepi','indah','asri','padat']);
  const hidePlace=(p,val)=>{
    const first=(val.match(/^[\p{L}]+/u)||[])[0];
    if(!first)return null;
    // "New York"/"New Delhi": kata pertama sifat aman tapi diikuti
    // nama diri, jadi tetap nama kota; "new and clean" tetap lolos.
    if(/^(?:new|baru)$/i.test(first)&&/^\S+\s+[A-ZÀ-ÖØ-Þ]/.test(val)){
      const words=val.match(/^[\p{L}]+(?:\s+[\p{L}]+)*/u)[0].split(/\s+/);
      let n=1;while(n<words.length&&n<4&&/^[A-ZÀ-ÖØ-Þ]/.test(words[n]))n++;
      const name=words.slice(0,n).join(' ');
      return p+hide(name)+val.slice(name.length);
    }
    if(placeSafe.has(first.toLowerCase()))return null;
    return hideOrg(p,val,false);
  };
  // Karakter tak terlihat menyelip di tengah domain/handle agar pola di
  // bawah tidak mengenalinya (mis. "exa\u200bmple.com" tampil utuh),
  // dan kontrol bidi bisa membalik tampilan teks lawan (spoofing).
  // Buang zero-width/BOM/soft-hyphen + bidi controls; ZWNJ/ZWJ hanya
  // dibuang bila diapit ASCII alfanumerik/titik/@, jadi kata Persia/
  // Arab dan emoji gabungan tetap utuh.
  return text
    // Huruf gaya Unicode (matematika tebal/miring, huruf dalam lingkaran,
    // digit superscript) terbaca manusia sebagai domain/handle/nomor tapi
    // lolos semua pola ASCII di bawah. Samakan per karakter lewat NFKC
    // hanya bila hasilnya murni huruf/angka ASCII, jadi emoji, pecahan
    // (½), dan aksara bahasa lain tetap utuh.
    .replace(/[^\x00-\x7f]/gu,(c)=>{const n=c.normalize('NFKC');return /^[a-z0-9]+$/i.test(n)?n:c;})
    // Huruf/angka/simbol fullwidth (\uFF01-\uFF5E) tampil terbaca manusia
    // tapi lolos semua pola ASCII di bawah: domain, @handle, nomor WA,
    // dan skema https fullwidth utuh terbaca. Samakan ke ASCII dulu
    // agar filter yang sama menangkapnya; tanda baca fullwidth sah
    // (!?, :) ikut jadi ASCII, isi kalimat tidak berubah.
    .replace(/[\uff01-\uff5e]/g,(c)=>String.fromCharCode(c.charCodeAt(0)-0xfee0))
    // Digit non-ASCII (Arab-Indic/Persia/Devanagari/Bengali/Thai) terbaca
    // sebagai nomor telepon tapi lolos pola digit ASCII di bawah: samakan
    // ke digit ASCII, nilainya tidak berubah.
    .replace(/[\u0660-\u0669\u06f0-\u06f9\u0966-\u096f\u09e6-\u09ef\u0e50-\u0e59]/g,(c)=>{const n=c.charCodeAt(0);return String(n-[0x660,0x6f0,0x966,0x9e6,0xe50].find((b)=>n>=b&&n<=b+9));})
    // Huruf Cyrillic/Greek yang mirip ASCII (а е о р с х у, ο ρ τ χ…)
    // menyelundupkan domain/handle: "example.c\u043em" dan "@sc\u0430mhandle"
    // tampil utuh karena pola di bawah hanya mengenal ASCII. Samakan
    // hanya di token ber-@/. yang juga memuat ASCII, jadi kata Rusia/
    // Yunani biasa (tanpa campuran ASCII) tidak diubah.
    .replace(/[^\s]*[@.][^\s]*/g,(tok)=>/[a-z0-9]/i.test(tok)?tok.replace(/[\u0430\u0435\u043e\u0440\u0441\u0445\u0443\u0456\u0458\u0455\u04bb\u0410\u0412\u0415\u041a\u041c\u041d\u041e\u0420\u0421\u0422\u0425\u03b1\u03bf\u03c1\u03c4\u03c5\u03bd\u03c7\u0391\u0392\u0395\u0397\u0399\u039a\u039c\u039d\u039f\u03a1\u03a4\u03a7\u0396]/g,(c)=>({'\u0430':'a','\u0435':'e','\u043e':'o','\u0440':'p','\u0441':'c','\u0445':'x','\u0443':'y','\u0456':'i','\u0458':'j','\u0455':'s','\u04bb':'h','\u0410':'A','\u0412':'B','\u0415':'E','\u041a':'K','\u041c':'M','\u041d':'H','\u041e':'O','\u0420':'P','\u0421':'C','\u0422':'T','\u0425':'X','\u03b1':'a','\u03bf':'o','\u03c1':'p','\u03c4':'t','\u03c5':'u','\u03bd':'v','\u03c7':'x','\u0391':'A','\u0392':'B','\u0395':'E','\u0397':'H','\u0399':'I','\u039a':'K','\u039c':'M','\u039d':'N','\u039f':'O','\u03a1':'P','\u03a4':'T','\u03a7':'X','\u0396':'Z'}[c]||c)):tok)
    // Huruf beraksen/diakritik menyelundupkan domain/handle yang sama:
    // "example.cöm", "@scämhandle", tanda gabung "c\u0301om", dan huruf
    // tak terurai NFD (ø æ ß ł…) tampil terbaca manusia tapi lolos pola
    // ASCII di bawah. Buang diakritik + samakan huruf khusus itu hanya
    // di token ber-@ atau bertitik-di-tengah yang juga memuat ASCII,
    // jadi kata beraksen biasa (café, naïve, résumé.) tidak diubah.
    .replace(/[^\s]*[@.][^\s]*/g,(tok)=>(/[a-z0-9]/i.test(tok)&&(/@/.test(tok)||/\.[^\s]/.test(tok)))?tok.normalize('NFD').replace(/[\u0300-\u036f\u1ab0-\u1aff\u1dc0-\u1dff\u20d0-\u20ff\ufe20-\ufe2f]/g,'').replace(/[øæßđłðþœıŋħŧƒØÆÐÞŒŊĦŦ]/g,(c)=>({'ø':'o','æ':'ae','ß':'ss','đ':'d','ł':'l','ð':'d','þ':'th','œ':'oe','ı':'i','ŋ':'n','ħ':'h','ŧ':'t','ƒ':'f','Ø':'O','Æ':'AE','Ð':'D','Þ':'TH','Œ':'OE','Ŋ':'N','Ħ':'H','Ŧ':'T'}[c]||c)).normalize('NFC'):tok)
    .replace(/[\u00ad\u200b\u200e\u200f\u202a-\u202e\u2060-\u2064\u2066-\u2069\ufeff]/g,'')
    .replace(/(?<=[a-z0-9.@])[\u200c\u200d](?=[a-z0-9.@])/gi,'')
    // Tautan yang disamarkan penulisnya untuk lolos filter (referensi
    // Chatzo: link tidak pernah bisa diklik / ditahan; ChillConvo:
    // jangan klik link orang asing): skema hxxp, titik kurung
    // "situs[.]com"/"situs [dot] com", titik kata "situs dot com",
    // titik renggang "situs . com", dan titik unicode "situs。com"
    // ikut disamarkan. Kalimat biasa tanpa nama+TLD utuh lolos.
    .replace(/\bhxxps?:\/\/[^\s]+/gi,hide)
    // Email dieja kata/kurung ("john at gmail dot com", "john(at)gmail(dot)com",
    // "john.doe at gmail.com", "john@gmail dot com") sebelumnya hanya
    // tersamar sebagian ("john at g•••") sehingga alamatnya tetap bisa
    // ditebak utuh. Samarkan seluruh alamatnya; wajib ada penanda at/@
    // plus TLD umum, jadi kalimat biasa ("meet at 7", "look at that")
    // lolos utuh.
    .replace(/\b[a-z0-9._%+-]+(?:\s+dot\s+[a-z0-9._%+-]+)?\s*(?:@|\[at\]|\(at\)|\{at\}|\bat\b)\s*[a-z0-9-]+\s*(?:\.|\[dot\]|\(dot\)|\{dot\}|\bdot\b)\s*(?:com|net|org|io|co|id|me|app|live|gg|xyz|info|biz|edu|gov)(?:\s*(?:\.|\bdot\b)\s*[a-z]{2,})?\b/gi,hide)
    .replace(/\b[a-z0-9-]+(?:\s*[\[({]\s*(?:\.|dot)\s*[\])}]\s*[a-z0-9-]+)+(?:\/[^\s]*)?/gi,hide)
    .replace(/\b[a-z0-9-]{2,}(?:\s+dot\s+|\s+\.\s+)(?:com|network|net|org|io|gg|live|app|me|cool|co|xyz|top|click|link|site|online|info|biz|tv|cc|ly|gl|id|chat|social|fun|vip|pro|store|shop|money|crypto|bet|casino|adult|xxx|bio|ink|world|today|life|club|space|website|tech|digital|agency|zone|one|at|gd|us|uk|de|ru|cn|in|br|jp|kr|fr|es|it|nl|se|no|fi|dk|pl|tr|ua|cz|ro|hu|gr|pt|be|ch|ie|nz|au|ca|mx|ar|cl|pe|za|ng|ke|eg|sa|pk|bd|lk|np|mm|kh|vn|th|my|sg|hk|tw|ph|ae|qa|kw|ai|dev|page|cloud|host|press|buzz|work|lol|download|stream|cam|dating|webcam|email|best|guru|finance|trade|exchange|market|poker|games|cash|loan|credit|wallet|token|coin|nft|web3|systems|technology|company|group|global|solutions|ventures|partners|capital|fm|mobi|name|museum|travel|jobs|tel|asia|aero|coop|int|mil|gov|edu|eth|sol|near|bitcoin|dao|zil|blockchain|polygon)\b(?:\s+dot\s+[a-z]{2,})?(?:\/[^\s]*)?/gi,hide)
    .replace(/\b[a-z0-9-]+[。．․][a-z]{2,}(?:\/[^\s]*)?/gi,hide)
    .replace(/\b[^\s@]+@[^\s@]+\.[^\s@]+/g,hide)
    // IP mentah (+port/path) = tujuan langsung tanpa domain; filter
    // telepon di bawah melewatkannya bila total digit <9 (mis.
    // 192.168.1.1). Oktet divalidasi <=255 agar deret versi/angka
    // biasa seperti 999.1.2.3 lolos utuh.
    .replace(/\b\d{1,3}(?:\.\d{1,3}){3}(?::\d{1,5})?(?:\/[^\s]*)?/g,(m)=>m.split(/[:\/]/)[0].split('.').every(o=>+o<=255)?hide(m):m)
    // TLD tujuan scam/pindah-platform yang belum tercakup daftar lama
    // (.ai/.dev/.cloud/.cam/.stream/.finance/.wallet/.token dll) ikut
    // disamarkan di pola domain telanjang + titik-kata di atas; TLD
    // kata-fungsi pendek (.is/.am/.to) sengaja tidak ditambah agar
    // kalimat biasa tanpa spasi sesudah titik tidak ikut tersamar.
    // Koordinat lokasi presisi (lat,lng berdesimal >=3) = alamat persis
    // yang bisa langsung dibuka di peta; referensi keamanan random chat
    // (Chitmet/Stranger Talk) menegaskan lokasi persis/live tidak pernah
    // dibagikan ke orang asing. Pasangan divalidasi rentang lat/lng
    // (termasuk urutan lng,lat) agar harga/versi biasa lolos utuh.
    .replace(/-?\d{1,3}\.\d{3,}\s*,\s*-?\d{1,3}\.\d{3,}/g,(m)=>{const[a,b]=m.split(',').map(Number);return((Math.abs(a)<=90&&Math.abs(b)<=180)||(Math.abs(a)<=180&&Math.abs(b)<=90))?hide(m):m;})
    // Format lokasi presisi lain sama bahayanya dan sebelumnya tampil
    // utuh: plus code ("8FW4V75V+8F"/pendek "V75V+8F", termasuk bentuk
    // ber-padding "8FW40000+"), what3words ("///filled.count.soap"),
    // koordinat derajat-menit-detik ("6\u00b012'31\"S 106\u00b050'44\"E"),
    // dan derajat desimal berarah mata angin tanpa koma
    // ("6.2088\u00b0 S 106.8456\u00b0 E") — semuanya tinggal disalin ke
    // peta. Plus code wajib memuat digit dan charset khasnya agar kata
    // biasa ber-+ ("C++", "a+b", "2+2") lolos; suhu/sudut biasa
    // tanpa menit-detik+arah mata angin juga lolos utuh.
    .replace(/\b[23456789cfghjmpqrvwx]{4,8}\+[23456789cfghjmpqrvwx]{2,3}\b/gi,(m)=>/\d/.test(m)?hide(m):m)
    .replace(/\b(?:[23456789cfghjmpqrvwx]{6}00|[23456789cfghjmpqrvwx]{4}0000)\+(?![23456789cfghjmpqrvwx])/gi,(m)=>/\d/.test(m)?hide(m):m)
    .replace(/\/\/\/[a-z]+\.[a-z]+\.[a-z]+\b/gi,hide)
    .replace(/\b\d{1,3}\s*\u00b0\s*\d{1,2}\s*['\u2032]\s*\d{1,2}(?:\.\d+)?\s*["\u2033]\s*[nsew]\b(?:\s*,?\s*\d{1,3}\s*\u00b0\s*\d{1,2}\s*['\u2032]\s*\d{1,2}(?:\.\d+)?\s*["\u2033]\s*[nsew]\b)?/gi,hide)
    .replace(/-?\d{1,3}\.\d{3,}\s*\u00b0\s*[nsew]\b(?:\s*,?\s*-?\d{1,3}\.\d{3,}\s*\u00b0\s*[nsew]\b)?/gi,hide)
    .replace(/\b(?:https?:\/\/|www\.)[^\s]+/gi,hide)
    .replace(/\b(?:[a-z0-9-]+\.)+(?:com|network|net|org|io|gg|live|app|me|cool|co|xyz|top|click|link|site|online|info|biz|tv|cc|ly|gl|id|chat|social|fun|vip|pro|store|shop|money|crypto|bet|casino|adult|xxx|bio|ink|world|today|life|club|space|website|tech|digital|agency|zone|one|at|gd|us|uk|de|ru|cn|in|br|jp|kr|fr|es|it|nl|se|no|fi|dk|pl|tr|ua|cz|ro|hu|gr|pt|be|ch|ie|nz|au|ca|mx|ar|cl|pe|za|ng|ke|eg|sa|pk|bd|lk|np|mm|kh|vn|th|my|sg|hk|tw|ph|ae|qa|kw|ai|dev|page|cloud|host|press|buzz|work|lol|download|stream|cam|dating|webcam|email|best|guru|finance|trade|exchange|market|poker|games|cash|loan|credit|wallet|token|coin|nft|web3|systems|technology|company|group|global|solutions|ventures|partners|capital|fm|mobi|name|museum|travel|jobs|tel|asia|aero|coop|int|mil|gov|edu|eth|sol|near|bitcoin|dao|zil|blockchain|polygon)(?:\/[^\s]*)?/gi,hide)
    // Link-in-bio/shortener ber-TLD di luar daftar domain di atas
    // (linktr.ee, solo.to, linkfly.to, fanlink.to, ffm.to, shor.by,
    // rb.gy) sebelumnya tampil utuh padahal itu corong pindah-platform
    // paling umum: satu tautan membuka semua akun lawan. TLD-nya
    // (.ee/.to/.by/.gy) sengaja tidak ditambah generik agar kalimat
    // biasa tanpa spasi sesudah titik lolos; yang disamarkan host
    // dikenalnya saja, termasuk bentuk dieja "linktr dot ee/john"
    // dan label "my linktree: john_doe". Kalimat biasa ("linktree is
    // broken", "solo trip") lolos utuh.
    .replace(/\b(?:[a-z0-9-]+\.)?(?:linktr\.ee|solo\.to|linkfly\.to|fanlink\.to|ffm\.to|shor\.by|rb\.gy)(?:\/[^\s]*)?/gi,hide)
    .replace(/\b(?:linktr|solo|linkfly|fanlink|ffm|shor|rb)\s+dot\s+(?:ee|to|by|gy)(?:\s*\/\s*\S+)?/gi,hide)
    .replace(/\b(?:my\s+)?(?:linktree|linktr\.ee|solo\.to)\s*(?::|=|@)\s*@?[a-z0-9._-]{2,}/gi,hide)
    .replace(/\b(?:my\s+)?(?:linktree|linktr\.ee|solo\.to)\s+@?[a-z0-9._-]*[_0-9][a-z0-9._-]*/gi,hide)
    .replace(/\b(private\s+key|api\s+key|secret\s+key|access\s+key|kunci\s+(?:privat|rahasia))(\s*(?:(?:ku|saya|aku)\s*)?(?::|=|\bis\b|\badalah\b)?\s*)(\S{8,})/gi,(m,label,sep,val)=>(/[:=]/.test(sep)||/\d/.test(val))?label+sep+hide(val):m)
    .replace(/\b[0-9a-f]{64}\b/gi,hide)
    .replace(/\bsk-[a-z0-9_-]{16,}\b/gi,hide)
    // Identitas transfer bank yang sebelumnya tampil utuh / hanya
    // tersamar separuh oleh pola telepon: IBAN huruf kecil bergrup
    // ("gb29 nwbk 6016 …" menyisakan awalan terbaca), SWIFT/BIC,
    // sort code (UK), IFSC (India), dan BSB (Australia) berlabel.
    // Referensi keamanan random chat (Chitmet/Strangiva) menegaskan
    // detail bank tidak pernah dibagikan ke orang asing. IBAN tanpa
    // label divalidasi checksum mod-97 agar deret kata/angka biasa
    // lolos; IBAN berlabel disamarkan walau checksum-nya salah ketik.
    // SWIFT/BIC tanpa pemisah eksplisit wajib berdigit atau huruf
    // besar semua agar "swift movement" lolos utuh.
    .replace(/(\biban(?:ku|\s+(?:ku|saya|aku))?\s*(?::|=|\bis\b|\badalah\b)?\s*)([a-z]{2}\d{2}(?:[ -]?[a-z0-9]{4}){2,7}(?:[ -]?[a-z0-9]{1,3})?)\b/gi,(m,p,val)=>p+hide(val))
    .replace(/\b[a-z]{2}\d{2}(?:[ -]?[a-z0-9]{4}){2,7}(?:[ -]?[a-z0-9]{1,3})?\b/gi,(m)=>{
      const groups=m.split(/[ -]+/);
      for(let n=groups.length;n>=3;n--){
        const clean=groups.slice(0,n).join('').toUpperCase();
        if(clean.length<15||clean.length>34)continue;
        const rearranged=clean.slice(4)+clean.slice(0,4);
        let num='';for(const c of rearranged)num+=c>='A'?String(c.charCodeAt(0)-55):c;
        let rem=0;for(const d of num)rem=(rem*10+ +d)%97;
        if(rem===1)return hide(groups.slice(0,n).join(' '))+(n<groups.length?' '+groups.slice(n).join(' '):'');
      }
      return m;
    })
    .replace(/(\b(?:swift(?:\s+code)?|bic)(?:ku|\s+(?:ku|saya|aku))?\s*(?::|=|\bis\b|\badalah\b)?\s*)([a-z]{6}[a-z0-9]{2}(?:[a-z0-9]{3})?)\b/gi,(m,p,tok)=>(/[:=]|\b(?:code|is|adalah|ku|saya|aku)\b/i.test(p)||/\d/.test(tok)||tok===tok.toUpperCase())?p+hide(tok):m)
    .replace(/(\bsort\s+code\s*(?::|=|\bis\b|\badalah\b)?\s*)(\d{2}[- ]?\d{2}[- ]?\d{2})\b/gi,(m,p,tok)=>p+hide(tok))
    .replace(/(\bifsc(?:\s+code)?\s*(?::|=|\bis\b|\badalah\b)?\s*)([a-z]{4}0[a-z0-9]{6})\b/gi,(m,p,tok)=>p+hide(tok))
    .replace(/\b[A-Z]{4}0[A-Z0-9]{6}\b/g,hide)
    .replace(/(\bbsb\s*(?::|=|\bis\b|\badalah\b)?\s*)(\d{3}[- ]?\d{3})\b/gi,(m,p,tok)=>p+hide(tok))
    // Nama lengkap/belakang + nama gadis ibu kandung berlabel sebelumnya
    // tampil utuh padahal itu kunci pencarian identitas dan jawaban
    // pertanyaan keamanan pemulihan akun (referensi TalkFlag/Hunny
    // Bunny/two-stranger: full name dan mother's maiden name tidak
    // pernah dibagikan ke orang asing, cukup nama depan/panggilan).
    // Syaratnya ketat: label eksplisit + penanda milik/is/:/= (nama
    // gadis ibu labelnya sendiri sudah eksplisit), nama lengkap wajib
    // 2+ kata atau 1 kata berhuruf besar, dan jawaban aman ("private",
    // "rahasia", "hard to pronounce", "required") lolos utuh.
    .replace(/(\b(?:my\s+)?(?:full\s+name|legal\s+name|nama\s+lengkap)(?:ku|\s+(?:ku|saya|aku))?\s*(?:is|adalah|:|=|-)?\s*)([^\n.!?]+)/gi,(m,p,val)=>(/(?:ku\b|\b(?:my|saya|aku|is|adalah)\b|[:=])/i.test(p)?hideName(p,val,2)||m:m))
    .replace(/(\b(?:my\s+|his\s+|her\s+)?(?:surname|last\s+name|family\s+name|nama\s+belakang|nama\s+marga|marga)(?:ku|\s+(?:ku|saya|aku))?\s*(?:is|adalah|:|=|-)?\s*)([^\n.!?]+)/gi,(m,p,val)=>(/(?:ku\b|\b(?:my|his|her|saya|aku|is|adalah)\b|[:=])/i.test(p)?hideName(p,val,1)||m:m))
    .replace(/(\b(?:my\s+)?(?:mother'?s\s+maiden\s+name|maiden\s+name|nama\s+gadis\s+ibu|nama\s+ibu\s+kandung|nama\s+kandung\s+ibu)(?:ku|\s+(?:ku|saya|aku))?\s*(?:is|adalah|:|=|-)?\s*)([^\n.!?]+)/gi,(m,p,val)=>hideName(p,val,1)||m)
    // Sekolah/kampus/tempat kerja berlabel atau kata kerja (hideOrg di
    // atas): label eksplisit longgar huruf kecil, kata kerja ketat
    // nama diri/institusi.
    .replace(/(\b(?:(?:my\s+)?(?:school|university|college|workplace|employer|company)(?:\s+(?:is|:|=))|(?:sekolah|kampus|kantor|perusahaan|tempat\s+kerja)(?:ku|\s+(?:saya|aku))\s*(?:adalah|di|:|=)?|(?:school|university|college|workplace|employer|company|sekolah|kampus|kantor|perusahaan)\s*[:=])\s*)([^\n.!?,;]+)/gi,(m,p,val)=>hideOrg(p,val,false)||m)
    .replace(/(\b(?:i\s+(?:study|attend|work)\s+(?:at|for)|i\s+go\s+to\s+school\s+at|(?:aku|saya)\s+(?:sekolah|kuliah|kerja|bekerja)\s+di|(?:sekolah|kuliah|kerja|bekerja)\s+di)\s+)([^\n.!?,;]+)/gi,(m,p,val)=>hideOrg(p,val,true)||m)
    // Nama lingkungan/daerah presisi berlabel sebelumnya tampil utuh
    // ("my neighbourhood is Menteng", "kecamatanku Tebet", "tinggal di
    // daerah Kemang", "I live in the Menteng district") padahal teks
    // Safety sendiri melarang membagikan neighbourhood. Kota besar
    // tanpa label lingkungan ("I live in Jakarta") tetap lolos, dan
    // jawaban sifat aman ("my neighbourhood is quiet", "daerahku
    // aman", "kampungku sepi") tidak disamarkan.
    .replace(/(\b(?:(?:my\s+)?(?:neighbourhood|neighborhood|district|subdistrict|village|hometown)(?:\s+is|\s*[:=])|(?:lingkungan|kelurahan|kecamatan|desa|kampung(?:\s+halaman)?|daerah|kawasan)(?:ku|\s+(?:saya|aku))\s*(?:adalah|di|:|=)?|(?:lingkungan|kelurahan|kecamatan|desa|kampung|daerah|kawasan|neighbourhood|neighborhood|district|hometown)\s*[:=])\s*(?:(?:in|di|called|named|bernama|namanya)\s+)?)([^\n.!?,;]+)/gi,(m,p,val)=>hidePlace(p,val)||m)
    .replace(/(\b(?:tinggal\s+di|live\s+in)\s+(?:daerah|kawasan|kelurahan|kecamatan|desa|kampung|the\s+(?:neighbourhood|neighborhood|district)\s+of)\s+)([^\n.!?,;]+)/gi,(m,p,val)=>hidePlace(p,val)||m)
    .replace(/\b(i\s+live\s+in\s+the\s+|live\s+in\s+the\s+)([A-Z][\p{L}'-]*(?:\s+[A-Z][\p{L}'-]*)*)(\s+(?:neighbourhood|neighborhood|district)\b)/gu,(m,p,val,suf)=>p+hide(val)+suf)
    // Kota berlabel eksplisit ("my city is Surabaya", "kotaku Bandung",
    // "kota asal saya Surabaya", "tinggal di kota Bandung", "live in
    // the city of Seoul") sebelumnya tampil utuh padahal teks Safety
    // sendiri melarang membagikan city, dan panduan keamanan chat
    // acak (Random Talker) menaruh city sejajar full name/school/
    // workplace. Hanya bentuk berlabel/kata kota yang disamarkan;
    // obrolan kasual tanpa label ("I live in Jakarta") dan sifat aman
    // ("my city is busy", "kotaku ramai") tetap lolos utuh.
    .replace(/(\b(?:(?:my\s+)?(?:city|town)(?:\s+is|\s*[:=])|kota(?:\s+asal|\s+tempat\s+tinggal)?(?:ku|\s+(?:ku|saya|aku))\s*(?:adalah|di|:|=)?|(?:city|town|kota)\s*[:=])\s*(?:(?:in|di|called|named|bernama|namanya)\s+)?)([^\n.!?,;]+)/gi,(m,p,val)=>hidePlace(p,val)||m)
    .replace(/(\b(?:tinggal\s+di\s+kota|live\s+in\s+the\s+city\s+of|live\s+in\s+the\s+town\s+of)\s+)([^\n.!?,;]+)/gi,(m,p,val)=>hidePlace(p,val)||m)
    // Keberadaan saat ini yang sebelumnya tampil utuh: lokasi live/
    // sekarang berlabel ("my live location is Menteng Park", "lokasi
    // langsung saya di Stasiun Gambir"), nomor kamar hotel ("staying
    // in room 412", "kamar hotelku nomor 412"), kursi/gerbong
    // ("my seat is 12A", "gerbong 3 kursi 12A"), dan kode penerbangan
    // ("my flight is GA402") — semuanya menunjuk tempat lawan berada
    // sekarang, lebih presisi dari kota (referensi keamanan chat acak:
    // live location, hotel room, dan nomor kursi/gerbong tidak pernah
    // dibagikan ke orang asing). Syaratnya ketat: wajib label/konteks
    // eksplisit dan nilai berdigit (kursi/penerbangan/kamar), jadi
    // "my live location is off", "lokasi langsung saya mati", "the
    // room is clean", "room 101 is a fun class", "take a seat please",
    // "my flight is delayed", dan "penerbanganku terlambat" lolos utuh.
    .replace(/(\b(?:(?:my\s+)?(?:live|current)\s+location\s*(?:is|:|=|at)|lokasi\s+(?:langsung|live|saat\s+ini|sekarang)(?:ku|\s+(?:saya|aku))?\s*(?:di|adalah|:|=)|lokasi(?:ku|\s+(?:saya|aku))\s+(?:sekarang|saat\s+ini)\s*(?:di|adalah|:|=))\s*)([^\n.!?,;]+)/gi,(m,p,val)=>/^(?:off|private|hidden|unknown|mati|aman|rahasia|disembunyikan|tidak\s+diketahui)\b/i.test(val.trim())?m:p+hide(val.trim()))
    .replace(/(\b(?:hotel\s+room|room\s+number|kamar\s+hotel|nomor\s+kamar|no\.?\s*kamar)(?:ku|\s+(?:ku|saya|aku))?\s*(?:is|adalah|:|=|nomor|no\.?)?\s*)(\d{1,5}[a-z]?)\b/gi,(m,p,tok)=>p+hide(tok))
    .replace(/(\b(?:(?:staying|menginap)\s+(?:in\s+|di\s+)?|(?:i'?m|i\s+am)\s+in\s+|(?:aku|saya|lagi|sedang)\s+di\s+)(?:room|kamar)\s+)(\d{1,5}[a-z]?)\b/gi,(m,p,tok)=>p+hide(tok))
    .replace(/(\b(?:my\s+seat|seat\s+number|nomor\s+kursi|kursi(?:ku|\s+(?:ku|saya|aku))|coach|gerbong)(?:\s+(?:number|nomor))?\s*(?:is|adalah|:|=)?\s*)([a-z0-9]{1,4})\b/gi,(m,p,tok)=>/\d/.test(tok)?p+hide(tok):m)
    .replace(/(\b(?:seat|kursi)\s+)(\d{1,3}[a-z])\b/gi,(m,p,tok)=>p+hide(tok))
    .replace(/(\b(?:my\s+flight|flight\s+number|nomor\s+penerbangan|penerbangan(?:ku|\s+(?:ku|saya|aku)))\s*(?:is|adalah|:|=)?\s*)([a-z]{2}\s?\d{1,4}[a-z]?)\b/gi,(m,p,tok)=>p+hide(tok))
    .replace(/(\b(?:flight|penerbangan)\s+)([a-z]{2}\s?\d{2,4}[a-z]?)\b/gi,(m,p,tok)=>p+hide(tok))
    // Nomor telepon + handle @ = ajakan pindah platform; samarkan juga.
    // Plat nomor kendaraan + VIN/nomor rangka berlabel sebelumnya tampil
    // utuh ("plat motorku B 1234 ABC", "license plate ABC-1234", "vin
    // 1HGCM82633A004352") padahal sama-sama kunci pencarian identitas/
    // lokasi pemiliknya (referensi keamanan chat acak freechatsonline/
    // libertichat: number plate tidak pernah dibagikan ke orang asing).
    // Syaratnya ketat: wajib label eksplisit dan nilai bercampur huruf+
    // digit berbentuk plat, jadi "license plate is visible", "my car
    // plate is red", "plat nomornya bagus", dan "nomor polisi 110"
    // (nomor darurat, tanpa huruf) lolos utuh; VIN wajib berlabel dan
    // 11-17 karakter alfanumerik bercampur huruf+digit agar "vin is a
    // name" lolos.
    .replace(/(\b(?:plat\s+nomor|nomor\s+plat|nomor\s+polisi|nopol|license\s+plate|licence\s+plate|number\s+plate|car\s+plate|vehicle\s+plate|registration\s+plate|plat(?:\s+(?:motor|mobil|kendaraan))?)(?:ku|\s+(?:ku|saya|aku))?\b\s*(?:is|adalah|:|=|-)?\s*)([a-z]{1,3}[\s-]?\d{1,4}(?:[\s-]?[a-z]{1,3})?|\d{1,4}[\s-][a-z]{1,3})\b/gi,(m,p,val)=>(/[a-z]/i.test(val)&&/\d/.test(val))?p+hide(val):m)
    .replace(/(\b(?:vin|nomor\s+rangka|no\.?\s*rangka|chassis\s+number|vehicle\s+identification\s+number)(?:ku|\s+(?:ku|saya|aku))?\b\s*(?:is|adalah|:|=|-)?\s*)([a-z0-9]{11,17})\b/gi,(m,p,val)=>(/\d/.test(val)&&/[a-z]/i.test(val))?p+hide(val):m)
    // Telepon: rangkaian digit/pemisah dengan total >=9 digit (tahun, jam,
    // harga pendek, dan kode teman YAP-XXXX lolos utuh).
    // Pemisah /, _, * juga dipakai menyelundupkan nomor yang sama
    // ("0812/3456/7890", "0812_3456_7890") dan sebelumnya tampil utuh;
    // ambang >=9 digit tetap menjaga tanggal (25/12/2026 = 8 digit),
    // skor, dan harga pendek lolos.
    .replace(/\+?\d[\d\s().\/_*-]{6,}\d/g,(m)=>(m.replace(/\D/g,'').length>=9?hide(m):m))
    // Nomor telepon dieja kata ("zero eight one two..." / "nol delapan
    // satu dua...") atau dicampur digit tunggal lolos pola digit di
    // atas padahal sama-sama nomor pindah-platform yang tinggal
    // ditulis ulang. Rangkaian >=7 kata angka (EN+ID)/digit tunggal
    // disamarkan; kalimat biasa berangka sedikit ("two cats",
    // "seven thirty") tidak mencapai rangkaian itu dan lolos utuh.
    .replace(/\b(?:zero|oh|one|two|three|four|five|six|seven|eight|nine|nol|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|\d)(?:[\s,-]+(?:zero|oh|one|two|three|four|five|six|seven|eight|nine|nol|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|\d)){6,}\b/gi,hide)
    // OTP/kode verifikasi/password/PIN yang dibagikan lawan (atau diminta
    // dari korban) sebelumnya tampil utuh: pola telepon melewati kode
    // 4-8 digit dan password bukan domain/handle. Referensi keamanan
    // random chat (Chitmet/Random Talker/VoiceChatMate) menegaskan OTP,
    // password, dan kode verifikasi tidak pernah dibagikan ke orang
    // asing. Nilainya disamarkan, labelnya tetap terbaca; wajib ada
    // label eksplisit + pemisah, dan password tanpa :/= wajib memuat
    // digit, jadi kalimat biasa ("I forgot my password yesterday",
    // "pin bowling night", kode teman YAP-XXXX) lolos utuh.
    .replace(/\b(otp|kode\s+(?:verifikasi|otp|rahasia)|verification\s+code|security\s+code|auth(?:entication)?\s+code)(\s*(?:ku|saya|aku|is|adalah|:|=|-)?\s*)(\d(?:[ -]?\d){3,7})\b/gi,(m,label,sep,val)=>label+sep+hide(val))
    .replace(/\b(pin)(\s*(?:ku|saya|aku|is|adalah|:|=|-)\s*)(\d{4,8})\b/gi,(m,label,sep,val)=>label+sep+hide(val))
    .replace(/\b(password|kata\s+sandi|passwd|pwd)(\s*(?:ku|saya|aku)?\s*(?::|=|\bis\b|\badalah\b)\s*)(\S{3,})/gi,(m,label,sep,val)=>(/[:=]/.test(sep)||/\d/.test(val))?label+sep+hide(val):m)
    // Kode bernilai uang/identitas berlabel yang sebelumnya tampil utuh:
    // CVV/CVC kartu (3-4 digit, lolos pola telepon), kode gift card/
    // voucher/redeem (alfanumerik berstrip, bukan domain/handle), dan
    // nomor paspor. Referensi keamanan random chat (ChatUnknown/Chitmet/
    // TamilanChat) menegaskan bank/card/gift card/ID tidak pernah
    // dibagikan ke orang asing. Labelnya tetap terbaca, nilainya yang
    // disamarkan; syaratnya ketat (label eksplisit, nilai wajib berdigit
    // atau berstrip) agar kalimat biasa ("I paid with a gift card
    // yesterday", "passport is ready", "voucher diskonnya habis")
    // lolos utuh.
    .replace(/\b(cvv|cvc|cid)(\s*(?:ku|saya|aku|is|adalah|:|=|-)?\s*)(\d{3,4})\b/gi,(m,label,sep,val)=>label+sep+hide(val))
    .replace(/\b((?:gift\s*card|voucher|redeem(?:\s+code)?|kode\s+(?:voucher|gift\s*card|redeem))(?:\s+(?:code|kode))?)(\s*(?:ku|saya|aku|is|adalah|:|=|-)?\s*)([a-z0-9]{4,}(?:-[a-z0-9]{3,})+|[a-z0-9]{8,})\b/gi,(m,label,sep,val)=>(/\d/.test(val)||val.includes('-'))?label+sep+hide(val):m)
    .replace(/\b(passport|paspor)(\s+(?:number|no\.?|nomor))?(\s*(?:ku|saya|aku|is|adalah|:|=|-)?\s*)([a-z0-9]{6,12})\b/gi,(m,label,num,sep,val)=>((num||/[:=]|\b(?:is|adalah|ku|saya|aku)\b/i.test(sep))&&/\d/.test(val))?label+(num||'')+sep+hide(val):m)
    // Nomor ID pemerintah berlabel (SSN/national ID/NIK/KTP/NPWP/SIM/
    // driver's license/tax ID) sebelumnya tampil utuh bila bentuknya
    // alfanumerik pendek (mis. SIM "D1234567", SSN berstrip sebagian):
    // lolos pola telepon/kartu. Referensi keamanan identitas
    // (identityprotectiontips/redactid) menegaskan government ID
    // numbers tidak pernah dibagikan ke orang asing. Label eksplisit +
    // nilai wajib berdigit; label pendek ambigu ("sim" bisa kartu SIM)
    // wajib penanda nomor/:/=/ku/is agar "sim card baru", "ktp saya
    // hilang", dan "driver license test tomorrow" lolos utuh.
    .replace(/\b(ssn|social\s+security(?:\s+number)?|national\s+(?:id|insurance)(?:\s+number)?|nik|ktp|npwp|tax\s+id|driver'?s?\s+licen[cs]e|nomor\s+(?:ktp|nik|sim|npwp)|no\.?\s*(?:ktp|nik|sim|npwp)|sim)(\s+(?:number|no\.?|nomor))?(\s*(?:ku|saya|aku|is|adalah|:|=|-)?\s*)([a-z0-9][a-z0-9-]{4,24})\b/gi,(m,label,num,sep,val)=>(/\d/.test(val)&&(num||/[:=]|\b(?:is|adalah|ku|saya|aku)\b/i.test(sep)||!/^sim$/i.test(label)))?label+(num||'')+sep+hide(val):m)
    // Tanggal lahir berlabel (DOB) sebelumnya tampil utuh: formatnya
    // hanya 8 digit sehingga lolos ambang pola telepon >=9 digit, dan
    // bentuk nama bulan bukan domain/handle. Referensi keamanan random
    // chat (Random Talker/FreeVoice/Chitmet) menegaskan identitas
    // pribadi tidak pernah dibagikan ke orang asing; DOB adalah kunci
    // pemulihan akun/verifikasi identitas. Wajib label eksplisit
    // (dob/date of birth/tanggal lahir/born/lahir) + tanggal/tahun,
    // jadi tanggal biasa ("meet on 12/05/1990"), "born in Jakarta",
    // "my birthday is tomorrow", dan tahun film lolos utuh.
    .replace(/(\b(?:d\.?o\.?b\.?|date\s+of\s+birth|birth\s*date|tanggal\s+lahir|tgl\.?\s+lahir|born|lahir)(?:\s+(?:ku|saya|aku))?\s*(?:is|adalah|on|in|pada|tanggal|:|=|-)?\s*)((?:\d{4}[-\/.]\d{1,2}[-\/.]\d{1,2}|\d{1,2}[-\/. ]\d{1,2}[-\/. ]\d{2,4}|(?:jan(?:uary|uari)?|feb(?:ruary|ruari)?|mar(?:ch|et)?|apr(?:il)?|may|mei|jun(?:e|i)?|jul(?:y|i)?|aug(?:ust)?|agu(?:stus)?|sep(?:tember)?|oct(?:ober)?|okt(?:ober)?|nov(?:ember)?|dec(?:ember)?|des(?:ember)?)\.?\s+\d{1,2}(?:st|nd|rd|th)?,?\s+\d{4}|\d{1,2}\s+(?:jan(?:uary|uari)?|feb(?:ruary|ruari)?|mar(?:ch|et)?|apr(?:il)?|may|mei|jun(?:e|i)?|jul(?:y|i)?|aug(?:ust)?|agu(?:stus)?|sep(?:tember)?|oct(?:ober)?|okt(?:ober)?|nov(?:ember)?|dec(?:ember)?|des(?:ember)?)\.?\s+\d{4}|(?:jan(?:uary|uari)?|feb(?:ruary|ruari)?|mar(?:ch|et)?|apr(?:il)?|may|mei|jun(?:e|i)?|jul(?:y|i)?|aug(?:ust)?|agu(?:stus)?|sep(?:tember)?|oct(?:ober)?|okt(?:ober)?|nov(?:ember)?|dec(?:ember)?|des(?:ember)?)\.?\s+\d{4}))\b/gi,(m,p,val)=>p+hide(val))
    .replace(/(\b(?:born|lahir)(?:\s+(?:in|di)\s+[a-z]+)?\s*(?:tahun|in)?\s*)((?:19|20)\d{2})\b/gi,(m,p,val)=>p+hide(val))
    // Alamat rumah presisi sebelumnya tampil utuh (berlabel, "I live
    // at…", "tinggal di Jalan…", bentuk Jl./Jalan + nomor, nomor rumah
    // + nama jalan Inggris, RT/RW, kode pos berlabel). Referensi
    // keamanan random chat (TalkFlag/Stranger Talk/ChatUnknown)
    // menegaskan home address/street tidak pernah dibagikan ke orang
    // asing — cukup negara/kota besar. Syaratnya ketat (label/konteks
    // tinggal eksplisit, atau nomor rumah + tipe jalan) agar kalimat
    // biasa ("meet me on Main Street", "my home address is private",
    // "alamat email saya aman", "jalan-jalan ke Jakarta", "tinggal di
    // Jakarta") lolos utuh.
    .replace(/(\b(?:(?:my|home|house)\s+)?address|alamat(?:\s+(?:rumah|saya|ku|aku))?)(\s*(?:is|adalah|:|=|-)?\s*)([^\n.!?]+)/gi,(m,label,sep,val)=>(/\d|\bjl\.?\s|\bjalan\s|\b(?:street|avenue|road|lane|boulevard)\b/i.test(val)&&(/[:=]|\b(?:is|adalah)\b/i.test(sep)||/^\s*(?:\d|jl\.?\s|jalan\s)/i.test(val)))?label+sep+hide(val):m)
    .replace(/(\b(?:i\s+live\s+at|live\s+at|tinggal\s+di|rumah(?:ku|saya|aku)?\s+di|my\s+house\s+is\s+at)\s+)([^\n.!?]+)/gi,(m,p,val)=>(/\d|\bjl\.?\s|\bjalan\s|\b(?:street|avenue|road|lane|boulevard)\b/i.test(val))?p+hide(val):m)
    .replace(/\b(?:jl\.?|jalan)\s+(?!(?:kaki|santai|hidup|jalan)\b)(?:[a-z][a-z'-]*\s+){1,3}?(?:no\.?|nomor|#)?\s*\d{1,5}[a-z]?\b/gi,(m)=>hide(m))
    .replace(/\b\d{1,6}\s+(?:[a-z][a-z'-]*\s+){1,3}?(?:street|st\.?|avenue|ave\.?|road|rd\.?|lane|ln\.?|boulevard|blvd\.?)\b/gi,(m)=>hide(m))
    .replace(/\brt\.?\s*\d{1,3}\s*(?:\/|,|\s)\s*rw\.?\s*\d{1,3}\b/gi,(m)=>hide(m))
    .replace(/\b(zip\s*code|postal\s*code|kode\s*pos)(\s*(?:is|adalah|:|=|-)?\s*)(\d{4,6}(?:-\d{4})?)\b/gi,(m,label,sep,val)=>label+sep+hide(val))
    // Kunci pemulihan/dompet dan rekening pendek yang sebelumnya tampil
    // utuh: seed/recovery phrase berlabel (rangkaian kata biasa, bukan
    // domain/handle), private key hex 64 tanpa 0x (lolos pola wallet:
    // tanpa huruf besar jadi pola base58 tidak menangkap), API/secret
    // key berlabel, dan nomor rekening 7-8 digit (di bawah ambang pola
    // telepon >=9 digit). Referensi keamanan wallet menegaskan seed
    // phrase/private key tidak pernah masuk chat dan support asli tidak
    // pernah memintanya. Syaratnya ketat (label eksplisit + pemisah,
    // rangkaian >=6 kata, nilai berdigit atau sesudah :/=) agar kalimat
    // biasa ("never share your seed phrase", "private key is
    // important", "rekening listrik naik") lolos utuh.
    .replace(/\b(seed\s+phrase|recovery\s+phrase|mnemonic(?:\s+phrase)?|frasa\s+pemulihan|kata\s+pemulihan)(\s*(?:(?:ku|saya|aku)\s*)?(?::|=|\bis\b|\badalah\b)?\s*)((?:[a-z]{3,12}[\s,]+){5,}[a-z]{3,12})\b/gi,(m,label,sep,val)=>label+sep+hide(val))
    .replace(/\b(nomor\s+rekening|no\.?\s*rekening|rekening|bank\s+account|account\s+number)(\s*(?:ku|saya|aku|is|adalah|:|=|-)?\s*)(\d[\d -]{5,}\d)/gi,(m,label,sep,val)=>{const d=val.replace(/\D/g,'').length;return(d>=7&&d<=17&&(/nomor|no\.?|account/i.test(label)||/[:=]|\b(?:is|adalah|ku|saya|aku)\b/i.test(sep)))?label+sep+hide(val):m;})
    // Tujuan pembayaran yang sebelumnya tampil utuh: $cashtag Cash App
    // ("send to $johndoe99"), username Venmo/PayPal/Cash App berlabel
    // ("venmo: john-doe-99", "my cashapp is johndoe99"), dan UPI ID
    // ("john@okhdfcbank" — pola @handle lama hanya menyamarkan separuh
    // sesudah @, nama depannya tetap terbaca). Referensi keamanan
    // random chat (Chitmet/Strangiva) menegaskan detail bank/
    // pembayaran tidak pernah dibagikan ke orang asing dan ajakan
    // kirim uang adalah pola scam utama. Syaratnya ketat: $cashtag
    // wajib berhuruf kecil atau berdigit/underscore agar harga
    // ("$50", "$19.99") dan ticker huruf besar ("$YAP", "$AAPL")
    // lolos; username pembayaran wajib penanda eksplisit (:, =,
    // id/username, "my/ku ... is") atau bentuk khas berdigit/
    // underscore/titik/strip agar "venmo is down today" lolos utuh.
    .replace(/\$[a-zA-Z][a-zA-Z0-9_]{2,19}\b/g,(m)=>/[a-z]/.test(m.slice(1))||/[\d_]/.test(m)?'$'+hide(m.slice(1)):m)
    .replace(/\b[a-z0-9][a-z0-9._-]{1,}@(?:ok[a-z]+|paytm|ybl|ibl|axl|upi|apl|rapl|freecharge|airtel|kotak|hdfcbank|icici|sbi|axisbank)\b/gi,hide)
    .replace(/(\b(?:cash\s*app|cashapp|venmo|paypal|zelle)(?:ku)?\s*(?:(?:id|username|handle|user)\s*(?::|=)?|(?::|=))\s*\$?@?)([a-z0-9][a-z0-9_.-]{2,})/gi,(m,p,tok)=>p+hide(tok))
    .replace(/(\b(?:my|username|id)\s+(?:cash\s*app|cashapp|venmo|paypal|zelle)\s+(?:id\s+)?(?:is\s+)?\$?@?|\b(?:cash\s*app|cashapp|venmo|paypal|zelle)(?:ku|\s+(?:ku|saya|aku))\s+(?:is\s+|adalah\s+)?\$?@?)([a-z0-9][a-z0-9_.-]{2,})/gi,(m,p,tok)=>p+hide(tok))
    .replace(/(\b(?:cash\s*app|cashapp|venmo|paypal|zelle)\s+(?:is|adalah)\s+\$?@?)([a-z0-9][a-z0-9_.-]{2,})/gi,(m,p,tok)=>(/[0-9_.-]/.test(tok)?p+hide(tok):m))
    // Username e-wallet Indonesia + Revolut berlabel ("ovo: john.doe99",
    // "gopay id johndoe99", "dana ku john.doe99") sebelumnya tampil utuh
    // padahal sama-sama tujuan kirim uang seperti Cash App/Venmo di atas
    // (referensi FlashChat/RandomVoiceCall: nomor kartu, kode, dan detail
    // pembayaran tidak pernah masuk chat orang asing). "dana" juga kata
    // biasa (dana = funds), jadi bentuk kepemilikan/is wajib username
    // khas berdigit/titik/underscore agar "dana ku habis", "ovo is down
    // today", dan "gopay ku kosong" lolos utuh; bentuk eksplisit
    // (:/=/id/akun) disamarkan apa pun usernamenya.
    .replace(/(\b(?:dana|ovo|gopay|go-pay|shopeepay|shopee\s*pay|linkaja|link\s*aja|revolut)(?:ku)?\s*(?:(?:id|username|handle|user|akun)\s*(?::|=)?|(?::|=))\s*@?)([a-z0-9][a-z0-9_.-]{2,})/gi,(m,p,tok)=>p+hide(tok))
    .replace(/(\b(?:my|username|id)\s+(?:dana|ovo|gopay|go-pay|shopeepay|shopee\s*pay|linkaja|link\s*aja|revolut)\s+(?:id\s+)?(?:is\s+)?@?|\b(?:dana|ovo|gopay|go-pay|shopeepay|shopee\s*pay|linkaja|link\s*aja|revolut)(?:ku|\s+(?:ku|saya|aku))\s+(?:is\s+|adalah\s+)?@?)([a-z0-9][a-z0-9_.-]{2,})/gi,(m,p,tok)=>(/[0-9_.]/.test(tok)?p+hide(tok):m))
    .replace(/(\b(?:dana|ovo|gopay|go-pay|shopeepay|shopee\s*pay|linkaja|link\s*aja|revolut)\s+(?:is|adalah)\s+@?)([a-z0-9][a-z0-9_.-]{2,})/gi,(m,p,tok)=>(/[0-9_.]/.test(tok)?p+hide(tok):m))
    // Username platform TANPA @ ("telegram: johndoe99", "ig ku
    // john.doe99", "line id johndoe", "add me on discord john#1234",
    // "twitter: johndoe99", "reddit u/johndoe99", "steam id johndoe")
    // sebelumnya tampil utuh padahal sama-sama ajakan pindah platform
    // (referensi ome.gg/Random Talker/Chitmet: handle sosmed/gaming tag
    // jangan dibagikan, pindah app = tanda bahaya). Nama platformnya
    // tetap terbaca, usernamenya yang disamarkan. Syaratnya ketat agar
    // kalimat biasa lolos: wajib penanda eksplisit (:, =, id/username/
    // handle, add me on, u/) atau username khas berdigit/underscore/
    // titik sesudah kata platform/ku/is — "instagram is cool",
    // "telegram is down", "steam is down today", "I use discord
    // daily" tidak tersentuh. "x" sengaja tidak ditambah (terlalu
    // ambigu sebagai huruf/kata biasa).
    .replace(/(\b(?:telegram|whatsapp|instagram|snapchat|discord|kik|wechat|tiktok|twitter|facebook|youtube|twitch|reddit|threads|linkedin|skype|steam|roblox|ig|fb|wa|yt)(?:ku)?\s*(?:(?:id|username|handle|user|channel)\s*)?(?::|=)\s*@?)([a-z0-9][a-z0-9_.-]{2,}(?:#\d{4})?)/gi,(m,p,tok)=>p+hide(tok))
    .replace(/(\b(?:telegram|whatsapp|instagram|snapchat|discord|kik|wechat|tiktok|twitter|facebook|youtube|twitch|reddit|threads|linkedin|skype|steam|roblox|ig|fb|wa|yt|line|signal)\s+(?:id|username|handle|channel)\s*(?::|=)?\s*@?)([a-z0-9][a-z0-9_.-]{2,}(?:#\d{4})?)/gi,(m,p,tok)=>p+hide(tok))
    .replace(/(\badd me (?:on|at)\s+(?:telegram|instagram|snapchat|discord|tiktok|kik|wechat|whatsapp|twitter|facebook|youtube|twitch|reddit|threads|steam|roblox)\s+@?)([a-z0-9][a-z0-9_.-]{2,}(?:#\d{4})?)/gi,(m,p,tok)=>p+hide(tok))
    .replace(/(\b(?:reddit\s+)?u\/)([a-z0-9][a-z0-9_-]{2,})/gi,(m,p,tok)=>(/\d|[_-]/.test(tok)||/reddit/i.test(p)?p+hide(tok):m))
    .replace(/(\b(?:telegram|instagram|snapchat|discord|tiktok|kik|wechat|twitter|facebook|youtube|twitch|reddit|threads|linkedin|skype|steam|roblox|ig|fb|yt)(?:ku|\s+(?:ku|saya|aku|is))?\s+@?)([a-z0-9][a-z0-9_.]{3,})/gi,(m,p,tok)=>((/(?:ku\b|\b(?:saya|aku|is)\b)/i.test(p)?/[0-9_.]/.test(tok):/[_.]/.test(tok)||(/[a-z]/i.test(tok)&&/\d/.test(tok)))?p+hide(tok):m))
    // Gamertag/ID gaming ("psn: coolguy", "xbox gamertag coolguy",
    // "valorant id coolguy#1234", "minecraft username coolguy") sama
    // ajakan pindah platformnya tapi belum masuk daftar platform di
    // atas. Penanda eksplisit (id/username/gamertag/tag/name/:/=)
    // disamarkan apa pun tag-nya; bentuk longgar (platform + is/ku/
    // langsung) wajib tag khas berdigit/underscore/titik/# agar
    // "xbox is down", "fortnite is fun", "epic fail" lolos utuh.
    .replace(/(\b(?:psn|playstation|xbox|nintendo|minecraft|fortnite|valorant|riot|epic(?:\s+games)?|battlenet|origin|ubisoft|gog)(?:ku)?\s*(?:(?:id|username|handle|gamertag|tag|name|user|epic)\s*(?::|=)?|(?::|=))\s*@?)([a-z0-9][a-z0-9_.-]{2,}(?:#\d{3,5})?)/gi,(m,p,tok)=>p+hide(tok))
    .replace(/(\b(?:psn|playstation|xbox|nintendo|minecraft|fortnite|valorant|riot|battlenet|ubisoft)(?:ku|\s+(?:ku|saya|aku|is))?\s+@?)([a-z0-9][a-z0-9_.]{3,}(?:#\d{3,5})?)/gi,(m,p,tok)=>((/[0-9_.#]/.test(tok)&&/[a-z]/i.test(tok))?p+hide(tok):m))
    .replace(/(\bepic\s+games\s+@?)([a-z0-9][a-z0-9_.]{3,}(?:#\d{3,5})?)/gi,(m,p,tok)=>((/[0-9_.#]/.test(tok)&&/[a-z]/i.test(tok))?p+hide(tok):m))
    // Kode undangan/meeting TANPA URL ("google meet abc-defg-hij",
    // "discord invite AbCdEf12", "telegram invite AbCdEfGh12345678",
    // "zoom passcode 654321") sebelumnya tampil utuh padahal sama-sama
    // ajakan pindah platform — ID meetingnya sendiri sudah tersamar
    // pola telepon, passcode/kode undangannya yang lolos (referensi
    // ome.gg/Random Talker: pindah app = tanda bahaya; panduan NJCCIC:
    // jangan bagikan meeting ID/passcode). Syaratnya ketat: kode Meet
    // wajib berlabel meet/gmeet agar frasa biasa ("one-time-pad")
    // lolos, kode undangan wajib kata invite/code + token berdigit
    // atau huruf campuran agar "discord invite expired" lolos, dan
    // passcode wajib berdigit atau sesudah :/= agar "passcode is
    // ready" lolos utuh.
    .replace(/(\b(?:google\s+meet|gmeet|meet)(?:\s+(?:code|kode|link))?\s*(?::|=)?\s*)([a-z]{3}-[a-z]{4}-[a-z]{3})\b/gi,(m,p,tok)=>p+hide(tok))
    .replace(/(\b(?:(?:discord|telegram|whatsapp|signal)(?:\s+(?:server|group|grup))?\s+(?:invite|invitation|undangan)(?:\s+(?:code|kode|link))?|(?:discord|telegram|whatsapp)\s+(?:server|group|grup)\s+(?:code|kode)|(?:invite|invitation|undangan)\s+(?:code|kode))\s*(?::|=)?\s*)([a-z0-9_-]{6,24})\b/gi,(m,p,tok)=>(/\d/.test(tok)||(/[a-z]/.test(tok)&&/[A-Z]/.test(tok)))?p+hide(tok):m)
    .replace(/(\b(?:(?:zoom|teams|webex|google\s+meet|meet|meeting)\s+)?(?:passcode|pass\s*code|kode\s+meeting)(\s*(?:is|adalah|:|=)?\s*))([a-z0-9]{4,10})\b/gi,(m,p,sep,tok)=>(/\d/.test(tok)||/[:=]/.test(sep))?p+hide(tok):m)
    // Username platform kencan/kreator berbayar ("onlyfans: johndoe99",
    // "tinder ku john.doe99", "add me on bumble johndoe") sebelumnya
    // tampil utuh padahal sama-sama corong pindah platform/scam seperti
    // username sosmed di atas (referensi keamanan random chat: ajakan
    // pindah app + konten berbayar adalah pola scam utama). Syaratnya
    // sama ketatnya: penanda eksplisit (:/=/id/username/add me on)
    // disamarkan apa pun usernamenya; bentuk longgar (platform + ku/
    // saya/aku/is) wajib username khas berdigit/titik/underscore agar
    // "hinge is broken", "tinder is dry", "bumble bee nearby" lolos utuh.
    .replace(/(\b(?:onlyfans|only\s*fans|fansly|patreon|tinder|bumble|hinge|grindr|pof)(?:ku)?\s*(?:(?:id|username|handle|user|profile|profil)\s*(?::|=)?|(?::|=))\s*@?)([a-z0-9][a-z0-9_.-]{2,})/gi,(m,p,tok)=>p+hide(tok))
    .replace(/(\badd me (?:on|at)\s+(?:onlyfans|fansly|patreon|tinder|bumble|hinge|grindr|pof)\s+@?)([a-z0-9][a-z0-9_.-]{2,})/gi,(m,p,tok)=>p+hide(tok))
    .replace(/(\b(?:onlyfans|only\s*fans|fansly|patreon|tinder|bumble|hinge|grindr|pof)(?:ku|\s+(?:ku|saya|aku|is))\s+@?)([a-z0-9][a-z0-9_.]{3,})/gi,(m,p,tok)=>(/[0-9_.]/.test(tok)?p+hide(tok):m))
    // Username aplikasi pesan regional + platform sosial lain yang belum
    // masuk daftar di atas ("signal: johndoe.99", "line ku johndoe99",
    // "zalo: johndoe", "kakao id johndoe", "add me on viber johndoe",
    // "spotify ku john.doe99", "pinterest: johndoe") sebelumnya tampil
    // utuh padahal sama-sama corong pindah platform (referensi ome.gg/
    // chatsizzle: ajakan pindah app + tukar handle sosmed adalah tanda
    // bahaya utama, handle permanen bisa dicari). Signal/LINE dulu hanya
    // tercakup bentuk "id/username", bentuk :/= dan ku/is lolos. Syarat
    // sama ketatnya: penanda eksplisit disamarkan apa pun usernamenya;
    // bentuk longgar wajib username khas berdigit/titik/underscore agar
    // "signal is weak", "line is long", "spotify is down", "tumblr is
    // old" lolos utuh. "medium" sengaja tidak ditambah (terlalu ambigu).
    .replace(/(\b(?:signal|line|viber|zalo|kakaotalk|kakao|vk|pinterest|spotify|soundcloud|mastodon|bluesky|bsky|tumblr|substack|quora)(?:ku)?\s*(?:(?:id|username|handle|user|profile|profil)\s*(?::|=)?|(?::|=))\s*@?)([a-z0-9][a-z0-9_.-]{2,})/gi,(m,p,tok)=>p+hide(tok))
    .replace(/(\badd me (?:on|at)\s+(?:signal|line|viber|zalo|kakaotalk|kakao|vk|pinterest|spotify|soundcloud|mastodon|bluesky|tumblr|substack)\s+@?)([a-z0-9][a-z0-9_.-]{2,})/gi,(m,p,tok)=>p+hide(tok))
    .replace(/(\b(?:signal|line|viber|zalo|kakaotalk|kakao|vk|pinterest|spotify|soundcloud|mastodon|bluesky|bsky|tumblr|substack|quora)(?:ku|\s+(?:ku|saya|aku|is))\s+@?)([a-z0-9][a-z0-9_.]{3,})/gi,(m,p,tok)=>(/[0-9_.]/.test(tok)?p+hide(tok):m))
    // Platform pesan privat/sosial lain (Threema/SimpleX/Session/Matrix/
    // Element/BeReal/Lemon8/RedNote/Xiaohongshu/Clubhouse) sama-sama
    // corong pindah platform: username/ID-nya sebelumnya tampil utuh
    // (mis. "threema: ABCD1234", "bereal ku john.doe99"). Syarat sama
    // ketatnya: penanda eksplisit disamarkan apa pun usernamenya; bentuk
    // longgar wajib username khas berdigit/titik/underscore agar
    // "matrix is a movie", "element is chemistry", "session is over",
    // "clubhouse is closed" lolos utuh.
    .replace(/(\b(?:threema|simplex|session|matrix|element|bereal|lemon8|rednote|xiaohongshu|clubhouse)(?:ku)?\s*(?:(?:id|username|handle|user|profile|profil)\s*(?::|=)?|(?::|=))\s*@?)([a-z0-9][a-z0-9_.-]{2,})/gi,(m,p,tok)=>p+hide(tok))
    .replace(/(\b(?:threema|simplex|session|matrix|element|bereal|lemon8|rednote|xiaohongshu|clubhouse)\s+(?:id|username|handle)\s+(?:is|adalah)\s+@?)([a-z0-9][a-z0-9_.-]{2,})/gi,(m,p,tok)=>(/[0-9_.]/.test(tok)?p+hide(tok):m))
    .replace(/(\badd me (?:on|at)\s+(?:threema|simplex|session|matrix|element|bereal|lemon8|rednote|xiaohongshu|clubhouse)\s+@?)([a-z0-9][a-z0-9_.-]{2,})/gi,(m,p,tok)=>p+hide(tok))
    .replace(/(\b(?:threema|simplex|session|matrix|element|bereal|lemon8|rednote|xiaohongshu|clubhouse)(?:ku|\s+(?:ku|saya|aku|is))\s+@?)([a-z0-9][a-z0-9_.]{3,})/gi,(m,p,tok)=>(/[0-9_.]/.test(tok)?p+hide(tok):m))
    .replace(/@[a-z0-9_.]{3,}/gi,hide)
    // Alamat wallet crypto = tujuan pembayaran scam (referensi ome.gg/
    // VoiceChatMate: jangan kirim uang/crypto ke orang asing): EVM,
    // Bitcoin (bech32 + legacy), Tron, dan token base58 panjang khas
    // Solana disamarkan. Kata/kalimat biasa dan kode YAP-XXXX lolos.
    .replace(/\b0x[a-f0-9]{40}\b/gi,hide)
    .replace(/\bbc1[a-z0-9]{25,60}\b/gi,hide)
    // Nama pembayaran Web3 (.eth/.sol/.near/.bitcoin/.dao dll, ikut di
    // daftar TLD di atas) dan alamat bech32 non-Bitcoin (addr1 Cardano,
    // ltc1 Litecoin, cosmos1 Cosmos), Stellar (G+55 base32), TON
    // (EQ/UQ+46), dan Monero (4+94 base58) sama-sama tujuan kirim uang
    // yang sebelumnya tampil utuh; charset/panjang khasnya membuat kata
    // dan kalimat biasa lolos.
    .replace(/\b[a-z]{2,10}1[qpzry9x8gf2tvdw0s3jn54khce6mua7l]{20,}\b/gi,hide)
    .replace(/\bG[A-Z2-7]{55}\b/g,hide)
    .replace(/\b(?:EQ|UQ)[A-Za-z0-9_-]{46}\b/g,hide)
    .replace(/\b4[1-9A-HJ-NP-Za-km-z]{94}\b/g,hide)
    .replace(/\b[13][a-km-zA-HJ-NP-Z1-9]{25,34}\b/g,hide)
    .replace(/\bT[a-km-zA-HJ-NP-Z1-9]{33}\b/g,hide)
    .replace(/\b[1-9A-HJ-NP-Za-km-z]{32,44}\b/g,(m)=>(/[a-z]/.test(m)&&/[A-Z]/.test(m)&&/\d/.test(m)?hide(m):m));
}
document.addEventListener('keydown',(e)=>{
  // Shortcut satu huruf hanya tanpa modifier dan tanpa auto-repeat:
  // Cmd/Ctrl+S (simpan halaman) tidak boleh ikut men-skip lawan,
  // Alt+M menu browser tidak boleh ikut mute, dan menahan M/S tidak
  // boleh mengedipkan mute / men-skip beruntun (referensi praktik
  // shortcut web: modifier harus persis, repeat diabaikan).
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
  // Saat komposisi IME (Jepang/Cina/Korea) ketukan M/S adalah bagian
  // menyusun huruf, bukan perintah: tanpa cek ini pengguna IME yang
  // mengetik di luar kolom chat bisa ke-mute/ke-skip tanpa sengaja,
  // sama seperti Enter/Esc IME yang sudah dijaga di handler lain.
  if(e.isComposing||e.keyCode===229)return;
  if(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'||e.target.tagName==='SELECT'||e.target.isContentEditable)return;
  // Modal terbuka (report/pengaturan/dll): Esc hanya menutup modal dan
  // M/S tidak boleh bekerja di belakangnya — tanpa cek ini Esc untuk
  // menutup report ikut mengakhiri panggilan, dan S melewati lawan
  // selagi modal report orang itu masih terbuka.
  if(document.querySelector('.modal-backdrop:not([hidden])'))return;
  if(state!=='in-call'&&state!=='connecting')return;
  const k=e.key.toLowerCase();
  if(k==='m')document.getElementById('btnMute').click();
  else if(k==='s')document.getElementById('btnSkip').click();
  else if(k==='escape')document.getElementById('btnEnd').click();
});


// --- Local stats + finding tips (browser only, never sent anywhere) ----------
let statsRecorded=false;
// Storage lama/rusak bisa berbentuk null/array/string atau angka NaN/negatif:
// tanpa normalisasi, recordStats melempar (dan statsRecorded sudah true,
// jadi tidak pernah dicoba lagi) dan renderStats diam-diam gagal —
// statistik lokal mati selamanya sampai storage dibersihkan manual.
function readLocalStats(){
  let s=null;
  try{s=JSON.parse(localStorage.getItem('yap-stats')||'null');}catch(_){}
  if(!s||typeof s!=='object'||Array.isArray(s))s={};
  const num=(v)=>Number.isFinite(v)&&v>0?Math.floor(v):0;
  return {calls:num(s.calls),seconds:num(s.seconds),
    countries:Array.isArray(s.countries)?[...new Set(s.countries.filter((c)=>typeof c==='string'&&c))]:[]};
}
function recordStats(){
  if(statsRecorded||typeof callSeconds!=='number'||callSeconds<5)return;
  statsRecorded=true;
  try{
    const s=readLocalStats();
    s.calls++; s.seconds+=callSeconds;
    // Simpan kode negara, bukan nama tampilannya: nama itu diterjemahkan
    // mengikuti bahasa UI, jadi negara yang sama terhitung berkali-kali
    // sesudah ganti bahasa — dan fallback "Stranger" (negara kosong) ikut
    // terhitung sebagai negara. Entri lama berbentuk nama bahasa saat ini
    // diganti kodenya agar tidak dobel.
    const code=((window._partnerMeta&&window._partnerMeta.country)||'').toUpperCase();
    if(code&&COUNTRIES.includes(code)){
      const legacy=s.countries.indexOf(countryName(code));
      if(legacy>=0)s.countries[legacy]=code;
      else if(!s.countries.includes(code))s.countries.push(code);
    }
    localStorage.setItem('yap-stats',JSON.stringify(s));
    renderStats();
  }catch{}
}
function renderStats(){
  try{
    const s=readLocalStats();
    const el=$('myStats'); if(!el)return;
    // Statistik dihapus/direset (mis. dari tab lain): sembunyikan lagi,
    // jangan biarkan angka lama tetap tampil.
    if(!s.calls){el.textContent='';el.hidden=true;return;}
    const mins=Math.round(s.seconds/60);
    const labels=t('statsLine').split('·').map(x=>x.replace(/\{\w+\}/g,'').replace(/[^\p{L}\p{N} ]/gu,'').trim());
    el.textContent='';
    [s.calls,mins,s.countries.length].forEach((n,i)=>{const sp=document.createElement('span');const b=document.createElement('b');b.textContent=n;const sm=document.createElement('small');sm.textContent=labels[i]||'';sp.append(b,sm);el.appendChild(sp);});
    el.hidden=false;
  }catch{}
}
renderStats();
// Panggilan selesai di tab YAP lain menulis yap-stats: angka di tab ini
// ikut seketika, jangan basi sampai reload. renderStats membaca ulang
// storage (sudah dinormalkan), jadi nilai rusak pun aman.
window.addEventListener('storage',(e)=>{if(e.key==='yap-stats')renderStats();});
// Tips Finding berganti tiap 4 detik dari Date.now(): diekstrak agar
// handler visibilitychange bisa menyegarkannya seketika saat balik ke
// tab (interval 1 detik diperlambat browser di tab latar, bisa semenit,
// jadi tips lama jangan tetap tampil seolah baru).
function updateFindingTip(){
  const el=$('findingTip');
  if(el&&document.body.dataset.screen==='finding'){
    const tips=[t('tip1'),t('tip2'),t('tip3'),t('tip4'),t('tip5')];
    el.textContent=tips[Math.floor(Date.now()/4000)%tips.length];
  }
}
setInterval(updateFindingTip,1000);


// --- Volume + mic test --------------------------------------------------------
const volSlider=document.getElementById('volumeSlider');
// Volume tersimpan rusak (bukan bilangan bulat dari storage lama) jangan
// diteruskan mentah ke slider: sanitasi range browser mengubah nilai
// tidak valid jadi titik tengah (50), jadi suara lawan diam-diam jadi
// setengah padahal default YAP 100. Normalkan di pintu masuk: bilangan
// bulat dijepit 0-100 (0 tetap bisu), sisanya kembali ke 100.
function storedVolume(){const raw=(store.get('yap-volume')||'').trim();
 return /^-?\d+$/.test(raw)?Math.min(100,Math.max(0,parseInt(raw,10))):100;}
volSlider.value=storedVolume();
function applyVolume(){const a=$('remoteAudio');if(a)a.volume=volSlider.value/100;volSlider.setAttribute('aria-valuetext',volSlider.value+'%');}
volSlider.addEventListener('input',()=>{
  // Slider hanya ada di drawer Pengaturan: geseran yang terantre bisa
  // mendarat sesudah drawer ditutup lalu START/panggilan jalan, dan
  // volume lawan berubah (dan tersimpan) di tengah panggilan tanpa
  // sebab yang terlihat. Hanya sah selagi drawer memang terbuka
  // (pola penjaga tema/suara/Tes mic); nilai yang terlanjur digeser
  // browser dikembalikan ke volume tersimpan agar posisi slider,
  // aria-valuetext, dan suara lawan tetap sepakat.
  if(document.getElementById('settingsModal').hidden){volSlider.value=storedVolume();applyVolume();return;}
  store.set('yap-volume',volSlider.value);applyVolume();
});
applyVolume();
// Volume diganti di tab YAP lain (storage event hanya terpicu di tab
// lain): slider + suara lawan tab ini ikut seketika, bukan tetap
// volume lama sampai reload — tema/suara koneksi sudah sinkron
// antar-tab, volume belum. storedVolume menormalkan nilai tab asal.
window.addEventListener('storage',(e)=>{
  if(e.key!=='yap-volume')return;
  volSlider.value=storedVolume();applyVolume();
});
let micTestStream=null,micTestRAF=null,micTestCtx=null,micTestWanted=false;
// Label tombol tes mic punya tiga keadaan (Test mic/Stop test/Mic
// blocked): data-i18n + data-action-context harus ikut keadaan yang
// tampil, kalau tidak applyI18n menulis ulang "Test mic" saat ganti
// bahasa selagi tes berjalan (mic masih menyala tapi tombol terlihat
// berhenti) atau menghapus keterangan mic diblokir.
function setMicTestBtn(btn,key,pressed){
  btn.dataset.i18n=key;btn.dataset.actionContext=key+':micTestText';
  btn.textContent=t(key);btn.setAttribute('aria-label',`${t(key)}: ${t('micTestText')}`);
  // Tanpa aria-pressed: labelnya sendiri berubah (Test mic/Stop test/
  // Mic blocked), pressed akan mengumumkan keadaan dobel (pola Mute).
  btn.removeAttribute('aria-pressed');
}
function stopMicTest(){
  if(!micTestStream&&!micTestWanted)return;
  micTestWanted=false;
  if(micTestStream){micTestStream.getTracks().forEach(tr=>tr.stop());micTestStream=null;}
  // Tutup konteks tes ini juga (alasan sama dengan playConnectSound:
  // konteks yang tidak ditutup menghabiskan jatah AudioContext browser).
  if(micTestCtx&&micTestCtx.state!=='closed')micTestCtx.close().catch(()=>{});micTestCtx=null;
  cancelAnimationFrame(micTestRAF);
  const lvl=$('micLevel'); if(lvl)lvl.style.width='0%';
  const mm=$('micMeter'); if(mm){mm.setAttribute('aria-valuenow','0');mm.setAttribute('aria-valuetext','0%');}
  const btn=document.getElementById('btnMicTest');
  if(btn)setMicTestBtn(btn,'testMic','false');
}
document.getElementById('btnMicTest').addEventListener('click',async(e)=>{
  // Ketukan Tes mic yang terantre bisa mendarat sesudah Pengaturan
  // ditutup: stopMicTest() saat tutup sudah jalan, lalu ketukan ini
  // menyalakan mic lagi di belakang layar tanpa meter terlihat dan
  // tanpa yang menghentikannya. Tes hanya sah selagi Pengaturan terbuka.
  if(document.getElementById('settingsModal').hidden)return;
  const btn=e.currentTarget;
  // Klik kedua saat izin mic masih ditunggu = batal, bukan getUserMedia kedua
  // yang stream pertamanya bocor tanpa pernah dihentikan.
  // Berhenti/berhasil hanya mengganti label tombol yang
  // sedang fokus: perubahan teks tombol fokus tidak diumumkan pembaca
  // layar, jadi pengguna tidak tahu tesnya jalan/berhenti (jalur mic
  // diblokir sudah mengumumkan). Umumkan dari handler klik saja —
  // stopMicTest() saat drawer ditutup tidak ikut mengumumkan.
  if(micTestStream||micTestWanted){stopMicTest();announceStatus(`${t('testMic')}: ${t('micTestText')}`);return;}
  micTestWanted=true;
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:true});
    // Pengaturan ditutup / tes dibatalkan selagi izin ditunggu: stream yang
    // telat datang langsung dimatikan, mic tidak menyala di belakang layar.
    if(!micTestWanted){stream.getTracks().forEach(tr=>tr.stop());return;}
    micTestStream=stream;
    setMicTestBtn(btn,'stopTest','true');announceStatus(`${t('stopTest')}: ${t('micTestText')}`);
    const ctx=new (window.AudioContext||window.webkitAudioContext)();micTestCtx=ctx;
    const an=ctx.createAnalyser();an.fftSize=256;
    ctx.createMediaStreamSource(micTestStream).connect(an);
    const data=new Uint8Array(an.frequencyBinCount);
    (function loop(){
      if(micTestStream!==stream)return;
      an.getByteFrequencyData(data);
      const avg=data.reduce((a,b)=>a+b,0)/data.length;
      const pct=Math.round(Math.min(100,avg*2.2));$('micLevel').style.width=pct+'%';const mm=$('micMeter');if(mm.getAttribute('aria-valuenow')!=pct){mm.setAttribute('aria-valuenow',pct);mm.setAttribute('aria-valuetext',pct+'%');} // valuenow hanya berubah saat persen bulat berubah, bukan tiap frame
      micTestRAF=requestAnimationFrame(loop);
    })();
  }catch{
    if(!micTestWanted)return; // dibatalkan selagi menunggu: bukan "diblokir"
    micTestWanted=false;
    // Stream sudah terambil tetapi konteks/analyser gagal dibuat: matikan
    // mic-nya, jangan biarkan menyala di belakang label "diblokir".
    if(micTestStream){micTestStream.getTracks().forEach(tr=>tr.stop());micTestStream=null;}
    if(micTestCtx&&micTestCtx.state!=='closed')micTestCtx.close().catch(()=>{});micTestCtx=null;
    setMicTestBtn(btn,'micBlocked','false');announceStatus(t('micBlocked'));} // gagal tes mic hanya ganti teks tombol: umumkan agar SR tahu mic diblokir
});


// --- Games + install prompt ---------------------------------------------------
const WYR=['Would you rather fly or be invisible?','Would you rather live at the beach or in the mountains?','Would you rather always whisper or always shout?','Would you rather travel to the past or the future?','Would you rather have unlimited money or unlimited time?','Would you rather speak every language or play every instrument?','Would you rather never use a phone again or never watch TV again?','Would you rather be famous or be rich but unknown?'];
document.getElementById('btnGame').addEventListener('click',()=>{
  sendPhrase('🃏 '+WYR[Math.floor(Math.random()*WYR.length)]);
});
let deferredInstall=null;
// Tombol install menghapus dirinya saat diklik (prompt sekali pakai)
// dan saat appinstalled: bila sedang fokus (keyboard/pembaca layar),
// remove() menjatuhkan fokus ke body dan pengguna kehilangan
// tempatnya di beranda. Kembalikan fokus ke judul beranda (pola
// show()), bukan START agar Enter berikutnya tidak memulai panggilan.
function removeInstallBtn(b){
  const hadFocus=document.activeElement===b;
  b.remove();
  if(hadFocus)document.getElementById('homeTitle')?.focus({preventScroll:true});
}
addEventListener('beforeinstallprompt',(e)=>{
  e.preventDefault();deferredInstall=e;
  // Sudah jalan sebagai app terpasang: jangan tawarkan install lagi.
  // Manifest memakai display_override window-controls-overlay, jadi
  // app terpasang bisa jalan di mode itu (atau minimal-ui/fullscreen),
  // bukan hanya standalone: semua mode terpasang jangan ditawari lagi.
  if(matchMedia('(display-mode: standalone),(display-mode: window-controls-overlay),(display-mode: minimal-ui),(display-mode: fullscreen)').matches||navigator.standalone)return;
  if(document.querySelector('.install-btn'))return; // jangan dobel
  const b=document.createElement('button');
  b.type='button';b.className='install-btn';
  // Emoji dekoratif aria-hidden: SR cukup mendengar label install-nya.
  const installIcon=document.createElement('span');installIcon.setAttribute('aria-hidden','true');installIcon.textContent='📲';
  b.append(installIcon,' '+t('installAppLabel'));
  b.addEventListener('click',async()=>{
    // Tombol install hanya ada di beranda: ketukan yang terantre bisa
    // mendarat sesudah START + izin mic cepat (layar sudah Finding/
    // panggilan), dan prompt install muncul menutupi Cancel/kontrol
    // panggilan. Tahan prompt-nya sampai kembali ke beranda; event
    // sekali pakai ini jangan dikonsumsi ketukan yang salah layar.
    if(document.body.dataset.screen!=='home')return;
    if(!deferredInstall){removeInstallBtn(b);return;}
    const ev=deferredInstall;deferredInstall=null;removeInstallBtn(b);
    ev.prompt();await ev.userChoice; // event sekali pakai, apa pun hasilnya
  });
  document.querySelector('.consent').after(b);
});
addEventListener('appinstalled',()=>{
  deferredInstall=null;
  const b=document.querySelector('.install-btn');if(b)removeInstallBtn(b);
});


// --- Friend presence ----------------------------------------------------------
let presencePage=0,presenceChecked=null;
function checkPresence(){
  if(!socket||!socket.connected)return;
  const open=!document.getElementById('settingsModal').hidden||!document.getElementById('friendsModal').hidden;
  if(!open)return;
  const codes=friendList().map(f=>f.code); if(!codes.length)return;
  // Server memeriksa maks 20 kode per permintaan (batas anti-enumerasi kode
  // teman): daftar >20 dirotasi per halaman tiap cek, bukan dikirim utuh
  // lalu terpotong diam-diam sehingga teman ke-21+ tidak pernah hijau.
  const pages=Math.ceil(codes.length/20);
  presenceChecked=codes.slice((presencePage%pages)*20,(presencePage%pages)*20+20);
  presencePage=(presencePage+1)%pages;
  // Listener friends_online dipasang interval hookPresence 1,5 detik:
  // socket baru + Friends dibuka / balik ke tab sebelum tick itu,
  // permintaan terkirim tetapi jawabannya tidak ada yang mendengar,
  // titik hijau basi sampai cek berikutnya. Pasang dulu, baru emit.
  hookPresence();
  socket.emit('check_friends',{codes:presenceChecked});
}
setInterval(checkPresence,4000);
function hookPresence(){
  if(!socket||socket._presenceHooked)return; socket._presenceHooked=true;
  socket.on('friends_online',({online,checked}={})=>{
    // Payload rusak (online bukan array / payload kosong) tidak boleh
    // melempar di online.includes dan membekukan titik hijau apa adanya;
    // hanya kode teman berformat sah yang dihitung online/tercakup.
    if(!Array.isArray(online))return;
    const valid=c=>typeof c==='string'&&/^YAP-[A-Z0-9]{4}$/.test(c);
    online=online.filter(valid);
    // Pakai daftar dari server, bukan presenceChecked global: cek halaman
    // berikutnya (tiap 4 detik) bisa menimpanya sebelum jawaban halaman
    // lama tiba, sehingga titik halaman baru dimatikan oleh jawaban lama.
    const covered=Array.isArray(checked)?checked.filter(valid):presenceChecked;
    document.querySelectorAll('.presence-dot').forEach(d=>{
      // Jawaban hanya mencakup halaman yang dicek: titik teman di
      // halaman lain jangan dimatikan hanya karena tidak ikut terkirim.
      if(covered&&!covered.includes(d.dataset.code))return;
      const on=online.includes(d.dataset.code);
      const wasOn=d.classList.contains('online');
      d.classList.toggle('online',on);
      if(on&&!wasOn&&document.hidden&&!friendOnlineTitleAlert){friendOnlineTitleAlert={code:d.dataset.code,label:d.dataset.name||d.dataset.code};syncInviteTitle();try{navigator.vibrate?.([60,40,60]);}catch(_){}}
      else if(!on&&friendOnlineTitleAlert&&friendOnlineTitleAlert.code===d.dataset.code){friendOnlineTitleAlert=null;syncInviteTitle();}
      const lbl=(d.dataset.name||d.dataset.code)+': '+t(on?'online':'offline'); d.setAttribute('aria-label',lbl); d.title=lbl;
    });
  });
}
setInterval(hookPresence,1500);


// --- Connection quality indicator ---------------------------------------------
async function updateConnectionQuality(){
  const el=document.getElementById('qualityDot');
  if(!el)return;
  if(!pc||state!=='in-call'){el.hidden=true;return;}
  const currentPc=pc;
  try{
    const stats=await currentPc.getStats();let rtt=null;
    // Panggilan berakhir / berganti selagi getStats ditunggu: hasil pc lama
    // jangan ditampilkan lagi di layar selesai atau panggilan berikutnya.
    if(pc!==currentPc||state!=='in-call'){el.hidden=true;return;}
    stats.forEach(r=>{if(r.type==='candidate-pair'&&r.state==='succeeded'&&r.currentRoundTripTime!=null)rtt=r.currentRoundTripTime*1000;});
    el.hidden=false;
    el.className='quality-dot '+(rtt==null?'':rtt<150?'good':rtt<400?'ok':'bad');
    el.textContent=rtt==null?'…':Math.round(rtt)+' ms';
    el.dataset.rtt=rtt==null?'':String(Math.round(rtt));
    const pingLabel=(rtt==null?t('connectionUnknown'):t('connectionPing').replace('{ms}',Math.round(rtt)))+': '+t('callControls');
    el.title=pingLabel;
    el.setAttribute('aria-label',pingLabel);
  }catch{if(pc===currentPc)el.hidden=true;}
}
setInterval(updateConnectionQuality,3000);


// --- Call screen declutter: icebreakers fade after 45s or first chat ---------
function resetIcebreakers(){
  const el=document.getElementById('icebreakers');
  el.classList.remove('gone');
  clearTimeout(el._t);
  el._goneAt=Date.now()+45000;
  el._t=setTimeout(()=>{el._goneAt=0;el.classList.add('gone');},45000);
}
// Reset hanya saat match baru (handler 'matched'): interval berkala lama
// bisa memunculkan lagi pembuka yang sudah disembunyikan karena mengetik,
// dan waktu hilangnya bergantung tick acak sejak halaman dibuka.
document.getElementById('chatInput').addEventListener('input',(e)=>{
  // Event input terantre dari panggilan lama bisa mendarat sesudah
  // Skip + match baru: clearChat sudah mengosongkan field, jadi event
  // tanpa isi itu bukan ketikan di panggilan ini — jangan sembunyikan
  // icebreaker panggilan baru yang belum disentuh. Ketikan pertama
  // yang asli selalu membuat field berisi.
  if(!e.currentTarget.value)return;
  const el=document.getElementById('icebreakers');
  clearTimeout(el._t);el._goneAt=0;
  el.classList.add('gone');
});

// Hero accent: last word orange in every language
(function accentTitle(){
  const h=document.querySelector('h1'); if(!h) return;
  const paint=()=>{ if(h.querySelector('.accent'))return;
    const parts=h.innerHTML.split('<br>');
    const last=parts[parts.length-1].trim();
    const words=last.split(/\s+/);
    // Baris terakhir satu kata (JA/KO/RU/ZH/TH/TL/PL/SW/UK) tetap kata
    // terakhirnya: syarat >1 kata membuat bahasa itu kehilangan aksen
    // oranye sama sekali, padahal aturan judulnya kata terakhir oranye
    // di semua bahasa.
    if(words.length>=1&&words[0]){words[words.length-1]='<span class="accent">'+words[words.length-1]+'</span>';parts[parts.length-1]=words.join(' ');h.innerHTML=parts.join('<br>');}
  };
  paint(); new MutationObserver(paint).observe(h,{childList:true});
})();

// Finding title: second line orange
(function findingAccent(){
  const h=document.querySelector('#screen-finding .status-title'); if(!h)return;
  const paint=()=>{ if(h.querySelector('.accent'))return;
    const words=h.textContent.trim().split(/\s+/);
    if(words.length>1)h.innerHTML=words[0]+'<br /><span class="accent">'+words.slice(1).join(' ')+'</span>';
    // Judul Finding satu kata (JA/ZH/TH/TL) tetap beraksen oranye utuh,
    // bukan polos tanpa aksen seperti bahasa dua kata (pola hero di atas).
    else if(words.length===1&&words[0])h.innerHTML='<span class="accent">'+words[0]+'</span>';
  };
  paint(); new MutationObserver(paint).observe(h,{childList:true});
})();

function openFriendsModal(){
  renderFriends(); setTimeout(checkPresence,300);
  document.getElementById('myCode2').textContent = myFriendCode();
  openOverlay(document.getElementById('friendsModal'));
  if (!socket) { try { connectSocket(); } catch (_) {} }
}
document.getElementById('btnFriendsHome')?.addEventListener('click',()=>{
  // Tombol Friends ini hanya ada di beranda: ketukan yang terantre bisa
  // mendarat sesudah START + izin mic cepat (layar sudah Finding/
  // panggilan), dan modal Friends terbuka menutupi Cancel/kontrol
  // panggilan dengan latar inert. Hanya sah selagi beranda memang
  // tampil (pola penjaga tombol minat/Install); jalur menu drawer dan
  // hash #friends memanggil openFriendsModal() langsung, jadi Friends
  // dari menu tetap bisa dibuka dari layar mana pun seperti sebelumnya.
  if (document.body.dataset.screen !== 'home') return;
  openFriendsModal();
});
document.getElementById('copyCode2')?.addEventListener('click', (e) => {
  // Sama seperti Copy di Pengaturan: hanya sah selagi modal Friends
  // memang terbuka, jangan menimpa clipboard di tengah panggilan.
  if (e.currentTarget.closest('.modal-backdrop')?.hidden) return;
  copyText(e.currentTarget, myFriendCode(), document.getElementById('myCode2'));
});
document.getElementById('shareCode')?.addEventListener('click', async (e) => {
  // Share invite hanya ada di modal Friends: ketukan yang terantre bisa
  // mendarat sesudah modal ditutup lalu START/panggilan jalan, dan share
  // sheet (atau fallback salin link) muncul menutupi kontrol panggilan /
  // menimpa clipboard. Hanya sah selagi modal Friends memang terbuka
  // (pola penjaga Kirim feedback/chip minat).
  if (document.getElementById('friendsModal')?.hidden) return;
  // Penjaga shareInFlight yang sama dengan Share YAP (lihat di sana):
  // ketukan kedua selagi sheet terbuka jangan jatuh ke salin link.
  if (shareInFlight) return;
  shareInFlight = true;
  try {
    // Sama seperti Share YAP: bawa bahasa UI pengirim agar penerima
    // undangan mendarat di bahasa teks undangannya; ?add= dibersihkan
    // dari address bar penerima, ?lang= tetap untuk kunjungannya.
    const url = location.origin + '/?add=' + myFriendCode() + '&lang=' + prefs().language;
    // Sama seperti Share YAP: batal share (AbortError) diam saja, tetapi
    // share gagal lain jangan ditelan diam-diam — jatuh ke salin link
    // dengan umpan balik di tombol, bukan tombol yang terasa mati.
    // Penerima undangan sering hanya melihat text+url: kode saja tidak
    // memberi tahu YAP itu gratis, anonim, tanpa akun/kamera/rekaman,
    // dan 18+. Kode tetap di depan, lalu pageTitle/metaDescription
    // yang sudah 25 bahasa.
    const text = `${t('addMeOnYap').replace('{code}', myFriendCode())} — ${t('metaDescription')}`;
    if (navigator.share) {
      try { await navigator.share({ title: t('pageTitle'), text, url }); return; }
      catch (err) { if (err && err.name === 'AbortError') return; }
    }
    // Fallback salin jangan hanya URL undangan: kode + teks informatif
    // ikut tersalin agar tempelan tetap menjelaskan YAP.
    copyText(e.currentTarget, `${text} ${url}`, document.getElementById('myCode2'));
  } finally { shareInFlight = false; }
});
document.getElementById('btnAddFriend2')?.addEventListener('click', () => addFriendByInput(document.getElementById('friendCodeInput2')));
document.getElementById('friendCodeInput2')?.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) addFriendByInput(e.currentTarget); });
const addParams = new URLSearchParams(location.search);
const addParam = addParams.get('add');
if (addParam && /^YAP-[A-Z0-9]{4}$/i.test(addParam)) saveFriend(addParam.toUpperCase());
if (addParams.has('add')) {
  // Kode teman jangan nyangkut di address bar/history: reload URL yang sama
  // akan menambah ulang teman yang sudah dihapus, dan kodenya terlihat di
  // screenshot/riwayat. Bersihkan param-nya saja, lang/theme/hash tetap.
  addParams.delete('add');
  const qs = addParams.toString();
  try { history.replaceState(history.state, '', location.pathname + (qs ? '?' + qs : '') + location.hash); } catch (_) {}
}
if (location.hash === '#friends') openFriendsModal();

// --- Feedback to Telegram ---------------------------------------------------
let feedbackSeq=0;
function openFeedbackModal(){
  feedbackSeq++; // buka ulang = sesi form baru; hasil kirim lama jangan menyentuhnya
  // Sesi baru mulai dengan tombol aktif: kiriman sesi lama yang masih
  // berjalan tidak lagi mengendalikan tombol ini (lihat akhir handler kirim).
  const sendBtn=document.getElementById('btnSendFeedback'); if(sendBtn)sendBtn.disabled=false;
  openOverlay(document.getElementById('feedbackModal'));
  const fbSt=document.getElementById('feedbackStatus'); fbSt.textContent=''; delete fbSt.dataset.statusKey;
  // Kelas hasil sesi lama (is-ok/is-bad/is-busy) juga harus lepas:
  // teksnya saja yang dikosongkan menyisakan kotak berwarna kosong
  // berpadding di form sesi baru, seolah ada status tanpa kata.
  fbSt.className='prefs-note';
  // Fokus terjadwal 50ms bisa tertunda semenit di tab latar: kalau modal
  // sudah ditutup / sesi form berganti saat timer akhirnya jalan, fokus
  // jangan dicuri ke textarea tersembunyi (keyboard HP nongol / fokus
  // hilang di tengah layar lain). Pola penjaga basi announceStatus.
  const seq=feedbackSeq, queuedAt=Date.now();
  setTimeout(()=>{ if(seq===feedbackSeq && Date.now()-queuedAt<2000 && !document.getElementById('feedbackModal')?.hidden) document.getElementById('feedbackText')?.focus(); },50);
}
document.getElementById('btnFeedback')?.addEventListener('click',()=>{
  // Tombol Feedback ini hanya ada di footer beranda (footer disembunyikan
  // di layar lain): ketukan yang terantre bisa mendarat sesudah START +
  // izin mic cepat (layar sudah Finding/panggilan), dan modal feedback
  // terbuka menutupi Cancel/kontrol panggilan + fokus pindah ke textarea.
  // Hanya sah selagi beranda memang tampil (pola penjaga Friends beranda);
  // jalur menu drawer dan hash #feedback memanggil openFeedbackModal()
  // langsung, jadi Feedback dari menu tetap bisa dibuka dari layar mana
  // pun seperti sebelumnya.
  if (document.body.dataset.screen !== 'home') return;
  openFeedbackModal();
});
document.querySelectorAll('#feedbackCats .chip').forEach(c=>c.addEventListener('click',()=>{
  // Chip kategori hanya ada di modal feedback: ketukan yang terantre bisa
  // mendarat sesudah modal ditutup (pengguna batal mengirim, lalu START/
  // panggilan jalan) dan kategori berubah diam-diam, jadi feedback
  // berikutnya terkirim dengan kategori yang tidak dipilih untuknya.
  // Chip hanya sah selagi modal feedback memang terbuka (pola penjaga
  // Kirim feedback/chip minat).
  if(document.getElementById('feedbackModal')?.hidden) return;
  document.querySelectorAll('#feedbackCats .chip').forEach(x=>{x.classList.remove('on');x.setAttribute('aria-pressed','false');});
  c.classList.add('on'); c.setAttribute('aria-pressed','true');
}));
document.getElementById('btnSendFeedback')?.addEventListener('click',async()=>{
  // Ketukan Kirim yang terantre bisa mendarat sesudah modal feedback
  // ditutup (pengguna batal mengirim, lalu START/panggilan jalan):
  // tanpa penjaga ini draf yang batal itu tetap terkirim diam-diam,
  // dan bila draf kosong box.focus() mencuri fokus di tengah panggilan.
  // Kirim hanya sah selagi modal feedback memang terbuka (pola penjaga
  // alasan report/Tes mic/chip minat).
  if(document.getElementById('feedbackModal')?.hidden) return;
  const btn=document.getElementById('btnSendFeedback');
  const box=document.getElementById('feedbackText');
  const text=box.value.trim();
  const status=document.getElementById('feedbackStatus');
  const setStatus=(key,kind)=>{status.dataset.statusKey=key;status.textContent=t(key);status.className='prefs-note'+(kind?' is-'+kind:'');};
  if(!text){setStatus('feedbackWriteFirst','bad');box.setAttribute('aria-invalid','true');
    box.classList.remove('fb-bad');void box.offsetWidth;box.classList.add('fb-bad');box.focus();return;}
  box.removeAttribute('aria-invalid');box.classList.remove('fb-bad');
  // Tombol Kirim menonaktifkan dirinya selagi mengirim: bila sedang
  // fokus (keyboard/pembaca layar), disabled menjatuhkan fokus ke body
  // di belakang modal dan mengaktifkannya lagi tidak mengembalikannya
  // (pola Add as friend). Ingat fokusnya untuk dipulihkan di akhir,
  // hanya bila fokus memang masih hilang — pengguna yang pindah ke
  // textarea/tombol tutup selagi kiriman berjalan jangan dicuri.
  const hadFocus=document.activeElement===btn;
  btn.disabled=true; setStatus('feedbackSending','busy');
  const seq=feedbackSeq;
  try{
    // fetch polos tidak punya timeout: server yang macet di tengah jalan
    // membuat status "Mengirim…" + tombol terkunci selamanya tanpa jalan
    // keluar selain tutup-buka form. Pakai fetchTimeout yang sudah ada
    // (15 detik, lebih longgar dari terjemahan karena ini kiriman sekali
    // jalan): lewat itu masuk jalur gagal yang sama — draf tetap ada,
    // tombol aktif lagi, pengguna bisa coba kirim ulang.
    const r=await fetchTimeout('/feedback',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({category:document.querySelector('#feedbackCats .chip.on')?.dataset.cat,lang:uiLang(),text})},15000);
    const j=await r.json().catch(()=>({}));
    // Kiriman bisa selesai setelah modal ditutup+dibuka lagi dan draf baru
    // diketik: hasil lama jangan menghapus draf itu atau menimpa statusnya.
    // Draf yang diedit selagi kiriman berjalan juga jangan ikut terhapus.
    if(seq===feedbackSeq){
      if(j.ok){setStatus('feedbackSent','ok');if(box.value.trim()===text)box.value='';}
      else setStatus(j.reason==='rate'?'rateLimited':'feedbackFailed','bad');
    }
  }catch{if(seq===feedbackSeq)setStatus('feedbackFailed','bad');}
  // Hanya kiriman sesi ini yang boleh mengaktifkan lagi tombolnya:
  // kiriman lama yang selesai belakangan jangan membuka tombol selagi
  // kiriman sesi baru masih berjalan (dobel kirim).
  if(seq===feedbackSeq){btn.disabled=false;
    if(hadFocus&&document.activeElement===document.body&&!document.getElementById('feedbackModal')?.hidden)btn.focus({preventScroll:true});}
});
// Mulai mengetik = draf baru: status hasil sebelumnya ("terkirim"/
// "gagal"/"tulis dulu") jangan tetap nempel seolah menggambarkan draf
// ini. Status "mengirim…" yang masih berjalan dipertahankan — kiriman
// itu memang masih jalan selagi draf berikutnya diketik.
document.getElementById('feedbackText')?.addEventListener('input',(e)=>{e.target.classList.remove('fb-bad');e.target.removeAttribute('aria-invalid');const st=document.getElementById('feedbackStatus');if(st&&!st.classList.contains('is-busy')){st.textContent='';delete st.dataset.statusKey;st.className='prefs-note';}});
if (location.hash === '#feedback') openFeedbackModal();
if (location.hash === '#feedback') openOverlay(document.getElementById('feedbackModal'));

// Aggregate, anonymous stats beacon (no identity sent; see /about).
try{ const seen=store.get('yap-visited'); statsEvent('visit'); if(seen) statsEvent('returning'); store.set('yap-visited','1'); }catch(_){}

// Menu drawer items: close drawer, then run the existing action.
document.querySelectorAll('[data-menu]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const k = btn.dataset.menu;
    const drawer = document.getElementById('settingsModal');
    // Ketukan item menu yang terantre bisa mendarat sesudah drawer
    // ditutup (ketukan pertama sudah memindahkannya) lalu START cepat
    // jalan: tanpa penjaga ini modal tujuan (Friends/Feedback/Privacy/
    // Terms/minat) terbuka lagi menutupi Finding/panggilan, atau Share
    // sheet muncul di tengah panggilan. Item menu hanya sah selagi
    // drawer memang masih terbuka (pola penjaga alasan report/Tes mic).
    if (drawer.hidden) return;
    // Pindah ke modal lain: entri history drawer dipakai ulang (replaceState)
    // supaya satu tombol kembali tetap cukup untuk menutup modal tujuan.
    const toModal = ['friends', 'interests', 'feedback', 'privacy', 'terms'].includes(k);
    if (toModal) { overlayTransfer = true; drawer.hidden = true; }
    else closeOverlay(drawer);
    if (k === 'start') document.getElementById('btnStart')?.focus();
    else if (k === 'friends') openFriendsModal();
    else if (k === 'interests') openOverlay(document.getElementById('interestsModal'));
    // Scroll FAQ dari menu jangan memaksa smooth: behavior eksplisit di
    // JS menimpa scroll-behavior:auto dari media reduced-motion/update
    // lambat di CSS, jadi pengguna yang meminta gerak dikurangi tetap
    // digulirkan animasi — dua jalur scroll lain (logo pulang, banner
    // error teman) sudah mengecek reduced-motion, jalur ini belum.
    else if (k === 'faq') document.getElementById('faq')?.scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    else if (k === 'feedback') openFeedbackModal();
    else if (k === 'share') shareYAP(document.getElementById('btnShare'));
    else if (k === 'privacy') openOverlay(document.getElementById('privacyModal'));
    else if (k === 'terms') openOverlay(document.getElementById('termsModal'));
    if (overlayTransfer) { // tujuan gagal terbuka: konsumsi entri drawer
      overlayTransfer = false;
      syncOverlayInert();
      const i = overlayStack.lastIndexOf('settingsModal');
      if (i >= 0) overlayStack.splice(i, 1);
      try { overlaySuppressPop = true; history.back(); } catch (_) { overlaySuppressPop = false; }
    }
  });
});
