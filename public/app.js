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
    pageTitle: "YAP — Talk to a Stranger | Free Anonymous Random Voice Chat",
    metaDescription: "Talk to a random stranger by voice — free, anonymous, 18+. No account, profile, camera, recording, or download. 25 languages, live translated captions.",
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
    tip2: "Tip: captions translate your partner live — tap CC in call.",
    tip3: "Tip: chat auto-translates when languages differ.",
    tip4: "Tip: talk 1 minute to add someone as a friend.",
    tip5: "Tip: 🎲 Topic breaks the ice when it gets quiet.",
    ccHint: "🎙 Live captions on — translations appear here",
    online: 'online', offline: 'offline', eyebrow: 'Two strangers. One voice. No identity.',
    title: 'TALK TO<br />A <span class="accent">STRANGER.</span>',
    sub: 'Open the site. Find a stranger. Start talking.<br />No account. No profile. No recording.',
    heroTrust: 'Free. Anonymous. No camera. No download. 18+ only. Just your voice.',
    captionTitle: "Different country. Different language. <span class=\"accent\">Same conversation.</span>",
    captionSub: "Live captions translate your partner as they speak — talk in your language, read them in yours.",
    footerAnonLink: "Anonymous voice chat with strangers", footerHowLink: "How YAP, privacy & safety work",
    menuHowTitle: "How YAP <span class=\"accent\">works</span>", menuSafetyTitle: "Anonymous, with <span class=\"accent\">your hand on the exit.</span>",
    howStep1Title: "1. Open YAP", howStep1Desc: "No sign-up, email, phone number, or profile. Free, right in your browser — nothing to download.", howStep2Title: "2. Press Start Talking", howStep2Desc: "Allow your microphone. We match you with a stranger who is online now — first by language, region, and shared interests, then wider so you are not waiting forever.", howStep3Title: "3. Just talk", howStep3Desc: "Voice first, with optional chat, reactions, and live translated captions. Skip, end, or report anytime. Headphones help avoid echo. A quiet spot helps your voice come through clearly. Background voices and sounds can give away more than you mean to share. Mute gives you a moment to think before you decide.",
    howDiff: "Why YAP is different: no followers, no likes, no profile to perform for. Two strangers, one voice, no identity — and basic calls stay free, never token-gated. <a href=\"/about\">Read how YAP, privacy, and safety work</a>.", howOmegle: "Looking for an Omegle alternative built for voice instead of video? YAP is <a href=\"/anonymous-voice-chat\">anonymous random voice chat</a>: talk to strangers worldwide without a profile, camera, or sign-up.", howHonest: "Honestly: calls are not recorded and chat is not stored, but no website is traceless. Hosting, network, and TURN providers can process IP and connection metadata, and a direct peer-to-peer call can expose your IP to the other device.",
    safety1Title: "Leave in one tap", safety1Desc: "To report someone, tap Report before Skip or End — reporting ends the call too. Skip or end any call instantly, no explanation needed. Report anyone rude or inappropriate; repeat offenders get limited. If someone seems under 18, leave and report them. If you ever feel genuinely threatened, contact your local authorities. If a call feels off, trust that feeling and leave — you don't need proof.", safety2Title: "Keep the anonymity yours", safety2Desc: "Never share your real name, address, city or neighbourhood, school, workplace, social accounts, passwords, or money details with a stranger. Never send money or share verification codes. If someone pushes you to move to another app, leave — that's a warning sign. Don't arrange to meet someone from here in person. Don't click links a stranger sends you. Keep your phone number and email to yourself too.", safety3Title: "Voice only, 18+ only", safety3Desc: "No camera, no recording, and in-call chat is not stored. YAP is for adults only, so stay careful even when a conversation feels friendly. We can't verify anyone's age. A stranger could still record with another device, so don't say anything you wouldn't want kept. Don't read out sentences or numbers just because a stranger asks — a short clip of your voice can be copied. <a href=\"/about\">Read the honest privacy and safety details</a>.",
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
    micError: 'Microphone access is needed to talk. Please allow it and try again. If you blocked it before, turn the mic on in your browser site settings, then reload.',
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
    faq1a: "Yes. Basic calls are free — no card, no payment — and will never require holding any token.",
    faq2q: "Do I need an account?",
    faq2a: "No. No sign-up, no email, no phone number, no profile, no download. Open the site and start talking.",
    faq3q: "Are calls recorded?",
    faq3a: "No. Calls are not recorded, chat is not stored, and there is no call history. Session data lives only in server memory while you are connected.",
    faq4q: "What does the other person see?",
    faq4a: "Only the country flag, language, and interests you picked in Settings — never your name or exact location. If you talk for over a minute, your optional friend code is shared so you can add each other. Like any website, hosting and network providers can process IP addresses and connection metadata; our Privacy Policy explains this honestly.",
    faq5q: "Who will I be matched with?",
    faq5a: "A random stranger who is online right now. We first look for your language, region, and shared interests, then widen the search so you are not waiting forever.",
    faq6q: "What if someone is rude or inappropriate?",
    faq6a: "Tap Skip or End Call to leave instantly, or Report them — repeat offenders get limited. YAP is for adults (18+) only, and you should never share personal information. Never send money.",
    footerAbout: "YAP is a free anonymous voice chat with real strangers. No account, no profile, no camera, no recording. Just talk.",
    shareYAP: "Share YAP", shareInvite: "Share invite", shareTitle: "YAP — Talk to a Stranger", shareText: "Two strangers. One voice. No identity. Just talk.", addMeOnYap: "Add me on YAP: {code}", aboutLink: "About YAP", termsOfUse: "Terms of Use",
    pickNote: "We will try to match you with strangers who like the same things. Pick up to five.",
    dark: "🌙 Dark", light: "☀️ Light", soundOn: "🔔 On", soundOnLabel: "On", soundOff: "🔕 Off", soundOffLabel: "Off",
    yourCode: "Your code:", copy: "Copy", copiedMsg: "Copied", copyFailedMsg: "Copy failed", add: "Add",
    friendCodePlaceholder: "Friend code, e.g. YAP-8K2P",
    friendsNote: "Talk with someone for over a minute and you can add each other as friends, then call back whenever they have YAP open. Your code and friend list stay in this browser only.",
    reportTitle: "Report this stranger?",
    reportBody: "The call will end. We don't store recordings or transcripts — your report only helps us limit repeat abuse.",
    reasonHarassment: "Harassment / abuse", reasonSpam: "Spam / scam",
    reasonSexual: "Unwanted sexual content", reasonOther: "Something else",
    keepTalking: "Keep talking",
    privacyTitle: "Privacy, honestly",
    privacyP1: "YAP does not ask for your name, email, phone number, or profile. Calls are not recorded, in-call chat is not stored, and there is no call history. Session data exists only in server memory while you are connected and is deleted when the call ends.",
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
    pageTitle: "YAP — Ngobrol dengan Orang Asing | Chat Suara Acak Anonim Gratis",
    metaDescription: "Ngobrol suara dengan orang asing acak — gratis, anonim, 18+. Tanpa akun, profil, kamera, rekaman, atau unduhan. 25 bahasa, caption terjemahan langsung.",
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
    tip2: "Tips: caption menerjemahkan lawanmu langsung — ketuk CC saat teleponan.",
    tip3: "Tips: chat otomatis diterjemahkan kalau bahasanya beda.",
    tip4: "Tips: ngobrol 1 menit untuk menambahkan seseorang jadi teman.",
    tip5: "Tips: 🎲 Topik mencairkan suasana kalau mulai sepi.",
    ccHint: "🎙 Caption terjemahan aktif — hasil terjemahan muncul di sini",
    online: 'online', offline: 'offline', eyebrow: 'Dua orang asing. Satu suara. Tanpa identitas.',
    title: 'NGOBROL DENGAN<br />ORANG ASING.',
    sub: 'Buka situsnya. Temukan orang asing. Mulai ngobrol.<br />Tanpa akun. Tanpa profil. Tanpa rekaman.',
    heroTrust: 'Gratis. Anonim. Tanpa kamera. Tanpa unduh. Khusus 18+. Cukup suaramu.',
    captionTitle: "Negara berbeda. Bahasa berbeda. <span class=\"accent\">Obrolan yang sama.</span>",
    captionSub: "Caption langsung menerjemahkan lawan bicaramu saat ia berbicara — ngobrol pakai bahasamu, baca dalam bahasamu.",
    footerAnonLink: "Chat suara anonim dengan orang asing", footerHowLink: "Cara kerja YAP, privasi & keamanan",
    menuHowTitle: "Bagaimana YAP <span class=\"accent\">bekerja</span>", menuSafetyTitle: "Anonim, dengan <span class=\"accent\">tanganmu di pintu keluar.</span>",
    howStep1Title: "1. Buka YAP", howStep1Desc: "Tanpa daftar, email, nomor HP, atau profil. Gratis, langsung di browser — tanpa unduhan.", howStep2Title: "2. Tekan Mulai Ngobrol", howStep2Desc: "Izinkan mikrofonmu. Kami mencarikan orang asing yang sedang online — pertama berdasarkan bahasa, wilayah, dan minat yang sama, lalu lebih luas agar kamu tidak menunggu selamanya.", howStep3Title: "3. Langsung ngobrol", howStep3Desc: "Utama suara, dengan chat opsional, reaksi, dan caption terjemahan langsung. Lewati, akhiri, atau laporkan kapan saja. Headset membantu menghindari gema. Tempat yang tenang membuat suaramu terdengar lebih jelas. Suara orang dan bunyi di sekitarmu bisa membocorkan lebih dari yang ingin kamu bagikan. Bisukan memberi waktu sejenak untuk berpikir sebelum memutuskan.",
    howDiff: "Kenapa YAP berbeda: tanpa pengikut, tanpa suka, tanpa profil untuk tampil. Dua orang asing, satu suara, tanpa identitas — dan panggilan dasar tetap gratis, tidak pernah dikunci token. <a href=\"/about\">Baca cara kerja YAP, privasi, dan keamanan</a>.", howOmegle: "Mencari alternatif Omegle yang dibuat untuk suara, bukan video? YAP adalah <a href=\"/anonymous-voice-chat\">chat suara acak anonim</a>: ngobrol dengan orang asing di seluruh dunia tanpa profil, kamera, atau daftar.", howHonest: "Jujur saja: panggilan tidak direkam dan chat tidak disimpan, tetapi tidak ada situs yang tanpa jejak. Penyedia hosting, jaringan, dan TURN dapat memproses IP dan metadata koneksi, dan panggilan peer-to-peer langsung dapat mengekspos IP-mu ke perangkat lawan.",
    safety1Title: "Keluar sekali ketuk", safety1Desc: "Untuk melaporkan seseorang, ketuk Lapor sebelum Lewati atau Akhiri — melaporkan juga mengakhiri panggilan. Lewati atau akhiri panggilan apa pun seketika, tanpa perlu penjelasan. Laporkan siapa pun yang kasar atau tidak pantas; pelanggar berulang dibatasi. Jika seseorang tampak di bawah 18 tahun, keluar dan laporkan. Kalau kamu merasa benar-benar terancam, hubungi pihak berwenang setempat. Kalau panggilan terasa janggal, percaya instingmu dan keluar — kamu tidak butuh bukti.", safety2Title: "Jaga anonimitasmu tetap milikmu", safety2Desc: "Jangan pernah membagikan nama asli, alamat, kota atau lingkungan tempat tinggalmu, sekolah, tempat kerja, akun sosial, kata sandi, atau detail uangmu ke orang asing. Jangan pernah mengirim uang atau membagikan kode verifikasi. Kalau seseorang memaksamu pindah ke aplikasi lain, keluar — itu tanda bahaya. Jangan janjian bertemu langsung dengan orang dari sini. Jangan klik tautan yang dikirim orang asing. Simpan juga nomor HP dan emailmu untuk dirimu sendiri.", safety3Title: "Hanya suara, khusus 18+", safety3Desc: "Tanpa kamera, tanpa rekaman, dan chat saat teleponan tidak disimpan. YAP khusus dewasa, jadi tetap hati-hati meski obrolan terasa ramah. Kami tidak bisa memverifikasi umur siapa pun. Orang asing tetap bisa merekam dengan perangkat lain, jadi jangan ucapkan hal yang tidak ingin kamu simpan. Jangan membacakan kalimat atau angka hanya karena diminta orang asing — potongan singkat suaramu bisa ditiru. <a href=\"/about\">Baca detail privasi dan keamanan yang jujur</a>.",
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
    micError: 'Akses mikrofon diperlukan untuk ngobrol. Izinkan lalu coba lagi. Kalau sebelumnya kamu blokir, nyalakan mic di pengaturan situs browser lalu muat ulang halaman.',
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
    faq1a: "Ya. Panggilan dasar gratis — tanpa kartu, tanpa bayar — dan tidak akan pernah mewajibkan memegang token apa pun.",
    faq2q: "Apakah perlu akun?",
    faq2a: "Tidak. Tanpa daftar, tanpa email, tanpa nomor HP, tanpa profil, tanpa unduhan. Buka situsnya dan mulai ngobrol.",
    faq3q: "Apakah panggilan direkam?",
    faq3a: "Tidak. Panggilan tidak direkam, chat tidak disimpan, dan tidak ada riwayat panggilan. Data sesi hanya ada di memori server selama kamu terhubung.",
    faq4q: "Apa yang dilihat lawan bicara?",
    faq4a: "Hanya bendera negara, bahasa, dan minat yang kamu pilih di Pengaturan — tidak pernah nama atau lokasi persismu. Kalau ngobrol lebih dari semenit, kode teman opsionalmu dibagikan supaya bisa saling menambahkan. Seperti situs apa pun, penyedia hosting dan jaringan dapat memproses alamat IP dan metadata koneksi; Kebijakan Privasi kami menjelaskannya dengan jujur.",
    faq5q: "Saya akan dipasangkan dengan siapa?",
    faq5a: "Orang asing acak yang sedang online sekarang. Kami cari dulu bahasa, wilayah, dan minat yang sama, lalu memperluas pencarian supaya kamu tidak menunggu selamanya.",
    faq6q: "Kalau ada yang kasar atau tidak pantas?",
    faq6a: "Ketuk Lewati atau Akhiri untuk pergi seketika, atau Laporkan — pelanggar berulang akan dibatasi. YAP hanya untuk dewasa (18+), dan jangan pernah bagikan informasi pribadi. Jangan pernah kirim uang.",
    footerAbout: "YAP adalah obrolan suara anonim gratis dengan orang asing sungguhan. Tanpa akun, tanpa profil, tanpa kamera, tanpa rekaman. Ngobrol aja.",
    shareYAP: "Bagikan YAP", shareInvite: "Bagikan undangan", shareTitle: "YAP — Ngobrol dengan Orang Asing", shareText: "Dua orang asing. Satu suara. Tanpa identitas. Langsung ngobrol.", addMeOnYap: "Tambahkan aku di YAP: {code}", aboutLink: "Tentang YAP", termsOfUse: "Ketentuan Penggunaan",
    pickNote: "Kami akan mencarikan orang asing yang suka hal yang sama denganmu. Pilih sampai lima.",
    dark: "🌙 Gelap", light: "☀️ Terang", soundOn: "🔔 Nyala", soundOnLabel: "Nyala", soundOff: "🔕 Mati", soundOffLabel: "Mati",
    yourCode: "Kodemu:", copy: "Salin", copiedMsg: "Tersalin", copyFailedMsg: "Gagal menyalin", add: "Tambah",
    friendCodePlaceholder: "Kode teman, mis. YAP-8K2P",
    friendsNote: "Ngobrol dengan seseorang lebih dari semenit dan kalian bisa saling menambahkan sebagai teman, lalu telepon balik kapan pun dia membuka YAP. Kodemu dan daftar temanmu hanya tersimpan di browser ini.",
    reportTitle: "Laporkan orang asing ini?",
    reportBody: "Panggilan akan berakhir. Kami tidak menyimpan rekaman atau transkrip — laporanmu hanya membantu kami membatasi pelanggaran berulang.",
    reasonHarassment: "Pelecehan / kekerasan", reasonSpam: "Spam / penipuan",
    reasonSexual: "Konten seksual yang tidak diinginkan", reasonOther: "Lainnya",
    keepTalking: "Lanjut ngobrol",
    privacyTitle: "Privasi, dengan jujur",
    privacyP1: "YAP tidak meminta nama, email, nomor HP, atau profilmu. Panggilan tidak direkam, chat selama panggilan tidak disimpan, dan tidak ada riwayat panggilan. Data sesi hanya ada di memori server selama kamu terhubung dan dihapus saat panggilan berakhir.",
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
    metaDescription: "知らない人と音声で話そう。無料で匿名。アカウントもプロフィールもカメラも録音もダウンロードもなし。25言語、リアルタイム翻訳字幕付き。18+.",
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
    tip2: "ヒント：字幕が相手の言葉をリアルタイム翻訳します — 通話中にCCをタップ。",
    tip3: "ヒント：言語が違うとチャットが自動翻訳されます。",
    tip4: "ヒント：1分話すと友だちに追加できます。",
    tip5: "ヒント：🎲 トピックで沈黙を破れます。",
    ccHint: "🎙 ライブ字幕オン — 翻訳はここに表示されます",
 privacyP4: "自動翻訳とライブ字幕は任意の補助機能です：チャットと字幕のテキストが翻訳サービスに送信される場合があり、ブラウザの音声認識で字幕が作られる場合があります。CCボタンでいつでも字幕をオフにできます。文字起こしは保存しません。",
    online: 'オンライン', offline: 'オフライン', eyebrow: '二人の他人。一つの声。身元なし。',
    title: '知らない人と<br />話そう。',
    sub: 'サイトを開いて、相手を見つけて、話し始めよう。<br />アカウントなし。プロフィールなし。録音なし。',
    heroTrust: '無料。匿名。カメラなし。ダウンロードなし。18歳以上のみ。声だけ。',
    captionTitle: "国が違っても。言葉が違っても。 <span class=\"accent\">会話はひとつ。</span>",
    captionSub: "ライブ字幕が相手の話をその場で翻訳 — 自分の言葉で話して、自分の言葉で読めます。",
    footerAnonLink: "知らない人との匿名ボイスチャット", footerHowLink: "YAP・プライバシー・安全の仕組み",
    menuHowTitle: "YAPの<span class=\"accent\">仕組み</span>", menuSafetyTitle: "匿名で、<span class=\"accent\">いつでも退出できます。</span>",
    howStep1Title: "1. YAPを開く", howStep1Desc: "登録、メール、電話番号、プロフィールは不要です。 無料で、ブラウザですぐ使えます。ダウンロード不要です。", howStep2Title: "2. 「話し始める」を押す", howStep2Desc: "マイクを許可してください。今オンラインの見知らぬ人とマッチングします — まず言語・地域・共通の興味、次に範囲を広げて長く待たせません。", howStep3Title: "3. あとは話すだけ", howStep3Desc: "音声が中心で、任意のチャット、リアクション、ライブ翻訳字幕付き。いつでもスキップ、終了、報告できます。 ヘッドホンを使うとエコーを防げます。 静かな場所だと声がはっきり届きます。周りの人の声や音から、共有するつもりのないことまで伝わることがあります。 ミュートすれば、決める前に少し考える時間ができます。",
    howDiff: "YAPが違う理由：フォロワーも、いいねも、見せるためのプロフィールもありません。見知らぬ二人、一つの声、身元なし — 基本通話は無料で、トークンで制限されません。<a href=\"/about\">YAP・プライバシー・安全の仕組みを読む</a>。", howOmegle: "動画ではなく音声のために作られたOmegleの代替を探していますか？YAPは<a href=\"/anonymous-voice-chat\">匿名ランダム音声チャット</a>です。プロフィール、カメラ、登録なしで世界中の見知らぬ人と話せます。", howHonest: "正直に言うと、通話は録音されずチャットも保存されませんが、痕跡ゼロのウェブサイトはありません。ホスティング、ネットワーク、TURN提供者はIPや接続メタデータを処理でき、直接のピアツーピア通話では相手の端末にIPが見える場合があります。",
    safety1Title: "ワンタップで退出", safety1Desc: "報告する場合は、スキップや終了の前に「報告」をタップしてください。報告すると通話も終了します。 説明不要で、通話をすぐにスキップまたは終了できます。失礼・不適切な相手は報告してください。繰り返す人は制限されます。相手が18歳未満に見えたら、退出して報告してください。本当に身の危険を感じたら、地元の当局に連絡してください。通話に違和感を覚えたら、その感覚を信じて退出してください。証拠は必要ありません。", safety2Title: "匿名性は自分のものに", safety2Desc: "本名、住所、住んでいる市や地域、学校、職場、SNSアカウント、パスワード、お金の詳細を見知らぬ人に決して共有しないでください。 お金を送ったり、認証コードを共有したりしないでください。別のアプリへ移るよう迫られたら、退出してください。それは危険信号です。 ここで知り合った人と直接会う約束をしないでください。見知らぬ人が送るリンクをクリックしないでください。 電話番号とメールアドレスも自分だけのものにしてください。", safety3Title: "音声のみ、18歳以上のみ", safety3Desc: "カメラなし、録音なし、通話中チャットは保存されません。YAPは大人専用です。会話が親しげでも注意してください。年齢を確認することはできません。相手が別の機器で録音する可能性はあります。残ってほしくないことは言わないでください。 見知らぬ人に頼まれたからといって、文章や数字を読み上げないでください。短い音声でも声を真似されることがあります。 <a href=\"/about\">正直なプライバシーと安全の詳細を読む</a>。",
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
    micError: '話すにはマイクの許可が必要です。許可して再試行してください。 以前にブロックした場合は、ブラウザのサイト設定でマイクをオンにして再読み込みしてください。',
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
    faq1a: "はい。基本の通話は無料で、カードも支払いも不要、トークンの保有が必要になることはありません。",
    faq2q: "アカウントは必要ですか？",
    faq2a: "不要です。登録、メール、電話番号、プロフィール、ダウンロードなし。サイトを開いて話し始めましょう。",
    faq3q: "通話は録音されますか？",
    faq3a: "いいえ。録音されず、チャットも保存されず、履歴もありません。セッションデータは接続中のみサーバーメモリに存在します。",
    faq4q: "相手には何が見えますか？",
    faq4a: "設定で選んだ国の旗、言語、興味だけです。名前や正確な場所は見えません。1分以上話すと、任意の友達コードが共有されます。他のサイト同様、ホスティングやネットワーク事業者はIPアドレス等を処理する場合があります。プライバシーポリシーで正直に説明しています。",
    faq5q: "誰とマッチしますか？",
    faq5a: "今オンラインのランダムな相手です。まず言語・地域・共通の興味で探し、待ち時間が長くならないよう検索を広げます。",
    faq6q: "失礼な人がいたら？",
    faq6a: "スキップか終了ですぐに離れるか、報告してください。繰り返す人は制限されます。YAPは18歳以上専用です。個人情報は共有しないでください。 お金は決して送らないでください。",
    footerAbout: "YAPは、実際の知らない人と話せる無料の匿名ボイスチャットです。アカウントなし、プロフィールなし、録音なし。ただ話そう。",
    shareYAP: "YAPを共有", shareInvite: "招待を共有", shareTitle: "YAP — 知らない人と話そう", shareText: "知らない二人。一つの声。身元なし。ただ話そう。", addMeOnYap: "YAPで友達追加して：{code}", aboutLink: "YAPについて", termsOfUse: "利用規約",
    pickNote: "同じものが好きな相手とマッチするよう努めます。最大5つまで選べます。",
    dark: "🌙 ダーク", light: "☀️ ライト", soundOn: "🔔 オン", soundOnLabel: "オン", soundOff: "🔕 オフ", soundOffLabel: "オフ",
    yourCode: "あなたのコード:", copy: "コピー", copiedMsg: "コピーしました", copyFailedMsg: "コピーに失敗しました", add: "追加",
    friendCodePlaceholder: "友達コード（例: YAP-8K2P）",
    friendsNote: "1分以上話すと互いに友達として追加でき、相手がYAPを開いているときにいつでもかけ直せます。コードと友達リストはこのブラウザだけに保存されます。",
    reportTitle: "この相手を報告しますか？",
    reportBody: "通話は終了します。録音や文字起こしは保存しません。報告は繰り返しの悪用を制限するためだけに使われます。",
    reasonHarassment: "嫌がらせ / 暴言", reasonSpam: "スパム / 詐欺",
    reasonSexual: "望まない性的コンテンツ", reasonOther: "その他",
    keepTalking: "話を続ける",
    privacyTitle: "プライバシーについて、正直に",
    privacyP1: "YAPは名前、メール、電話番号、プロフィールを求めません。通話は録音されず、通話中のチャットも保存されず、履歴もありません。セッションデータは接続中のみサーバーメモリに存在し、通話終了時に削除されます。",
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
    metaDescription: "낯선 사람과 음성으로 대화하세요. 무료이고 익명입니다. 계정도, 프로필도, 카메라도, 녹음도, 다운로드도 없습니다. 25개 언어, 실시간 번역 자막 지원. 18+.",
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
    tip2: "팁: 자막이 상대 말을 실시간 번역해요 — 통화 중 CC를 누르세요.",
    tip3: "팁: 언어가 다르면 채팅이 자동 번역돼요.",
    tip4: "팁: 1분 대화하면 친구로 추가할 수 있어요.",
    tip5: "팁: 조용해지면 🎲 주제로 분위기를 깨세요.",
    ccHint: "🎙 실시간 자막 켜짐 — 번역이 여기에 표시돼요",
 privacyP4: "자동 번역과 실시간 자막은 선택 기능입니다. 채팅과 자막 텍스트가 번역 서비스로 전송될 수 있고, 브라우저의 음성 인식으로 자막이 만들어질 수 있습니다. CC 버튼으로 언제든 자막을 끌 수 있습니다. 대화 기록은 저장하지 않습니다.",
    online: '온라인', offline: '오프라인', eyebrow: '두 명의 낯선 사람. 하나의 목소리. 신원 없음.',
    title: '낯선 사람과<br />이야기하세요.',
    sub: '사이트를 열고, 상대를 찾고, 대화를 시작하세요.<br />계정 없음. 프로필 없음. 녹음 없음.',
    heroTrust: '무료. 익명. 카메라 없음. 다운로드 없음. 18세 이상만. 목소리만.',
    captionTitle: "나라가 달라도. 언어가 달라도. <span class=\"accent\">대화는 하나.</span>",
    captionSub: "실시간 자막이 상대의 말을 바로 번역해요 — 내 언어로 말하고, 내 언어로 읽으세요.",
    footerAnonLink: "낯선 사람과의 익명 음성 채팅", footerHowLink: "YAP·개인정보·안전 작동 방식",
    menuHowTitle: "YAP <span class=\"accent\">작동 방식</span>", menuSafetyTitle: "익명으로, <span class=\"accent\">언제든 나갈 수 있어요.</span>",
    howStep1Title: "1. YAP 열기", howStep1Desc: "가입, 이메일, 전화번호, 프로필이 필요 없어요. 무료이고 브라우저에서 바로 돼요. 다운로드할 게 없어요.", howStep2Title: "2. 말하기 시작 누르기", howStep2Desc: "마이크를 허용하세요. 지금 온라인인 낯선 사람과 연결해 드려요 — 먼저 언어, 지역, 공통 관심사, 그다음 더 넓게 찾아 오래 기다리지 않게 해요.", howStep3Title: "3. 그냥 대화하세요", howStep3Desc: "음성이 중심이고 선택 채팅, 반응, 실시간 번역 자막이 있어요. 언제든 건너뛰기, 종료, 신고할 수 있어요. 헤드폰을 쓰면 울림을 줄일 수 있어요. 조용한 곳이면 목소리가 더 또렷하게 들려요. 주변 사람들의 목소리와 소리가 공유하려던 것보다 더 많은 것을 드러낼 수 있어요. 음소거하면 결정하기 전에 잠시 생각할 시간을 벌 수 있어요.",
    howDiff: "YAP이 다른 이유: 팔로워도, 좋아요도, 보여줄 프로필도 없어요. 두 낯선 사람, 하나의 목소리, 신원 없음 — 기본 통화는 무료이며 토큰으로 막지 않아요. <a href=\"/about\">YAP, 개인정보, 안전이 어떻게 작동하는지 읽기</a>.", howOmegle: "비디오가 아닌 음성을 위해 만든 Omegle 대안을 찾고 있나요? YAP은 <a href=\"/anonymous-voice-chat\">익명 랜덤 음성 채팅</a>이에요. 프로필, 카메라, 가입 없이 전 세계 낯선 사람과 대화하세요.", howHonest: "솔직히 통화는 녹음되지 않고 채팅도 저장되지 않지만, 흔적이 전혀 없는 웹사이트는 없어요. 호스팅, 네트워크, TURN 제공자는 IP와 연결 메타데이터를 처리할 수 있고, 직접 피어투피어 통화는 상대 기기에 IP가 노출될 수 있어요.",
    safety1Title: "한 번 탭으로 나가기", safety1Desc: "신고하려면 건너뛰기나 종료 전에 신고를 누르세요. 신고하면 통화도 종료돼요. 설명 없이 어떤 통화든 즉시 건너뛰거나 종료하세요. 무례하거나 부적절한 사람은 신고하세요. 반복 위반자는 제한됩니다. 상대가 18세 미만으로 보이면 나가서 신고하세요. 정말 위협을 느낀다면 현지 당국에 연락하세요. 통화가 이상하게 느껴지면 그 느낌을 믿고 나가세요. 증거는 필요 없어요.", safety2Title: "익명성은 내 것으로 지키세요", safety2Desc: "실명, 주소, 사는 도시나 동네, 학교, 직장, 소셜 계정, 비밀번호, 돈 관련 정보를 낯선 사람에게 절대 공유하지 마세요. 돈을 보내거나 인증 코드를 공유하지 마세요. 다른 앱으로 옮기자고 재촉하면 나가세요. 위험 신호입니다. 여기서 만난 사람과 직접 만나기로 약속하지 마세요. 낯선 사람이 보낸 링크를 클릭하지 마세요. 전화번호와 이메일도 혼자만 알고 계세요.", safety3Title: "음성만, 18세 이상만", safety3Desc: "카메라 없음, 녹음 없음, 통화 중 채팅은 저장되지 않아요. YAP은 성인 전용이니 대화가 친근하게 느껴져도 조심하세요. 누구의 나이도 확인할 수 없어요. 상대가 다른 기기로 녹음할 수도 있으니, 남기고 싶지 않은 말은 하지 마세요. 낯선 사람이 부탁한다고 문장이나 숫자를 읽어 주지 마세요. 짧은 음성만으로도 목소리가 복제될 수 있어요. <a href=\"/about\">솔직한 개인정보 및 안전 세부정보 읽기</a>.",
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
    micError: '대화하려면 마이크 권한이 필요합니다. 허용 후 다시 시도하세요. 이전에 차단했다면 브라우저 사이트 설정에서 마이크를 켠 뒤 새로고침하세요.',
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
    faq1a: "네. 기본 통화는 무료이며 카드도 결제도 필요 없고 토큰 보유도 필요하지 않습니다.",
    faq2q: "계정이 필요한가요?",
    faq2a: "아니요. 가입, 이메일, 전화번호, 프로필, 다운로드가 필요 없습니다. 사이트를 열고 바로 대화를 시작하세요.",
    faq3q: "통화가 녹음되나요?",
    faq3a: "아니요. 녹음되지 않고, 채팅도 저장되지 않으며, 통화 기록도 없습니다. 세션 데이터는 연결 중에만 서버 메모리에 있습니다.",
    faq4q: "상대에게 무엇이 보이나요?",
    faq4a: "설정에서 선택한 국가 국기, 언어, 관심사만 보입니다. 이름이나 정확한 위치는 보이지 않습니다. 1분 넘게 대화하면 선택적 친구 코드가 공유됩니다. 다른 사이트처럼 호스팅·네트워크 제공자는 IP 주소 등을 처리할 수 있으며, 개인정보 처리방침에 솔직히 설명되어 있습니다.",
    faq5q: "누구와 매칭되나요?",
    faq5a: "지금 온라인인 무작위 낯선 사람입니다. 먼저 언어·지역·공통 관심사로 찾고, 오래 기다리지 않도록 검색을 넓힙니다.",
    faq6q: "무례한 사람이 있으면요?",
    faq6a: "건너뛰기나 종료로 즉시 나가거나 신고하세요. 반복 위반자는 제한됩니다. YAP은 성인(18+) 전용이며 개인정보를 공유하지 마세요. 돈을 보내지 마세요.",
    footerAbout: "YAP은 실제 낯선 사람과 이야기하는 무료 익명 음성 채팅입니다. 계정 없음, 프로필 없음, 녹음 없음. 그냥 이야기하세요.",
    shareYAP: "YAP 공유", shareInvite: "초대 공유", shareTitle: "YAP — 낯선 사람과 대화하기", shareText: "낯선 두 사람. 하나의 목소리. 신원 없음. 그냥 대화하세요.", addMeOnYap: "YAP에서 저를 추가하세요: {code}", aboutLink: "YAP 소개", termsOfUse: "이용약관",
    pickNote: "같은 것을 좋아하는 낯선 사람과 매칭해 드릴게요. 최대 다섯 개까지 고르세요.",
    dark: "🌙 다크", light: "☀️ 라이트", soundOn: "🔔 켜짐", soundOnLabel: "켜짐", soundOff: "🔕 꺼짐", soundOffLabel: "꺼짐",
    yourCode: "내 코드:", copy: "복사", copiedMsg: "복사됨", copyFailedMsg: "복사에 실패했습니다", add: "추가",
    friendCodePlaceholder: "친구 코드, 예: YAP-8K2P",
    friendsNote: "누군가와 1분 넘게 이야기하면 서로 친구로 추가할 수 있고, 상대가 YAP을 열어 둘 때 언제든 다시 전화할 수 있어요. 코드와 친구 목록은 이 브라우저에만 저장됩니다.",
    reportTitle: "이 낯선 사람을 신고할까요?",
    reportBody: "통화가 종료됩니다. 녹음이나 기록은 저장하지 않으며, 신고는 반복적인 악용을 제한하는 데만 사용됩니다.",
    reasonHarassment: "괴롭힘 / 폭언", reasonSpam: "스팸 / 사기",
    reasonSexual: "원치 않는 성적 콘텐츠", reasonOther: "기타",
    keepTalking: "계속 이야기하기",
    privacyTitle: "개인정보, 솔직하게",
    privacyP1: "YAP은 이름, 이메일, 전화번호, 프로필을 묻지 않습니다. 통화는 녹음되지 않고, 통화 중 채팅도 저장되지 않으며, 통화 기록도 없습니다. 세션 데이터는 연결 중에만 서버 메모리에 존재하고 통화가 끝나면 삭제됩니다.",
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
    metaDescription: "Поговори голосом со случайным незнакомцем — бесплатно и анонимно. Без аккаунта, профиля, камеры, записи и загрузки. 25 языков и живые переведённые субтитры. 18+.",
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
    tip2: "Совет: субтитры переводят собеседника в реальном времени — нажмите CC во время звонка.",
    tip3: "Совет: чат переводится автоматически, если языки разные.",
    tip4: "Совет: поговорите 1 минуту, чтобы добавить человека в друзья.",
    tip5: "Совет: 🎲 Тема разрядит тишину.",
    ccHint: "🎙 Субтитры включены — перевод появится здесь",
 privacyP4: "Автоперевод и живые субтитры — необязательные помощники: текст чата и субтитров может отправляться в сервис перевода, а браузер может использовать встроенное распознавание речи для создания субтитров. Отключите субтитры в любой момент кнопкой CC. Мы не храним расшифровки.",
    consent: "Нажимая «Начать», ты подтверждаешь, что тебе 18+, и соглашаешься с", terms: "Условиями", and: "и", privacy: "Политикой конфиденциальности",
    online: "онлайн", offline: 'офлайн',
    eyebrow: "Два незнакомца. Один голос. Без личности.",
    title: "ПОГОВОРИ С<br />НЕЗНАКОМЦЕМ.",
    sub: "Открой сайт. Найди незнакомца. Начни говорить.<br />Без аккаунта. Без профиля. Без записи.",
    heroTrust: 'Бесплатно. Анонимно. Без камеры. Без загрузок. Только 18+. Только твой голос.',
    captionTitle: "Разные страны. Разные языки. <span class=\"accent\">Один разговор.</span>",
    captionSub: "Живые субтитры переводят собеседника прямо во время разговора — говори на своём языке, читай на своём.",
    footerAnonLink: "Анонимный голосовой чат с незнакомцами", footerHowLink: "Как работают YAP, приватность и безопасность",
    menuHowTitle: "Как <span class=\"accent\">работает YAP</span>", menuSafetyTitle: "Анонимно, <span class=\"accent\">выход всегда под рукой.</span>",
    howStep1Title: "1. Откройте YAP", howStep1Desc: "Без регистрации, почты, номера телефона и профиля. Бесплатно, прямо в браузере — скачивать ничего не нужно.", howStep2Title: "2. Нажмите «Начать разговор»", howStep2Desc: "Разрешите микрофон. Мы подберём незнакомца, который сейчас онлайн, — сначала по языку, региону и общим интересам, затем шире, чтобы не ждать вечно.", howStep3Title: "3. Просто говорите", howStep3Desc: "Голос в первую очередь, плюс необязательный чат, реакции и живые переведённые субтитры. Пропускайте, завершайте или жалуйтесь в любой момент. Наушники помогают избежать эха. Тихое место поможет вашему голосу звучать чётче. Голоса и звуки вокруг могут выдать больше, чем вы собирались рассказать. Отключение микрофона даёт минуту подумать, прежде чем решать.",
    howDiff: "Чем YAP отличается: никаких подписчиков, лайков и профиля напоказ. Два незнакомца, один голос, никакой личности — а базовые звонки бесплатны и никогда не закрыты токеном. <a href=\"/about\">Читать, как работают YAP, приватность и безопасность</a>.", howOmegle: "Ищете альтернативу Omegle, созданную для голоса, а не видео? YAP — это <a href=\"/anonymous-voice-chat\">анонимный случайный голосовой чат</a>: говорите с незнакомцами по всему миру без профиля, камеры и регистрации.", howHonest: "Честно: звонки не записываются, а чат не сохраняется, но ни один сайт не бывает без следов. Хостинг, сеть и провайдеры TURN могут обрабатывать IP и метаданные соединения, а прямой звонок peer-to-peer может показать ваш IP другому устройству.",
    safety1Title: "Выход в одно касание", safety1Desc: "Чтобы пожаловаться, нажмите «Жалоба» до «Пропустить» или завершения — жалоба тоже завершает звонок. Пропускайте или завершайте любой звонок мгновенно, без объяснений. Жалуйтесь на грубых или неуместных людей; повторных нарушителей ограничивают. Если собеседник кажется младше 18 лет, выйдите и пожалуйтесь на него. Если вы почувствуете настоящую угрозу, обратитесь в местные органы власти. Если звонок кажется странным, доверьтесь этому чувству и уходите — доказательства не нужны.", safety2Title: "Сохраняйте анонимность своей", safety2Desc: "Никогда не сообщайте незнакомцу настоящее имя, адрес, город или район, школу, место работы, соцсети, пароли или денежные детали. Никогда не отправляйте деньги и не сообщайте коды подтверждения. Если вас уговаривают перейти в другое приложение, уходите — это тревожный знак. Не договаривайтесь о личной встрече с человеком отсюда. Не переходите по ссылкам, которые присылает незнакомец. Номер телефона и электронную почту тоже держите при себе.", safety3Title: "Только голос, только 18+", safety3Desc: "Без камеры, без записи, чат во время звонка не сохраняется. YAP только для взрослых, поэтому будьте осторожны, даже если разговор кажется дружелюбным. Мы не можем проверить ничей возраст. Незнакомец всё равно может записать разговор на другое устройство, поэтому не говорите того, что не хотели бы сохранить. Не читайте вслух предложения или числа по просьбе незнакомца — короткий фрагмент вашего голоса можно скопировать. <a href=\"/about\">Читать честные детали о приватности и безопасности</a>.",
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
    faq1a: "Да. Базовые звонки бесплатны — без карты и оплаты — и никогда не потребуют токенов.",
    faq2q: "Нужен ли аккаунт?",
    faq2a: "Нет. Без регистрации, почты, телефона, профиля и загрузок. Открой сайт и говори.",
    faq3q: "Звонки записываются?",
    faq3a: "Нет. Звонки не записываются, чат не сохраняется, истории нет. Данные сессии хранятся только в памяти сервера, пока вы подключены.",
    faq4q: "Что видит собеседник?",
    faq4a: "Только флаг страны, язык и выбранные интересы — никогда имя или точное место. Если поговорите дольше минуты, будет показан твой необязательный код друга. Как и любой сайт, хостинг и сетевые провайдеры могут обрабатывать IP-адреса; наша Политика конфиденциальности честно это объясняет.",
    faq5q: "С кем меня соединят?",
    faq5a: "Со случайным незнакомцем онлайн. Сначала ищем по языку, региону и общим интересам, затем расширяем поиск.",
    faq6q: "Если кто-то груб?",
    faq6a: "Нажми Пропустить или Завершить, либо пожалуйся. Нарушителей-рецидивистов ограничивают. YAP только для взрослых (18+). Никогда не делитесь личной информацией и не отправляйте деньги.",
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
    micError: "Чтобы говорить, нужен доступ к микрофону. Разреши его и попробуй снова. Если ты блокировал его раньше, включи микрофон в настройках сайта в браузере и перезагрузи страницу.",
    rateLimited: "Чуть помедленнее — попробуй снова через минуту.",
    cooldown: "Тебя временно поставили на паузу после нескольких жалоб. Попробуй позже.",
    disconnected: "Соединение потеряно. Попробуй снова.",
    reported: "Спасибо за жалобу. Этот звонок завершён.",
    hiccup: "Сбой соединения — попробуй «Пропустить», если не слышишь собеседника.",
    footerTag: "YAP · будь добр к человеку на другом конце.",
    footerAbout: "YAP — бесплатный анонимный голосовой чат с настоящими незнакомцами. Без аккаунта, без профиля, без записи. Просто говори.",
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
    friendsNote: "Поговори с кем-нибудь дольше минуты — и вы сможете добавить друг друга в друзья, а потом перезваниваться, когда у друга открыт YAP. Твой код и список друзей хранятся только в этом браузере.",
    reportTitle: "Пожаловаться на этого незнакомца?",
    reportBody: "Звонок завершится. Мы не храним записи или расшифровки — твоя жалоба лишь помогает нам ограничивать повторные нарушения.",
    reasonHarassment: "Травля / оскорбления",
    reasonSpam: "Спам / мошенничество",
    reasonSexual: "Нежелательный сексуальный контент",
    reasonOther: "Что-то другое",
    keepTalking: "Продолжить разговор",
    privacyTitle: "Конфиденциальность, честно",
    privacyP1: "YAP не спрашивает твоё имя, почту, номер телефона или профиль. Звонки не записываются, чат во время звонка не сохраняется, истории звонков нет. Данные сессии существуют только в памяти сервера, пока ты подключён, и удаляются, когда звонок заканчивается.",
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
    metaDescription: "Habla por voz con un desconocido al azar, gratis y anónimo. Sin cuenta, sin perfil, sin cámara, sin grabaciones, sin descargas. 25 idiomas con subtítulos traducidos en vivo. 18+.",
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
    tip2: "Consejo: los subtítulos traducen a tu interlocutor en vivo: toca CC en la llamada.",
    tip3: "Consejo: el chat se traduce automáticamente si los idiomas difieren.",
    tip4: "Consejo: habla 1 minuto para agregar a alguien como amigo.",
    tip5: "Consejo: 🎲 Tema rompe el hielo cuando hay silencio.",
    ccHint: "🎙 Subtítulos en vivo activados: la traducción aparece aquí",
 privacyP4: "La traducción automática y los subtítulos en vivo son ayudas opcionales: el texto del chat y de los subtítulos puede enviarse a un servicio de traducción, y tu navegador puede usar su reconocimiento de voz integrado para crear subtítulos. Desactiva los subtítulos cuando quieras con el botón CC. No guardamos transcripciones.",
    consent: "Al tocar Empezar, confirmas que tienes 18+ y aceptas nuestros", terms: "Términos", and: "y", privacy: "Política de privacidad",
    online: "en línea", offline: 'sin conexión',
    eyebrow: "Dos extraños. Una voz. Sin identidad.",
    title: "HABLA CON<br />UN EXTRAÑO.",
    sub: "Abre el sitio. Encuentra un extraño. Empieza a hablar.<br />Sin cuenta. Sin perfil. Sin grabación.",
    heroTrust: 'Gratis. Anónimo. Sin cámara. Sin descargas. Solo 18+. Solo tu voz.',
    captionTitle: "Otro país. Otro idioma. <span class=\"accent\">La misma conversación.</span>",
    captionSub: "Los subtítulos en vivo traducen a tu compañero mientras habla: habla en tu idioma, lee en el tuyo.",
    footerAnonLink: "Chat de voz anónimo con desconocidos", footerHowLink: "Cómo funcionan YAP, la privacidad y la seguridad",
    menuHowTitle: "Cómo <span class=\"accent\">funciona YAP</span>", menuSafetyTitle: "Anónimo, con <span class=\"accent\">la salida en tu mano.</span>",
    howStep1Title: "1. Abre YAP", howStep1Desc: "Sin registro, correo, número de teléfono ni perfil. Gratis, directamente en tu navegador, sin descargar nada.", howStep2Title: "2. Pulsa Empezar a hablar", howStep2Desc: "Permite tu micrófono. Te emparejamos con un desconocido que esté en línea ahora, primero por idioma, región e intereses compartidos, luego más amplio para que no esperes eternamente.", howStep3Title: "3. Solo habla", howStep3Desc: "Voz primero, con chat opcional, reacciones y subtítulos traducidos en vivo. Salta, termina o reporta cuando quieras. Los auriculares ayudan a evitar el eco. Un lugar tranquilo ayuda a que tu voz se escuche con claridad. Las voces y sonidos de fondo pueden revelar más de lo que quieres compartir. Silenciarte te da un momento para pensar antes de decidir.",
    howDiff: "Por qué YAP es diferente: sin seguidores, sin me gusta, sin perfil para lucirte. Dos desconocidos, una voz, sin identidad, y las llamadas básicas siguen gratis, nunca bloqueadas por tokens. <a href=\"/about\">Lee cómo funcionan YAP, la privacidad y la seguridad</a>.", howOmegle: "¿Buscas una alternativa a Omegle hecha para voz en vez de video? YAP es <a href=\"/anonymous-voice-chat\">chat de voz aleatorio y anónimo</a>: habla con desconocidos de todo el mundo sin perfil, cámara ni registro.", howHonest: "Con honestidad: las llamadas no se graban y el chat no se guarda, pero ningún sitio web es sin rastro. Los proveedores de hosting, red y TURN pueden procesar tu IP y metadatos de conexión, y una llamada directa entre pares puede exponer tu IP al otro dispositivo.",
    safety1Title: "Sal con un toque", safety1Desc: "Para reportar a alguien, toca Reportar antes de Saltar o Terminar: reportar también termina la llamada. Salta o termina cualquier llamada al instante, sin dar explicaciones. Reporta a quien sea grosero o inapropiado; los reincidentes se limitan. Si alguien parece menor de 18 años, sal y repórtalo. Si alguna vez te sientes realmente amenazado, contacta a las autoridades locales. Si una llamada te resulta extraña, confía en esa sensación y sal: no necesitas pruebas.", safety2Title: "Mantén tu anonimato", safety2Desc: "Nunca compartas tu nombre real, dirección, ciudad o barrio, escuela, trabajo, cuentas sociales, contraseñas ni datos de dinero con un desconocido. Nunca envíes dinero ni compartas códigos de verificación. Si alguien te presiona para pasar a otra app, sal: es una señal de alerta. No quedes en persona con alguien de aquí. No hagas clic en enlaces que te envíe un desconocido. Guarda también tu número de teléfono y tu correo solo para ti.", safety3Title: "Solo voz, solo 18+", safety3Desc: "Sin cámara, sin grabación y el chat de la llamada no se guarda. YAP es solo para adultos, así que ten cuidado aunque la conversación parezca amistosa. No podemos verificar la edad de nadie. Un desconocido aún podría grabar con otro dispositivo, así que no digas nada que no quieras que se guarde. No leas en voz alta frases ni números solo porque un desconocido te lo pida: un clip corto de tu voz puede copiarse. <a href=\"/about\">Lee los detalles honestos de privacidad y seguridad</a>.",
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
    faq1a: "Sí. Las llamadas básicas son gratis —sin tarjeta ni pago— y nunca requerirán tokens.",
    faq2q: "¿Necesito una cuenta?",
    faq2a: "No. Sin registro, correo, teléfono, perfil ni descarga. Abre el sitio y habla.",
    faq3q: "¿Se graban las llamadas?",
    faq3a: "No. No se graban, el chat no se guarda y no hay historial. Los datos de sesión viven solo en la memoria del servidor mientras estás conectado.",
    faq4q: "¿Qué ve la otra persona?",
    faq4a: "Solo tu bandera, idioma e intereses elegidos — nunca tu nombre ni ubicación exacta. Si hablas más de un minuto, se comparte tu código de amigo opcional. Como cualquier sitio, el hosting y los proveedores de red pueden procesar direcciones IP; nuestra Política de Privacidad lo explica con honestidad.",
    faq5q: "¿Con quién me emparejan?",
    faq5a: "Con un extraño aleatorio en línea. Primero buscamos tu idioma, región e intereses compartidos, luego ampliamos.",
    faq6q: "¿Y si alguien es grosero?",
    faq6a: "Toca Saltar o Terminar, o repórtalo. A quienes reinciden se les limita. YAP es solo para adultos (18+). Nunca compartas información personal ni envíes dinero.",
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
    micError: "Necesitamos acceso al micrófono para hablar. Permítelo e inténtalo de nuevo. Si lo bloqueaste antes, activa el micrófono en los ajustes del sitio de tu navegador y recarga la página.",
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
    friendsNote: "Habla con alguien más de un minuto y podrán añadirse como amigos, para llamarse de nuevo cuando la otra persona tenga YAP abierto. Tu código y tu lista de amigos se quedan solo en este navegador.",
    reportTitle: "¿Reportar a este extraño?",
    reportBody: "La llamada terminará. No guardamos grabaciones ni transcripciones: tu reporte solo nos ayuda a limitar el abuso repetido.",
    reasonHarassment: "Acoso / abuso",
    reasonSpam: "Spam / estafa",
    reasonSexual: "Contenido sexual no deseado",
    reasonOther: "Otra cosa",
    keepTalking: "Seguir hablando",
    privacyTitle: "Privacidad, con honestidad",
    privacyP1: "YAP no te pide tu nombre, correo, teléfono ni perfil. Las llamadas no se graban, el chat durante la llamada no se guarda y no hay historial de llamadas. Los datos de la sesión existen solo en la memoria del servidor mientras estás conectado y se borran cuando termina la llamada.",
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
    metaDescription: "Parle en vocal à un inconnu au hasard, gratuitement et anonymement. Sans compte, sans profil, sans caméra, sans enregistrement, sans téléchargement. 25 langues avec sous-titres traduits en direct. 18+.",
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
    tip2: "Astuce : les sous-titres traduisent ton interlocuteur en direct — touche CC pendant l'appel.",
    tip3: "Astuce : le chat se traduit automatiquement si les langues diffèrent.",
    tip4: "Astuce : parle 1 minute pour ajouter quelqu'un en ami.",
    tip5: "Astuce : 🎲 Sujet brise la glace quand ça devient silencieux.",
    ccHint: "🎙 Sous-titres en direct activés — la traduction s'affiche ici",
 privacyP4: "La traduction automatique et les sous-titres en direct sont des aides facultatives : le texte du chat et des sous-titres peut être envoyé à un service de traduction, et ton navigateur peut utiliser sa reconnaissance vocale intégrée pour créer les sous-titres. Désactive les sous-titres à tout moment avec le bouton CC. Nous ne conservons aucune transcription.",
    consent: "En touchant Commencer, tu confirmes avoir 18+ et acceptes nos", terms: "Conditions", and: "et", privacy: "Politique de confidentialité",
    online: "en ligne", offline: 'hors ligne',
    eyebrow: "Deux inconnus. Une voix. Aucune identité.",
    title: "PARLE À<br />UN INCONNU.",
    sub: "Ouvre le site. Trouve un inconnu. Commence à parler.<br />Sans compte. Sans profil. Sans enregistrement.",
    heroTrust: 'Gratuit. Anonyme. Pas de caméra. Pas de téléchargement. 18+ uniquement. Juste ta voix.',
    captionTitle: "Un autre pays. Une autre langue. <span class=\"accent\">La même conversation.</span>",
    captionSub: "Les sous-titres en direct traduisent ton partenaire pendant qu’il parle — parle dans ta langue, lis dans la tienne.",
    footerAnonLink: "Discussion vocale anonyme avec des inconnus", footerHowLink: "Comment fonctionnent YAP, la confidentialité et la sécurité",
    menuHowTitle: "Comment <span class=\"accent\">fonctionne YAP</span>", menuSafetyTitle: "Anonyme, avec <span class=\"accent\">la sortie à portée de main.</span>",
    howStep1Title: "1. Ouvrez YAP", howStep1Desc: "Sans inscription, e-mail, numéro de téléphone ni profil. Gratuit, directement dans votre navigateur, rien à télécharger.", howStep2Title: "2. Appuyez sur Commencer à parler", howStep2Desc: "Autorisez votre micro. Nous vous mettons en relation avec un inconnu en ligne maintenant — d'abord par langue, région et centres d'intérêt communs, puis plus largement pour ne pas attendre éternellement.", howStep3Title: "3. Parlez, tout simplement", howStep3Desc: "La voix d'abord, avec chat optionnel, réactions et sous-titres traduits en direct. Passez, terminez ou signalez à tout moment. Un casque aide à éviter l'écho. Un endroit calme aide votre voix à passer clairement. Les voix et bruits autour de vous peuvent révéler plus que ce que vous voulez partager. Couper le micro vous laisse un instant pour réfléchir avant de décider.",
    howDiff: "Pourquoi YAP est différent : pas d'abonnés, pas de likes, pas de profil à montrer. Deux inconnus, une voix, aucune identité — et les appels de base restent gratuits, jamais bloqués par des tokens. <a href=\"/about\">Lire comment fonctionnent YAP, la vie privée et la sécurité</a>.", howOmegle: "Vous cherchez une alternative à Omegle pensée pour la voix plutôt que la vidéo ? YAP est un <a href=\"/anonymous-voice-chat\">chat vocal aléatoire anonyme</a> : parlez à des inconnus du monde entier sans profil, caméra ni inscription.", howHonest: "En toute honnêteté : les appels ne sont pas enregistrés et le chat n'est pas conservé, mais aucun site n'est sans trace. L'hébergement, le réseau et les fournisseurs TURN peuvent traiter l'IP et les métadonnées de connexion, et un appel direct pair-à-pair peut exposer votre IP à l'autre appareil.",
    safety1Title: "Partez en un toucher", safety1Desc: "Pour signaler quelqu’un, touchez Signaler avant Passer ou Terminer — signaler met aussi fin à l’appel. Passez ou terminez tout appel instantanément, sans explication. Signalez toute personne grossière ou inappropriée ; les récidivistes sont limités. Si une personne semble avoir moins de 18 ans, partez et signalez-la. Si vous vous sentez vraiment menacé, contactez les autorités locales. Si un appel vous semble bizarre, faites confiance à ce sentiment et partez — aucune preuve n'est nécessaire.", safety2Title: "Gardez votre anonymat", safety2Desc: "Ne partagez jamais votre vrai nom, adresse, ville ou quartier, école, lieu de travail, comptes sociaux, mots de passe ou détails d'argent avec un inconnu. N'envoyez jamais d'argent et ne partagez jamais de codes de vérification. Si on vous pousse à passer sur une autre appli, partez : c'est un signal d'alerte. Ne donnez pas rendez-vous en personne à quelqu'un d'ici. Ne cliquez pas sur les liens qu'un inconnu vous envoie. Gardez aussi votre numéro de téléphone et votre e-mail pour vous.", safety3Title: "Voix uniquement, 18+ uniquement", safety3Desc: "Pas de caméra, pas d'enregistrement, et le chat pendant l'appel n'est pas conservé. YAP est réservé aux adultes, alors restez prudent même si la conversation semble amicale. Nous ne pouvons vérifier l'âge de personne. Un inconnu pourrait quand même enregistrer avec un autre appareil, alors ne dites rien que vous ne voudriez pas conserver. Ne lisez pas à voix haute des phrases ou des chiffres parce qu’un inconnu le demande : un court extrait de votre voix peut être copié. <a href=\"/about\">Lire les détails honnêtes sur la vie privée et la sécurité</a>.",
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
    faq1a: "Oui. Les appels de base sont gratuits — sans carte ni paiement — et ne demanderont jamais de jetons.",
    faq2q: "Faut-il un compte ?",
    faq2a: "Non. Ni inscription, ni e-mail, ni téléphone, ni profil, ni téléchargement. Ouvre le site et parle.",
    faq3q: "Les appels sont-ils enregistrés ?",
    faq3a: "Non. Aucun enregistrement, aucun chat conservé, aucun historique. Les données de session ne vivent que dans la mémoire du serveur pendant ta connexion.",
    faq4q: "Que voit l’autre personne ?",
    faq4a: "Seulement ton drapeau, ta langue et tes intérêts choisis — jamais ton nom ni ta position exacte. Si vous parlez plus d'une minute, ton code ami facultatif est partagé. Comme tout site, l'hébergeur et les fournisseurs réseau peuvent traiter les adresses IP ; notre Politique de confidentialité l'explique honnêtement.",
    faq5q: "Avec qui serai-je jumelé ?",
    faq5a: "Un inconnu aléatoire en ligne. D’abord ta langue, ta région et vos centres d’intérêt communs, puis on élargit.",
    faq6q: "Si quelqu’un est grossier ?",
    faq6a: "Touche Passer ou Terminer, ou signale-le. Les récidivistes sont limités. YAP est réservé aux adultes (18+). Ne partage jamais d'informations personnelles et n'envoie jamais d'argent.",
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
    micError: "L’accès au micro est nécessaire pour parler. Autorise-le et réessaie. Si tu l’avais bloqué, active le micro dans les réglages du site de ton navigateur, puis recharge la page.",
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
    friendsNote: "Parle avec quelqu’un plus d’une minute et vous pourrez vous ajouter en amis, puis vous rappeler quand l’autre a YAP ouvert. Ton code et ta liste d’amis restent uniquement dans ce navigateur.",
    reportTitle: "Signaler cet inconnu ?",
    reportBody: "L’appel va se terminer. On ne conserve ni enregistrements ni transcriptions — ton signalement nous aide seulement à limiter les abus répétés.",
    reasonHarassment: "Harcèlement / abus",
    reasonSpam: "Spam / arnaque",
    reasonSexual: "Contenu sexuel non désiré",
    reasonOther: "Autre chose",
    keepTalking: "Continuer à parler",
    privacyTitle: "La confidentialité, en toute honnêteté",
    privacyP1: "YAP ne te demande ni ton nom, ni ton e-mail, ni ton téléphone, ni de profil. Les appels ne sont pas enregistrés, le chat pendant l’appel n’est pas conservé et il n’y a aucun historique d’appels. Les données de session n’existent que dans la mémoire du serveur pendant que tu es connecté et sont supprimées à la fin de l’appel.",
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
    metaDescription: "Sprich per Stimme mit einem zufälligen Fremden, kostenlos und anonym. Kein Konto, kein Profil, keine Kamera, keine Aufnahme, kein Download. 25 Sprachen mit live übersetzten Untertiteln. 18+.",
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
    tip2: "Tipp: Untertitel übersetzen deinen Gesprächspartner live — tippe im Anruf auf CC.",
    tip3: "Tipp: Der Chat wird automatisch übersetzt, wenn die Sprachen verschieden sind.",
    tip4: "Tipp: Sprich 1 Minute, um jemanden als Freund hinzuzufügen.",
    tip5: "Tipp: 🎲 Thema bricht das Eis, wenn es still wird.",
    ccHint: "🎙 Live-Untertitel an — die Übersetzung erscheint hier",
 privacyP4: "Automatische Übersetzung und Live-Untertitel sind optionale Hilfen: Chat- und Untertiteltext kann an einen Übersetzungsdienst gesendet werden, und dein Browser kann seine eingebaute Spracherkennung zum Erstellen von Untertiteln nutzen. Schalte Untertitel jederzeit mit der CC-Taste aus. Wir speichern keine Transkripte.",
    consent: "Mit Tippen auf Start bestätigst du, dass du 18+ bist und stimmst unseren", terms: "Bedingungen", and: "und", privacy: "Datenschutzrichtlinie zu",
    online: "online", offline: 'offline',
    eyebrow: "Zwei Fremde. Eine Stimme. Keine Identität.",
    title: "SPRICH MIT<br />EINEM FREMDEN.",
    sub: "Öffne die Seite. Finde einen Fremden. Fang an zu reden.<br />Kein Konto. Kein Profil. Keine Aufnahme.",
    heroTrust: 'Kostenlos. Anonym. Keine Kamera. Kein Download. Nur 18+. Nur deine Stimme.',
    captionTitle: "Anderes Land. Andere Sprache. <span class=\"accent\">Dasselbe Gespräch.</span>",
    captionSub: "Live-Untertitel übersetzen dein Gegenüber beim Sprechen — sprich in deiner Sprache, lies in deiner.",
    footerAnonLink: "Anonymer Sprachchat mit Fremden", footerHowLink: "So funktionieren YAP, Privatsphäre und Sicherheit",
    menuHowTitle: "So <span class=\"accent\">funktioniert YAP</span>", menuSafetyTitle: "Anonym, mit <span class=\"accent\">dem Ausgang in deiner Hand.</span>",
    howStep1Title: "1. YAP öffnen", howStep1Desc: "Keine Anmeldung, E-Mail, Telefonnummer oder Profil. Kostenlos, direkt im Browser — nichts herunterzuladen.", howStep2Title: "2. Auf „Gespräch starten“ tippen", howStep2Desc: "Erlaube dein Mikrofon. Wir verbinden dich mit einem Fremden, der gerade online ist — zuerst nach Sprache, Region und gemeinsamen Interessen, dann weiter, damit du nicht ewig wartest.", howStep3Title: "3. Einfach reden", howStep3Desc: "Stimme zuerst, mit optionalem Chat, Reaktionen und live übersetzten Untertiteln. Jederzeit überspringen, beenden oder melden. Kopfhörer helfen, Echo zu vermeiden. Ein ruhiger Ort hilft, dass deine Stimme klar rüberkommt. Stimmen und Geräusche im Hintergrund können mehr verraten, als du teilen möchtest. Stummschalten gibt dir einen Moment zum Nachdenken, bevor du entscheidest.",
    howDiff: "Warum YAP anders ist: keine Follower, keine Likes, kein Profil zum Vorzeigen. Zwei Fremde, eine Stimme, keine Identität — und Basisanrufe bleiben kostenlos, nie durch Token gesperrt. <a href=\"/about\">Lies, wie YAP, Privatsphäre und Sicherheit funktionieren</a>.", howOmegle: "Suchst du eine Omegle-Alternative, die für Stimme statt Video gebaut ist? YAP ist <a href=\"/anonymous-voice-chat\">anonymer Zufalls-Sprachchat</a>: Sprich mit Fremden weltweit, ohne Profil, Kamera oder Anmeldung.", howHonest: "Ehrlich: Anrufe werden nicht aufgenommen und Chat wird nicht gespeichert, aber keine Website ist spurlos. Hosting-, Netzwerk- und TURN-Anbieter können IP- und Verbindungsmetadaten verarbeiten, und ein direkter Peer-to-Peer-Anruf kann deine IP dem anderen Gerät zeigen.",
    safety1Title: "Mit einem Tipp raus", safety1Desc: "Um jemanden zu melden, tippe auf Melden, bevor du überspringst oder beendest — Melden beendet den Anruf ebenfalls. Überspringe oder beende jeden Anruf sofort, ohne Erklärung. Melde unhöfliche oder unangemessene Personen; Wiederholungstäter werden eingeschränkt. Wenn jemand unter 18 zu sein scheint, verlasse das Gespräch und melde die Person. Wenn du dich wirklich bedroht fühlst, wende dich an die örtlichen Behörden. Wenn sich ein Anruf seltsam anfühlt, vertraue diesem Gefühl und geh — du brauchst keinen Beweis.", safety2Title: "Behalte deine Anonymität", safety2Desc: "Teile nie deinen echten Namen, Adresse, Stadt oder Viertel, Schule, Arbeitsplatz, Social-Media-Konten, Passwörter oder Gelddetails mit einem Fremden. Sende nie Geld und teile keine Bestätigungscodes. Wenn dich jemand in eine andere App drängt, geh — das ist ein Warnsignal. Verabrede dich nicht persönlich mit jemandem von hier. Klicke nicht auf Links, die ein Fremder dir schickt. Behalte auch deine Telefonnummer und E-Mail für dich.", safety3Title: "Nur Stimme, nur 18+", safety3Desc: "Keine Kamera, keine Aufnahme, und der Chat im Anruf wird nicht gespeichert. YAP ist nur für Erwachsene, also bleib vorsichtig, auch wenn ein Gespräch freundlich wirkt. Wir können niemandes Alter überprüfen. Ein Fremder könnte trotzdem mit einem anderen Gerät aufnehmen, also sage nichts, was nicht aufbewahrt werden soll. Lies keine Sätze oder Zahlen vor, nur weil ein Fremder darum bittet — ein kurzer Ausschnitt deiner Stimme kann kopiert werden. <a href=\"/about\">Die ehrlichen Datenschutz- und Sicherheitsdetails lesen</a>.",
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
    faq1a: "Ja. Basisanrufe sind kostenlos — keine Karte, keine Zahlung — und erfordern nie Token.",
    faq2q: "Brauche ich ein Konto?",
    faq2a: "Nein. Keine Anmeldung, E-Mail, Telefonnummer, Profil oder Download. Seite öffnen und reden.",
    faq3q: "Werden Anrufe aufgezeichnet?",
    faq3a: "Nein. Keine Aufzeichnung, kein gespeicherter Chat, kein Verlauf. Sitzungsdaten existieren nur im Serverspeicher, solange du verbunden bist.",
    faq4q: "Was sieht die andere Person?",
    faq4a: "Nur Flagge, Sprache und gewählte Interessen — nie Name oder genauer Ort. Sprichst du länger als eine Minute, wird dein optionaler Freundescode geteilt. Wie jede Website können Hosting- und Netzwerkanbieter IP-Adressen verarbeiten; unsere Datenschutzerklärung erklärt das ehrlich.",
    faq5q: "Mit wem werde ich verbunden?",
    faq5a: "Mit einem zufälligen Fremden online. Erst Sprache, Region und gemeinsame Interessen, dann weiter.",
    faq6q: "Wenn jemand unhöflich ist?",
    faq6a: "Tippe Weiter oder Beenden, oder melde ihn. Wiederholungstäter werden eingeschränkt. YAP ist nur für Erwachsene (18+). Teile niemals persönliche Informationen und sende niemals Geld.",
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
    micError: "Zum Reden ist Zugriff auf dein Mikrofon nötig. Bitte erlaube ihn und versuch es noch einmal. Falls du es früher blockiert hast, schalte das Mikrofon in den Website-Einstellungen deines Browsers ein und lade die Seite neu.",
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
    friendsNote: "Sprich länger als eine Minute mit jemandem und ihr könnt euch gegenseitig als Freunde hinzufügen und euch zurückrufen, solange die andere Person YAP geöffnet hat. Dein Code und deine Freundesliste bleiben nur in diesem Browser.",
    reportTitle: "Diesen Fremden melden?",
    reportBody: "Der Anruf wird beendet. Wir speichern keine Aufnahmen oder Transkripte — deine Meldung hilft uns nur, wiederholten Missbrauch einzuschränken.",
    reasonHarassment: "Belästigung / Beleidigungen",
    reasonSpam: "Spam / Betrug",
    reasonSexual: "Unerwünschte sexuelle Inhalte",
    reasonOther: "Etwas anderes",
    keepTalking: "Weiterreden",
    privacyTitle: "Datenschutz, ehrlich",
    privacyP1: "YAP fragt nicht nach deinem Namen, deiner E-Mail, deiner Telefonnummer oder einem Profil. Anrufe werden nicht aufgezeichnet, der Chat während des Anrufs wird nicht gespeichert und es gibt keinen Anrufverlauf. Sitzungsdaten existieren nur im Server-Speicher, solange du verbunden bist, und werden gelöscht, wenn der Anruf endet.",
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
    metaDescription: "Fale por voz com um estranho aleatório, grátis e anônimo. Sem conta, sem perfil, sem câmera, sem gravação, sem download. 25 idiomas com legendas traduzidas ao vivo. 18+.",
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
    tip2: "Dica: as legendas traduzem seu parceiro ao vivo — toque em CC na chamada.",
    tip3: "Dica: o chat é traduzido automaticamente quando os idiomas são diferentes.",
    tip4: "Dica: converse 1 minuto para adicionar alguém como amigo.",
    tip5: "Dica: 🎲 Tópico quebra o gelo quando fica quieto.",
    ccHint: "🎙 Legendas ao vivo ativadas — a tradução aparece aqui",
 privacyP4: "A tradução automática e as legendas ao vivo são ajudas opcionais: o texto do chat e das legendas pode ser enviado a um serviço de tradução, e seu navegador pode usar o reconhecimento de voz integrado para criar legendas. Desative as legendas quando quiser com o botão CC. Não guardamos transcrições.",
    consent: "Ao tocar em Começar, você confirma que tem 18+ e concorda com nossos", terms: "Termos", and: "e", privacy: "Política de privacidade",
    online: "online", offline: 'offline',
    eyebrow: "Dois estranhos. Uma voz. Sem identidade.",
    title: "FALE COM<br />UM ESTRANHO.",
    sub: "Abra o site. Encontre um estranho. Comece a falar.<br />Sem conta. Sem perfil. Sem gravação.",
    heroTrust: 'Grátis. Anônimo. Sem câmera. Sem download. Só 18+. Só a sua voz.',
    captionTitle: "Outro país. Outro idioma. <span class=\"accent\">A mesma conversa.</span>",
    captionSub: "As legendas ao vivo traduzem a outra pessoa enquanto ela fala — fale no seu idioma, leia no seu.",
    footerAnonLink: "Chat de voz anônimo com estranhos", footerHowLink: "Como funcionam o YAP, a privacidade e a segurança",
    menuHowTitle: "Como o YAP <span class=\"accent\">funciona</span>", menuSafetyTitle: "Anônimo, com <span class=\"accent\">a saída na sua mão.</span>",
    howStep1Title: "1. Abra o YAP", howStep1Desc: "Sem cadastro, e-mail, número de telefone ou perfil. Grátis, direto no navegador, sem baixar nada.", howStep2Title: "2. Toque em Começar a falar", howStep2Desc: "Permita seu microfone. Combinamos você com um estranho que está online agora — primeiro por idioma, região e interesses em comum, depois mais amplo para você não esperar para sempre.", howStep3Title: "3. É só falar", howStep3Desc: "Voz primeiro, com chat opcional, reações e legendas traduzidas ao vivo. Pule, encerre ou denuncie quando quiser. Fones de ouvido ajudam a evitar eco. Um lugar tranquilo ajuda sua voz a chegar com clareza. Vozes e sons ao fundo podem revelar mais do que você quer compartilhar. Silenciar dá um momento para pensar antes de decidir.",
    howDiff: "Por que o YAP é diferente: sem seguidores, sem curtidas, sem perfil para exibir. Dois estranhos, uma voz, sem identidade — e as chamadas básicas continuam grátis, nunca bloqueadas por token. <a href=\"/about\">Leia como funcionam o YAP, a privacidade e a segurança</a>.", howOmegle: "Procurando uma alternativa ao Omegle feita para voz em vez de vídeo? O YAP é <a href=\"/anonymous-voice-chat\">chat de voz aleatório e anônimo</a>: fale com estranhos do mundo todo sem perfil, câmera ou cadastro.", howHonest: "Com honestidade: as chamadas não são gravadas e o chat não é guardado, mas nenhum site é sem rastro. Provedores de hospedagem, rede e TURN podem processar IP e metadados de conexão, e uma chamada direta ponto a ponto pode expor seu IP ao outro aparelho.",
    safety1Title: "Saia com um toque", safety1Desc: "Para denunciar alguém, toque em Denunciar antes de Pular ou Encerrar — denunciar também encerra a chamada. Pule ou encerre qualquer chamada instantaneamente, sem explicação. Denuncie quem for rude ou inadequado; reincidentes são limitados. Se alguém parecer ter menos de 18 anos, saia e denuncie. Se você se sentir realmente ameaçado, contate as autoridades locais. Se uma chamada parecer estranha, confie nessa sensação e saia — você não precisa de provas.", safety2Title: "Mantenha seu anonimato", safety2Desc: "Nunca compartilhe seu nome real, endereço, cidade ou bairro, escola, trabalho, contas sociais, senhas ou detalhes de dinheiro com um estranho. Nunca envie dinheiro nem compartilhe códigos de verificação. Se alguém te pressionar a ir para outro app, saia — é um sinal de alerta. Não combine de encontrar pessoalmente alguém daqui. Não clique em links que um estranho te enviar. Guarde também seu número de telefone e e-mail só para você.", safety3Title: "Só voz, só 18+", safety3Desc: "Sem câmera, sem gravação e o chat da chamada não é guardado. O YAP é só para adultos, então tenha cuidado mesmo quando a conversa parecer amigável. Não podemos verificar a idade de ninguém. Um estranho ainda pode gravar com outro dispositivo, então não diga nada que você não queira que seja guardado. Não leia em voz alta frases ou números só porque um estranho pediu — um trecho curto da sua voz pode ser copiado. <a href=\"/about\">Leia os detalhes honestos de privacidade e segurança</a>.",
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
    faq1a: "Sim. Chamadas básicas são grátis — sem cartão, sem pagamento — e nunca exigirão tokens.",
    faq2q: "Preciso de conta?",
    faq2a: "Não. Sem cadastro, e-mail, telefone, perfil ou download. Abra o site e fale.",
    faq3q: "As chamadas são gravadas?",
    faq3a: "Não. Sem gravação, sem chat salvo, sem histórico. Os dados da sessão ficam só na memória do servidor enquanto você está conectado.",
    faq4q: "O que a outra pessoa vê?",
    faq4a: "Só sua bandeira, idioma e interesses escolhidos — nunca nome ou localização exata. Se conversar por mais de um minuto, seu código de amigo opcional é compartilhado. Como qualquer site, hospedagem e provedores de rede podem processar endereços IP; nossa Política de Privacidade explica isso com honestidade.",
    faq5q: "Com quem serei conectado?",
    faq5a: "Um estranho aleatório online. Primeiro idioma, região e interesses em comum, depois ampliamos.",
    faq6q: "E se alguém for rude?",
    faq6a: "Toque Pular ou Encerrar, ou denuncie. Quem reincide é limitado. YAP é só para adultos (18+). Nunca compartilhe informações pessoais nem envie dinheiro.",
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
    micError: "Precisamos do acesso ao microfone para conversar. Permita e tente de novo. Se você bloqueou antes, ative o microfone nas configurações do site no navegador e recarregue a página.",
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
    friendsNote: "Converse com alguém por mais de um minuto e vocês podem se adicionar como amigos, para se ligarem de volta sempre que a pessoa estiver com o YAP aberto. Seu código e sua lista de amigos ficam só neste navegador.",
    reportTitle: "Denunciar esse estranho?",
    reportBody: "A chamada vai terminar. Não guardamos gravações nem transcrições — sua denúncia só nos ajuda a limitar abusos repetidos.",
    reasonHarassment: "Assédio / abuso",
    reasonSpam: "Spam / golpe",
    reasonSexual: "Conteúdo sexual indesejado",
    reasonOther: "Outra coisa",
    keepTalking: "Continuar conversando",
    privacyTitle: "Privacidade, com honestidade",
    privacyP1: "O YAP não pede seu nome, e-mail, telefone nem perfil. As chamadas não são gravadas, o chat durante a chamada não fica salvo e não há histórico de chamadas. Os dados da sessão existem só na memória do servidor enquanto você está conectado e são apagados quando a chamada termina.",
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
    metaDescription: "和随机陌生人语音聊天，免费且匿名。无需账号、无需资料、无需摄像头、不录音、无需下载。支持 25 种语言和实时翻译字幕。18+.",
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
    tip2: "提示：字幕实时翻译对方的话——通话时点 CC。",
    tip3: "提示：语言不同时，聊天会自动翻译。",
    tip4: "提示：聊 1 分钟就可以把对方加为好友。",
    tip5: "提示：冷场时用 🎲 话题破冰。",
    ccHint: "🎙 实时字幕已开启——翻译会显示在这里",
 privacyP4: "自动翻译和实时字幕是可选的辅助功能：聊天和字幕文本可能会发送到翻译服务，你的浏览器也可能使用内置语音识别来生成字幕。你可以随时用 CC 按钮关闭字幕。我们不保存文字记录。",
    consent: "点击开始即表示你已满18岁并同意我们的", terms: "条款", and: "和", privacy: "隐私政策",
    online: "在线", offline: '离线',
    eyebrow: "两个陌生人。一个声音。没有身份。",
    title: "和陌生人<br />聊聊。",
    sub: "打开网站。找到陌生人。开始说话。<br />无需账号。没有资料。不会录音。",
    heroTrust: '免费。匿名。无需摄像头。无需下载。仅限18岁以上。只有你的声音。',
    captionTitle: "不同的国家。不同的语言。 <span class=\"accent\">同一场对话。</span>",
    captionSub: "实时字幕在对方说话时即时翻译——用你的语言说，读你自己的语言。",
    footerAnonLink: "与陌生人匿名语音聊天", footerHowLink: "YAP、隐私与安全如何运作",
    menuHowTitle: "YAP <span class=\"accent\">如何运作</span>", menuSafetyTitle: "匿名，<span class=\"accent\">出口就在你手中。</span>",
    howStep1Title: "1. 打开 YAP", howStep1Desc: "无需注册、邮箱、电话号码或个人资料。 免费，直接在浏览器里用，无需下载。", howStep2Title: "2. 点击开始通话", howStep2Desc: "允许使用麦克风。我们会为你匹配一位现在在线的陌生人——先按语言、地区和共同兴趣，然后扩大范围，不让你久等。", howStep3Title: "3. 直接聊", howStep3Desc: "以语音为主，可选聊天、表情反应和实时翻译字幕。随时跳过、结束或举报。 戴耳机有助于避免回声。 安静的地方能让你的声音更清晰。背景里的人声和声响可能会透露比你想分享的更多的信息。 静音能让你在做决定前有片刻思考的时间。",
    howDiff: "YAP有何不同：没有粉丝、没有点赞、没有要展示的个人资料。两个陌生人、一个声音、没有身份——基本通话保持免费，永不以代币设限。<a href=\"/about\">阅读YAP、隐私与安全的运作方式</a>。", howOmegle: "在找一个为语音而非视频打造的Omegle替代品？YAP是<a href=\"/anonymous-voice-chat\">匿名随机语音聊天</a>：无需个人资料、摄像头或注册，与全球陌生人交谈。", howHonest: "坦白说：通话不录音，聊天不保存，但没有任何网站是完全无痕的。托管、网络和TURN提供商可处理IP与连接元数据，直接的点对点通话可能向对方设备暴露你的IP。",
    safety1Title: "一键退出", safety1Desc: "要举报对方，请在跳过或结束前点“举报”——举报也会结束通话。 无需解释，立即跳过或结束任何通话。举报粗鲁或不当的人；屡犯者会被限制。如果对方看起来未满18岁，请离开并举报。如果你感到真正的威胁，请联系当地有关部门。如果通话感觉不对劲，相信你的直觉并离开——你不需要证据。", safety2Title: "守住你的匿名性", safety2Desc: "切勿向陌生人分享你的真实姓名、地址、居住的城市或街区、学校、工作单位、社交账号、密码或钱财信息。 切勿汇款或分享验证码。如果有人催你转到其他应用，请离开——那是危险信号。 不要约这里的人线下见面。不要点击陌生人发来的链接。 电话号码和电子邮箱也请只留给自己。", safety3Title: "仅语音，仅限18岁以上", safety3Desc: "无摄像头、无录音，通话聊天不保存。YAP仅限成人，即使聊天感觉友好也要小心。我们无法核实任何人的年龄。对方仍可能用另一台设备录音，所以不要说不想被保留的话。 不要因为陌生人要求就朗读句子或数字——一小段你的声音就可能被复制。 <a href=\"/about\">阅读真实的隐私与安全详情</a>。",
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
    faq1a: "是的。基本通话免费，无需银行卡、无需付款，永远不需要持有代币。",
    faq2q: "需要账号吗？",
    faq2a: "不需要。无需注册、邮箱、电话、资料或下载。打开网站就能聊。",
    faq3q: "通话会被录音吗？",
    faq3a: "不会。不录音、不保存聊天、没有历史记录。 会话数据只在你连接期间存在于服务器内存中。",
    faq4q: "对方能看到什么？",
    faq4a: "只有你选择的国旗、语言和兴趣——永远看不到姓名或确切位置。 如果聊超过一分钟，会分享你可选的好友代码。和任何网站一样，托管和网络服务商可能处理 IP 地址；我们的隐私政策会诚实说明。",
    faq5q: "我会和谁匹配？",
    faq5a: "一个随机在线的陌生人。先按语言、地区和共同兴趣寻找，然后扩大范围。",
    faq6q: "如果有人不礼貌？",
    faq6a: "点跳过或结束立即离开，或举报。屡次违规者会被限制。YAP 仅限成年人（18+）。 切勿分享个人信息，也不要汇款。",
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
    micError: "聊天需要麦克风权限。请允许后再试一次。 如果之前拒绝过，请在浏览器网站设置中开启麦克风，然后刷新页面。",
    rateLimited: "慢一点——一分钟后再试吧。",
    cooldown: "多次举报后你被暂时暂停了，请稍后再试。",
    disconnected: "连接断了，请再试一次。",
    reported: "谢谢你的举报，那通通话已经结束了。",
    hiccup: "连接有点卡——如果听不到对方，试试跳过。",
    footerTag: "YAP · 对另一头的人友善一点。",
    footerAbout: "YAP 是和真陌生人聊天的免费匿名语音聊天。没有账号，没有资料，不录音。聊就完了。",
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
    friendsNote: "和一个人聊超过一分钟，你们就可以互加好友，之后只要对方开着 YAP 就能回拨。你的代码和好友列表只存在这个浏览器里。",
    reportTitle: "举报这个陌生人？",
    reportBody: "通话会结束。我们不保存录音或文字记录——你的举报只是帮助我们限制反复滥用。",
    reasonHarassment: "骚扰 / 辱骂",
    reasonSpam: "垃圾信息 / 诈骗",
    reasonSexual: "不想要的性内容",
    reasonOther: "其他",
    keepTalking: "继续聊",
    privacyTitle: "隐私，说实话",
    privacyP1: "YAP 不会问你的姓名、邮箱、电话号码或个人资料。通话不录音，通话中的聊天不保存，也没有通话记录。会话数据只在你连接期间存在于服务器内存中，通话结束就会删除。",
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
    metaDescription: "تحدث صوتيًا مع شخص غريب عشوائي، مجانًا وبشكل مجهول. بلا حساب، بلا ملف شخصي، بلا كاميرا، بلا تسجيل، بلا تنزيل. 25 لغة مع ترجمة فورية مكتوبة. 18+.",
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
    tip2: "نصيحة: الترجمة الفورية تترجم كلام الطرف الآخر مباشرة — اضغط CC أثناء المكالمة.",
    tip3: "نصيحة: تُترجم الدردشة تلقائيًا عندما تختلف اللغات.",
    tip4: "نصيحة: تحدث دقيقة واحدة لإضافة شخص كصديق.",
    tip5: "نصيحة: 🎲 موضوع يكسر الصمت عندما يهدأ الحديث.",
    ccHint: "🎙 الترجمة الفورية مفعّلة — ستظهر الترجمة هنا",
 privacyP4: "الترجمة التلقائية والترجمة الفورية مساعدات اختيارية: قد يُرسَل نص الدردشة والترجمة الفورية إلى خدمة ترجمة، وقد يستخدم متصفحك التعرف على الصوت المدمج فيه لإنشاء الترجمة الفورية. أوقف الترجمة الفورية في أي وقت بزر CC. نحن لا نحتفظ بنصوص المحادثات.",
    consent: "بالضغط على ابدأ، تؤكد أن عمرك 18+ وتوافق على", terms: "الشروط", and: "و", privacy: "سياسة الخصوصية",
    online: "متصل", offline: 'غير متصل',
    eyebrow: "غريبان. صوت واحد. بلا هوية.",
    title: "تحدث مع<br />شخص غريب.",
    sub: "افتح الموقع. ابحث عن غريب. ابدأ الحديث.<br />بدون حساب. بدون ملف. بدون تسجيل.",
    heroTrust: 'مجانًا. مجهول. بلا كاميرا. بلا تنزيل. 18+ فقط. صوتك فقط.',
    captionTitle: "بلد مختلف. لغة مختلفة. <span class=\"accent\">نفس المحادثة.</span>",
    captionSub: "الترجمة المباشرة تترجم شريكك أثناء حديثه — تحدث بلغتك واقرأ بلغتك.",
    footerAnonLink: "محادثة صوتية مجهولة مع غرباء", footerHowLink: "كيف يعمل YAP والخصوصية والأمان",
    menuHowTitle: "كيف <span class=\"accent\">يعمل YAP</span>", menuSafetyTitle: "مجهول الهوية، و<span class=\"accent\">الخروج بيدك.</span>",
    howStep1Title: "١. افتح YAP", howStep1Desc: "بدون تسجيل أو بريد إلكتروني أو رقم هاتف أو ملف شخصي. مجاني، مباشرة في متصفحك — لا شيء لتنزيله.", howStep2Title: "٢. اضغط ابدأ التحدث", howStep2Desc: "اسمح بالميكروفون. نطابقك مع غريب متصل الآن — أولًا حسب اللغة والمنطقة والاهتمامات المشتركة، ثم أوسع حتى لا تنتظر طويلًا.", howStep3Title: "٣. تحدث فقط", howStep3Desc: "الصوت أولًا، مع دردشة اختيارية وتفاعلات وترجمة فورية مترجمة. تخطَّ أو أنهِ أو أبلغ في أي وقت. تساعد السماعات على تجنب الصدى. يساعد المكان الهادئ على وصول صوتك بوضوح. قد تكشف الأصوات والأحاديث من حولك أكثر مما تريد مشاركته. كتم الصوت يمنحك لحظة للتفكير قبل أن تقرر.",
    howDiff: "لماذا YAP مختلف: لا متابعون، لا إعجاب، لا ملف شخصي للاستعراض. غريبان، صوت واحد، بلا هوية — والمكالمات الأساسية تبقى مجانية، ولا تُحجب أبدًا بالرموز. <a href=\"/about\">اقرأ كيف يعمل YAP والخصوصية والسلامة</a>.", howOmegle: "تبحث عن بديل لـOmegle مصمم للصوت لا للفيديو؟ YAP هو <a href=\"/anonymous-voice-chat\">دردشة صوتية عشوائية مجهولة</a>: تحدث مع غرباء حول العالم دون ملف شخصي أو كاميرا أو تسجيل.", howHonest: "بصراحة: لا تُسجَّل المكالمات ولا تُحفظ الدردشة، لكن لا يوجد موقع بلا أثر. يمكن لمزودي الاستضافة والشبكة وTURN معالجة عنوان IP وبيانات الاتصال، وقد تُظهر المكالمة المباشرة بين الجهازين عنوان IP الخاص بك للجهاز الآخر.",
    safety1Title: "اخرج بلمسة واحدة", safety1Desc: "للإبلاغ عن شخص، اضغط «إبلاغ» قبل التخطي أو الإنهاء — الإبلاغ ينهي المكالمة أيضًا. تخطَّ أي مكالمة أو أنهِها فورًا دون شرح. أبلغ عن أي شخص وقح أو غير لائق؛ يتم تقييد المخالفين المتكررين. إذا بدا أن شخصًا ما دون 18 عامًا، فغادر وأبلغ عنه. إذا شعرت يومًا بتهديد حقيقي، فاتصل بالسلطات المحلية. إذا بدت المكالمة غريبة، ثق بهذا الشعور وغادر — لا تحتاج إلى دليل.", safety2Title: "حافظ على سرية هويتك", safety2Desc: "لا تشارك أبدًا اسمك الحقيقي أو عنوانك أو مدينتك أو حيّك أو مدرستك أو عملك أو حساباتك الاجتماعية أو كلمات المرور أو تفاصيل المال مع غريب. لا ترسل المال أبدًا ولا تشارك رموز التحقق. إذا ضغط عليك أحدهم للانتقال إلى تطبيق آخر، غادر — فهذه علامة تحذير. لا ترتّب للقاء شخص من هنا وجهًا لوجه. لا تنقر على الروابط التي يرسلها غريب. احتفظ برقم هاتفك وبريدك الإلكتروني لنفسك أيضًا.", safety3Title: "صوت فقط، 18+ فقط", safety3Desc: "بدون كاميرا وبدون تسجيل، ودردشة المكالمة لا تُحفظ. YAP للبالغين فقط، فكن حذرًا حتى لو بدت المحادثة ودية. لا يمكننا التحقق من عمر أي شخص. قد يسجّل الغريب المكالمة بجهاز آخر، فلا تقل شيئًا لا تريد الاحتفاظ به. لا تقرأ بصوت عالٍ جملًا أو أرقامًا لمجرد أن غريبًا طلب ذلك — يمكن نسخ مقطع قصير من صوتك. <a href=\"/about\">اقرأ تفاصيل الخصوصية والسلامة الصادقة</a>.",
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
    faq1a: "نعم. المكالمات الأساسية مجانية — بلا بطاقة وبلا دفع — ولن تتطلب رموزًا أبدًا.",
    faq2q: "هل أحتاج حسابًا؟",
    faq2a: "لا. بدون تسجيل أو بريد أو هاتف أو ملف أو تنزيل. افتح الموقع وتحدث.",
    faq3q: "هل تُسجَّل المكالمات؟",
    faq3a: "لا. لا تسجيل، ولا حفظ للدردشة، ولا سجل. بيانات الجلسة موجودة فقط في ذاكرة الخادم أثناء اتصالك.",
    faq4q: "ماذا يرى الطرف الآخر؟",
    faq4a: "فقط علم بلدك ولغتك واهتماماتك المختارة — أبدًا اسمك أو موقعك الدقيق. إذا تحدثت أكثر من دقيقة، تُشارك شيفرة الصديق الاختيارية. وكأي موقع، قد تعالج جهات الاستضافة والشبكة عناوين IP؛ وسياسة الخصوصية لدينا تشرح ذلك بصدق.",
    faq5q: "مع من سأقترن؟",
    faq5a: "غريب عشوائي متصل الآن. نبحث أولًا بلغتك ومنطقتك واهتماماتكما المشتركة ثم نوسّع.",
    faq6q: "إذا كان أحدهم وقحًا؟",
    faq6a: "اضغط تخطي أو إنهاء أو أبلغ. يتم تقييد المخالفين المتكررين. YAP للبالغين فقط (18+). لا تشارك معلوماتك الشخصية أبدًا ولا ترسل المال.",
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
    micError: "نحتاج إلى إذن الميكروفون للتحدث. اسمح به وحاول مرة أخرى. إذا حظرته من قبل، فعّل الميكروفون من إعدادات الموقع في متصفحك ثم أعد تحميل الصفحة.",
    rateLimited: "تمهّل قليلًا — حاول مرة أخرى بعد دقيقة.",
    cooldown: "تم إيقافك مؤقتًا بعد عدة بلاغات. حاول مرة أخرى لاحقًا.",
    disconnected: "انقطع الاتصال. حاول مرة أخرى.",
    reported: "شكرًا على الإبلاغ. انتهت تلك المكالمة.",
    hiccup: "هناك خلل في الاتصال — جرّب التخطي إذا لم تسمع الطرف الآخر.",
    footerTag: "YAP · كن لطيفًا مع الشخص في الطرف الآخر.",
    footerAbout: "YAP دردشة صوتية مجهولة ومجانية مع غرباء حقيقيين. بدون حساب، بدون ملف شخصي، بدون تسجيل. تحدث فقط.",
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
    friendsNote: "تحدث مع شخص لأكثر من دقيقة ويمكنكما إضافة بعضكما كأصدقاء، ثم الاتصال مجددًا متى كان YAP مفتوحًا لديه. يبقى رمزك وقائمة أصدقائك في هذا المتصفح فقط.",
    reportTitle: "الإبلاغ عن هذا الغريب؟",
    reportBody: "ستنتهي المكالمة. لا نحفظ تسجيلات أو نصوصًا مفرّغة — بلاغك يساعدنا فقط على الحد من الإساءة المتكررة.",
    reasonHarassment: "مضايقة / إساءة",
    reasonSpam: "رسائل مزعجة / احتيال",
    reasonSexual: "محتوى جنسي غير مرغوب",
    reasonOther: "شيء آخر",
    keepTalking: "واصل الحديث",
    privacyTitle: "الخصوصية، بصراحة",
    privacyP1: "لا يطلب YAP اسمك أو بريدك الإلكتروني أو رقم هاتفك أو ملفك الشخصي. لا تُسجَّل المكالمات، ولا تُحفظ الدردشة أثناء المكالمة، ولا يوجد سجل مكالمات. توجد بيانات الجلسة فقط في ذاكرة الخادم أثناء اتصالك وتُحذف عند انتهاء المكالمة.",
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
    metaDescription: "किसी अनजान व्यक्ति से आवाज़ में बात करें, मुफ़्त और गुमनाम। कोई खाता नहीं, कोई प्रोफ़ाइल नहीं, कोई कैमरा नहीं, कोई रिकॉर्डिंग नहीं, कोई डाउनलोड नहीं। लाइव अनुवाद कैप्शन के साथ 25 भाषाएँ। 18+.",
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
    tip2: "सुझाव: कैप्शन आपके साथी का लाइव अनुवाद करते हैं — कॉल में CC दबाएँ।",
    tip3: "सुझाव: भाषाएँ अलग हों तो चैट अपने-आप अनुवादित होती है।",
    tip4: "सुझाव: किसी को दोस्त बनाने के लिए 1 मिनट बात करें।",
    tip5: "सुझाव: जब चुप्पी हो जाए तो 🎲 विषय से बात शुरू करें।",
    ccHint: "🎙 लाइव कैप्शन चालू — अनुवाद यहाँ दिखेगा",
 privacyP4: "ऑटो-अनुवाद और लाइव कैप्शन वैकल्पिक सुविधाएँ हैं: चैट और कैप्शन का पाठ अनुवाद सेवा को भेजा जा सकता है, और आपका ब्राउज़र कैप्शन बनाने के लिए अपने अंतर्निहित वाक्-पहचान का उपयोग कर सकता है। CC बटन से कभी भी कैप्शन बंद करें। हम ट्रांसक्रिप्ट संग्रहीत नहीं करते।",
    consent: "शुरू दबाकर तुम पुष्टि करते हो कि तुम 18+ हो और हमारी", terms: "शर्तों", and: "और", privacy: "गोपनीयता नीति से सहमत हो",
    online: "ऑनलाइन", offline: 'ऑफ़लाइन',
    eyebrow: "दो अजनबी। एक आवाज़। कोई पहचान नहीं।",
    title: "किसी अजनबी से<br />बात करो।",
    sub: "साइट खोलो। अजनबी खोजो। बात शुरू करो।<br />कोई खाता नहीं। कोई प्रोफ़ाइल नहीं। कोई रिकॉर्डिंग नहीं।",
    heroTrust: 'मुफ़्त। गुमनाम। कोई कैमरा नहीं। कोई डाउनलोड नहीं। केवल 18+। सिर्फ़ आपकी आवाज़।',
    captionTitle: "अलग देश। अलग भाषा। <span class=\"accent\">वही बातचीत।</span>",
    captionSub: "लाइव कैप्शन बोलते समय ही आपके साथी का अनुवाद करते हैं — अपनी भाषा में बोलें, अपनी भाषा में पढ़ें।",
    footerAnonLink: "अजनबियों के साथ अनाम वॉयस चैट", footerHowLink: "YAP, गोपनीयता और सुरक्षा कैसे काम करते हैं",
    menuHowTitle: "YAP <span class=\"accent\">कैसे काम करता है</span>", menuSafetyTitle: "गुमनाम, <span class=\"accent\">निकास आपके हाथ में।</span>",
    howStep1Title: "1. YAP खोलें", howStep1Desc: "कोई साइन-अप, ईमेल, फ़ोन नंबर या प्रोफ़ाइल नहीं। मुफ़्त है, सीधे ब्राउज़र में — कुछ डाउनलोड नहीं करना।", howStep2Title: "2. बात शुरू करें दबाएँ", howStep2Desc: "अपना माइक्रोफ़ोन अनुमति दें। हम आपको अभी ऑनलाइन किसी अजनबी से जोड़ते हैं — पहले भाषा, क्षेत्र और साझा रुचियों के अनुसार, फिर व्यापक रूप से ताकि आप हमेशा इंतज़ार न करें।", howStep3Title: "3. बस बात करें", howStep3Desc: "आवाज़ पहले, वैकल्पिक चैट, प्रतिक्रियाएँ और लाइव अनुवादित कैप्शन के साथ। कभी भी छोड़ें, समाप्त करें या रिपोर्ट करें। हेडफ़ोन से गूँज से बचने में मदद मिलती है। शांत जगह से आपकी आवाज़ साफ़ सुनाई देती है।आस-पास की आवाज़ें और शोर आपकी इच्छा से ज़्यादा जानकारी दे सकते हैं। म्यूट करने से फैसला करने से पहले सोचने का एक पल मिलता है।",
    howDiff: "YAP अलग क्यों है: कोई फ़ॉलोअर नहीं, कोई लाइक नहीं, दिखाने के लिए कोई प्रोफ़ाइल नहीं। दो अजनबी, एक आवाज़, कोई पहचान नहीं — और बुनियादी कॉल मुफ़्त रहती हैं, कभी टोकन से बंद नहीं। <a href=\"/about\">पढ़ें YAP, गोपनीयता और सुरक्षा कैसे काम करते हैं</a>।", howOmegle: "वीडियो के बजाय आवाज़ के लिए बना Omegle विकल्प खोज रहे हैं? YAP <a href=\"/anonymous-voice-chat\">गुमनाम रैंडम वॉयस चैट</a> है: बिना प्रोफ़ाइल, कैमरा या साइन-अप के दुनिया भर के अजनबियों से बात करें।", howHonest: "ईमानदारी से: कॉल रिकॉर्ड नहीं होतीं और चैट संग्रहीत नहीं होती, लेकिन कोई वेबसाइट पूरी तरह बिना निशान नहीं होती। होस्टिंग, नेटवर्क और TURN प्रदाता IP व कनेक्शन मेटाडेटा प्रोसेस कर सकते हैं, और सीधी पीयर-टू-पीयर कॉल आपका IP दूसरे डिवाइस को दिखा सकती है।",
    safety1Title: "एक टैप में बाहर निकलें", safety1Desc: "किसी की रिपोर्ट करने के लिए, छोड़ने या समाप्त करने से पहले रिपोर्ट दबाएँ — रिपोर्ट करने से कॉल भी समाप्त हो जाती है। बिना स्पष्टीकरण किसी भी कॉल को तुरंत छोड़ें या समाप्त करें। असभ्य या अनुचित व्यक्ति की रिपोर्ट करें; बार-बार उल्लंघन करने वालों को सीमित किया जाता है। यदि कोई 18 वर्ष से कम उम्र का लगे, तो कॉल छोड़ें और रिपोर्ट करें। अगर आपको कभी सच में खतरा महसूस हो, तो अपने स्थानीय अधिकारियों से संपर्क करें।अगर कॉल अजीब लगे, तो अपनी भावना पर भरोसा करें और निकल जाएं — सबूत की ज़रूरत नहीं है।", safety2Title: "अपनी गुमनामी अपने पास रखें", safety2Desc: "अपना असली नाम, पता, शहर या मोहल्ला, स्कूल, कार्यस्थल, सोशल अकाउंट, पासवर्ड या पैसे की जानकारी किसी अजनबी से कभी साझा न करें।. कभी पैसे न भेजें और सत्यापन कोड साझा न करें। अगर कोई आपको दूसरे ऐप पर जाने के लिए दबाव डाले, तो निकल जाएं — यह चेतावनी का संकेत है। यहाँ मिले किसी व्यक्ति से आमने-सामने मिलने का वादा न करें। किसी अजनबी के भेजे लिंक पर क्लिक न करें। अपना फ़ोन नंबर और ईमेल भी अपने तक ही रखें।", safety3Title: "केवल आवाज़, केवल 18+", safety3Desc: "कोई कैमरा नहीं, कोई रिकॉर्डिंग नहीं, और कॉल चैट संग्रहीत नहीं होती। YAP केवल वयस्कों के लिए है, इसलिए बातचीत दोस्ताना लगे तब भी सावधान रहें। हम किसी की उम्र की पुष्टि नहीं कर सकते। कोई अजनबी किसी दूसरे डिवाइस से रिकॉर्ड कर सकता है, इसलिए ऐसी बात न कहें जिसे आप रखना न चाहें। किसी अजनबी के कहने पर वाक्य या संख्याएँ ज़ोर से न पढ़ें — आपकी आवाज़ की छोटी क्लिप भी कॉपी की जा सकती है। <a href=\"/about\">ईमानदार गोपनीयता और सुरक्षा विवरण पढ़ें</a>।",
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
    faq1a: "हाँ। बुनियादी कॉल मुफ़्त हैं — कोई कार्ड नहीं, कोई भुगतान नहीं — और टोकन कभी नहीं चाहिए।",
    faq2q: "क्या खाता चाहिए?",
    faq2a: "नहीं। पंजीकरण, ईमेल, फ़ोन, प्रोफ़ाइल या डाउनलोड नहीं। साइट खोलो और बात करो।",
    faq3q: "क्या कॉल रिकॉर्ड होती हैं?",
    faq3a: "नहीं। रिकॉर्डिंग नहीं, चैट सहेजा नहीं जाता, इतिहास नहीं। सेशन डेटा केवल आपके कनेक्ट रहने तक सर्वर मेमोरी में रहता है।",
    faq4q: "दूसरा व्यक्ति क्या देखता है?",
    faq4a: "सिर्फ़ तुम्हारा झंडा, भाषा और चुनी रुचियाँ — नाम या सटीक स्थान कभी नहीं। अगर एक मिनट से ज़्यादा बात हो, तो तुम्हारा वैकल्पिक फ्रेंड कोड साझा होता है। किसी भी साइट की तरह होस्टिंग और नेटवर्क प्रदाता IP पता प्रोसेस कर सकते हैं; हमारी गोपनीयता नीति यह ईमानदारी से बताती है।",
    faq5q: "मुझे किससे जोड़ा जाएगा?",
    faq5a: "ऑनलाइन किसी यादृच्छिक अजनबी से। पहले भाषा, क्षेत्र और साझा रुचियाँ, फिर खोज बढ़ाते हैं।",
    faq6q: "कोई बदतमीज़ हो तो?",
    faq6a: "छोड़ो या समाप्त दबाओ, या रिपोर्ट करो। बार-बार नियम तोड़ने वालों को सीमित किया जाता है। YAP केवल वयस्कों (18+) के लिए है। अपनी निजी जानकारी कभी साझा न करो और पैसे कभी न भेजो।",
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
    micError: "बात करने के लिए माइक्रोफ़ोन की अनुमति ज़रूरी है। कृपया अनुमति दो और फिर कोशिश करो। अगर तुमने पहले ब्लॉक किया था, तो ब्राउज़र की साइट सेटिंग्स में माइक चालू करके पेज फिर से लोड करो।",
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
    friendsNote: "किसी से एक मिनट से ज़्यादा बात करो और तुम एक-दूसरे को दोस्त बना सकते हो, फिर जब भी वह YAP खोले, वापस कॉल कर सकते हो। तुम्हारा कोड और दोस्तों की सूची सिर्फ़ इसी ब्राउज़र में रहती है।",
    reportTitle: "इस अजनबी की रिपोर्ट करें?",
    reportBody: "कॉल खत्म हो जाएगी। हम रिकॉर्डिंग या ट्रांसक्रिप्ट नहीं रखते — तुम्हारी रिपोर्ट सिर्फ़ बार-बार होने वाले दुरुपयोग को सीमित करने में मदद करती है।",
    reasonHarassment: "उत्पीड़न / गाली-गलौज",
    reasonSpam: "स्पैम / धोखाधड़ी",
    reasonSexual: "अवांछित यौन सामग्री",
    reasonOther: "कुछ और",
    keepTalking: "बात जारी रखो",
    privacyTitle: "गोपनीयता, ईमानदारी से",
    privacyP1: "YAP तुम्हारा नाम, ईमेल, फ़ोन नंबर या प्रोफ़ाइल नहीं माँगता। कॉल रिकॉर्ड नहीं होतीं, कॉल के दौरान की चैट सहेजी नहीं जाती, और कोई कॉल इतिहास नहीं है। सेशन डेटा सिर्फ़ तब तक सर्वर की मेमोरी में रहता है जब तक तुम जुड़े हो, और कॉल खत्म होते ही मिटा दिया जाता है।",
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
    metaDescription: "คุยเสียงกับคนแปลกหน้าแบบสุ่ม ฟรีและไม่ระบุตัวตน ไม่มีบัญชี ไม่มีโปรไฟล์ ไม่มีกล้อง ไม่มีการบันทึก ไม่ต้องดาวน์โหลด 25 ภาษา พร้อมคำบรรยายแปลสด 18+.",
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
    tip2: "เคล็ดลับ: คำบรรยายแปลคู่สนทนาของคุณแบบสด ๆ — แตะ CC ระหว่างโทร",
    tip3: "เคล็ดลับ: แชทจะแปลอัตโนมัติเมื่อภาษาต่างกัน",
    tip4: "เคล็ดลับ: คุย 1 นาทีเพื่อเพิ่มใครสักคนเป็นเพื่อน",
    tip5: "เคล็ดลับ: 🎲 หัวข้อช่วยทำลายความเงียบ",
    ccHint: "🎙 เปิดคำบรรยายสดแล้ว — คำแปลจะแสดงที่นี่",
 privacyP4: "การแปลอัตโนมัติและคำบรรยายสดเป็นตัวช่วยเสริม: ข้อความแชทและคำบรรยายอาจถูกส่งไปยังบริการแปลภาษา และเบราว์เซอร์ของคุณอาจใช้การรู้จำเสียงในตัวเพื่อสร้างคำบรรยาย ปิดคำบรรยายได้ทุกเมื่อด้วยปุ่ม CC เราไม่เก็บข้อความถอดเสียง",
    consent: "การแตะเริ่มถือว่าคุณยืนยันว่าอายุ 18+ และยอมรับ", terms: "ข้อกำหนด", and: "และ", privacy: "นโยบายความเป็นส่วนตัว",
    online: "ออนไลน์", offline: 'ออฟไลน์',
    eyebrow: "คนแปลกหน้าสองคน เสียงเดียว ไม่มีตัวตน",
    title: "คุยกับ<br />คนแปลกหน้า",
    sub: "เปิดเว็บ หาคนแปลกหน้า เริ่มคุยเลย<br />ไม่ต้องมีบัญชี ไม่มีโปรไฟล์ ไม่บันทึก",
    heroTrust: 'ฟรี ไม่ระบุตัวตน ไม่มีกล้อง ไม่ต้องดาวน์โหลด 18+ เท่านั้น มีแค่เสียงของคุณ',
    captionTitle: "คนละประเทศ คนละภาษา <span class=\"accent\">บทสนทนาเดียวกัน</span>",
    captionSub: "คำบรรยายสดแปลคู่สนทนาขณะที่เขาพูด — พูดภาษาของคุณ อ่านในภาษาของคุณ",
    footerAnonLink: "แชทเสียงไม่ระบุตัวตนกับคนแปลกหน้า", footerHowLink: "YAP ความเป็นส่วนตัว และความปลอดภัยทำงานอย่างไร",
    menuHowTitle: "YAP <span class=\"accent\">ทำงานอย่างไร</span>", menuSafetyTitle: "ไม่ระบุตัวตน <span class=\"accent\">ออกได้ทุกเมื่อ</span>",
    howStep1Title: "1. เปิด YAP", howStep1Desc: "ไม่ต้องสมัคร อีเมล เบอร์โทร หรือโปรไฟล์ ฟรี ใช้ในเบราว์เซอร์ได้เลย ไม่ต้องดาวน์โหลด", howStep2Title: "2. กดเริ่มคุย", howStep2Desc: "อนุญาตไมโครโฟนของคุณ เราจะจับคู่คุณกับคนแปลกหน้าที่ออนไลน์อยู่ตอนนี้ — ก่อนตามภาษา ภูมิภาค และความสนใจร่วมกัน แล้วขยายวงกว้างขึ้นเพื่อไม่ให้คุณรอนาน", howStep3Title: "3. คุยได้เลย", howStep3Desc: "เสียงเป็นหลัก พร้อมแชทเสริม รีแอ็กชัน และคำบรรยายแปลสด ข้าม จบ หรือรายงานได้ทุกเมื่อ หูฟังช่วยลดเสียงสะท้อน ที่เงียบช่วยให้เสียงของคุณชัดเจนขึ้น. เสียงคนและเสียงรอบตัวอาจเปิดเผยมากกว่าที่คุณตั้งใจจะแบ่งปัน การปิดเสียงช่วยให้มีเวลาคิดสักครู่ก่อนตัดสินใจ",
    howDiff: "ทำไม YAP ถึงต่าง: ไม่มีผู้ติดตาม ไม่มีไลก์ ไม่มีโปรไฟล์ให้โชว์ คนแปลกหน้าสองคน หนึ่งเสียง ไม่มีตัวตน — และการโทรพื้นฐานยังฟรี ไม่เคยถูกล็อกด้วยโทเคน <a href=\"/about\">อ่านว่า YAP ความเป็นส่วนตัว และความปลอดภัยทำงานอย่างไร</a>", howOmegle: "กำลังหาทางเลือกแทน Omegle ที่สร้างเพื่อเสียงแทนวิดีโอใช่ไหม? YAP คือ <a href=\"/anonymous-voice-chat\">แชทเสียงสุ่มแบบไม่ระบุตัวตน</a>: คุยกับคนแปลกหน้าทั่วโลกโดยไม่มีโปรไฟล์ กล้อง หรือการสมัคร", howHonest: "พูดตรง ๆ: การโทรไม่ถูกบันทึกและแชทไม่ถูกเก็บ แต่ไม่มีเว็บไซต์ใดไร้ร่องรอย ผู้ให้บริการโฮสติ้ง เครือข่าย และ TURN อาจประมวลผล IP และข้อมูลการเชื่อมต่อ และการโทรแบบ peer-to-peer โดยตรงอาจเปิดเผย IP ของคุณให้อุปกรณ์อีกฝ่าย",
    safety1Title: "ออกได้ในแตะเดียว", safety1Desc: "หากต้องการรายงานใคร ให้แตะรายงานก่อนข้ามหรือจบสาย — การรายงานจะจบสายด้วย ข้ามหรือจบการโทรใดก็ได้ทันที ไม่ต้องอธิบาย รายงานคนที่หยาบคายหรือไม่เหมาะสม ผู้กระทำซ้ำจะถูกจำกัด หากใครดูอายุต่ำกว่า 18 ปี ให้ออกและรายงาน หากรู้สึกถูกคุกคามจริง ๆ โปรดติดต่อเจ้าหน้าที่ในพื้นที่ของคุณ ถ้าการโทรดูแปลก ๆ ให้เชื่อความรู้สึกนั้นแล้วออกเลย ไม่ต้องมีหลักฐาน", safety2Title: "รักษาความไม่ระบุตัวตนของคุณไว้", safety2Desc: "อย่าแชร์ชื่อจริง ที่อยู่ เมืองหรือย่านที่อยู่ โรงเรียน ที่ทำงาน บัญชีโซเชียล รหัสผ่าน หรือรายละเอียดเงินของคุณกับคนแปลกหน้า. ห้ามโอนเงินหรือแชร์รหัสยืนยันเด็ดขาด ถ้ามีใครเร่งให้ย้ายไปแอปอื่น ให้ออกเลย นั่นคือสัญญาณเตือน อย่านัดเจอตัวจริงกับคนที่เจอที่นี่ อย่าคลิกลิงก์ที่คนแปลกหน้าส่งมา เก็บเบอร์โทรและอีเมลไว้กับตัวเองด้วย", safety3Title: "เสียงอย่างเดียว 18+ เท่านั้น", safety3Desc: "ไม่มีกล้อง ไม่มีการบันทึก และแชทระหว่างโทรไม่ถูกเก็บ YAP สำหรับผู้ใหญ่เท่านั้น จึงระวังแม้บทสนทนาจะดูเป็นมิตร เราไม่สามารถตรวจสอบอายุของใครได้ คนแปลกหน้ายังอาจบันทึกด้วยอุปกรณ์อื่นได้ จึงอย่าพูดสิ่งที่ไม่อยากให้ถูกเก็บไว้ อย่าอ่านประโยคหรือตัวเลขออกเสียงเพียงเพราะคนแปลกหน้าขอ — คลิปเสียงสั้น ๆ ของคุณก็ถูกเลียนแบบได้ <a href=\"/about\">อ่านรายละเอียดความเป็นส่วนตัวและความปลอดภัยอย่างตรงไปตรงมา</a>",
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
    faq1a: "ฟรี การโทรพื้นฐานฟรี ไม่ต้องใช้บัตร ไม่ต้องจ่าย และไม่ต้องถือโทเคนเลย",
    faq2q: "ต้องมีบัญชีไหม?",
    faq2a: "ไม่ต้อง ไม่สมัคร ไม่มีอีเมล เบอร์ โปรไฟล์ หรือดาวน์โหลด เปิดเว็บแล้วคุยเลย",
    faq3q: "สายถูกบันทึกไหม?",
    faq3a: "ไม่บันทึก ไม่เก็บแชท ไม่มีประวัติ ข้อมูลเซสชันอยู่เฉพาะในหน่วยความจำเซิร์ฟเวอร์ขณะคุณเชื่อมต่อเท่านั้น",
    faq4q: "อีกฝ่ายเห็นอะไร?",
    faq4a: "แค่ธงประเทศ ภาษา และความสนใจที่เลือก ไม่เห็นชื่อหรือตำแหน่งที่แน่นอน. หากคุยเกินหนึ่งนาที จะแชร์รหัสเพื่อนแบบเลือกได้ของคุณ เช่นเดียวกับทุกเว็บไซต์ ผู้ให้บริการโฮสติ้งและเครือข่ายอาจประมวลผลที่อยู่ IP นโยบายความเป็นส่วนตัวของเราอธิบายเรื่องนี้อย่างตรงไปตรงมา",
    faq5q: "จะจับคู่กับใคร?",
    faq5a: "คนแปลกหน้าแบบสุ่มที่ออนไลน์อยู่ ค้นจากภาษา ภูมิภาค และความสนใจร่วมกันก่อนแล้วขยาย",
    faq6q: "ถ้ามีคนหยาบคาย?",
    faq6a: "กดข้ามหรือวางสาย หรือรายงาน ผู้ที่ทำผิดซ้ำจะถูกจำกัด YAP สำหรับผู้ใหญ่ (18+) เท่านั้น อย่าแชร์ข้อมูลส่วนตัวและอย่าโอนเงินเด็ดขาด",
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
    micError: "ต้องอนุญาตไมค์ก่อนถึงจะคุยได้ อนุญาตแล้วลองอีกครั้งนะ ถ้าเคยบล็อกไว้ ให้เปิดไมค์ในการตั้งค่าเว็บไซต์ของเบราว์เซอร์ แล้วโหลดหน้าใหม่",
    rateLimited: "ช้าลงหน่อย — ลองอีกครั้งในอีกหนึ่งนาที",
    cooldown: "คุณถูกพักชั่วคราวหลังมีรายงานหลายครั้ง ลองอีกครั้งภายหลังนะ",
    disconnected: "การเชื่อมต่อหลุด ลองอีกครั้งนะ",
    reported: "ขอบคุณที่รายงาน สายนั้นจบลงแล้ว",
    hiccup: "การเชื่อมต่อสะดุด — ถ้าไม่ได้ยินเสียงเขา ลองกดข้ามดู",
    footerTag: "YAP · ใจดีกับคนที่อยู่อีกฝั่งหน่อยนะ",
    footerAbout: "YAP คือแชทเสียงไม่ระบุตัวตนฟรีกับคนแปลกหน้าตัวจริง ไม่มีบัญชี ไม่มีโปรไฟล์ ไม่บันทึก แค่คุยเลย",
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
    friendsNote: "คุยกับใครเกินหนึ่งนาทีก็เพิ่มกันเป็นเพื่อนได้ แล้วโทรกลับได้ทุกเมื่อที่เขาเปิด YAP อยู่ รหัสและรายชื่อเพื่อนของคุณอยู่ในเบราว์เซอร์นี้เท่านั้น",
    reportTitle: "รายงานคนแปลกหน้าคนนี้?",
    reportBody: "สายจะจบลง เราไม่เก็บเสียงบันทึกหรือบทถอดเสียง — รายงานของคุณแค่ช่วยให้เราจำกัดการละเมิดซ้ำๆ",
    reasonHarassment: "คุกคาม / ด่าทอ",
    reasonSpam: "สแปม / หลอกลวง",
    reasonSexual: "เนื้อหาทางเพศที่ไม่ต้องการ",
    reasonOther: "อย่างอื่น",
    keepTalking: "คุยต่อ",
    privacyTitle: "ความเป็นส่วนตัว แบบตรงไปตรงมา",
    privacyP1: "YAP ไม่ถามชื่อ อีเมล เบอร์โทร หรือโปรไฟล์ของคุณ สายไม่ถูกบันทึก แชทระหว่างสายไม่ถูกเก็บ และไม่มีประวัติการโทร ข้อมูลเซสชันมีอยู่แค่ในหน่วยความจำของเซิร์ฟเวอร์ขณะคุณเชื่อมต่ออยู่ และจะถูกลบเมื่อวางสาย",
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
    metaDescription: "Trò chuyện thoại với người lạ ngẫu nhiên, miễn phí và ẩn danh. Không tài khoản, không hồ sơ, không camera, không ghi âm, không tải xuống. 25 ngôn ngữ với phụ đề dịch trực tiếp. 18+.",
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
    tip2: "Mẹo: phụ đề dịch trực tiếp đối phương — chạm CC khi gọi.",
    tip3: "Mẹo: chat tự động dịch khi khác ngôn ngữ.",
    tip4: "Mẹo: nói chuyện 1 phút để thêm ai đó làm bạn.",
    tip5: "Mẹo: 🎲 Chủ đề phá vỡ sự im lặng.",
    ccHint: "🎙 Phụ đề trực tiếp đã bật — bản dịch hiện ở đây",
 privacyP4: "Dịch tự động và phụ đề trực tiếp là tính năng hỗ trợ tùy chọn: văn bản chat và phụ đề có thể được gửi tới dịch vụ dịch, và trình duyệt của bạn có thể dùng nhận dạng giọng nói tích hợp để tạo phụ đề. Tắt phụ đề bất cứ lúc nào bằng nút CC. Chúng tôi không lưu bản ghi văn bản.",
    consent: "Nhấn Bắt đầu nghĩa là bạn xác nhận đủ 18+ và đồng ý với", terms: "Điều khoản", and: "và", privacy: "Chính sách bảo mật",
    online: "đang online", offline: 'ngoại tuyến',
    eyebrow: "Hai người lạ. Một giọng nói. Không danh tính.",
    title: "NÓI CHUYỆN VỚI<br />NGƯỜI LẠ.",
    sub: "Mở trang. Tìm người lạ. Bắt đầu nói.<br />Không tài khoản. Không hồ sơ. Không ghi âm.",
    heroTrust: 'Miễn phí. Ẩn danh. Không camera. Không tải xuống. Chỉ 18+. Chỉ giọng nói của bạn.',
    captionTitle: "Khác quốc gia. Khác ngôn ngữ. <span class=\"accent\">Cùng một cuộc trò chuyện.</span>",
    captionSub: "Phụ đề trực tiếp dịch đối tác khi họ nói — nói bằng ngôn ngữ của bạn, đọc bằng ngôn ngữ của bạn.",
    footerAnonLink: "Trò chuyện thoại ẩn danh với người lạ", footerHowLink: "YAP, quyền riêng tư và an toàn hoạt động thế nào",
    menuHowTitle: "YAP <span class=\"accent\">hoạt động thế nào</span>", menuSafetyTitle: "Ẩn danh, <span class=\"accent\">lối ra trong tay bạn.</span>",
    howStep1Title: "1. Mở YAP", howStep1Desc: "Không đăng ký, email, số điện thoại hay hồ sơ. Miễn phí, ngay trong trình duyệt — không cần tải gì.", howStep2Title: "2. Nhấn Bắt đầu nói chuyện", howStep2Desc: "Cho phép micrô của bạn. Chúng tôi ghép bạn với một người lạ đang trực tuyến — trước theo ngôn ngữ, khu vực và sở thích chung, rồi rộng hơn để bạn không chờ mãi.", howStep3Title: "3. Cứ nói chuyện", howStep3Desc: "Giọng nói là chính, với chat tùy chọn, cảm xúc và phụ đề dịch trực tiếp. Bỏ qua, kết thúc hoặc báo cáo bất cứ lúc nào. Tai nghe giúp tránh tiếng vọng. Nơi yên tĩnh giúp giọng bạn rõ hơn. Tiếng người và âm thanh xung quanh có thể tiết lộ nhiều hơn điều bạn muốn chia sẻ. Tắt tiếng cho bạn một chút thời gian suy nghĩ trước khi quyết định.",
    howDiff: "Vì sao YAP khác biệt: không người theo dõi, không lượt thích, không hồ sơ để phô diễn. Hai người lạ, một giọng nói, không danh tính — và cuộc gọi cơ bản vẫn miễn phí, không bao giờ bị khóa bằng token. <a href=\"/about\">Đọc cách YAP, quyền riêng tư và an toàn hoạt động</a>.", howOmegle: "Đang tìm lựa chọn thay thế Omegle được tạo cho giọng nói thay vì video? YAP là <a href=\"/anonymous-voice-chat\">chat thoại ngẫu nhiên ẩn danh</a>: trò chuyện với người lạ khắp thế giới mà không cần hồ sơ, camera hay đăng ký.", howHonest: "Thật lòng: cuộc gọi không bị ghi âm và chat không được lưu, nhưng không trang web nào hoàn toàn không để lại dấu vết. Nhà cung cấp hosting, mạng và TURN có thể xử lý IP và siêu dữ liệu kết nối, và cuộc gọi ngang hàng trực tiếp có thể lộ IP của bạn cho thiết bị kia.",
    safety1Title: "Thoát bằng một chạm", safety1Desc: "Để báo cáo ai đó, hãy chạm Báo cáo trước khi Bỏ qua hoặc Kết thúc — báo cáo cũng kết thúc cuộc gọi. Bỏ qua hoặc kết thúc bất kỳ cuộc gọi nào ngay lập tức, không cần giải thích. Báo cáo người thô lỗ hoặc không phù hợp; người vi phạm lặp lại sẽ bị hạn chế. Nếu ai đó có vẻ dưới 18 tuổi, hãy rời đi và báo cáo. Nếu bạn cảm thấy bị đe dọa thật sự, hãy liên hệ cơ quan chức năng địa phương. Nếu cuộc gọi có cảm giác lạ, hãy tin vào cảm giác đó và rời đi — bạn không cần bằng chứng.", safety2Title: "Giữ sự ẩn danh của bạn", safety2Desc: "Không bao giờ chia sẻ tên thật, địa chỉ, thành phố hoặc khu vực bạn sống, trường học, nơi làm việc, tài khoản xã hội, mật khẩu hoặc chi tiết tiền bạc với người lạ. Không bao giờ gửi tiền hoặc chia sẻ mã xác thực. Nếu ai đó thúc giục bạn chuyển sang ứng dụng khác, hãy rời đi — đó là dấu hiệu cảnh báo. Đừng hẹn gặp trực tiếp người quen từ đây. Đừng nhấp vào liên kết người lạ gửi cho bạn. Hãy giữ số điện thoại và email của bạn cho riêng mình.", safety3Title: "Chỉ giọng nói, chỉ 18+", safety3Desc: "Không camera, không ghi âm và chat trong cuộc gọi không được lưu. YAP chỉ dành cho người lớn, hãy cẩn thận ngay cả khi cuộc trò chuyện có vẻ thân thiện. Chúng tôi không thể xác minh tuổi của bất kỳ ai. Người lạ vẫn có thể ghi âm bằng thiết bị khác, vì vậy đừng nói điều bạn không muốn bị lưu lại. Đừng đọc to câu hoặc số chỉ vì người lạ yêu cầu — một đoạn ngắn giọng của bạn cũng có thể bị sao chép. <a href=\"/about\">Đọc chi tiết trung thực về quyền riêng tư và an toàn</a>.",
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
    faq1a: "Có. Cuộc gọi cơ bản miễn phí — không cần thẻ, không thanh toán — và không bao giờ cần token.",
    faq2q: "Có cần tài khoản không?",
    faq2a: "Không. Không đăng ký, email, điện thoại, hồ sơ hay tải xuống. Mở trang và nói.",
    faq3q: "Cuộc gọi có bị ghi âm không?",
    faq3a: "Không. Không ghi âm, không lưu chat, không lịch sử. Dữ liệu phiên chỉ nằm trong bộ nhớ máy chủ khi bạn đang kết nối.",
    faq4q: "Người kia thấy gì?",
    faq4a: "Chỉ cờ quốc gia, ngôn ngữ và sở thích bạn chọn — không bao giờ thấy tên hay vị trí chính xác. Nếu nói chuyện hơn một phút, mã bạn bè tùy chọn của bạn sẽ được chia sẻ. Như mọi trang web, nhà cung cấp lưu trữ và mạng có thể xử lý địa chỉ IP; Chính sách quyền riêng tư của chúng tôi giải thích điều này một cách trung thực.",
    faq5q: "Tôi sẽ ghép với ai?",
    faq5a: "Một người lạ ngẫu nhiên đang online. Tìm theo ngôn ngữ, khu vực và sở thích chung trước, rồi mở rộng.",
    faq6q: "Nếu ai đó thô lỗ?",
    faq6a: "Nhấn Bỏ qua hoặc Kết thúc, hoặc Báo cáo. Người vi phạm nhiều lần sẽ bị giới hạn. YAP chỉ dành cho người lớn (18+). Đừng bao giờ chia sẻ thông tin cá nhân hay gửi tiền.",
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
    micError: "Cần quyền truy cập mic để nói chuyện. Hãy cho phép rồi thử lại nhé. Nếu bạn đã chặn trước đó, hãy bật mic trong cài đặt trang của trình duyệt rồi tải lại trang.",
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
    friendsNote: "Nói chuyện với ai đó hơn một phút là hai bạn có thể thêm nhau làm bạn bè, rồi gọi lại bất cứ lúc nào họ đang mở YAP. Mã và danh sách bạn bè của bạn chỉ ở trong trình duyệt này.",
    reportTitle: "Báo cáo người lạ này?",
    reportBody: "Cuộc gọi sẽ kết thúc. Chúng tôi không lưu bản ghi âm hay bản ghi chép — báo cáo của bạn chỉ giúp chúng tôi hạn chế hành vi lạm dụng lặp lại.",
    reasonHarassment: "Quấy rối / lăng mạ",
    reasonSpam: "Spam / lừa đảo",
    reasonSexual: "Nội dung tình dục không mong muốn",
    reasonOther: "Lý do khác",
    keepTalking: "Tiếp tục nói",
    privacyTitle: "Bảo mật, nói thật lòng",
    privacyP1: "YAP không hỏi tên, email, số điện thoại hay hồ sơ của bạn. Cuộc gọi không bị ghi âm, chat trong cuộc gọi không được lưu, và không có lịch sử cuộc gọi. Dữ liệu phiên chỉ tồn tại trong bộ nhớ máy chủ khi bạn đang kết nối và bị xóa khi cuộc gọi kết thúc.",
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
    metaDescription: "এলোমেলো অপরিচিতের সঙ্গে কণ্ঠে কথা বলুন, বিনামূল্যে ও বেনামে। কোনো অ্যাকাউন্ট নেই, প্রোফাইল নেই, ক্যামেরা নেই, রেকর্ডিং নেই, ডাউনলোড নেই। লাইভ অনুবাদ ক্যাপশনসহ 25টি ভাষা। 18+.",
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
    tip2: "টিপস: ক্যাপশন আপনার সঙ্গীকে লাইভ অনুবাদ করে — কলে CC চাপুন।",
    tip3: "টিপস: ভাষা আলাদা হলে চ্যাট স্বয়ংক্রিয়ভাবে অনুবাদ হয়।",
    tip4: "টিপস: কাউকে বন্ধু করতে ১ মিনিট কথা বলুন।",
    tip5: "টিপস: নীরবতা এলে 🎲 বিষয় দিয়ে কথা শুরু করুন।",
    ccHint: "🎙 লাইভ ক্যাপশন চালু — অনুবাদ এখানে দেখা যাবে",
 privacyP4: "অটো-অনুবাদ ও লাইভ ক্যাপশন ঐচ্ছিক সহায়ক: চ্যাট ও ক্যাপশনের লেখা অনুবাদ পরিষেবায় পাঠানো হতে পারে, এবং আপনার ব্রাউজার ক্যাপশন তৈরি করতে তার অন্তর্নির্মিত বক্তৃতা শনাক্তকরণ ব্যবহার করতে পারে। CC বোতাম দিয়ে যেকোনো সময় ক্যাপশন বন্ধ করুন। আমরা ট্রান্সক্রিপ্ট সংরক্ষণ করি না।",
    consent: "শুরু চাপলে তুমি নিশ্চিত করো যে তোমার বয়স 18+ এবং আমাদের", terms: "শর্তাবলী", and: "ও", privacy: "গোপনীয়তা নীতিতে সম্মত",
    online: "অনলাইন", offline: 'অফলাইন',
    eyebrow: "দুজন অপরিচিত। এক কণ্ঠ। কোনো পরিচয় নেই।",
    title: "অপরিচিতের সাথে<br />কথা বলো।",
    sub: "সাইট খোলো। অপরিচিত খোঁজো। কথা শুরু করো।<br />অ্যাকাউন্ট নেই। প্রোফাইল নেই। রেকর্ডিং নেই।",
    heroTrust: 'ফ্রি। বেনামি। ক্যামেরা নেই। ডাউনলোড নেই। শুধু 18+। শুধু আপনার কণ্ঠ।',
    captionTitle: "ভিন্ন দেশ। ভিন্ন ভাষা। <span class=\"accent\">একই কথোপকথন।</span>",
    captionSub: "লাইভ ক্যাপশন কথা বলার সময়ই আপনার সঙ্গীকে অনুবাদ করে — নিজের ভাষায় বলুন, নিজের ভাষায় পড়ুন।",
    footerAnonLink: "অপরিচিতদের সঙ্গে বেনামি ভয়েস চ্যাট", footerHowLink: "YAP, গোপনীয়তা ও নিরাপত্তা কীভাবে কাজ করে",
    menuHowTitle: "YAP <span class=\"accent\">কীভাবে কাজ করে</span>", menuSafetyTitle: "বেনামি, <span class=\"accent\">বেরোনো আপনার হাতে।</span>",
    howStep1Title: "1. YAP খুলুন", howStep1Desc: "কোনো সাইন-আপ, ইমেল, ফোন নম্বর বা প্রোফাইল নেই। ফ্রি, সরাসরি ব্রাউজারেই — কিছু ডাউনলোড করতে হবে না।", howStep2Title: "2. কথা শুরু করুন চাপুন", howStep2Desc: "আপনার মাইক্রোফোন অনুমতি দিন। আমরা এখন অনলাইনে থাকা একজন অপরিচিতের সঙ্গে মেলাই — প্রথমে ভাষা, অঞ্চল ও অভিন্ন আগ্রহ অনুযায়ী, তারপর আরও বিস্তৃত যাতে আপনি চিরকাল অপেক্ষা না করেন।", howStep3Title: "3. শুধু কথা বলুন", howStep3Desc: "কণ্ঠই প্রধান, ঐচ্ছিক চ্যাট, প্রতিক্রিয়া এবং লাইভ অনুবাদিত ক্যাপশনসহ। যেকোনো সময় এড়িয়ে যান, শেষ করুন বা রিপোর্ট করুন। হেডফোন প্রতিধ্বনি এড়াতে সাহায্য করে। শান্ত জায়গা আপনার কণ্ঠ স্পষ্ট শোনাতে সাহায্য করে।আশেপাশের কণ্ঠস্বর ও শব্দ আপনি যা জানাতে চান তার চেয়ে বেশি ফাঁস করে দিতে পারে। মিউট করলে সিদ্ধান্ত নেওয়ার আগে ভাবার একটু সময় পাবেন।",
    howDiff: "YAP কেন আলাদা: কোনো ফলোয়ার নেই, লাইক নেই, দেখানোর প্রোফাইল নেই। দুই অপরিচিত, এক কণ্ঠ, কোনো পরিচয় নেই — আর মৌলিক কল ফ্রি থাকে, কখনো টোকেনে আটকায় না। <a href=\"/about\">পড়ুন YAP, গোপনীয়তা ও নিরাপত্তা কীভাবে কাজ করে</a>।", howOmegle: "ভিডিওর বদলে কণ্ঠের জন্য তৈরি Omegle-এর বিকল্প খুঁজছেন? YAP হলো <a href=\"/anonymous-voice-chat\">বেনামি এলোমেলো ভয়েস চ্যাট</a>: প্রোফাইল, ক্যামেরা বা সাইন-আপ ছাড়াই বিশ্বজুড়ে অপরিচিতদের সঙ্গে কথা বলুন।", howHonest: "সত্যি বলতে: কল রেকর্ড হয় না এবং চ্যাট সংরক্ষিত হয় না, কিন্তু কোনো ওয়েবসাইটই সম্পূর্ণ চিহ্নহীন নয়। হোস্টিং, নেটওয়ার্ক ও TURN প্রদানকারীরা IP ও সংযোগের মেটাডেটা প্রক্রিয়া করতে পারে, আর সরাসরি পিয়ার-টু-পিয়ার কলে আপনার IP অন্য ডিভাইসে প্রকাশ পেতে পারে।",
    safety1Title: "এক ট্যাপে বেরিয়ে যান", safety1Desc: "কাউকে রিপোর্ট করতে, এড়িয়ে যাওয়া বা শেষ করার আগে রিপোর্ট চাপুন — রিপোর্ট করলে কলও শেষ হয়। কোনো ব্যাখ্যা ছাড়াই যেকোনো কল তাৎক্ষণিক এড়িয়ে যান বা শেষ করুন। অভদ্র বা অনুপযুক্ত কাউকে রিপোর্ট করুন; বারবার অপরাধীদের সীমাবদ্ধ করা হয়। কাউকে ১৮ বছরের কম মনে হলে বেরিয়ে যান এবং রিপোর্ট করুন। কখনো সত্যিকারের হুমকি অনুভব করলে স্থানীয় কর্তৃপক্ষের সঙ্গে যোগাযোগ করুন।কলটি অদ্ভুত মনে হলে সেই অনুভূতিকে বিশ্বাস করে বেরিয়ে যান — প্রমাণের দরকার নেই।", safety2Title: "আপনার গোপনীয়তা নিজের কাছে রাখুন", safety2Desc: "আপনার আসল নাম, ঠিকানা, শহর বা পাড়া, স্কুল, কর্মস্থল, সামাজিক অ্যাকাউন্ট, পাসওয়ার্ড বা টাকার বিবরণ কোনো অপরিচিতের সঙ্গে কখনো শেয়ার করবেন না।. কখনো টাকা পাঠাবেন না বা যাচাইকরণ কোড শেয়ার করবেন না। কেউ অন্য অ্যাপে যেতে চাপ দিলে বেরিয়ে যান — এটি সতর্ক সংকেত। এখান থেকে পরিচিত কারও সঙ্গে সরাসরি দেখা করার প্রতিশ্রুতি দেবেন না। অপরিচিতের পাঠানো লিঙ্কে ক্লিক করবেন না। আপনার ফোন নম্বর ও ইমেলও নিজের কাছেই রাখুন।", safety3Title: "শুধু কণ্ঠ, শুধু 18+", safety3Desc: "কোনো ক্যামেরা নেই, রেকর্ডিং নেই, এবং কলের চ্যাট সংরক্ষিত হয় না। YAP শুধু প্রাপ্তবয়স্কদের জন্য, তাই কথোপকথন বন্ধুত্বপূর্ণ মনে হলেও সতর্ক থাকুন। আমরা কারো বয়স যাচাই করতে পারি না। কোনো অপরিচিত ব্যক্তি অন্য ডিভাইস দিয়ে রেকর্ড করতে পারেন, তাই এমন কিছু বলবেন না যা আপনি রাখতে চান না। অপরিচিত কেউ বললেই বাক্য বা সংখ্যা জোরে পড়বেন না — আপনার কণ্ঠের ছোট ক্লিপও নকল করা যেতে পারে। <a href=\"/about\">সৎ গোপনীয়তা ও নিরাপত্তার বিবরণ পড়ুন</a>।",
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
    faq1a: "হ্যাঁ। মৌলিক কল ফ্রি — কার্ড নেই, পেমেন্ট নেই — এবং কখনো টোকেন লাগবে না।",
    faq2q: "অ্যাকাউন্ট লাগবে?",
    faq2a: "না। নিবন্ধন, ইমেইল, ফোন, প্রোফাইল বা ডাউনলোড নেই। সাইট খুলে কথা বলো।",
    faq3q: "কল রেকর্ড হয়?",
    faq3a: "না। রেকর্ডিং নেই, চ্যাট সংরক্ষণ নেই, ইতিহাস নেই। সেশন ডেটা শুধু আপনি সংযুক্ত থাকাকালীন সার্ভারের মেমোরিতে থাকে।",
    faq4q: "অন্য জন কী দেখে?",
    faq4a: "শুধু তোমার পতাকা, ভাষা ও বেছে নেওয়া আগ্রহ — নাম বা সঠিক অবস্থান কখনো নয়। এক মিনিটের বেশি কথা হলে তোমার ঐচ্ছিক বন্ধু কোড শেয়ার হয়। যেকোনো সাইটের মতো হোস্টিং ও নেটওয়ার্ক প্রদানকারীরা IP ঠিকানা প্রসেস করতে পারে; আমাদের গোপনীয়তা নীতিতে তা সততার সঙ্গে বলা আছে।",
    faq5q: "কার সাথে মিলবো?",
    faq5a: "অনলাইনে থাকা এলোমেলো অপরিচিত। আগে ভাষা, অঞ্চল ও অভিন্ন আগ্রহ, তারপর খোঁজ বাড়াই।",
    faq6q: "কেউ অভদ্র হলে?",
    faq6a: "এড়িয়ে যাও বা শেষ করো চাপো, অথবা রিপোর্ট করো। বারবার নিয়ম ভাঙলে সীমাবদ্ধ করা হয়। YAP শুধু প্রাপ্তবয়স্কদের (18+) জন্য। কখনো ব্যক্তিগত তথ্য শেয়ার করো না, টাকাও পাঠিয়ো না।",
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
    micError: "কথা বলতে মাইক্রোফোনের অনুমতি লাগবে। অনুমতি দিয়ে আবার চেষ্টা করো। আগে ব্লক করে থাকলে ব্রাউজারের সাইট সেটিংসে মাইক্রোফোন চালু করে পেজটি আবার লোড করো।",
    rateLimited: "একটু ধীরে — এক মিনিট পর আবার চেষ্টা করো।",
    cooldown: "একাধিক রিপোর্টের পর তোমাকে সাময়িকভাবে থামানো হয়েছে। পরে আবার চেষ্টা করো।",
    disconnected: "সংযোগ বিচ্ছিন্ন হয়েছে। আবার চেষ্টা করো।",
    reported: "রিপোর্টের জন্য ধন্যবাদ। কলটা শেষ হয়েছে।",
    hiccup: "সংযোগে ঝামেলা হচ্ছে — শুনতে না পেলে এড়িয়ে যাও চেপে দেখো।",
    footerTag: "YAP · ওপাশের মানুষটার সাথে ভালো ব্যবহার করো।",
    footerAbout: "YAP হলো আসল অপরিচিতদের সাথে ফ্রি বেনামি ভয়েস চ্যাট। অ্যাকাউন্ট নেই, প্রোফাইল নেই, রেকর্ডিং নেই। শুধু কথা বলো।",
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
    friendsNote: "কারো সাথে এক মিনিটের বেশি কথা বললে তোমরা একে অপরকে বন্ধু হিসেবে যোগ করতে পারবে, তারপর সে YAP খুললেই আবার কল করতে পারবে। তোমার কোড আর বন্ধুদের তালিকা শুধু এই ব্রাউজারেই থাকে।",
    reportTitle: "এই অপরিচিতকে রিপোর্ট করবে?",
    reportBody: "কলটা শেষ হয়ে যাবে। আমরা রেকর্ডিং বা ট্রান্সক্রিপ্ট রাখি না — তোমার রিপোর্ট শুধু বারবার অপব্যবহার সীমিত করতে সাহায্য করে।",
    reasonHarassment: "হয়রানি / গালিগালাজ",
    reasonSpam: "স্প্যাম / প্রতারণা",
    reasonSexual: "অনাকাঙ্ক্ষিত যৌন কন্টেন্ট",
    reasonOther: "অন্য কিছু",
    keepTalking: "কথা চালিয়ে যাও",
    privacyTitle: "গোপনীয়তা, সত্যি বলতে",
    privacyP1: "YAP তোমার নাম, ইমেইল, ফোন নম্বর বা প্রোফাইল চায় না। কল রেকর্ড হয় না, কলের মধ্যে চ্যাট সংরক্ষণ হয় না, আর কোনো কলের ইতিহাসও নেই। সেশনের ডেটা শুধু তুমি সংযুক্ত থাকা পর্যন্ত সার্ভারের মেমোরিতে থাকে এবং কল শেষ হলেই মুছে ফেলা হয়।",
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
    metaDescription: "Praat via stem met een willekeurige vreemde, gratis en anoniem. Geen account, geen profiel, geen camera, geen opname, geen download. 25 talen met live vertaalde ondertitels. 18+.",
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
    tip2: "Tip: ondertitels vertalen je gesprekspartner live — tik tijdens het gesprek op CC.",
    tip3: "Tip: chat wordt automatisch vertaald als de talen verschillen.",
    tip4: "Tip: praat 1 minuut om iemand als vriend toe te voegen.",
    tip5: "Tip: 🎲 Onderwerp breekt het ijs als het stil wordt.",
    ccHint: "🎙 Live ondertiteling aan — de vertaling verschijnt hier",
 privacyP4: "Automatische vertaling en live ondertitels zijn optionele hulpmiddelen: chat- en ondertiteltekst kan naar een vertaaldienst worden gestuurd, en je browser kan zijn ingebouwde spraakherkenning gebruiken om ondertitels te maken. Zet ondertitels uit wanneer je wilt met de CC-knop. We bewaren geen transcripten.",
    consent: "Door op Start te tikken bevestig je dat je 18+ bent en ga je akkoord met onze", terms: "Voorwaarden", and: "en", privacy: "Privacybeleid",
    online: "online", offline: 'offline',
    eyebrow: "Twee vreemden. Eén stem. Geen identiteit.",
    title: "PRAAT MET<br />EEN VREEMDE.",
    sub: "Open de site. Vind een vreemde. Begin te praten.<br />Geen account. Geen profiel. Geen opname.",
    heroTrust: 'Gratis. Anoniem. Geen camera. Geen download. Alleen 18+. Alleen je stem.',
    captionTitle: "Ander land. Andere taal. <span class=\"accent\">Hetzelfde gesprek.</span>",
    captionSub: "Live ondertitels vertalen je gesprekspartner terwijl die praat — praat in jouw taal, lees in de jouwe.",
    footerAnonLink: "Anonieme voicechat met vreemden", footerHowLink: "Hoe YAP, privacy en veiligheid werken",
    menuHowTitle: "Hoe YAP <span class=\"accent\">werkt</span>", menuSafetyTitle: "Anoniem, met <span class=\"accent\">de uitgang in jouw hand.</span>",
    howStep1Title: "1. Open YAP", howStep1Desc: "Geen aanmelding, e-mail, telefoonnummer of profiel. Gratis, direct in je browser — niets te downloaden.", howStep2Title: "2. Druk op Begin met praten", howStep2Desc: "Sta je microfoon toe. We koppelen je aan een vreemde die nu online is — eerst op taal, regio en gedeelde interesses, daarna breder zodat je niet eeuwig wacht.", howStep3Title: "3. Gewoon praten", howStep3Desc: "Stem eerst, met optionele chat, reacties en live vertaalde ondertiteling. Sla over, beëindig of meld wanneer je wilt. Een koptelefoon helpt echo te voorkomen. Een rustige plek helpt je stem duidelijk over te komen. Stemmen en geluiden op de achtergrond kunnen meer verraden dan je wilt delen. Dempen geeft je een moment om na te denken voordat je beslist.",
    howDiff: "Waarom YAP anders is: geen volgers, geen likes, geen profiel om mee te pronken. Twee vreemden, één stem, geen identiteit — en basisgesprekken blijven gratis, nooit geblokkeerd door tokens. <a href=\"/about\">Lees hoe YAP, privacy en veiligheid werken</a>.", howOmegle: "Zoek je een Omegle-alternatief dat voor stem in plaats van video is gebouwd? YAP is <a href=\"/anonymous-voice-chat\">anonieme willekeurige voicechat</a>: praat met vreemden wereldwijd zonder profiel, camera of aanmelding.", howHonest: "Eerlijk: gesprekken worden niet opgenomen en chat wordt niet bewaard, maar geen website is spoorloos. Hosting-, netwerk- en TURN-providers kunnen IP- en verbindingsmetadata verwerken, en een direct peer-to-peer-gesprek kan je IP aan het andere apparaat tonen.",
    safety1Title: "Vertrek met één tik", safety1Desc: "Om iemand te melden, tik je op Melden vóór Overslaan of Beëindigen — melden beëindigt het gesprek ook. Sla elk gesprek direct over of beëindig het, zonder uitleg. Meld iedereen die onbeleefd of ongepast is; herhaalde overtreders worden beperkt. Als iemand jonger dan 18 lijkt, vertrek dan en meld die persoon. Als je je echt bedreigd voelt, neem dan contact op met de plaatselijke autoriteiten. Als een gesprek vreemd aanvoelt, vertrouw op dat gevoel en vertrek — je hebt geen bewijs nodig.", safety2Title: "Houd je anonimiteit van jou", safety2Desc: "Deel nooit je echte naam, adres, stad of buurt, school, werkplek, social accounts, wachtwoorden of geldgegevens met een vreemde. Stuur nooit geld en deel geen verificatiecodes. Als iemand je naar een andere app probeert te duwen, vertrek dan — dat is een waarschuwingssignaal. Spreek niet af om iemand van hier in het echt te ontmoeten. Klik niet op links die een vreemde je stuurt. Houd ook je telefoonnummer en e-mail voor jezelf.", safety3Title: "Alleen stem, alleen 18+", safety3Desc: "Geen camera, geen opname en chat tijdens het gesprek wordt niet bewaard. YAP is alleen voor volwassenen, dus blijf voorzichtig, ook als een gesprek vriendelijk voelt. We kunnen niemands leeftijd verifiëren. Een vreemde kan toch met een ander apparaat opnemen, dus zeg niets dat je niet bewaard wilt hebben. Lees geen zinnen of getallen hardop voor omdat een vreemde daarom vraagt — een kort fragment van je stem kan worden gekopieerd. <a href=\"/about\">Lees de eerlijke privacy- en veiligheidsdetails</a>.",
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
    faq1a: "Ja. Basisgesprekken zijn gratis — geen kaart, geen betaling — en vereisen nooit tokens.",
    faq2q: "Heb ik een account nodig?",
    faq2a: "Nee. Geen registratie, e-mail, telefoon, profiel of download. Open de site en praat.",
    faq3q: "Worden gesprekken opgenomen?",
    faq3a: "Nee. Geen opname, geen bewaarde chat, geen geschiedenis. Sessiegegevens bestaan alleen in het servergeheugen zolang je verbonden bent.",
    faq4q: "Wat ziet de ander?",
    faq4a: "Alleen je vlag, taal en gekozen interesses — nooit je naam of exacte locatie. Praat je langer dan een minuut, dan wordt je optionele vriendencode gedeeld. Zoals elke site kunnen hosting- en netwerkproviders IP-adressen verwerken; ons privacybeleid legt dat eerlijk uit.",
    faq5q: "Met wie word ik gekoppeld?",
    faq5a: "Een willekeurige vreemde online. Eerst taal, regio en gedeelde interesses, dan breder.",
    faq6q: "Als iemand grof is?",
    faq6a: "Tik Overslaan of Beëindigen, of meld hem. Wie herhaaldelijk in de fout gaat, wordt beperkt. YAP is alleen voor volwassenen (18+). Deel nooit persoonlijke informatie en stuur nooit geld.",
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
    micError: "Toegang tot je microfoon is nodig om te praten. Geef toestemming en probeer het opnieuw. Als je het eerder blokkeerde, zet je microfoon dan aan in de site-instellingen van je browser en herlaad de pagina.",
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
    friendsNote: "Praat langer dan een minuut met iemand en jullie kunnen elkaar als vriend toevoegen, om elkaar terug te bellen zodra de ander YAP open heeft. Je code en vriendenlijst blijven alleen in deze browser.",
    reportTitle: "Deze vreemde melden?",
    reportBody: "Het gesprek wordt beëindigd. We bewaren geen opnames of transcripties — je melding helpt ons alleen om herhaald misbruik te beperken.",
    reasonHarassment: "Intimidatie / misbruik",
    reasonSpam: "Spam / oplichting",
    reasonSexual: "Ongewenste seksuele inhoud",
    reasonOther: "Iets anders",
    keepTalking: "Blijf praten",
    privacyTitle: "Privacy, eerlijk gezegd",
    privacyP1: "YAP vraagt niet om je naam, e-mail, telefoonnummer of profiel. Gesprekken worden niet opgenomen, chat tijdens het gesprek wordt niet bewaard en er is geen gespreksgeschiedenis. Sessiegegevens bestaan alleen in het servergeheugen zolang je verbonden bent en worden verwijderd zodra het gesprek eindigt.",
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
    metaDescription: "Makipag-usap sa boses sa random na estranghero, libre at anonymous. Walang account, walang profile, walang camera, walang recording, walang download. 25 wika na may live translated captions. 18+.",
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
    tip2: "Tip: isinasalin ng captions nang live ang kausap mo — pindutin ang CC habang tumatawag.",
    tip3: "Tip: awtomatikong isinasalin ang chat kapag magkaiba ang wika.",
    tip4: "Tip: makipag-usap ng 1 minuto para magdagdag ng kaibigan.",
    tip5: "Tip: 🎲 Paksa ang pangbasag ng katahimikan.",
    ccHint: "🎙 Naka-on ang live captions — dito lalabas ang salin",
 privacyP4: "Opsyonal na tulong ang auto-translate at live captions: maaaring ipadala ang teksto ng chat at caption sa serbisyo ng pagsasalin, at maaaring gamitin ng browser mo ang built-in nitong speech recognition para gumawa ng captions. I-off ang captions anumang oras gamit ang CC button. Hindi kami nag-iimbak ng transcript.",
    consent: "Sa pag-tap ng Simula, kinukumpirma mong 18+ ka at sumasang-ayon sa aming", terms: "Mga Tuntunin", and: "at", privacy: "Patakaran sa Privacy",
    online: "online", offline: 'offline',
    eyebrow: "Dalawang estranghero. Isang boses. Walang pagkakakilanlan.",
    title: "MAKIPAG-USAP SA<br />ESTRANGHERO.",
    sub: "Buksan ang site. Humanap ng estranghero. Magsimulang magsalita.<br />Walang account. Walang profile. Walang recording.",
    heroTrust: 'Libre. Anonimo. Walang camera. Walang download. 18+ lang. Boses mo lang.',
    captionTitle: "Ibang bansa. Ibang wika. <span class=\"accent\">Iisang usapan.</span>",
    captionSub: "Isinasalin ng live captions ang kausap mo habang nagsasalita siya — magsalita sa wika mo, magbasa sa wika mo.",
    footerAnonLink: "Anonymous voice chat kasama ang mga estranghero", footerHowLink: "Paano gumagana ang YAP, privacy at kaligtasan",
    menuHowTitle: "Paano <span class=\"accent\">gumagana ang YAP</span>", menuSafetyTitle: "Anonymous, <span class=\"accent\">nasa kamay mo ang paglabas.</span>",
    howStep1Title: "1. Buksan ang YAP", howStep1Desc: "Walang sign-up, email, numero ng telepono, o profile. Libre, diretso sa browser mo — walang ida-download.", howStep2Title: "2. Pindutin ang Simulang Makipag-usap", howStep2Desc: "Payagan ang iyong mikropono. Ipapares ka namin sa isang estrangherong online ngayon — una ayon sa wika, rehiyon, at magkatulad na interes, pagkatapos mas malawak para hindi ka maghintay nang matagal.", howStep3Title: "3. Makipag-usap lang", howStep3Desc: "Boses muna, may opsyonal na chat, reaksyon, at live na isinaling caption. Laktawan, tapusin, o i-report anumang oras. Nakakatulong ang headphones para maiwasan ang echo. Nakakatulong ang tahimik na lugar para maging malinaw ang boses mo. Ang mga boses at tunog sa paligid ay maaaring magbunyag ng higit pa sa gusto mong ibahagi. Ang pag-mute ay nagbibigay ng sandali para mag-isip bago magdesisyon.",
    howDiff: "Bakit iba ang YAP: walang followers, walang likes, walang profile na ipapakita. Dalawang estranghero, isang boses, walang identity — at libre pa rin ang basic calls, hindi kailanman naka-lock sa token. <a href=\"/about\">Basahin kung paano gumagana ang YAP, privacy, at kaligtasan</a>.", howOmegle: "Naghahanap ng alternatibo sa Omegle na ginawa para sa boses imbes na video? Ang YAP ay <a href=\"/anonymous-voice-chat\">anonymous random voice chat</a>: makipag-usap sa mga estranghero sa buong mundo nang walang profile, camera, o sign-up.", howHonest: "Sa totoo lang: hindi nire-record ang mga tawag at hindi iniimbak ang chat, pero walang website na walang bakas. Maaaring iproseso ng hosting, network, at TURN providers ang IP at connection metadata, at maaaring maipakita ng direktang peer-to-peer call ang IP mo sa kabilang device.",
    safety1Title: "Umalis sa isang tap", safety1Desc: "Para i-report ang isang tao, i-tap ang I-report bago Laktawan o Tapusin — tinatapos din ng pag-report ang tawag. Laktawan o tapusin ang anumang tawag agad, walang paliwanag. I-report ang bastos o hindi angkop; nililimitahan ang paulit-ulit na lumalabag. Kung mukhang wala pang 18 ang kausap, umalis at i-report siya. Kung talagang nakakaramdam ka ng banta, makipag-ugnayan sa lokal na awtoridad. Kung kakaiba ang pakiramdam ng tawag, magtiwala sa pakiramdam na iyon at umalis — hindi mo kailangan ng patunay.", safety2Title: "Panatilihing iyo ang anonymity", safety2Desc: "Huwag kailanman ibahagi ang tunay mong pangalan, address, lungsod o barangay na tinitirhan mo, paaralan, trabaho, social accounts, password, o detalye ng pera sa estranghero. Huwag kailanman magpadala ng pera o magbahagi ng verification codes. Kung may pumipilit sa iyong lumipat sa ibang app, umalis ka — babala iyon. Huwag makipagkita nang personal sa taong nakilala rito. Huwag i-click ang mga link na ipinapadala ng estranghero. Itago rin ang numero ng telepono at email mo para sa sarili mo lang.", safety3Title: "Boses lang, 18+ lang", safety3Desc: "Walang camera, walang recording, at hindi iniimbak ang chat sa tawag. Para sa adults lang ang YAP, kaya mag-ingat kahit mukhang friendly ang usapan. Hindi namin mabe-verify ang edad ng sinuman. Maaari pa ring mag-record ang kausap gamit ang ibang device, kaya huwag magsabi ng ayaw mong maitago. Huwag magbasa nang malakas ng mga pangungusap o numero dahil lang hiniling ng estranghero — maaaring kopyahin kahit maikling clip ng boses mo. <a href=\"/about\">Basahin ang tapat na detalye ng privacy at kaligtasan</a>.",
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
    faq1a: "Oo. Libre ang basic calls — walang card, walang bayad — at hindi kailanman mangangailangan ng token.",
    faq2q: "Kailangan ba ng account?",
    faq2a: "Hindi. Walang sign-up, email, telepono, profile o download. Buksan ang site at magsalita.",
    faq3q: "Nire-record ba ang calls?",
    faq3a: "Hindi. Walang recording, hindi sine-save ang chat, walang history. Ang session data ay nasa memory lang ng server habang naka-connect ka.",
    faq4q: "Ano ang nakikita ng kausap?",
    faq4a: "Bandila, wika at piniling interests mo lang — hindi pangalan o eksaktong lokasyon. Kung mahigit isang minuto kayong nag-usap, ibinabahagi ang optional friend code mo. Tulad ng anumang site, maaaring iproseso ng hosting at network providers ang IP address; tapat itong ipinaliliwanag ng aming Privacy Policy.",
    faq5q: "Sino ang makaka-match ko?",
    faq5a: "Random na estrangherong online. Wika, rehiyon at magkaparehong interes muna, tapos palawakin.",
    faq6q: "Kung may bastos?",
    faq6a: "Pindutin ang Laktawan o Tapusin, o i-report. Nililimitahan ang paulit-ulit na lumalabag. Pang-adulto lang ang YAP (18+). Huwag magbahagi ng personal na impormasyon at huwag magpadala ng pera.",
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
    micError: "Kailangan ng access sa mikropono para makapagsalita. Pakipayagan at subukan ulit. Kung na-block mo ito dati, i-on ang mikropono sa site settings ng browser mo, tapos i-reload ang page.",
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
    friendsNote: "Makipag-usap nang mahigit isang minuto at maaari ninyong idagdag ang isa't isa bilang kaibigan, tapos magtawagan ulit tuwing nakabukas ang YAP niya. Ang code at listahan ng kaibigan mo ay nananatili lang sa browser na ito.",
    reportTitle: "I-report ang estrangherong ito?",
    reportBody: "Matatapos ang tawag. Hindi kami nag-iimbak ng recording o transcript — nakakatulong lang ang report mo para limitahan ang paulit-ulit na pang-aabuso.",
    reasonHarassment: "Pangha-harass / pang-aabuso",
    reasonSpam: "Spam / scam",
    reasonSexual: "Hindi gustong sexual content",
    reasonOther: "Iba pa",
    keepTalking: "Ituloy ang usap",
    privacyTitle: "Privacy, nang tapat",
    privacyP1: "Hindi humihingi ang YAP ng pangalan, email, numero ng telepono, o profile mo. Hindi nire-record ang mga tawag, hindi sine-save ang chat sa tawag, at walang history ng tawag. Ang session data ay nasa memory lang ng server habang konektado ka at binubura pag natapos ang tawag.",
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
    metaDescription: "Parla a voce con uno sconosciuto casuale, gratis e in anonimato. Niente account, niente profilo, niente fotocamera, niente registrazioni, niente download. 25 lingue con sottotitoli tradotti in diretta. 18+.",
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
    tip2: "Consiglio: i sottotitoli traducono il tuo interlocutore in diretta — tocca CC durante la chiamata.",
    tip3: "Consiglio: la chat si traduce automaticamente se le lingue sono diverse.",
    tip4: "Consiglio: parla 1 minuto per aggiungere qualcuno come amico.",
    tip5: "Consiglio: 🎲 Argomento rompe il ghiaccio quando cala il silenzio.",
    ccHint: "🎙 Sottotitoli live attivi — la traduzione appare qui",
 privacyP4: "La traduzione automatica e i sottotitoli in diretta sono aiuti facoltativi: il testo della chat e dei sottotitoli può essere inviato a un servizio di traduzione, e il tuo browser può usare il riconoscimento vocale integrato per creare i sottotitoli. Disattiva i sottotitoli quando vuoi con il pulsante CC. Non conserviamo trascrizioni.",
    consent: "Toccando Inizia confermi di avere 18+ e accetti i nostri", terms: "Termini", and: "e", privacy: "Informativa privacy",
    online: "online", offline: 'offline',
    eyebrow: "Due sconosciuti. Una voce. Nessuna identità.",
    title: "PARLA CON<br />UNO SCONOSCIUTO.",
    sub: "Apri il sito. Trova uno sconosciuto. Inizia a parlare.<br />Nessun account. Nessun profilo. Nessuna registrazione.",
    heroTrust: 'Gratis. Anonimo. Niente fotocamera. Nessun download. Solo 18+. Solo la tua voce.',
    captionTitle: "Un altro paese. Un’altra lingua. <span class=\"accent\">La stessa conversazione.</span>",
    captionSub: "I sottotitoli live traducono il tuo interlocutore mentre parla — parla nella tua lingua, leggi nella tua.",
    footerAnonLink: "Chat vocale anonima con sconosciuti", footerHowLink: "Come funzionano YAP, privacy e sicurezza",
    menuHowTitle: "Come <span class=\"accent\">funziona YAP</span>", menuSafetyTitle: "Anonimo, con <span class=\"accent\">l'uscita in mano tua.</span>",
    howStep1Title: "1. Apri YAP", howStep1Desc: "Nessuna registrazione, email, numero di telefono o profilo. Gratis, direttamente nel browser, niente da scaricare.", howStep2Title: "2. Premi Inizia a parlare", howStep2Desc: "Consenti il microfono. Ti abbiniamo a uno sconosciuto online ora — prima per lingua, regione e interessi condivisi, poi più ampio per non farti aspettare in eterno.", howStep3Title: "3. Parla e basta", howStep3Desc: "Prima la voce, con chat opzionale, reazioni e sottotitoli tradotti in diretta. Salta, termina o segnala quando vuoi. Le cuffie aiutano a evitare l'eco. Un posto tranquillo aiuta la tua voce a sentirsi chiaramente. Voci e rumori di fondo possono rivelare più di quanto vuoi condividere. Silenziarti ti dà un momento per pensare prima di decidere.",
    howDiff: "Perché YAP è diverso: niente follower, niente like, nessun profilo da esibire. Due estranei, una voce, nessuna identità — e le chiamate base restano gratuite, mai bloccate da token. <a href=\"/about\">Leggi come funzionano YAP, privacy e sicurezza</a>.", howOmegle: "Cerchi un'alternativa a Omegle pensata per la voce invece che per il video? YAP è una <a href=\"/anonymous-voice-chat\">chat vocale casuale anonima</a>: parla con estranei in tutto il mondo senza profilo, fotocamera o registrazione.", howHonest: "Onestamente: le chiamate non vengono registrate e la chat non viene salvata, ma nessun sito è senza tracce. Provider di hosting, rete e TURN possono trattare IP e metadati di connessione, e una chiamata diretta peer-to-peer può esporre il tuo IP all'altro dispositivo.",
    safety1Title: "Esci con un tocco", safety1Desc: "Per segnalare qualcuno, tocca Segnala prima di Salta o Termina: segnalare termina anche la chiamata. Salta o termina qualsiasi chiamata subito, senza spiegazioni. Segnala chi è maleducato o inappropriato; i recidivi vengono limitati. Se qualcuno sembra avere meno di 18 anni, esci e segnalalo. Se ti senti davvero minacciato, contatta le autorità locali. Se una chiamata ti sembra strana, fidati di quella sensazione e lascia — non ti servono prove.", safety2Title: "Mantieni il tuo anonimato", safety2Desc: "Non condividere mai nome vero, indirizzo, città o quartiere, scuola, lavoro, account social, password o dettagli di denaro con uno sconosciuto. Non inviare mai denaro né condividere codici di verifica. Se qualcuno ti spinge a passare a un'altra app, esci: è un segnale d'allarme. Non darti appuntamento di persona con qualcuno conosciuto qui. Non cliccare sui link che ti manda uno sconosciuto. Tieni anche numero di telefono ed email solo per te.", safety3Title: "Solo voce, solo 18+", safety3Desc: "Nessuna fotocamera, nessuna registrazione e la chat in chiamata non viene salvata. YAP è solo per adulti, quindi resta attento anche se una conversazione sembra amichevole. Non possiamo verificare l'età di nessuno. Uno sconosciuto potrebbe comunque registrare con un altro dispositivo, quindi non dire nulla che non vorresti fosse conservato. Non leggere ad alta voce frasi o numeri solo perché te lo chiede uno sconosciuto: una breve clip della tua voce può essere copiata. <a href=\"/about\">Leggi i dettagli onesti su privacy e sicurezza</a>.",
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
    faq1a: "Sì. Le chiamate base sono gratis — nessuna carta, nessun pagamento — e non richiederanno mai token.",
    faq2q: "Serve un account?",
    faq2a: "No. Niente registrazione, e-mail, telefono, profilo o download. Apri il sito e parla.",
    faq3q: "Le chiamate sono registrate?",
    faq3a: "No. Nessuna registrazione, chat non salvata, nessuna cronologia. I dati della sessione vivono solo nella memoria del server mentre sei connesso.",
    faq4q: "Cosa vede l’altra persona?",
    faq4a: "Solo bandiera, lingua e interessi scelti — mai nome o posizione esatta. Se parli per più di un minuto, viene condiviso il tuo codice amico facoltativo. Come ogni sito, hosting e fornitori di rete possono trattare indirizzi IP; la nostra Informativa sulla privacy lo spiega onestamente.",
    faq5q: "Con chi sarò abbinato?",
    faq5a: "Uno sconosciuto casuale online. Prima lingua, regione e interessi comuni, poi allarghiamo.",
    faq6q: "Se qualcuno è maleducato?",
    faq6a: "Tocca Salta o Termina, oppure segnalalo. Chi recidiva viene limitato. YAP è solo per adulti (18+). Non condividere mai informazioni personali e non inviare mai denaro.",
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
    micError: "Serve l’accesso al microfono per parlare. Consentilo e riprova. Se l’avevi bloccato, attiva il microfono nelle impostazioni del sito del browser e ricarica la pagina.",
    rateLimited: "Piano piano — riprova tra un minuto.",
    cooldown: "Sei in pausa temporanea dopo più segnalazioni. Riprova più tardi.",
    disconnected: "Connessione persa. Riprova.",
    reported: "Grazie per la segnalazione. Quella chiamata è terminata.",
    hiccup: "Intoppo di connessione — prova Salta se non senti l’altra persona.",
    footerTag: "YAP · sii gentile con la persona dall’altra parte.",
    footerAbout: "YAP è una chat vocale anonima e gratuita con sconosciuti veri. Nessun account, nessun profilo, nessuna registrazione. Parla e basta.",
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
    friendsNote: "Parla con qualcuno per più di un minuto e potrete aggiungervi come amici, per richiamarvi quando l’altra persona ha YAP aperto. Il tuo codice e la tua lista amici restano solo in questo browser.",
    reportTitle: "Segnalare questo sconosciuto?",
    reportBody: "La chiamata finirà. Non salviamo registrazioni né trascrizioni — la tua segnalazione ci aiuta solo a limitare gli abusi ripetuti.",
    reasonHarassment: "Molestie / abusi",
    reasonSpam: "Spam / truffe",
    reasonSexual: "Contenuti sessuali indesiderati",
    reasonOther: "Altro",
    keepTalking: "Continua a parlare",
    privacyTitle: "Privacy, con onestà",
    privacyP1: "YAP non ti chiede nome, e-mail, telefono né profilo. Le chiamate non vengono registrate, la chat durante la chiamata non viene salvata e non c’è nessuna cronologia delle chiamate. I dati della sessione esistono solo nella memoria del server mentre sei connesso e vengono cancellati quando la chiamata finisce.",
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
    metaDescription: "Berbual suara dengan orang asing secara rawak, percuma dan tanpa nama. Tiada akaun, tiada profil, tiada kamera, tiada rakaman, tiada muat turun. 25 bahasa dengan kapsyen terjemahan langsung. 18+.",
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
    tip2: "Petua: kapsyen menterjemah rakan sembang anda secara langsung — ketik CC semasa panggilan.",
    tip3: "Petua: sembang diterjemah secara automatik apabila bahasa berbeza.",
    tip4: "Petua: berbual 1 minit untuk menambah seseorang sebagai kawan.",
    tip5: "Petua: 🎲 Topik memecahkan kesunyian.",
    ccHint: "🎙 Sari kata langsung aktif — terjemahan muncul di sini",
 privacyP4: "Terjemahan automatik dan kapsyen langsung ialah bantuan pilihan: teks sembang dan kapsyen mungkin dihantar ke perkhidmatan terjemahan, dan pelayar anda mungkin menggunakan pengecaman pertuturan terbina dalamnya untuk membuat kapsyen. Matikan kapsyen pada bila-bila masa dengan butang CC. Kami tidak menyimpan transkrip.",
    consent: "Dengan menekan Mula, anda mengesahkan berumur 18+ dan bersetuju dengan", terms: "Terma", and: "dan", privacy: "Dasar Privasi kami",
    online: "dalam talian", offline: 'luar talian',
    eyebrow: "Dua orang asing. Satu suara. Tiada identiti.",
    title: "BERBUAL DENGAN<br />ORANG ASING.",
    sub: "Buka laman. Cari orang asing. Mula berbual.<br />Tiada akaun. Tiada profil. Tiada rakaman.",
    heroTrust: 'Percuma. Anonim. Tanpa kamera. Tanpa muat turun. 18+ sahaja. Cukup suara anda.',
    captionTitle: "Negara berbeza. Bahasa berbeza. <span class=\"accent\">Perbualan yang sama.</span>",
    captionSub: "Sari kata langsung menterjemah rakan anda semasa dia bercakap — bercakap dalam bahasa anda, baca dalam bahasa anda.",
    footerAnonLink: "Sembang suara tanpa nama dengan orang asing", footerHowLink: "Cara YAP, privasi & keselamatan berfungsi",
    menuHowTitle: "Cara YAP <span class=\"accent\">berfungsi</span>", menuSafetyTitle: "Tanpa nama, <span class=\"accent\">jalan keluar di tangan anda.</span>",
    howStep1Title: "1. Buka YAP", howStep1Desc: "Tanpa daftar, e-mel, nombor telefon atau profil. Percuma, terus dalam pelayar — tiada apa-apa untuk dimuat turun.", howStep2Title: "2. Tekan Mula Bercakap", howStep2Desc: "Benarkan mikrofon anda. Kami padankan anda dengan orang asing yang sedang dalam talian — mula-mula mengikut bahasa, wilayah dan minat yang sama, kemudian lebih luas supaya anda tidak menunggu selamanya.", howStep3Title: "3. Bercakap sahaja", howStep3Desc: "Suara dahulu, dengan sembang pilihan, reaksi dan kapsyen terjemahan langsung. Langkau, tamatkan atau laporkan pada bila-bila masa. Fon kepala membantu mengelakkan gema. Tempat yang tenang membantu suara anda kedengaran jelas. Suara orang dan bunyi di sekeliling boleh mendedahkan lebih daripada yang ingin anda kongsi. Membisukan memberi anda masa seketika untuk berfikir sebelum membuat keputusan.",
    howDiff: "Kenapa YAP berbeza: tiada pengikut, tiada suka, tiada profil untuk ditunjuk. Dua orang asing, satu suara, tiada identiti — dan panggilan asas kekal percuma, tidak pernah dikunci token. <a href=\"/about\">Baca cara YAP, privasi dan keselamatan berfungsi</a>.", howOmegle: "Mencari alternatif Omegle yang dibina untuk suara, bukan video? YAP ialah <a href=\"/anonymous-voice-chat\">sembang suara rawak tanpa nama</a>: berbual dengan orang asing di seluruh dunia tanpa profil, kamera atau pendaftaran.", howHonest: "Sejujurnya: panggilan tidak dirakam dan sembang tidak disimpan, tetapi tiada laman web yang tanpa jejak. Pembekal hosting, rangkaian dan TURN boleh memproses IP dan metadata sambungan, dan panggilan peer-to-peer terus boleh mendedahkan IP anda kepada peranti lain.",
    safety1Title: "Keluar dengan satu ketuk", safety1Desc: "Untuk melaporkan seseorang, ketik Lapor sebelum Langkau atau Tamatkan — melaporkan juga menamatkan panggilan. Langkau atau tamatkan sebarang panggilan serta-merta, tanpa penjelasan. Laporkan sesiapa yang kasar atau tidak sesuai; pesalah berulang dihadkan. Jika seseorang kelihatan bawah 18 tahun, keluar dan laporkannya. Jika anda rasa benar-benar terancam, hubungi pihak berkuasa tempatan. Jika panggilan terasa pelik, percayai perasaan itu dan keluar — anda tidak perlukan bukti.", safety2Title: "Kekalkan anonimitas anda", safety2Desc: "Jangan sesekali berkongsi nama sebenar, alamat, bandar atau kawasan tempat tinggal anda, sekolah, tempat kerja, akaun sosial, kata laluan atau butiran wang anda dengan orang asing. Jangan sesekali menghantar wang atau berkongsi kod pengesahan. Jika seseorang mendesak anda berpindah ke aplikasi lain, keluar — itu tanda amaran. Jangan berjanji untuk berjumpa secara bersemuka dengan orang dari sini. Jangan klik pautan yang dihantar orang asing. Simpan juga nombor telefon dan e-mel anda untuk diri sendiri.", safety3Title: "Suara sahaja, 18+ sahaja", safety3Desc: "Tiada kamera, tiada rakaman dan sembang dalam panggilan tidak disimpan. YAP hanya untuk dewasa, jadi berhati-hati walaupun perbualan terasa mesra. Kami tidak dapat mengesahkan umur sesiapa. Orang asing masih boleh merakam dengan peranti lain, jadi jangan cakap perkara yang anda tidak mahu disimpan. Jangan baca ayat atau nombor dengan kuat hanya kerana orang asing memintanya — klip pendek suara anda boleh ditiru. <a href=\"/about\">Baca butiran privasi dan keselamatan yang jujur</a>.",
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
    faq1a: "Ya. Panggilan asas percuma — tanpa kad, tanpa bayaran — dan tidak akan memerlukan token.",
    faq2q: "Perlu akaun?",
    faq2a: "Tidak. Tiada pendaftaran, e-mel, telefon, profil atau muat turun. Buka laman dan berbual.",
    faq3q: "Adakah panggilan dirakam?",
    faq3a: "Tidak. Tiada rakaman, chat tidak disimpan, tiada sejarah. Data sesi hanya ada dalam memori pelayan semasa anda berhubung.",
    faq4q: "Apa yang dilihat orang lain?",
    faq4a: "Hanya bendera, bahasa dan minat pilihan anda — tidak sekali-kali nama atau lokasi tepat. Jika berbual lebih seminit, kod rakan pilihan anda dikongsi. Seperti mana-mana laman, penyedia hosting dan rangkaian boleh memproses alamat IP; Dasar Privasi kami menerangkannya dengan jujur.",
    faq5q: "Siapa pasangan saya?",
    faq5a: "Orang asing rawak yang dalam talian. Bahasa, wilayah dan minat yang sama dahulu, kemudian luaskan.",
    faq6q: "Jika seseorang biadab?",
    faq6a: "Tekan Langkau atau Tamat, atau Lapor. Pelanggar berulang akan dihadkan. YAP untuk dewasa sahaja (18+). Jangan kongsi maklumat peribadi dan jangan hantar wang.",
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
    micError: "Akses mikrofon diperlukan untuk berbual. Benarkan dan cuba lagi. Jika anda menyekatnya sebelum ini, hidupkan mikrofon dalam tetapan tapak pelayar dan muat semula halaman.",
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
    friendsNote: "Berbual dengan seseorang lebih seminit dan anda boleh tambah satu sama lain sebagai rakan, kemudian telefon balik bila-bila masa mereka buka YAP. Kod dan senarai rakan anda kekal dalam pelayar ini sahaja.",
    reportTitle: "Lapor orang asing ini?",
    reportBody: "Panggilan akan tamat. Kami tidak menyimpan rakaman atau transkrip — laporan anda hanya membantu kami mengehadkan penyalahgunaan berulang.",
    reasonHarassment: "Gangguan / penderaan",
    reasonSpam: "Spam / penipuan",
    reasonSexual: "Kandungan seksual yang tidak diingini",
    reasonOther: "Perkara lain",
    keepTalking: "Teruskan berbual",
    privacyTitle: "Privasi, secara jujur",
    privacyP1: "YAP tidak meminta nama, e-mel, nombor telefon atau profil anda. Panggilan tidak dirakam, chat semasa panggilan tidak disimpan, dan tiada sejarah panggilan. Data sesi hanya wujud dalam memori pelayan semasa anda bersambung dan dipadam bila panggilan tamat.",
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
    metaDescription: "با یک غریبه تصادفی صوتی صحبت کن، رایگان و ناشناس. بدون حساب، بدون پروفایل، بدون دوربین، بدون ضبط، بدون دانلود. ۲۵ زبان با زیرنویس ترجمه زنده. 18+.",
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
    tip2: "نکته: زیرنویس، حرف‌های طرف مقابل را زنده ترجمه می‌کند — در تماس روی CC بزن.",
    tip3: "نکته: وقتی زبان‌ها متفاوت باشند، چت خودکار ترجمه می‌شود.",
    tip4: "نکته: ۱ دقیقه صحبت کن تا کسی را به‌عنوان دوست اضافه کنی.",
    tip5: "نکته: وقتی سکوت شد، 🎲 موضوع یخ را می‌شکند.",
    ccHint: "🎙 زیرنویس زنده فعال است — ترجمه اینجا نمایش داده می‌شود",
 privacyP4: "ترجمه خودکار و زیرنویس زنده کمک‌های اختیاری‌اند: متن چت و زیرنویس ممکن است به یک سرویس ترجمه فرستاده شود و مرورگرت ممکن است از تشخیص گفتار داخلی خود برای ساخت زیرنویس استفاده کند. هر وقت خواستی با دکمه CC زیرنویس را خاموش کن. ما هیچ متن گفت‌وگویی ذخیره نمی‌کنیم.",
    consent: "با زدن شروع، تأیید می‌کنی که 18+ هستی و با", terms: "شرایط", and: "و", privacy: "حریم خصوصی ما موافقی",
    online: "آنلاین", offline: 'آفلاین',
    eyebrow: "دو غریبه. یک صدا. بدون هویت.",
    title: "با یک غریبه<br />صحبت کن.",
    sub: "سایت را باز کن. یک غریبه پیدا کن. شروع به صحبت کن.<br />بدون حساب. بدون پروفایل. بدون ضبط.",
    heroTrust: 'رایگان. ناشناس. بدون دوربین. بدون دانلود. فقط 18+. فقط صدای تو.',
    captionTitle: "کشور متفاوت. زبان متفاوت. <span class=\"accent\">همان گفتگو.</span>",
    captionSub: "زیرنویس زنده طرف مقابل را هنگام صحبت ترجمه می‌کند — به زبان خودت حرف بزن، به زبان خودت بخوان.",
    footerAnonLink: "گفت‌وگوی صوتی ناشناس با غریبه‌ها", footerHowLink: "YAP، حریم خصوصی و ایمنی چطور کار می‌کنند",
    menuHowTitle: "YAP <span class=\"accent\">چطور کار می‌کند</span>", menuSafetyTitle: "ناشناس، با <span class=\"accent\">خروج در دست تو.</span>",
    howStep1Title: "۱. YAP را باز کنید", howStep1Desc: "بدون ثبت‌نام، ایمیل، شماره تلفن یا پروفایل. رایگان است، مستقیم در مرورگرتان — چیزی برای دانلود نیست.", howStep2Title: "۲. شروع صحبت را بزنید", howStep2Desc: "میکروفون خود را مجاز کنید. شما را با غریبه‌ای که اکنون آنلاین است جفت می‌کنیم — ابتدا بر اساس زبان، منطقه و علایق مشترک، سپس گسترده‌تر تا برای همیشه منتظر نمانید.", howStep3Title: "۳. فقط صحبت کنید", howStep3Desc: "صدا در اولویت، با چت اختیاری، واکنش‌ها و زیرنویس ترجمه زنده. هر زمان رد کنید، پایان دهید یا گزارش دهید. هدفون به جلوگیری از پژواک کمک می‌کند. جای آرام کمک می‌کند صدایتان واضح‌تر شنیده شود. صدای اطرافیان و صداهای محیط می‌تواند بیش از آنچه می‌خواهید به اشتراک بگذارید، فاش کند. بی‌صدا کردن به شما لحظه‌ای فرصت فکر کردن پیش از تصمیم می‌دهد.",
    howDiff: "چرا YAP متفاوت است: بدون دنبال‌کننده، بدون لایک، بدون پروفایل برای نمایش. دو غریبه، یک صدا، بدون هویت — و تماس‌های پایه رایگان می‌مانند و هرگز با توکن قفل نمی‌شوند. <a href=\"/about\">بخوانید YAP، حریم خصوصی و ایمنی چطور کار می‌کنند</a>.", howOmegle: "دنبال جایگزین Omegle هستید که برای صدا ساخته شده باشد نه ویدیو؟ YAP <a href=\"/anonymous-voice-chat\">چت صوتی تصادفی ناشناس</a> است: بدون پروفایل، دوربین یا ثبت‌نام با غریبه‌های سراسر جهان صحبت کنید.", howHonest: "صادقانه: تماس‌ها ضبط نمی‌شوند و چت ذخیره نمی‌شود، اما هیچ وب‌سایتی بدون رد نیست. ارائه‌دهندگان میزبانی، شبکه و TURN می‌توانند IP و فراداده اتصال را پردازش کنند و تماس مستقیم همتا‌به‌همتا می‌تواند IP شما را به دستگاه دیگر نشان دهد.",
    safety1Title: "با یک ضربه خارج شوید", safety1Desc: "برای گزارش کسی، پیش از رد کردن یا پایان دادن روی «گزارش» بزنید — گزارش دادن تماس را هم پایان می‌دهد. هر تماسی را فوراً و بدون توضیح رد کنید یا پایان دهید. افراد بی‌ادب یا نامناسب را گزارش دهید؛ متخلفان تکراری محدود می‌شوند. اگر کسی زیر ۱۸ سال به نظر می‌رسد، خارج شوید و گزارش دهید. اگر واقعاً احساس تهدید کردید، با مقامات محلی تماس بگیرید. اگر تماس عجیب به نظر می‌رسد، به آن احساس اعتماد کنید و خارج شوید — نیازی به مدرک ندارید.", safety2Title: "ناشناس بودن را برای خود نگه دارید", safety2Desc: "هرگز نام واقعی، آدرس، شهر یا محله‌ای که در آن زندگی می‌کنید، مدرسه، محل کار، حساب‌های اجتماعی، رمز عبور یا جزئیات پول خود را با غریبه به اشتراک نگذارید. هرگز پول نفرستید و کد تأیید به اشتراک نگذارید. اگر کسی شما را به رفتن به برنامه‌ای دیگر تحت فشار گذاشت، خارج شوید — این یک نشانه هشدار است. با کسی که اینجا آشنا شده‌اید قرار ملاقات حضوری نگذارید. روی پیوندهایی که غریبه می‌فرستد کلیک نکنید. شماره تلفن و ایمیل‌تان را هم برای خودتان نگه دارید.", safety3Title: "فقط صدا، فقط 18+", safety3Desc: "بدون دوربین، بدون ضبط و چت تماس ذخیره نمی‌شود. YAP فقط برای بزرگسالان است، پس حتی وقتی گفتگو دوستانه به نظر می‌رسد مراقب باشید. نمی‌توانیم سن هیچ‌کس را تأیید کنیم. غریبه هنوز می‌تواند با دستگاه دیگری ضبط کند، پس چیزی نگویید که نمی‌خواهید نگه داشته شود. فقط چون غریبه‌ای خواسته، جمله یا عددی را با صدای بلند نخوانید — یک قطعه کوتاه از صدای شما هم می‌تواند کپی شود. <a href=\"/about\">جزئیات صادقانه حریم خصوصی و ایمنی را بخوانید</a>.",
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
    faq1a: "بله. تماس‌های پایه رایگان‌اند — بدون کارت، بدون پرداخت — و هرگز توکن نمی‌خواهند.",
    faq2q: "حساب لازم است؟",
    faq2a: "نه. بدون ثبت‌نام، ایمیل، تلفن، پروفایل یا دانلود. سایت را باز کن و صحبت کن.",
    faq3q: "تماس‌ها ضبط می‌شوند؟",
    faq3a: "نه. ضبطی نیست، چت ذخیره نمی‌شود، سابقه‌ای نیست. داده‌های جلسه فقط در حافظه سرور و هنگام اتصال شما وجود دارد.",
    faq4q: "طرف مقابل چه می‌بیند؟",
    faq4a: "فقط پرچم، زبان و علایق انتخابی تو — هرگز نام یا مکان دقیق. اگر بیش از یک دقیقه صحبت کنی، کد دوست اختیاری‌ات به اشتراک گذاشته می‌شود. مانند هر سایتی، ارائه‌دهندگان میزبانی و شبکه ممکن است نشانی IP را پردازش کنند؛ سیاست حریم خصوصی ما این را صادقانه توضیح می‌دهد.",
    faq5q: "با چه کسی جفت می‌شوم؟",
    faq5a: "یک غریبه تصادفی آنلاین. اول زبان، منطقه و علاقه‌های مشترک، بعد گسترده‌تر.",
    faq6q: "اگر کسی بی‌ادب بود؟",
    faq6a: "رد کردن یا پایان را بزن یا گزارش کن. متخلفان تکراری محدود می‌شوند. YAP فقط برای بزرگسالان (18+) است. هرگز اطلاعات شخصی‌ات را به اشتراک نگذار و پول نفرست.",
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
    micError: "برای صحبت کردن به دسترسی میکروفون نیاز است. لطفاً اجازه بده و دوباره تلاش کن. اگر قبلاً آن را مسدود کرده‌ای، میکروفون را در تنظیمات سایت مرورگر روشن کن و صفحه را دوباره بارگذاری کن.",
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
    friendsNote: "با کسی بیش از یک دقیقه صحبت کن تا بتوانید همدیگر را به‌عنوان دوست اضافه کنید و هر وقت او YAP را باز دارد دوباره تماس بگیرید. کد و فهرست دوستانت فقط در همین مرورگر می‌مانند.",
    reportTitle: "این غریبه را گزارش می‌کنی؟",
    reportBody: "تماس تمام می‌شود. ما ضبط یا متن پیاده‌شده‌ای ذخیره نمی‌کنیم — گزارشت فقط به ما کمک می‌کند سوءاستفاده‌های تکراری را محدود کنیم.",
    reasonHarassment: "آزار / توهین",
    reasonSpam: "اسپم / کلاهبرداری",
    reasonSexual: "محتوای جنسی ناخواسته",
    reasonOther: "چیز دیگری",
    keepTalking: "ادامه بده",
    privacyTitle: "حریم خصوصی، صادقانه",
    privacyP1: "YAP نام، ایمیل، شماره تلفن یا پروفایلت را نمی‌خواهد. تماس‌ها ضبط نمی‌شوند، چت هنگام تماس ذخیره نمی‌شود و سابقه تماسی وجود ندارد. داده‌های جلسه فقط تا وقتی متصلی در حافظه سرور هستند و وقتی تماس تمام شود حذف می‌شوند.",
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
    metaDescription: "Porozmawiaj głosowo z losowym nieznajomym, za darmo i anonimowo. Bez konta, bez profilu, bez kamery, bez nagrywania, bez pobierania. 25 języków z napisami tłumaczonymi na żywo. 18+.",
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
    tip2: "Wskazówka: napisy tłumaczą rozmówcę na żywo — dotknij CC podczas rozmowy.",
    tip3: "Wskazówka: czat tłumaczy się automatycznie, gdy języki się różnią.",
    tip4: "Wskazówka: rozmawiaj 1 minutę, aby dodać kogoś do znajomych.",
    tip5: "Wskazówka: 🎲 Temat przełamuje ciszę.",
    ccHint: "🎙 Napisy na żywo włączone — tłumaczenie pojawi się tutaj",
 privacyP4: "Automatyczne tłumaczenie i napisy na żywo to opcjonalne pomoce: tekst czatu i napisów może być wysyłany do usługi tłumaczenia, a Twoja przeglądarka może używać wbudowanego rozpoznawania mowy do tworzenia napisów. Wyłącz napisy w dowolnej chwili przyciskiem CC. Nie przechowujemy transkrypcji.",
    consent: "Dotykając Start, potwierdzasz, że masz 18+ i zgadzasz się z naszymi", terms: "Warunkami", and: "i", privacy: "Polityką prywatności",
    online: "online", offline: 'offline',
    eyebrow: "Dwoje obcych. Jeden głos. Bez tożsamości.",
    title: "POROZMAWIAJ Z<br />OBCYM.",
    sub: "Otwórz stronę. Znajdź obcego. Zacznij rozmawiać.<br />Bez konta. Bez profilu. Bez nagrywania.",
    heroTrust: 'Za darmo. Anonimowo. Bez kamery. Bez pobierania. Tylko 18+. Tylko twój głos.',
    captionTitle: "Inny kraj. Inny język. <span class=\"accent\">Ta sama rozmowa.</span>",
    captionSub: "Napisy na żywo tłumaczą rozmówcę w trakcie mówienia — mów w swoim języku, czytaj w swoim.",
    footerAnonLink: "Anonimowy czat głosowy z nieznajomymi", footerHowLink: "Jak działają YAP, prywatność i bezpieczeństwo",
    menuHowTitle: "Jak <span class=\"accent\">działa YAP</span>", menuSafetyTitle: "Anonimowo, <span class=\"accent\">wyjście w twojej ręce.</span>",
    howStep1Title: "1. Otwórz YAP", howStep1Desc: "Bez rejestracji, e-maila, numeru telefonu ani profilu. Za darmo, prosto w przeglądarce — nic do pobrania.", howStep2Title: "2. Naciśnij Zacznij rozmawiać", howStep2Desc: "Zezwól na mikrofon. Łączymy Cię z nieznajomym, który jest teraz online — najpierw według języka, regionu i wspólnych zainteresowań, potem szerzej, abyś nie czekał w nieskończoność.", howStep3Title: "3. Po prostu rozmawiaj", howStep3Desc: "Najpierw głos, z opcjonalnym czatem, reakcjami i napisami tłumaczonymi na żywo. Pomijaj, kończ lub zgłaszaj w każdej chwili. Słuchawki pomagają uniknąć echa. Ciche miejsce pomaga, by Twój głos brzmiał wyraźnie. Głosy i dźwięki w tle mogą zdradzić więcej, niż chcesz udostępnić. Wyciszenie daje chwilę na zastanowienie przed decyzją.",
    howDiff: "Dlaczego YAP jest inny: bez obserwujących, bez polubień, bez profilu na pokaz. Dwoje nieznajomych, jeden głos, żadnej tożsamości — a podstawowe rozmowy są darmowe, nigdy nieblokowane tokenem. <a href=\"/about\">Przeczytaj, jak działają YAP, prywatność i bezpieczeństwo</a>.", howOmegle: "Szukasz alternatywy dla Omegle zbudowanej do głosu, a nie wideo? YAP to <a href=\"/anonymous-voice-chat\">anonimowy losowy czat głosowy</a>: rozmawiaj z nieznajomymi na całym świecie bez profilu, kamery i rejestracji.", howHonest: "Szczerze: rozmowy nie są nagrywane, a czat nie jest zapisywany, ale żadna strona nie jest bez śladu. Dostawcy hostingu, sieci i TURN mogą przetwarzać IP i metadane połączenia, a bezpośrednia rozmowa peer-to-peer może pokazać twoje IP drugiemu urządzeniu.",
    safety1Title: "Wyjdź jednym dotknięciem", safety1Desc: "Aby kogoś zgłosić, dotknij Zgłoś przed Pomiń lub Zakończ — zgłoszenie też kończy rozmowę. Pomiń lub zakończ dowolną rozmowę od razu, bez wyjaśnień. Zgłaszaj osoby niegrzeczne lub niestosowne; recydywiści są ograniczani. Jeśli ktoś wydaje się mieć mniej niż 18 lat, wyjdź i zgłoś tę osobę. Jeśli poczujesz prawdziwe zagrożenie, skontaktuj się z lokalnymi władzami. Jeśli rozmowa wydaje się dziwna, zaufaj temu odczuciu i wyjdź — nie potrzebujesz dowodu.", safety2Title: "Zachowaj swoją anonimowość", safety2Desc: "Nigdy nie udostępniaj nieznajomemu prawdziwego imienia, adresu, miasta ani dzielnicy, szkoły, miejsca pracy, kont społecznościowych, haseł ani szczegółów pieniężnych. Nigdy nie wysyłaj pieniędzy ani nie udostępniaj kodów weryfikacyjnych. Jeśli ktoś naciska, by przejść do innej aplikacji, wyjdź — to sygnał ostrzegawczy. Nie umawiaj się na spotkanie na żywo z osobą poznaną tutaj. Nie klikaj w linki wysyłane przez nieznajomego. Zachowaj też numer telefonu i e-mail tylko dla siebie.", safety3Title: "Tylko głos, tylko 18+", safety3Desc: "Bez kamery, bez nagrywania, a czat w rozmowie nie jest zapisywany. YAP jest tylko dla dorosłych, więc zachowaj ostrożność, nawet gdy rozmowa wydaje się przyjazna. Nie możemy zweryfikować wieku żadnej osoby. Nieznajomy nadal może nagrywać innym urządzeniem, więc nie mów niczego, czego nie chcesz zachować. Nie czytaj na głos zdań ani liczb tylko dlatego, że prosi o to nieznajomy — krótki fragment Twojego głosu można skopiować. <a href=\"/about\">Przeczytaj uczciwe szczegóły prywatności i bezpieczeństwa</a>.",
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
    faq1a: "Tak. Podstawowe rozmowy są darmowe — bez karty i płatności — i nigdy nie będą wymagać tokenów.",
    faq2q: "Czy potrzebuję konta?",
    faq2a: "Nie. Bez rejestracji, e-maila, telefonu, profilu i pobierania. Otwórz stronę i rozmawiaj.",
    faq3q: "Czy rozmowy są nagrywane?",
    faq3a: "Nie. Bez nagrywania, czat nie jest zapisywany, brak historii. Dane sesji istnieją tylko w pamięci serwera, dopóki jesteś połączony.",
    faq4q: "Co widzi druga osoba?",
    faq4a: "Tylko flagę, język i wybrane zainteresowania — nigdy imienia ani dokładnej lokalizacji. Jeśli rozmawiacie dłużej niż minutę, udostępniany jest Twój opcjonalny kod znajomego. Jak każda witryna, hosting i dostawcy sieci mogą przetwarzać adresy IP; nasza Polityka prywatności uczciwie to wyjaśnia.",
    faq5q: "Z kim zostanę połączony?",
    faq5a: "Z losowym obcym online. Najpierw język, region i wspólne zainteresowania, potem szerzej.",
    faq6q: "Jeśli ktoś jest nieuprzejmy?",
    faq6a: "Dotknij Pomiń lub Zakończ, albo zgłoś. Osoby łamiące zasady wielokrotnie są ograniczane. YAP jest tylko dla dorosłych (18+). Nigdy nie udostępniaj danych osobowych ani nie wysyłaj pieniędzy.",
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
    micError: "Żeby rozmawiać, potrzebny jest dostęp do mikrofonu. Zezwól na niego i spróbuj ponownie. Jeśli wcześniej go zablokowałeś, włącz mikrofon w ustawieniach witryny w przeglądarce i odśwież stronę.",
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
    friendsNote: "Porozmawiaj z kimś dłużej niż minutę, a będziecie mogli dodać się do znajomych i oddzwaniać do siebie, gdy druga osoba ma otwarty YAP. Twój kod i lista znajomych zostają tylko w tej przeglądarce.",
    reportTitle: "Zgłosić tego obcego?",
    reportBody: "Rozmowa zostanie zakończona. Nie przechowujemy nagrań ani transkrypcji — Twoje zgłoszenie pomaga nam tylko ograniczać powtarzające się nadużycia.",
    reasonHarassment: "Nękanie / wyzwiska",
    reasonSpam: "Spam / oszustwo",
    reasonSexual: "Niechciane treści seksualne",
    reasonOther: "Coś innego",
    keepTalking: "Rozmawiaj dalej",
    privacyTitle: "Prywatność, uczciwie",
    privacyP1: "YAP nie pyta o Twoje imię, e-mail, numer telefonu ani profil. Rozmowy nie są nagrywane, czat podczas rozmowy nie jest zapisywany i nie ma historii połączeń. Dane sesji istnieją tylko w pamięci serwera, dopóki jesteś połączony, i są usuwane po zakończeniu rozmowy.",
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
    metaDescription: "Ongea kwa sauti na mgeni wa nasibu, bure na bila jina. Hakuna akaunti, hakuna wasifu, hakuna kamera, hakuna kurekodi, hakuna kupakua. Lugha 25 zenye manukuu yaliyotafsiriwa moja kwa moja. 18+.",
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
    tip2: "Kidokezo: manukuu humtafsiri mwenzako moja kwa moja — gusa CC wakati wa simu.",
    tip3: "Kidokezo: gumzo hutafsiriwa kiotomatiki lugha zinapotofautiana.",
    tip4: "Kidokezo: ongea dakika 1 ili kumwongeza mtu kama rafiki.",
    tip5: "Kidokezo: 🎲 Mada huvunja ukimya.",
    ccHint: "🎙 Manukuu ya moja kwa moja yamewashwa — tafsiri itaonekana hapa",
 privacyP4: "Tafsiri ya kiotomatiki na manukuu ya moja kwa moja ni visaidizi vya hiari: maandishi ya gumzo na manukuu yanaweza kutumwa kwa huduma ya tafsiri, na kivinjari chako kinaweza kutumia utambuzi wake wa usemi uliojengwa ndani kutengeneza manukuu. Zima manukuu wakati wowote kwa kitufe cha CC. Hatuhifadhi nakala za mazungumzo.",
    consent: "Kwa kugusa Anza, unathibitisha una miaka 18+ na unakubali", terms: "Masharti", and: "na", privacy: "Sera ya Faragha",
    online: "mtandaoni", offline: 'nje ya mtandao',
    eyebrow: "Wageni wawili. Sauti moja. Hakuna utambulisho.",
    title: "ONGEA NA<br />MGENI.",
    sub: "Fungua tovuti. Tafuta mgeni. Anza kuongea.<br />Hakuna akaunti. Hakuna wasifu. Hakuna kurekodi.",
    heroTrust: 'Bure. Bila jina. Hakuna kamera. Hakuna kupakua. 18+ pekee. Sauti yako tu.',
    captionTitle: "Nchi tofauti. Lugha tofauti. <span class=\"accent\">Mazungumzo yaleyale.</span>",
    captionSub: "Manukuu ya moja kwa moja humtafsiri mwenzako anapoongea — ongea kwa lugha yako, soma kwa yako.",
    footerAnonLink: "Soga ya sauti bila kujulikana na wageni", footerHowLink: "Jinsi YAP, faragha na usalama vinavyofanya kazi",
    menuHowTitle: "Jinsi YAP <span class=\"accent\">inavyofanya kazi</span>", menuSafetyTitle: "Bila kujulikana, <span class=\"accent\">kutoka mikononi mwako.</span>",
    howStep1Title: "1. Fungua YAP", howStep1Desc: "Hakuna kujisajili, barua pepe, nambari ya simu au wasifu. Bila malipo, moja kwa moja kwenye kivinjari chako — hakuna cha kupakua.", howStep2Title: "2. Bonyeza Anza Kuzungumza", howStep2Desc: "Ruhusu kipaza sauti chako. Tunakuunganisha na mgeni aliye mtandaoni sasa — kwanza kwa lugha, eneo na mambo mnayopenda pamoja, kisha zaidi ili usisubiri milele.", howStep3Title: "3. Zungumza tu", howStep3Desc: "Sauti kwanza, na gumzo la hiari, miitikio na manukuu yaliyotafsiriwa moja kwa moja. Ruka, maliza au ripoti wakati wowote. Vipokea sauti vya masikioni husaidia kuepuka mwangwi. Mahali tulivu husaidia sauti yako kusikika wazi. Sauti za watu na kelele za karibu zinaweza kufichua zaidi ya unachotaka kushiriki. Kunyamazisha kunakupa muda wa kufikiria kabla ya kuamua.",
    howDiff: "Kwa nini YAP ni tofauti: hakuna wafuasi, hakuna kupenda, hakuna wasifu wa kuonyesha. Wageni wawili, sauti moja, hakuna utambulisho — na simu za msingi hubaki bure, hazijafungwa kamwe na tokeni. <a href=\"/about\">Soma jinsi YAP, faragha na usalama vinavyofanya kazi</a>.", howOmegle: "Unatafuta mbadala wa Omegle uliojengwa kwa sauti badala ya video? YAP ni <a href=\"/anonymous-voice-chat\">gumzo la sauti la nasibu lisilojulikana</a>: zungumza na wageni duniani kote bila wasifu, kamera au kujisajili.", howHonest: "Kwa uaminifu: simu hazirekodiwi na gumzo halihifadhiwi, lakini hakuna tovuti isiyo na alama. Watoa huduma wa upangishaji, mtandao na TURN wanaweza kuchakata IP na metadata ya muunganisho, na simu ya moja kwa moja ya peer-to-peer inaweza kuonyesha IP yako kwa kifaa kingine.",
    safety1Title: "Ondoka kwa mguso mmoja", safety1Desc: "Kuripoti mtu, gusa Ripoti kabla ya Ruka au Maliza — kuripoti pia humaliza simu. Ruka au maliza simu yoyote mara moja, bila maelezo. Ripoti mtu mkorofi au asiyefaa; wakiukaji wa mara kwa mara hupunguzwa. Ikiwa mtu anaonekana chini ya miaka 18, ondoka na umripoti. Ukihisi kutishiwa kweli, wasiliana na mamlaka za eneo lako. Ikiwa simu inahisi ajabu, amini hisia hiyo na uondoke — huhitaji uthibitisho.", safety2Title: "Weka kutokujulikana kwako", safety2Desc: "Kamwe usishiriki jina lako halisi, anwani, mji au mtaa unakoishi, shule, mahali pa kazi, akaunti za kijamii, nywila au maelezo ya pesa na mgeni. Kamwe usitume pesa wala kushiriki nambari za uthibitisho. Mtu akikulazimisha kuhamia programu nyingine, ondoka — hiyo ni ishara ya onyo. Usipange kukutana ana kwa ana na mtu uliyekutana naye hapa. Usibofye viungo anavyokutumia mgeni. Weka pia nambari yako ya simu na barua pepe kwako mwenyewe.", safety3Title: "Sauti tu, 18+ tu", safety3Desc: "Hakuna kamera, hakuna kurekodi, na gumzo la simu halihifadhiwi. YAP ni ya watu wazima tu, kwa hiyo kuwa mwangalifu hata mazungumzo yanapoonekana ya kirafiki. Hatuwezi kuthibitisha umri wa mtu yeyote. Mgeni bado anaweza kurekodi kwa kifaa kingine, kwa hiyo usiseme jambo usilotaka lihifadhiwe. Usisome sentensi au namba kwa sauti kwa sababu tu mgeni ameomba — kipande kifupi cha sauti yako kinaweza kunakiliwa. <a href=\"/about\">Soma maelezo ya kweli ya faragha na usalama</a>.",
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
    faq1a: "Ndiyo. Simu za msingi ni bure — hakuna kadi, hakuna malipo — na hazitahitaji tokeni kamwe.",
    faq2q: "Nahitaji akaunti?",
    faq2a: "Hapana. Hakuna kujisajili, barua pepe, simu, wasifu wala kupakua. Fungua tovuti na ongea.",
    faq3q: "Simu zinarekodiwa?",
    faq3a: "Hapana. Hakuna kurekodi, gumzo haihifadhiwi, hakuna historia. Data ya kipindi ipo tu kwenye kumbukumbu ya seva ukiwa umeunganishwa.",
    faq4q: "Mtu mwingine anaona nini?",
    faq4a: "Bendera, lugha na mapendeleo uliyochagua tu — kamwe jina au mahali halisi. Mkizungumza zaidi ya dakika moja, msimbo wako wa rafiki wa hiari hushirikiwa. Kama tovuti yoyote, watoa huduma wa hosting na mtandao wanaweza kuchakata anwani za IP; Sera yetu ya Faragha inaeleza hili kwa uaminifu.",
    faq5q: "Nitaunganishwa na nani?",
    faq5a: "Mgeni wa nasibu aliye mtandaoni. Lugha, eneo na mambo mnayopenda pamoja kwanza, kisha panua.",
    faq6q: "Mtu akiwa mkorofi?",
    faq6a: "Gusa Ruka au Maliza, au ripoti. Wanaorudia makosa hupunguzwa. YAP ni kwa watu wazima tu (18+). Usishiriki taarifa binafsi wala usitume pesa kamwe.",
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
    micError: "Ufikiaji wa kipaza sauti unahitajika ili kuongea. Tafadhali ruhusu na ujaribu tena. Ikiwa uliiziba awali, washa kipaza sauti katika mipangilio ya tovuti kwenye kivinjari chako, kisha pakia ukurasa upya.",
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
    friendsNote: "Ongea na mtu kwa zaidi ya dakika moja na mnaweza kuongezana kama marafiki, kisha kupigiana tena wakati wowote wanapofungua YAP. Msimbo wako na orodha ya marafiki hubaki kwenye kivinjari hiki tu.",
    reportTitle: "Ripoti mgeni huyu?",
    reportBody: "Simu itaisha. Hatuhifadhi rekodi wala maandishi — ripoti yako hutusaidia tu kupunguza matumizi mabaya yanayorudiwa.",
    reasonHarassment: "Unyanyasaji / matusi",
    reasonSpam: "Spam / ulaghai",
    reasonSexual: "Maudhui ya ngono yasiyotakiwa",
    reasonOther: "Kitu kingine",
    keepTalking: "Endelea kuongea",
    privacyTitle: "Faragha, kwa uaminifu",
    privacyP1: "YAP haiombi jina lako, barua pepe, nambari ya simu wala wasifu. Simu hazirekodiwi, gumzo la ndani ya simu halihifadhiwi, na hakuna historia ya simu. Data ya kipindi ipo kwenye kumbukumbu ya seva tu ukiwa umeunganishwa na hufutwa simu inapoisha.",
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
    metaDescription: "Rastgele bir yabancıyla sesli konuş, ücretsiz ve anonim. Hesap yok, profil yok, kamera yok, kayıt yok, indirme yok. Canlı çeviri altyazılarıyla 25 dil. 18+.",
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
    tip2: "İpucu: altyazılar karşı tarafı canlı çevirir — aramada CC'ye dokun.",
    tip3: "İpucu: diller farklıysa sohbet otomatik çevrilir.",
    tip4: "İpucu: birini arkadaş eklemek için 1 dakika konuş.",
    tip5: "İpucu: sessizlik olunca 🎲 Konu buzu kırar.",
    ccHint: "🎙 Canlı altyazı açık — çeviri burada görünecek",
 privacyP4: "Otomatik çeviri ve canlı altyazılar isteğe bağlı yardımcılar: sohbet ve altyazı metni bir çeviri hizmetine gönderilebilir ve tarayıcın altyazı oluşturmak için yerleşik konuşma tanımasını kullanabilir. Altyazıları istediğin zaman CC düğmesiyle kapat. Konuşma dökümlerini saklamıyoruz.",
    consent: "Başla'ya dokunarak 18+ olduğunu ve", terms: "Şartlarımızı", and: "ve", privacy: "Gizlilik Politikamızı kabul ettiğini onaylarsın",
    online: "çevrimiçi", offline: 'çevrimdışı',
    eyebrow: "İki yabancı. Tek ses. Kimlik yok.",
    title: "BİR YABANCIYLA<br />KONUŞ.",
    sub: "Siteyi aç. Bir yabancı bul. Konuşmaya başla.<br />Hesap yok. Profil yok. Kayıt yok.",
    heroTrust: 'Ücretsiz. Anonim. Kamera yok. İndirme yok. Sadece 18+. Sadece sesin.',
    captionTitle: "Farklı ülke. Farklı dil. <span class=\"accent\">Aynı sohbet.</span>",
    captionSub: "Canlı altyazılar partnerini konuşurken çevirir — kendi dilinde konuş, kendi dilinde oku.",
    footerAnonLink: "Yabancılarla anonim sesli sohbet", footerHowLink: "YAP, gizlilik ve güvenlik nasıl çalışır",
    menuHowTitle: "YAP <span class=\"accent\">nasıl çalışır</span>", menuSafetyTitle: "Anonim, <span class=\"accent\">çıkış senin elinde.</span>",
    howStep1Title: "1. YAP'ı aç", howStep1Desc: "Kayıt, e-posta, telefon numarası veya profil yok. Ücretsiz, doğrudan tarayıcında — indirilecek bir şey yok.", howStep2Title: "2. Konuşmaya Başla'ya bas", howStep2Desc: "Mikrofonuna izin ver. Seni şu anda çevrimiçi olan bir yabancıyla eşleştiriyoruz — önce dil, bölge ve ortak ilgi alanlarına göre, sonra sonsuza kadar beklememen için daha geniş.", howStep3Title: "3. Sadece konuş", howStep3Desc: "Önce ses; isteğe bağlı sohbet, tepkiler ve canlı çevrilmiş altyazılarla. İstediğin zaman atla, bitir veya bildir. Kulaklık, yankıyı önlemeye yardımcı olur. Sakin bir yer, sesinin net duyulmasına yardımcı olur. Arka plandaki sesler ve gürültüler, paylaşmak istediğinden fazlasını ele verebilir. Sessize almak, karar vermeden önce düşünmek için bir an kazandırır.",
    howDiff: "YAP neden farklı: takipçi yok, beğeni yok, gösterilecek profil yok. İki yabancı, tek ses, kimlik yok — ve temel aramalar ücretsiz kalır, asla tokenle kilitlenmez. <a href=\"/about\">YAP, gizlilik ve güvenliğin nasıl çalıştığını oku</a>.", howOmegle: "Video yerine ses için yapılmış bir Omegle alternatifi mi arıyorsun? YAP, <a href=\"/anonymous-voice-chat\">anonim rastgele sesli sohbet</a>tir: profil, kamera veya kayıt olmadan dünya çapında yabancılarla konuş.", howHonest: "Dürüstçe: aramalar kaydedilmez ve sohbet saklanmaz, ama hiçbir site izsiz değildir. Barındırma, ağ ve TURN sağlayıcıları IP ve bağlantı meta verilerini işleyebilir, doğrudan eşler arası arama IP'ni diğer cihaza gösterebilir.",
    safety1Title: "Tek dokunuşla çık", safety1Desc: "Birini bildirmek için Atla veya Bitir’den önce Bildir’e dokun — bildirmek aramayı da bitirir. Açıklama gerekmeden her aramayı anında atla veya bitir. Kaba ya da uygunsuz kişileri bildir; tekrar edenler sınırlanır. Biri 18 yaşından küçük görünüyorsa ayrıl ve bildir. Gerçekten tehdit altında hissedersen yerel yetkililere başvur. Bir arama tuhaf gelirse bu duyguya güven ve ayrıl — kanıta ihtiyacın yok.", safety2Title: "Anonimliğini koru", safety2Desc: "Gerçek adını, adresini, şehrini veya mahalleni, okulunu, iş yerini, sosyal hesaplarını, şifrelerini veya para bilgilerini asla bir yabancıyla paylaşma. Asla para gönderme veya doğrulama kodlarını paylaşma. Biri seni başka bir uygulamaya geçmeye zorlarsa ayrıl — bu bir uyarı işaretidir. Buradan biriyle yüz yüze buluşmak için sözleşme. Bir yabancının gönderdiği bağlantılara tıklama. Telefon numaranı ve e-postanı da kendine sakla.", safety3Title: "Sadece ses, sadece 18+", safety3Desc: "Kamera yok, kayıt yok ve arama içi sohbet saklanmaz. YAP sadece yetişkinler içindir, sohbet dostane görünse bile dikkatli ol. Kimsenin yaşını doğrulayamayız. Bir yabancı yine de başka bir cihazla kayıt yapabilir, bu yüzden saklanmasını istemediğin bir şeyi söyleme. Bir yabancı istedi diye cümleleri veya sayıları yüksek sesle okuma — sesinin kısa bir kaydı bile kopyalanabilir. <a href=\"/about\">Dürüst gizlilik ve güvenlik ayrıntılarını oku</a>.",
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
    faq1a: "Evet. Temel aramalar ücretsizdir — kart yok, ödeme yok — ve asla token gerektirmez.",
    faq2q: "Hesap gerekli mi?",
    faq2a: "Hayır. Kayıt, e-posta, telefon, profil veya indirme yok. Siteyi aç ve konuş.",
    faq3q: "Aramalar kaydediliyor mu?",
    faq3a: "Hayır. Kayıt yok, sohbet saklanmaz, geçmiş yok. Oturum verileri yalnızca bağlıyken sunucu belleğinde bulunur.",
    faq4q: "Diğer kişi ne görür?",
    faq4a: "Sadece bayrağın, dilin ve seçtiğin ilgi alanları — asla adın veya tam konumun. Bir dakikadan uzun konuşursan isteğe bağlı arkadaş kodun paylaşılır. Her site gibi barındırma ve ağ sağlayıcıları IP adreslerini işleyebilir; Gizlilik Politikamız bunu dürüstçe açıklar.",
    faq5q: "Kiminle eşleşeceğim?",
    faq5a: "Çevrimiçi rastgele bir yabancı. Önce dil, bölge ve ortak ilgi alanları, sonra genişletiriz.",
    faq6q: "Biri kaba olursa?",
    faq6a: "Geç veya Bitir’e dokun ya da bildir. Tekrar edenler kısıtlanır. YAP yalnızca yetişkinler içindir (18+). Kişisel bilgilerini asla paylaşma ve asla para gönderme.",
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
    micError: "Konuşmak için mikrofon erişimi gerekli. Lütfen izin ver ve tekrar dene. Daha önce engellediysen, tarayıcının site ayarlarından mikrofonu aç ve sayfayı yenile.",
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
    friendsNote: "Biriyle bir dakikadan uzun konuşursanız birbirinizi arkadaş olarak ekleyebilir, o kişi YAP'ı açtığında geri arayabilirsiniz. Kodun ve arkadaş listen yalnızca bu tarayıcıda kalır.",
    reportTitle: "Bu yabancı bildirilsin mi?",
    reportBody: "Arama sona erecek. Kayıt veya döküm saklamıyoruz — bildirimin yalnızca tekrarlanan kötüye kullanımı sınırlamamıza yardımcı olur.",
    reasonHarassment: "Taciz / kötüye kullanım",
    reasonSpam: "Spam / dolandırıcılık",
    reasonSexual: "İstenmeyen cinsel içerik",
    reasonOther: "Başka bir şey",
    keepTalking: "Konuşmaya devam et",
    privacyTitle: "Gizlilik, dürüstçe",
    privacyP1: "YAP adını, e-postanı, telefon numaranı veya profilini istemez. Aramalar kaydedilmez, arama içi sohbet saklanmaz ve arama geçmişi yoktur. Oturum verileri yalnızca bağlı olduğun sürece sunucu belleğinde bulunur ve arama bitince silinir.",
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
    metaDescription: "Поговори голосом із випадковим незнайомцем — безкоштовно й анонімно. Без акаунта, профілю, камери, запису та завантаження. 25 мов і живі перекладені субтитри. 18+.",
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
    tip2: "Порада: субтитри перекладають співрозмовника наживо — натисни CC під час дзвінка.",
    tip3: "Порада: чат перекладається автоматично, якщо мови різні.",
    tip4: "Порада: поговори 1 хвилину, щоб додати людину в друзі.",
    tip5: "Порада: 🎲 Тема розрядить тишу.",
    ccHint: "🎙 Субтитри увімкнено — переклад з'явиться тут",
 privacyP4: "Автопереклад і живі субтитри — необов'язкові помічники: текст чату й субтитрів може надсилатися до служби перекладу, а твій браузер може використовувати вбудоване розпізнавання мовлення для створення субтитрів. Вимкни субтитри будь-коли кнопкою CC. Ми не зберігаємо розшифровки.",
    consent: "Натискаючи «Почати», ти підтверджуєш, що тобі 18+, і погоджуєшся з", terms: "Умовами", and: "та", privacy: "Політикою конфіденційності",
    online: "онлайн", offline: 'офлайн',
    eyebrow: "Двоє незнайомців. Один голос. Без особистості.",
    title: "ПОГОВОРИ З<br />НЕЗНАЙОМЦЕМ.",
    sub: "Відкрий сайт. Знайди незнайомця. Почни говорити.<br />Без акаунта. Без профілю. Без запису.",
    heroTrust: 'Безкоштовно. Анонімно. Без камери. Без завантажень. Лише 18+. Лише твій голос.',
    captionTitle: "Різні країни. Різні мови. <span class=\"accent\">Одна розмова.</span>",
    captionSub: "Живі субтитри перекладають співрозмовника просто під час розмови — говори своєю мовою, читай своєю.",
    footerAnonLink: "Анонімний голосовий чат із незнайомцями", footerHowLink: "Як працюють YAP, приватність і безпека",
    menuHowTitle: "Як <span class=\"accent\">працює YAP</span>", menuSafetyTitle: "Анонімно, <span class=\"accent\">вихід у твоїх руках.</span>",
    howStep1Title: "1. Відкрийте YAP", howStep1Desc: "Без реєстрації, пошти, номера телефону та профілю. Безкоштовно, просто у браузері — нічого завантажувати не треба.", howStep2Title: "2. Натисніть «Почати розмову»", howStep2Desc: "Дозвольте мікрофон. Ми підберемо незнайомця, який зараз онлайн, — спочатку за мовою, регіоном і спільними інтересами, потім ширше, щоб не чекати вічно.", howStep3Title: "3. Просто говоріть", howStep3Desc: "Голос насамперед, плюс необов'язковий чат, реакції та живі перекладені субтитри. Пропускайте, завершуйте або скаржтеся будь-коли. Навушники допомагають уникнути відлуння. Тихе місце допоможе вашому голосу звучати чіткіше. Голоси й звуки навколо можуть видати більше, ніж ви хотіли розповісти. Вимкнення мікрофона дає хвилину подумати, перш ніж вирішувати.",
    howDiff: "Чим YAP відрізняється: жодних підписників, лайків і профілю напоказ. Двоє незнайомців, один голос, жодної особистості — а базові дзвінки безкоштовні й ніколи не закриті токеном. <a href=\"/about\">Читати, як працюють YAP, приватність і безпека</a>.", howOmegle: "Шукаєте альтернативу Omegle, створену для голосу, а не відео? YAP — це <a href=\"/anonymous-voice-chat\">анонімний випадковий голосовий чат</a>: говоріть із незнайомцями по всьому світу без профілю, камери й реєстрації.", howHonest: "Чесно: дзвінки не записуються, а чат не зберігається, але жоден сайт не буває без слідів. Хостинг, мережа й провайдери TURN можуть обробляти IP і метадані з’єднання, а прямий дзвінок peer-to-peer може показати ваш IP іншому пристрою.",
    safety1Title: "Вийти одним дотиком", safety1Desc: "Щоб поскаржитися, натисніть «Скарга» до «Пропустити» або завершення — скарга теж завершує дзвінок. Пропускайте або завершуйте будь-який дзвінок миттєво, без пояснень. Скаржтеся на грубих або недоречних людей; повторних порушників обмежують. Якщо співрозмовник здається молодшим за 18 років, вийдіть і поскаржтеся на нього. Якщо відчуєте справжню загрозу, зверніться до місцевих органів влади. Якщо дзвінок здається дивним, довіртеся цьому відчуттю і йдіть — докази не потрібні.", safety2Title: "Зберігайте свою анонімність", safety2Desc: "Ніколи не повідомляйте незнайомцю справжнє ім’я, адресу, місто чи район, школу, місце роботи, соцмережі, паролі чи грошові деталі. Ніколи не надсилайте гроші й не повідомляйте коди підтвердження. Якщо вас вмовляють перейти в інший застосунок, ідіть — це тривожний знак. Не домовляйтеся про особисту зустріч із людиною звідси. Не переходьте за посиланнями, які надсилає незнайомець. Номер телефону й електронну пошту теж тримайте при собі.", safety3Title: "Лише голос, лише 18+", safety3Desc: "Без камери, без запису, чат під час дзвінка не зберігається. YAP лише для дорослих, тож будьте обережні, навіть якщо розмова здається дружньою. Ми не можемо перевірити нічий вік. Незнайомець усе одно може записати розмову на інший пристрій, тож не кажіть того, що не хотіли б зберегти. Не читайте вголос речення чи числа лише тому, що про це просить незнайомець, — короткий фрагмент вашого голосу можна скопіювати. <a href=\"/about\">Читати чесні деталі про приватність і безпеку</a>.",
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
    faq1a: "Так. Базові дзвінки безкоштовні — без картки й оплати — й ніколи не потребуватимуть токенів.",
    faq2q: "Потрібен акаунт?",
    faq2a: "Ні. Без реєстрації, пошти, телефону, профілю та завантажень. Відкрий сайт і говори.",
    faq3q: "Дзвінки записуються?",
    faq3a: "Ні. Без запису, чат не зберігається, історії немає. Дані сесії існують лише в пам'яті сервера, поки ви підключені.",
    faq4q: "Що бачить співрозмовник?",
    faq4a: "Лише прапор, мову та обрані інтереси — ніколи ім’я чи точне місце. Якщо розмова триває понад хвилину, ділиться твій необов’язковий код друга. Як і будь-який сайт, хостинг і мережеві провайдери можуть обробляти IP-адреси; наша Політика конфіденційності чесно це пояснює.",
    faq5q: "З ким мене з’єднають?",
    faq5a: "З випадковим незнайомцем онлайн. Спочатку мова, регіон і спільні інтереси, потім ширше.",
    faq6q: "Якщо хтось грубий?",
    faq6a: "Натисни Пропустити або Завершити, або поскаржся. Порушників-рецидивістів обмежують. YAP лише для дорослих (18+). Ніколи не ділися особистою інформацією і не надсилай гроші.",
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
    micError: "Щоб говорити, потрібен доступ до мікрофона. Дозволь його і спробуй ще раз. Якщо ти блокував його раніше, увімкни мікрофон у налаштуваннях сайту в браузері й перезавантаж сторінку.",
    rateLimited: "Трохи повільніше — спробуй ще раз за хвилину.",
    cooldown: "Тебе тимчасово поставили на паузу після кількох скарг. Спробуй пізніше.",
    disconnected: "З’єднання втрачено. Спробуй ще раз.",
    reported: "Дякуємо за скаргу. Цей дзвінок завершено.",
    hiccup: "Збій з’єднання — спробуй «Пропустити», якщо не чуєш співрозмовника.",
    footerTag: "YAP · будь добрим до людини на іншому кінці.",
    footerAbout: "YAP — безкоштовний анонімний голосовий чат зі справжніми незнайомцями. Без акаунта, без профілю, без запису. Просто говори.",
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
    friendsNote: "Поговори з кимось понад хвилину — і ви зможете додати одне одного в друзі, а потім передзвонюватися, коли у друга відкритий YAP. Твій код і список друзів зберігаються лише в цьому браузері.",
    reportTitle: "Поскаржитися на цього незнайомця?",
    reportBody: "Дзвінок завершиться. Ми не зберігаємо записи чи розшифровки — твоя скарга лише допомагає нам обмежувати повторні порушення.",
    reasonHarassment: "Цькування / образи",
    reasonSpam: "Спам / шахрайство",
    reasonSexual: "Небажаний сексуальний контент",
    reasonOther: "Щось інше",
    keepTalking: "Продовжити розмову",
    privacyTitle: "Конфіденційність, чесно",
    privacyP1: "YAP не запитує твоє ім’я, пошту, номер телефону чи профіль. Дзвінки не записуються, чат під час дзвінка не зберігається, історії дзвінків немає. Дані сесії існують лише в пам’яті сервера, поки ти підключений, і видаляються, коли дзвінок завершується.",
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
    metaDescription: "کسی بے ترتیب اجنبی سے آواز میں بات کریں، مفت اور گمنام۔ کوئی اکاؤنٹ نہیں، کوئی پروفائل نہیں، کوئی کیمرہ نہیں، کوئی ریکارڈنگ نہیں، کوئی ڈاؤن لوڈ نہیں۔ لائیو ترجمہ کیپشنز کے ساتھ 25 زبانیں۔ 18+.",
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
    tip2: "مشورہ: کیپشن آپ کے ساتھی کا براہ راست ترجمہ کرتے ہیں — کال میں CC دبائیں۔",
    tip3: "مشورہ: زبانیں مختلف ہوں تو چیٹ خودکار ترجمہ ہو جاتی ہے۔",
    tip4: "مشورہ: کسی کو دوست بنانے کے لیے 1 منٹ بات کریں۔",
    tip5: "مشورہ: خاموشی ہو جائے تو 🎲 موضوع سے بات شروع کریں۔",
    ccHint: "🎙 لائیو کیپشن آن ہیں — ترجمہ یہاں نظر آئے گا",
 privacyP4: "خودکار ترجمہ اور لائیو کیپشن اختیاری سہولتیں ہیں: چیٹ اور کیپشن کا متن ترجمہ سروس کو بھیجا جا سکتا ہے، اور آپ کا براؤزر کیپشن بنانے کے لیے اپنی بلٹ ان تقریر شناخت استعمال کر سکتا ہے۔ CC بٹن سے کسی بھی وقت کیپشن بند کریں۔ ہم ٹرانسکرپٹ محفوظ نہیں کرتے۔",
    consent: "شروع دبا کر تم تصدیق کرتے ہو کہ تم 18+ ہو اور ہماری", terms: "شرائط", and: "اور", privacy: "رازداری پالیسی سے متفق ہو",
    online: "آن لائن", offline: 'آف لائن',
    eyebrow: "دو اجنبی۔ ایک آواز۔ کوئی شناخت نہیں۔",
    title: "کسی اجنبی سے<br />بات کرو۔",
    sub: "سائٹ کھولو۔ اجنبی تلاش کرو۔ بات شروع کرو۔<br />کوئی اکاؤنٹ نہیں۔ کوئی پروفائل نہیں۔ کوئی ریکارڈنگ نہیں۔",
    heroTrust: 'مفت۔ گمنام۔ کوئی کیمرہ نہیں۔ کوئی ڈاؤن لوڈ نہیں۔ صرف 18+۔ صرف آپ کی آواز۔',
    captionTitle: "مختلف ملک۔ مختلف زبان۔ <span class=\"accent\">وہی گفتگو۔</span>",
    captionSub: "لائیو کیپشن بولتے وقت ہی آپ کے ساتھی کا ترجمہ کرتے ہیں — اپنی زبان میں بولیں، اپنی زبان میں پڑھیں۔",
    footerAnonLink: "اجنبیوں کے ساتھ گمنام وائس چیٹ", footerHowLink: "YAP، پرائیویسی اور حفاظت کیسے کام کرتے ہیں",
    menuHowTitle: "YAP <span class=\"accent\">کیسے کام کرتا ہے</span>", menuSafetyTitle: "گمنام، <span class=\"accent\">نکلنا آپ کے ہاتھ میں۔</span>",
    howStep1Title: "۱۔ YAP کھولیں", howStep1Desc: "کوئی سائن اپ، ای میل، فون نمبر یا پروفائل نہیں۔ مفت ہے، سیدھا آپ کے براؤزر میں — کچھ ڈاؤن لوڈ نہیں کرنا۔", howStep2Title: "۲۔ بات شروع کریں دبائیں", howStep2Desc: "اپنے مائیکروفون کی اجازت دیں۔ ہم آپ کو ابھی آن لائن کسی اجنبی سے ملاتے ہیں — پہلے زبان، علاقے اور مشترکہ دلچسپیوں کے مطابق، پھر وسیع تر تاکہ آپ ہمیشہ انتظار نہ کریں۔", howStep3Title: "۳۔ بس بات کریں", howStep3Desc: "آواز پہلے، اختیاری چیٹ، ردعمل اور براہ راست ترجمہ شدہ کیپشن کے ساتھ۔ کسی بھی وقت چھوڑیں، ختم کریں یا رپورٹ کریں۔ ہیڈ فون گونج سے بچنے میں مدد کرتے ہیں۔ پرسکون جگہ آپ کی آواز واضح سنائی دینے میں مدد دیتی ہے۔اردگرد کی آوازیں اور شور آپ کی مرضی سے زیادہ معلومات ظاہر کر سکتے ہیں۔ خاموش کرنا فیصلہ کرنے سے پہلے سوچنے کا ایک لمحہ دیتا ہے۔",
    howDiff: "YAP کیوں مختلف ہے: کوئی فالوور نہیں، کوئی لائک نہیں، دکھانے کے لیے کوئی پروفائل نہیں۔ دو اجنبی، ایک آواز، کوئی شناخت نہیں — اور بنیادی کالیں مفت رہتی ہیں، کبھی ٹوکن سے بند نہیں ہوتیں۔ <a href=\"/about\">پڑھیں YAP، پرائیویسی اور حفاظت کیسے کام کرتے ہیں</a>۔", howOmegle: "ویڈیو کے بجائے آواز کے لیے بنا Omegle متبادل تلاش کر رہے ہیں؟ YAP <a href=\"/anonymous-voice-chat\">گمنام بے ترتیب وائس چیٹ</a> ہے: پروفائل، کیمرا یا سائن اپ کے بغیر دنیا بھر کے اجنبیوں سے بات کریں۔", howHonest: "ایمانداری سے: کالیں ریکارڈ نہیں ہوتیں اور چیٹ محفوظ نہیں ہوتی، لیکن کوئی ویب سائٹ مکمل بے نشان نہیں ہوتی۔ ہوسٹنگ، نیٹ ورک اور TURN فراہم کنندہ IP اور کنکشن میٹا ڈیٹا پراسیس کر سکتے ہیں، اور براہ راست پیئر ٹو پیئر کال آپ کا IP دوسرے ڈیوائس کو دکھا سکتی ہے۔",
    safety1Title: "ایک ٹیپ سے باہر نکلیں", safety1Desc: "کسی کی رپورٹ کرنے کے لیے، چھوڑنے یا ختم کرنے سے پہلے رپورٹ دبائیں — رپورٹ کرنے سے کال بھی ختم ہو جاتی ہے۔ بغیر وضاحت کسی بھی کال کو فوراً چھوڑیں یا ختم کریں۔ بدتمیز یا نامناسب شخص کی رپورٹ کریں؛ بار بار خلاف ورزی کرنے والوں کو محدود کیا جاتا ہے۔ اگر کوئی 18 سال سے کم عمر لگے تو کال چھوڑیں اور رپورٹ کریں۔ اگر کبھی واقعی خطرہ محسوس ہو تو مقامی حکام سے رابطہ کریں۔ اگر کال عجیب لگے تو اس احساس پر بھروسہ کریں اور نکل جائیں — ثبوت کی ضرورت نہیں۔", safety2Title: "اپنی گمنامی اپنے پاس رکھیں", safety2Desc: "اپنا اصل نام، پتہ، شہر یا محلہ، اسکول، کام کی جگہ، سوشل اکاؤنٹس، پاس ورڈ یا پیسے کی تفصیلات کسی اجنبی کے ساتھ کبھی شیئر نہ کریں۔. کبھی پیسے نہ بھیجیں اور تصدیقی کوڈ شیئر نہ کریں۔ اگر کوئی آپ کو دوسری ایپ پر جانے کے لیے دباؤ ڈالے تو نکل جائیں — یہ انتباہ کی علامت ہے۔ یہاں ملے کسی شخص سے بالمشافہ ملنے کا وعدہ نہ کریں۔ اجنبی کے بھیجے گئے لنکس پر کلک نہ کریں۔ اپنا فون نمبر اور ای میل بھی اپنے تک رکھیں۔", safety3Title: "صرف آواز، صرف 18+", safety3Desc: "کوئی کیمرا نہیں، کوئی ریکارڈنگ نہیں، اور کال چیٹ محفوظ نہیں ہوتی۔ YAP صرف بالغوں کے لیے ہے، اس لیے گفتگو دوستانہ لگے تب بھی محتاط رہیں۔ ہم کسی کی عمر کی تصدیق نہیں کر سکتے۔ اجنبی پھر بھی کسی اور ڈیوائس سے ریکارڈ کر سکتا ہے، اس لیے ایسی بات نہ کہیں جسے آپ محفوظ رکھنا نہ چاہیں۔ کسی اجنبی کے کہنے پر جملے یا اعداد بلند آواز سے نہ پڑھیں — آپ کی آواز کا مختصر حصہ بھی نقل کیا جا سکتا ہے۔ <a href=\"/about\">ایماندارانہ پرائیویسی اور حفاظت کی تفصیلات پڑھیں</a>۔",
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
    faq1a: "ہاں۔ بنیادی کالیں مفت ہیں — کوئی کارڈ نہیں، کوئی ادائیگی نہیں — اور کبھی ٹوکن نہیں چاہیے۔",
    faq2q: "اکاؤنٹ چاہیے؟",
    faq2a: "نہیں۔ رجسٹریشن، ای میل، فون، پروفائل یا ڈاؤن لوڈ نہیں۔ سائٹ کھولو اور بات کرو۔",
    faq3q: "کالیں ریکارڈ ہوتی ہیں؟",
    faq3a: "نہیں۔ ریکارڈنگ نہیں، چیٹ محفوظ نہیں، تاریخ نہیں۔ سیشن ڈیٹا صرف اس وقت تک سرور میموری میں رہتا ہے جب آپ منسلک ہوں۔",
    faq4q: "دوسرا شخص کیا دیکھتا ہے؟",
    faq4a: "صرف تمہارا جھنڈا، زبان اور چنی دلچسپیاں — نام یا درست مقام کبھی نہیں۔ اگر ایک منٹ سے زیادہ بات ہو تو تمہارا اختیاری فرینڈ کوڈ شیئر ہوتا ہے۔ کسی بھی سائٹ کی طرح ہوسٹنگ اور نیٹ ورک فراہم کنندگان IP ایڈریس پروسیس کر سکتے ہیں؛ ہماری پرائیویسی پالیسی یہ ایمانداری سے بتاتی ہے۔",
    faq5q: "مجھے کس سے جوڑا جائے گا؟",
    faq5a: "آن لائن کسی بے ترتیب اجنبی سے۔ پہلے زبان، علاقہ اور مشترکہ دلچسپیاں، پھر تلاش بڑھاتے ہیں۔",
    faq6q: "کوئی بدتمیز ہو تو؟",
    faq6a: "چھوڑو یا ختم کرو دباؤ، یا رپورٹ کرو۔ بار بار خلاف ورزی کرنے والوں کو محدود کر دیا جاتا ہے۔ YAP صرف بالغوں (18+) کے لیے ہے۔ اپنی ذاتی معلومات کبھی شیئر نہ کرو اور پیسے کبھی نہ بھیجو۔",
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
    micError: "بات کرنے کے لیے مائیکروفون کی اجازت چاہیے۔ براہ کرم اجازت دو اور دوبارہ کوشش کرو۔ اگر تم نے پہلے اسے بلاک کیا تھا تو براؤزر کی سائٹ سیٹنگز میں مائیک آن کر کے صفحہ دوبارہ لوڈ کرو۔",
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
    friendsNote: "کسی سے ایک منٹ سے زیادہ بات کرو اور تم ایک دوسرے کو دوست بنا سکتے ہو، پھر جب بھی اس کے پاس YAP کھلا ہو واپس کال کر سکتے ہو۔ تمہارا کوڈ اور دوستوں کی فہرست صرف اسی براؤزر میں رہتے ہیں۔",
    reportTitle: "اس اجنبی کی رپورٹ کرو؟",
    reportBody: "کال ختم ہو جائے گی۔ ہم ریکارڈنگ یا تحریری نقل محفوظ نہیں کرتے — تمہاری رپورٹ صرف بار بار ہونے والی بدسلوکی کو محدود کرنے میں ہماری مدد کرتی ہے۔",
    reasonHarassment: "ہراسانی / بدسلوکی",
    reasonSpam: "اسپام / دھوکا",
    reasonSexual: "ناپسندیدہ جنسی مواد",
    reasonOther: "کچھ اور",
    keepTalking: "بات جاری رکھو",
    privacyTitle: "رازداری، ایمانداری سے",
    privacyP1: "YAP تمہارا نام، ای میل، فون نمبر یا پروفائل نہیں مانگتا۔ کالیں ریکارڈ نہیں ہوتیں، کال کے دوران چیٹ محفوظ نہیں ہوتی، اور کال کی کوئی تاریخ نہیں ہوتی۔ سیشن کا ڈیٹا صرف اس وقت تک سرور کی میموری میں رہتا ہے جب تک تم منسلک ہو، اور کال ختم ہوتے ہی حذف ہو جاتا ہے۔",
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
function hideInviteBox(box) {
  if (!box) return;
  const hadFocus = box.contains(document.activeElement);
  box.hidden = true;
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
  document.title = t('pageTitle');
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
  if (mine || nearBottom) box.scrollTop = box.scrollHeight;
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
    if ((state === 'in-call' || state === 'connecting') && Date.now() - matchedAt >= 50000) partnerCode = code;
  });
  socket.on('friend_invite', ({ from } = {}) => {
    // Penelepon tanpa kode sah (payload rusak / kode sendiri) jangan
    // ditampilkan sebagai "[object Object] is calling": tolak di server
    // agar undangan pending-nya bersih, kotak tidak pernah muncul.
    if (!/^YAP-[A-Z0-9]{4}$/.test(from || '') || from === myFriendCode()) { socket.emit('friend_decline'); return; }
    if (state === 'in-call' || state === 'connecting') { socket.emit('friend_decline'); return; }
    inviteSeq++; // undangan baru: Accept undangan sebelumnya tidak sah lagi
    pendingInviteFrom = from;
    // Accept/Decline menyebut peneleponnya di nama aksesibel, bukan
    // kata generik tanpa objek di daftar tombol pembaca layar.
    renderInviteText();
    const inviteBox = document.getElementById('inviteBox');
    inviteBox.hidden = false;
    // Server mengakhiri undangan di 45 detik dan mengirim cancelled,
    // tetapi sinyal itu bisa terlewat (tab latar/socket tersendat):
    // kotak jangan tetap "memanggil" untuk undangan yang sudah mati.
    // Tenggat klien sama 45 detik; visibilitychange menutup yang lewat.
    inviteBox._goneAt = Date.now() + 45000;
    clearTimeout(inviteBox._t);
    inviteBox._t = setTimeout(() => {
      inviteBox._goneAt = 0;
      if (!inviteBox.hidden) { inviteSeq++; const goneFrom = pendingInviteFrom; pendingInviteFrom = ''; hideInviteBox(inviteBox); announceInviteCancelled(goneFrom); }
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
    // Mic yang sudah diambil untuk telepon teman harus mati juga:
    // tanpa ini indikator mic tetap menyala di beranda tanpa batas.
    state = 'idle'; stopFinding(); stopMic(); show('home'); setError(key);
    const err = $('homeError');
    if (err) err.scrollIntoView({ block: 'center',
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  // Penelepon membatalkan/timeout/putus: kotak undangan harus hilang,
  // bukan tetap "memanggil" selamanya lalu Accept-nya diam saja.
  socket.on('friend_invite_cancelled', () => { inviteSeq++; const goneFrom = pendingInviteFrom; pendingInviteFrom = ''; const b = document.getElementById('inviteBox'); const wasVisible = !b.hidden; clearTimeout(b._t); b._goneAt = 0; hideInviteBox(b); if (wasVisible) announceInviteCancelled(goneFrom); });
  socket.on('friend_offline', () => friendCallFailed('friendOffline'));
  socket.on('friend_busy', () => friendCallFailed('friendBusy'));
  socket.on('friend_declined', () => friendCallFailed('friendDeclined'));
  let captionSeq = 0;
  socket.on('caption', async ({ text } = {}) => {
    // Caption telat (kita sudah end/skip) jangan ditampilkan: cabang
    // bahasa-sama di bawah tidak melewati cek epoch cabang terjemahan,
    // jadi tanpa cek state ini caption lawan lama muncul lagi di
    // panggilan berikutnya sampai timer 6 detiknya habis.
    if (!ccOn || typeof text !== 'string') return;
    if (state !== 'in-call' && state !== 'connecting') return;
    const seq = ++captionSeq;
    const epoch = callEpoch;
    const mine = $('prefLanguage').value;
    if (partnerLangCode && partnerLangCode !== mine) {
      const translated = await translateText(text, partnerLangCode, mine);
      // Terjemahan yang telat datang setelah skip/lawan pergi/CC dimatikan
      // tidak boleh nongol di layar selesai atau panggilan orang berikutnya.
      if (seq === captionSeq && epoch === callEpoch && ccOn &&
          (state === 'in-call' || state === 'connecting')) showCaption(translated || text, text);
    } else showCaption(text);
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
    matchedAt = Date.now();
    state = 'connecting';
    clearTimeout(window._connectTimer);
    // Tenggat disimpan: timeout 25 detik diperlambat di tab latar, jadi
    // handler visibilitychange menjalankannya seketika saat balik ke tab
    // sesudah tenggat lewat (pola caption/typing/toast).
    window._connectDeadline = Date.now() + 25000;
    window._connectTimer = setTimeout(() => {
      window._connectDeadline = 0;
      if (state === 'connecting') { closePeerConnection(); startFinding(); socket.emit('skip'); }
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
    const clean = maskProfanity(text.slice(0, 500));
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
    inviteSeq++; pendingInviteFrom = '';
    const ib = document.getElementById('inviteBox'); const inviteWasVisible = !ib.hidden;
    clearTimeout(ib._t); ib._goneAt = 0; hideInviteBox(ib);
    // Undangan ikut hilang karena socket kita putus selagi idle: tanpa
    // ini kotak hilang + fokus pindah tanpa penjelasan (goHome di bawah
    // hanya jalan untuk state bukan idle).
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
    $('remoteAudio').play().catch(() => {});
    watchLevels(remoteStream);
    onConnected();
  };
  currentPc.onconnectionstatechange = () => {
    if (pc !== currentPc) return;
    if (currentPc.connectionState === 'connected') {
      // Pulih dari tersendat: kembalikan teks petunjuk (sebelumnya teks
      // hiccup menetap walau suara sudah balik) + umumkan ke SR.
      if (hiccupShown && state === 'in-call') { hiccupShown = false; setCallHint('hint'); announceStatus(t('hint')); }
      onConnected();
    }
    if (['failed', 'disconnected', 'closed'].includes(currentPc.connectionState) && state === 'in-call') {
      setCallHint('hiccup');
      // Status koneksi hanya visual: umumkan sekali per episode (WCAG 4.1.3).
      if (!hiccupShown) { hiccupShown = true; announceStatus(t('hiccup')); }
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
  state = 'idle';
  stopFinding();
  closePeerConnection();
  clearChat();
  stopMic();
  show('home');
  setError(message || '');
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
  $('btnMute').setAttribute('aria-pressed', String(muted));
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
async function translateText(text, from, to) {
  if (!from || !to || from === to) return text;
  try {
    const r = await fetchTimeout('https://translate.googleapis.com/translate_a/single?client=gtx&sl=' + from + '&tl=' + to + '&dt=t&q=' + encodeURIComponent(text));
    const j = await r.json();
    // Segmen bukan array/string (respons rusak/proxy) jangan dirangkai
    // jadi teks sampah: hanya segmen string yang dipakai.
    const out = j && Array.isArray(j[0])
      ? j[0].map((x) => (Array.isArray(x) && typeof x[0] === 'string' ? x[0] : '')).join('') : '';
    if (out) return out;
  } catch {}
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
  clearTimeout(box._t);
  // Tenggat disimpan: timeout tab latar diperlambat browser, jadi
  // caption ucapan lawan bisa menetap jauh lewat 6 detik saat balik
  // ke tab — handler visibilitychange menyembunyikannya seketika.
  box._goneAt = Date.now() + 6000;
  box._t = setTimeout(() => { box._goneAt = 0; box.hidden = true; }, 6000);
}
function startCaptions(quiet) {
  if (!ccOn || muted) return;
  if (!quiet) showCaption(t('ccHint'), null, true);
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return;
  recognitionDead = false;
  stopCaptions(true);
  recognition = new SR();
  recognition.lang = BCP47[$('prefLanguage').value] || 'en-US';
  recognition.interimResults = true;
  recognition.continuous = true;
  recognition.onresult = (e) => {
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const text = e.results[i][0].transcript.trim();
      if (!text) continue;
      // Hasil final yang telat datang setelah end/skip jangan dikirim:
      // server akan meneruskannya ke lawan panggilan berikutnya.
      if (e.results[i].isFinal && !muted && (state === 'in-call' || state === 'connecting')) socket.emit('caption', { text });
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
  if (!keepBox) { const box = $('captionBox'); if (box) { clearTimeout(box._t); box._goneAt = 0; box.hidden = true; } }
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
  if(state!=='idle')keepAwake(true); // termasuk Finding: lock lepas saat tab disembunyikan browser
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
document.addEventListener('keydown',(e)=>{
  // Shortcut satu huruf hanya tanpa modifier dan tanpa auto-repeat:
  // Cmd/Ctrl+S (simpan halaman) tidak boleh ikut men-skip lawan,
  // Alt+M menu browser tidak boleh ikut mute, dan menahan M/S tidak
  // boleh mengedipkan mute / men-skip beruntun (referensi praktik
  // shortcut web: modifier harus persis, repeat diabaikan).
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
  if(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'||e.target.tagName==='SELECT')return;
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
  btn.setAttribute('aria-pressed',pressed);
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
  // Berhenti/berhasil hanya mengganti label+aria-pressed tombol yang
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
      d.classList.toggle('online',on);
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
