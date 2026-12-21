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
    helloBtn: "👋 Hello",
    fromWhereBtn: "🌍 From where?",
    hobbiesBtn: "🎉 Hobbies?",
    topicBtn: "🎲 Topic",
    wyrBtn: "🃏 Would you rather",
    partnerVolume: "🔊 Partner volume",
    micTestLabel: "🎙️ Microphone test",
    testMic: "Test mic",
    stopTest: "Stop test",
    micBlocked: "Mic blocked",
    installApp: "📲 Install YAP app",
    statsLine: "🎙️ {calls} calls · {mins} min talked · {countries} countries met",
    tip1: "Tip: pick interests to meet people into the same things.",
    tip2: "Tip: captions translate your partner live — tap CC in call.",
    tip3: "Tip: chat auto-translates when languages differ.",
    tip4: "Tip: talk 1 minute to add someone as a friend.",
    tip5: "Tip: 🎲 Topic breaks the ice when it gets quiet.",
    ccHint: "🎙 Live captions on — translations appear here",
    online: 'online', eyebrow: 'Two strangers. One voice. No identity.',
    title: 'TALK TO<br />A <span class="accent">STRANGER.</span>',
    sub: 'Open the site. Find a stranger. Start talking.<br />No account. No profile. No recording.',
    heroTrust: 'No camera. No download. Just your voice.',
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
    micError: 'Microphone access is needed to talk. Please allow it and try again.',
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
    faq1a: "Yes. Basic calls are free and will never require holding any token.",
    faq2q: "Do I need an account?",
    faq2a: "No. No sign-up, no email, no phone number, no profile. Open the site and start talking.",
    faq3q: "Are calls recorded?",
    faq3a: "No. Calls are not recorded, chat is not stored, and there is no call history. Session data lives only in server memory while you are connected.",
    faq4q: "What does the other person see?",
    faq4a: "Only the country flag, language, and interests you picked in Settings — never your name or exact location. If you talk for over a minute, your optional friend code is shared so you can add each other. Like any website, hosting and network providers can process IP addresses and connection metadata; our Privacy Policy explains this honestly.",
    faq5q: "Who will I be matched with?",
    faq5a: "A random stranger who is online right now. We first look for your language and region, then widen the search so you are not waiting forever.",
    faq6q: "What if someone is rude or inappropriate?",
    faq6a: "Tap Skip or End Call to leave instantly, or Report them — repeat offenders get limited. YAP is for adults (18+) only, and you should never share personal information.",
    footerAbout: "YAP is a free anonymous voice chat with real strangers. No account, no profile, no recording. Just talk.",
    shareYAP: "Share YAP", aboutLink: "About YAP", termsOfUse: "Terms of Use",
    pickNote: "We will try to match you with strangers who like the same things. Pick up to five.",
    dark: "🌙 Dark", light: "☀️ Light", soundOn: "🔔 On", soundOff: "🔕 Off",
    yourCode: "Your code:", copy: "Copy", add: "Add",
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
    addFriend: "＋ Add as friend", friendAdded: "✓ Friend added",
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
    feedbackNote: "Suggestions, complaints, or bug reports — anonymous, no login. Please don't include personal information.",
    fbSuggestion: "💡 Suggestion",
    fbComplaint: "😤 Complaint",
    fbBug: "🐞 Bug",
    fbReport: "🚨 Report",
    feedbackPlaceholder: "Write here…",
    feedbackWriteFirst: "Write something first.",
    feedbackSending: "Sending…",
    feedbackSent: "✅ Sent, thank you!",
    feedbackFailed: "⚠️ Couldn't send yet, try again later.",
    privacyP5: "Feedback is optional. If you send it, your message is delivered to the YAP team through Telegram, or held temporarily on the YAP server until we read it and then deleted (it also expires automatically). Please don't include personal information; we don't attach call or chat content to feedback. We count anonymous aggregate usage (visits, starts, connected calls, average duration, self-declared country) in server memory to improve YAP; no identity or raw IP is stored in these statistics.",
  },
  id: {
    helloBtn: "👋 Halo",
    fromWhereBtn: "🌍 Dari mana?",
    hobbiesBtn: "🎉 Hobinya?",
    topicBtn: "🎲 Topik",
    wyrBtn: "🃏 Pilih mana",
    partnerVolume: "🔊 Volume lawan",
    micTestLabel: "🎙️ Tes mikrofon",
    testMic: "Tes mic",
    stopTest: "Stop tes",
    micBlocked: "Mic diblokir",
    installApp: "📲 Pasang app YAP",
    statsLine: "🎙️ {calls} panggilan · {mins} menit ngobrol · {countries} negara ditemui",
    tip1: "Tips: pilih minat biar ketemu orang yang suka hal yang sama.",
    tip2: "Tips: caption menerjemahkan lawanmu langsung — ketuk CC saat teleponan.",
    tip3: "Tips: chat otomatis diterjemahkan kalau bahasanya beda.",
    tip4: "Tips: ngobrol 1 menit untuk menambahkan seseorang jadi teman.",
    tip5: "Tips: 🎲 Topik mencairkan suasana kalau mulai sepi.",
    ccHint: "🎙 Caption terjemahan aktif — hasil terjemahan muncul di sini",
    online: 'online', eyebrow: 'Dua orang asing. Satu suara. Tanpa identitas.',
    title: 'NGOBROL DENGAN<br />ORANG ASING.',
    sub: 'Buka situsnya. Temukan orang asing. Mulai ngobrol.<br />Tanpa akun. Tanpa profil. Tanpa rekaman.',
    heroTrust: 'Tanpa kamera. Tanpa unduh. Cukup suaramu.',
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
    micError: 'Akses mikrofon diperlukan untuk ngobrol. Izinkan lalu coba lagi.',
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
    faq1a: "Ya. Panggilan dasar gratis dan tidak akan pernah mewajibkan memegang token apa pun.",
    faq2q: "Apakah perlu akun?",
    faq2a: "Tidak. Tanpa daftar, tanpa email, tanpa nomor HP, tanpa profil. Buka situsnya dan mulai ngobrol.",
    faq3q: "Apakah panggilan direkam?",
    faq3a: "Tidak. Panggilan tidak direkam, chat tidak disimpan, dan tidak ada riwayat panggilan. Data sesi hanya ada di memori server selama kamu terhubung.",
    faq4q: "Apa yang dilihat lawan bicara?",
    faq4a: "Hanya bendera negara, bahasa, dan minat yang kamu pilih di Pengaturan — tidak pernah nama atau lokasi persismu. Kalau ngobrol lebih dari semenit, kode teman opsionalmu dibagikan supaya bisa saling menambahkan. Seperti situs apa pun, penyedia hosting dan jaringan dapat memproses alamat IP dan metadata koneksi; Kebijakan Privasi kami menjelaskannya dengan jujur.",
    faq5q: "Saya akan dipasangkan dengan siapa?",
    faq5a: "Orang asing acak yang sedang online sekarang. Kami cari dulu bahasa dan wilayahmu, lalu memperluas pencarian supaya kamu tidak menunggu selamanya.",
    faq6q: "Kalau ada yang kasar atau tidak pantas?",
    faq6a: "Ketuk Lewati atau Akhiri untuk pergi seketika, atau Laporkan — pelanggar berulang akan dibatasi. YAP hanya untuk dewasa (18+), dan jangan pernah bagikan informasi pribadi.",
    footerAbout: "YAP adalah obrolan suara anonim gratis dengan orang asing sungguhan. Tanpa akun, tanpa profil, tanpa rekaman. Ngobrol aja.",
    shareYAP: "Bagikan YAP", aboutLink: "Tentang YAP", termsOfUse: "Ketentuan Penggunaan",
    pickNote: "Kami akan mencarikan orang asing yang suka hal yang sama denganmu. Pilih sampai lima.",
    dark: "🌙 Gelap", light: "☀️ Terang", soundOn: "🔔 Nyala", soundOff: "🔕 Mati",
    yourCode: "Kodemu:", copy: "Salin", add: "Tambah",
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
    addFriend: "＋ Tambah sebagai teman", friendAdded: "✓ Teman ditambahkan",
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
    feedbackNote: "Saran, keluhan, atau laporan bug — anonim, tanpa login. Jangan sertakan info pribadi ya.",
    fbSuggestion: "💡 Saran",
    fbComplaint: "😤 Keluhan",
    fbBug: "🐞 Bug",
    fbReport: "🚨 Laporan",
    feedbackPlaceholder: "Tulis di sini…",
    feedbackWriteFirst: "Tulis dulu ya.",
    feedbackSending: "Mengirim…",
    feedbackSent: "✅ Terkirim, terima kasih!",
    feedbackFailed: "⚠️ Belum bisa terkirim, coba lagi nanti.",
    privacyP5: "Feedback bersifat opsional. Kalau kamu mengirimnya, pesanmu diteruskan ke tim YAP lewat Telegram, atau ditampung sementara di server YAP sampai kami membacanya lalu dihapus (dan kedaluwarsa otomatis). Jangan sertakan info pribadi; kami tidak melampirkan isi panggilan atau chat ke feedback.",
  },
  ja: {
    helloBtn: "👋 こんにちは",
    fromWhereBtn: "🌍 どこから？",
    hobbiesBtn: "🎉 趣味は？",
    topicBtn: "🎲 トピック",
    wyrBtn: "🃏 どっちがいい？",
    partnerVolume: "🔊 相手の音量",
    micTestLabel: "🎙️ マイクテスト",
    testMic: "マイクをテスト",
    stopTest: "テスト停止",
    micBlocked: "マイクがブロックされました",
    installApp: "📲 YAPアプリをインストール",
    statsLine: "🎙️ 通話{calls}回 · {mins}分会話 · {countries}か国と出会いました",
    tip1: "ヒント：興味を選ぶと同じ趣味の人と出会えます。",
    tip2: "ヒント：字幕が相手の言葉をリアルタイム翻訳します — 通話中にCCをタップ。",
    tip3: "ヒント：言語が違うとチャットが自動翻訳されます。",
    tip4: "ヒント：1分話すと友だちに追加できます。",
    tip5: "ヒント：🎲 トピックで沈黙を破れます。",
    ccHint: "🎙 ライブ字幕オン — 翻訳はここに表示されます",
 privacyP4: "自動翻訳とライブ字幕は任意の補助機能です：チャットと字幕のテキストが翻訳サービスに送信される場合があり、ブラウザの音声認識で字幕が作られる場合があります。CCボタンでいつでも字幕をオフにできます。文字起こしは保存しません。",
    online: 'オンライン', eyebrow: '二人の他人。一つの声。身元なし。',
    title: '知らない人と<br />話そう。',
    sub: 'サイトを開いて、相手を見つけて、話し始めよう。<br />アカウントなし。プロフィールなし。録音なし。',
    heroTrust: 'カメラなし。ダウンロードなし。声だけ。',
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
    micError: '話すにはマイクの許可が必要です。許可して再試行してください。',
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
    faq1a: "はい。基本の通話は無料で、トークンの保有が必要になることはありません。",
    faq2q: "アカウントは必要ですか？",
    faq2a: "不要です。登録、メール、電話番号、プロフィールなし。サイトを開いて話し始めましょう。",
    faq3q: "通話は録音されますか？",
    faq3a: "いいえ。録音されず、チャットも保存されず、履歴もありません。セッションデータは接続中のみサーバーメモリに存在します。",
    faq4q: "相手には何が見えますか？",
    faq4a: "設定で選んだ国の旗、言語、興味だけです。名前や正確な場所は見えません。1分以上話すと、任意の友達コードが共有されます。他のサイト同様、ホスティングやネットワーク事業者はIPアドレス等を処理する場合があります。プライバシーポリシーで正直に説明しています。",
    faq5q: "誰とマッチしますか？",
    faq5a: "今オンラインのランダムな相手です。まず言語と地域で探し、待ち時間が長くならないよう検索を広げます。",
    faq6q: "失礼な人がいたら？",
    faq6a: "スキップか終了ですぐに離れるか、報告してください。繰り返す人は制限されます。YAPは18歳以上専用です。個人情報は共有しないでください。",
    footerAbout: "YAPは、実際の知らない人と話せる無料の匿名ボイスチャットです。アカウントなし、プロフィールなし、録音なし。ただ話そう。",
    shareYAP: "YAPを共有", aboutLink: "About YAP", termsOfUse: "利用規約",
    pickNote: "同じものが好きな相手とマッチするよう努めます。最大5つまで選べます。",
    dark: "🌙 ダーク", light: "☀️ ライト", soundOn: "🔔 オン", soundOff: "🔕 オフ",
    yourCode: "あなたのコード:", copy: "コピー", add: "追加",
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
    addFriend: "＋ 友達として追加", friendAdded: "✓ 友達に追加しました",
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
    feedbackNote: "提案・苦情・バグ報告 — 匿名、ログイン不要。個人情報は書かないでください。",
    fbSuggestion: "💡 提案",
    fbComplaint: "😤 苦情",
    fbBug: "🐞 バグ",
    fbReport: "🚨 報告",
    feedbackPlaceholder: "ここに書いてください…",
    feedbackWriteFirst: "まず何か書いてください。",
    feedbackSending: "送信中…",
    feedbackSent: "✅ 送信しました。ありがとうございます！",
    feedbackFailed: "⚠️ まだ送信できません。後でもう一度お試しください。",
    privacyP5: "フィードバックは任意です。送信すると、メッセージはTelegramでYAPチームに届くか、私たちが読んで削除するまでYAPサーバーに一時的に保管されます（自動的に期限切れにもなります）。個人情報は書かないでください。通話やチャットの内容は添付されません。",
  },
  ko: {
    helloBtn: "👋 안녕",
    fromWhereBtn: "🌍 어디서 왔어요?",
    hobbiesBtn: "🎉 취미는?",
    topicBtn: "🎲 주제",
    wyrBtn: "🃏 어느 쪽이 좋아요?",
    partnerVolume: "🔊 상대 볼륨",
    micTestLabel: "🎙️ 마이크 테스트",
    testMic: "마이크 테스트",
    stopTest: "테스트 중지",
    micBlocked: "마이크 차단됨",
    installApp: "📲 YAP 앱 설치",
    statsLine: "🎙️ 통화 {calls}회 · {mins}분 대화 · {countries}개국 만남",
    tip1: "팁: 관심사를 고르면 같은 취향의 사람을 만나요.",
    tip2: "팁: 자막이 상대 말을 실시간 번역해요 — 통화 중 CC를 누르세요.",
    tip3: "팁: 언어가 다르면 채팅이 자동 번역돼요.",
    tip4: "팁: 1분 대화하면 친구로 추가할 수 있어요.",
    tip5: "팁: 조용해지면 🎲 주제로 분위기를 깨세요.",
    ccHint: "🎙 실시간 자막 켜짐 — 번역이 여기에 표시돼요",
 privacyP4: "자동 번역과 실시간 자막은 선택 기능입니다. 채팅과 자막 텍스트가 번역 서비스로 전송될 수 있고, 브라우저의 음성 인식으로 자막이 만들어질 수 있습니다. CC 버튼으로 언제든 자막을 끌 수 있습니다. 대화 기록은 저장하지 않습니다.",
    online: '온라인', eyebrow: '두 명의 낯선 사람. 하나의 목소리. 신원 없음.',
    title: '낯선 사람과<br />이야기하세요.',
    sub: '사이트를 열고, 상대를 찾고, 대화를 시작하세요.<br />계정 없음. 프로필 없음. 녹음 없음.',
    heroTrust: '카메라 없음. 다운로드 없음. 목소리만.',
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
    micError: '대화하려면 마이크 권한이 필요합니다. 허용 후 다시 시도하세요.',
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
    faq1a: "네. 기본 통화는 무료이며 토큰 보유가 필요하지 않습니다.",
    faq2q: "계정이 필요한가요?",
    faq2a: "아니요. 가입, 이메일, 전화번호, 프로필이 필요 없습니다. 사이트를 열고 바로 대화를 시작하세요.",
    faq3q: "통화가 녹음되나요?",
    faq3a: "아니요. 녹음되지 않고, 채팅도 저장되지 않으며, 통화 기록도 없습니다. 세션 데이터는 연결 중에만 서버 메모리에 있습니다.",
    faq4q: "상대에게 무엇이 보이나요?",
    faq4a: "설정에서 선택한 국가 국기, 언어, 관심사만 보입니다. 이름이나 정확한 위치는 보이지 않습니다. 1분 넘게 대화하면 선택적 친구 코드가 공유됩니다. 다른 사이트처럼 호스팅·네트워크 제공자는 IP 주소 등을 처리할 수 있으며, 개인정보 처리방침에 솔직히 설명되어 있습니다.",
    faq5q: "누구와 매칭되나요?",
    faq5a: "지금 온라인인 무작위 낯선 사람입니다. 먼저 언어와 지역으로 찾고, 오래 기다리지 않도록 검색을 넓힙니다.",
    faq6q: "무례한 사람이 있으면요?",
    faq6a: "건너뛰기나 종료로 즉시 나가거나 신고하세요. 반복 위반자는 제한됩니다. YAP은 성인(18+) 전용이며 개인정보를 공유하지 마세요.",
    footerAbout: "YAP은 실제 낯선 사람과 이야기하는 무료 익명 음성 채팅입니다. 계정 없음, 프로필 없음, 녹음 없음. 그냥 이야기하세요.",
    shareYAP: "YAP 공유", aboutLink: "About YAP", termsOfUse: "이용약관",
    pickNote: "같은 것을 좋아하는 낯선 사람과 매칭해 드릴게요. 최대 다섯 개까지 고르세요.",
    dark: "🌙 다크", light: "☀️ 라이트", soundOn: "🔔 켜짐", soundOff: "🔕 꺼짐",
    yourCode: "내 코드:", copy: "복사", add: "추가",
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
    addFriend: "＋ 친구로 추가", friendAdded: "✓ 친구 추가됨",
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
    feedbackNote: "제안, 불만, 버그 신고 — 익명, 로그인 없음. 개인정보는 적지 마세요.",
    fbSuggestion: "💡 제안",
    fbComplaint: "😤 불만",
    fbBug: "🐞 버그",
    fbReport: "🚨 신고",
    feedbackPlaceholder: "여기에 적어 주세요…",
    feedbackWriteFirst: "먼저 내용을 적어 주세요.",
    feedbackSending: "보내는 중…",
    feedbackSent: "✅ 전송됐어요. 감사합니다!",
    feedbackFailed: "⚠️ 아직 보낼 수 없어요. 나중에 다시 시도해 주세요.",
    privacyP5: "피드백은 선택 사항입니다. 보내면 메시지가 Telegram으로 YAP 팀에 전달되거나, 저희가 읽고 삭제할 때까지 YAP 서버에 임시로 보관됩니다(자동으로 만료되기도 합니다). 개인정보는 적지 마세요. 통화나 채팅 내용은 첨부되지 않습니다.",
  },
  ru: {
    helloBtn: "👋 Привет",
    fromWhereBtn: "🌍 Откуда ты?",
    hobbiesBtn: "🎉 Хобби?",
    topicBtn: "🎲 Тема",
    wyrBtn: "🃏 Что выберешь?",
    partnerVolume: "🔊 Громкость собеседника",
    micTestLabel: "🎙️ Проверка микрофона",
    testMic: "Проверить микрофон",
    stopTest: "Остановить проверку",
    micBlocked: "Микрофон заблокирован",
    installApp: "📲 Установить приложение YAP",
    statsLine: "🎙️ Звонков: {calls} · минут разговора: {mins} · стран встречено: {countries}",
    tip1: "Совет: выберите интересы, чтобы встречать людей с теми же увлечениями.",
    tip2: "Совет: субтитры переводят собеседника в реальном времени — нажмите CC во время звонка.",
    tip3: "Совет: чат переводится автоматически, если языки разные.",
    tip4: "Совет: поговорите 1 минуту, чтобы добавить человека в друзья.",
    tip5: "Совет: 🎲 Тема разрядит тишину.",
    ccHint: "🎙 Субтитры включены — перевод появится здесь",
 privacyP4: "Автоперевод и живые субтитры — необязательные помощники: текст чата и субтитров может отправляться в сервис перевода, а браузер может использовать встроенное распознавание речи для создания субтитров. Отключите субтитры в любой момент кнопкой CC. Мы не храним расшифровки.",
    consent: "Нажимая «Начать», ты подтверждаешь, что тебе 18+, и соглашаешься с", terms: "Условиями", and: "и", privacy: "Политикой конфиденциальности",
    online: "онлайн",
    eyebrow: "Два незнакомца. Один голос. Без личности.",
    title: "ПОГОВОРИ С<br />НЕЗНАКОМЦЕМ.",
    sub: "Открой сайт. Найди незнакомца. Начни говорить.<br />Без аккаунта. Без профиля. Без записи.",
    heroTrust: 'Без камеры. Без загрузок. Только твой голос.',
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
    faq1a: "Да. Базовые звонки бесплатны и никогда не потребуют токенов.",
    faq2q: "Нужен ли аккаунт?",
    faq2a: "Нет. Без регистрации, почты, телефона и профиля. Открой сайт и говори.",
    faq3q: "Звонки записываются?",
    faq3a: "Нет. Звонки не записываются, чат не сохраняется, истории нет.",
    faq4q: "Что видит собеседник?",
    faq4a: "Только флаг страны, язык и выбранные интересы — никогда имя или точное место.",
    faq5q: "С кем меня соединят?",
    faq5a: "Со случайным незнакомцем онлайн. Сначала ищем по языку и региону, затем расширяем поиск.",
    faq6q: "Если кто-то груб?",
    faq6a: "Нажми Пропустить или Завершить, либо пожалуйся. YAP только для взрослых (18+).",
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
    micError: "Чтобы говорить, нужен доступ к микрофону. Разреши его и попробуй снова.",
    rateLimited: "Чуть помедленнее — попробуй снова через минуту.",
    cooldown: "Тебя временно поставили на паузу после нескольких жалоб. Попробуй позже.",
    disconnected: "Соединение потеряно. Попробуй снова.",
    reported: "Спасибо за жалобу. Этот звонок завершён.",
    hiccup: "Сбой соединения — попробуй «Пропустить», если не слышишь собеседника.",
    footerTag: "YAP · будь добр к человеку на другом конце.",
    footerAbout: "YAP — бесплатный анонимный голосовой чат с настоящими незнакомцами. Без аккаунта, без профиля, без записи. Просто говори.",
    shareYAP: "Поделиться YAP", aboutLink: "About YAP",
    termsOfUse: "Условия использования",
    pickNote: "Мы постараемся соединить тебя с незнакомцами, которым нравится то же, что и тебе. Выбери до пяти.",
    dark: "🌙 Тёмная",
    light: "☀️ Светлая",
    soundOn: "🔔 Вкл.",
    soundOff: "🔕 Выкл.",
    yourCode: "Твой код:",
    copy: "Копировать",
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
    addFriend: "＋ Добавить в друзья",
    friendAdded: "✓ Друг добавлен",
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
    feedbackNote: "Предложения, жалобы или сообщения об ошибках — анонимно, без входа. Не указывайте личные данные.",
    fbSuggestion: "💡 Предложение",
    fbComplaint: "😤 Жалоба",
    fbBug: "🐞 Ошибка",
    fbReport: "🚨 Нарушение",
    feedbackPlaceholder: "Напишите здесь…",
    feedbackWriteFirst: "Сначала что-нибудь напишите.",
    feedbackSending: "Отправка…",
    feedbackSent: "✅ Отправлено, спасибо!",
    feedbackFailed: "⚠️ Пока не удалось отправить, попробуйте позже.",
    privacyP5: "Обратная связь необязательна. Если вы отправите сообщение, оно поступит команде YAP через Telegram или временно сохранится на сервере YAP, пока мы его не прочитаем и не удалим (оно также истекает автоматически). Не указывайте личные данные; содержание звонков и чата не прилагается.",
  },
  es: {
    helloBtn: "👋 Hola",
    fromWhereBtn: "🌍 ¿De dónde eres?",
    hobbiesBtn: "🎉 ¿Aficiones?",
    topicBtn: "🎲 Tema",
    wyrBtn: "🃏 ¿Qué prefieres?",
    partnerVolume: "🔊 Volumen del otro",
    micTestLabel: "🎙️ Prueba de micrófono",
    testMic: "Probar micrófono",
    stopTest: "Detener prueba",
    micBlocked: "Micrófono bloqueado",
    installApp: "📲 Instalar la app YAP",
    statsLine: "🎙️ {calls} llamadas · {mins} min hablando · {countries} países conocidos",
    tip1: "Consejo: elige intereses para conocer gente con tus mismos gustos.",
    tip2: "Consejo: los subtítulos traducen a tu interlocutor en vivo: toca CC en la llamada.",
    tip3: "Consejo: el chat se traduce automáticamente si los idiomas difieren.",
    tip4: "Consejo: habla 1 minuto para agregar a alguien como amigo.",
    tip5: "Consejo: 🎲 Tema rompe el hielo cuando hay silencio.",
    ccHint: "🎙 Subtítulos en vivo activados: la traducción aparece aquí",
 privacyP4: "La traducción automática y los subtítulos en vivo son ayudas opcionales: el texto del chat y de los subtítulos puede enviarse a un servicio de traducción, y tu navegador puede usar su reconocimiento de voz integrado para crear subtítulos. Desactiva los subtítulos cuando quieras con el botón CC. No guardamos transcripciones.",
    consent: "Al tocar Empezar, confirmas que tienes 18+ y aceptas nuestros", terms: "Términos", and: "y", privacy: "Política de privacidad",
    online: "en línea",
    eyebrow: "Dos extraños. Una voz. Sin identidad.",
    title: "HABLA CON<br />UN EXTRAÑO.",
    sub: "Abre el sitio. Encuentra un extraño. Empieza a hablar.<br />Sin cuenta. Sin perfil. Sin grabación.",
    heroTrust: 'Sin cámara. Sin descargas. Solo tu voz.',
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
    faq1a: "Sí. Las llamadas básicas son gratis y nunca requerirán tokens.",
    faq2q: "¿Necesito una cuenta?",
    faq2a: "No. Sin registro, correo, teléfono ni perfil. Abre el sitio y habla.",
    faq3q: "¿Se graban las llamadas?",
    faq3a: "No. No se graban, el chat no se guarda y no hay historial.",
    faq4q: "¿Qué ve la otra persona?",
    faq4a: "Solo tu bandera, idioma e intereses elegidos — nunca tu nombre ni ubicación exacta.",
    faq5q: "¿Con quién me emparejan?",
    faq5a: "Con un extraño aleatorio en línea. Primero buscamos tu idioma y región, luego ampliamos.",
    faq6q: "¿Y si alguien es grosero?",
    faq6a: "Toca Saltar o Terminar, o repórtalo. YAP es solo para adultos (18+).",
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
    micError: "Necesitamos acceso al micrófono para hablar. Permítelo e inténtalo de nuevo.",
    rateLimited: "Baja un poco el ritmo: inténtalo de nuevo en un minuto.",
    cooldown: "Tienes una pausa temporal tras varias denuncias. Inténtalo de nuevo más tarde.",
    disconnected: "Se perdió la conexión. Inténtalo de nuevo.",
    reported: "Gracias por reportar. Esa llamada ha terminado.",
    hiccup: "Pequeño fallo de conexión: prueba Saltar si no escuchas a la otra persona.",
    footerTag: "YAP · sé amable con la persona del otro lado.",
    footerAbout: "YAP es un chat de voz anónimo y gratuito con extraños de verdad. Sin cuenta, sin perfil, sin grabaciones. Solo habla.",
    shareYAP: "Compartir YAP", aboutLink: "About YAP",
    termsOfUse: "Términos de uso",
    pickNote: "Intentaremos emparejarte con extraños a los que les guste lo mismo que a ti. Elige hasta cinco.",
    dark: "🌙 Oscuro",
    light: "☀️ Claro",
    soundOn: "🔔 Activado",
    soundOff: "🔕 Desactivado",
    yourCode: "Tu código:",
    copy: "Copiar",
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
    addFriend: "＋ Añadir como amigo",
    friendAdded: "✓ Amigo añadido",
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
    feedbackNote: "Sugerencias, quejas o errores — anónimo, sin iniciar sesión. No incluyas información personal.",
    fbSuggestion: "💡 Sugerencia",
    fbComplaint: "😤 Queja",
    fbBug: "🐞 Error",
    fbReport: "🚨 Denuncia",
    feedbackPlaceholder: "Escribe aquí…",
    feedbackWriteFirst: "Escribe algo primero.",
    feedbackSending: "Enviando…",
    feedbackSent: "✅ Enviado, ¡gracias!",
    feedbackFailed: "⚠️ Aún no se pudo enviar, inténtalo más tarde.",
    privacyP5: "Los comentarios son opcionales. Si los envías, tu mensaje llega al equipo de YAP por Telegram o se guarda temporalmente en el servidor de YAP hasta que lo leamos y lo eliminemos (también caduca automáticamente). No incluyas información personal; no adjuntamos el contenido de llamadas ni chats.",
  },
  fr: {
    helloBtn: "👋 Salut",
    fromWhereBtn: "🌍 D'où viens-tu ?",
    hobbiesBtn: "🎉 Tes passions ?",
    topicBtn: "🎲 Sujet",
    wyrBtn: "🃏 Tu préfères ?",
    partnerVolume: "🔊 Volume de l'autre",
    micTestLabel: "🎙️ Test du micro",
    testMic: "Tester le micro",
    stopTest: "Arrêter le test",
    micBlocked: "Micro bloqué",
    installApp: "📲 Installer l'app YAP",
    statsLine: "🎙️ {calls} appels · {mins} min de conversation · {countries} pays rencontrés",
    tip1: "Astuce : choisis tes centres d'intérêt pour rencontrer des gens qui aiment les mêmes choses.",
    tip2: "Astuce : les sous-titres traduisent ton interlocuteur en direct — touche CC pendant l'appel.",
    tip3: "Astuce : le chat se traduit automatiquement si les langues diffèrent.",
    tip4: "Astuce : parle 1 minute pour ajouter quelqu'un en ami.",
    tip5: "Astuce : 🎲 Sujet brise la glace quand ça devient silencieux.",
    ccHint: "🎙 Sous-titres en direct activés — la traduction s'affiche ici",
 privacyP4: "La traduction automatique et les sous-titres en direct sont des aides facultatives : le texte du chat et des sous-titres peut être envoyé à un service de traduction, et ton navigateur peut utiliser sa reconnaissance vocale intégrée pour créer les sous-titres. Désactive les sous-titres à tout moment avec le bouton CC. Nous ne conservons aucune transcription.",
    consent: "En touchant Commencer, tu confirmes avoir 18+ et acceptes nos", terms: "Conditions", and: "et", privacy: "Politique de confidentialité",
    online: "en ligne",
    eyebrow: "Deux inconnus. Une voix. Aucune identité.",
    title: "PARLE À<br />UN INCONNU.",
    sub: "Ouvre le site. Trouve un inconnu. Commence à parler.<br />Sans compte. Sans profil. Sans enregistrement.",
    heroTrust: 'Pas de caméra. Pas de téléchargement. Juste ta voix.',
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
    faq1a: "Oui. Les appels de base sont gratuits et ne demanderont jamais de jetons.",
    faq2q: "Faut-il un compte ?",
    faq2a: "Non. Ni inscription, ni e-mail, ni téléphone, ni profil. Ouvre le site et parle.",
    faq3q: "Les appels sont-ils enregistrés ?",
    faq3a: "Non. Aucun enregistrement, aucun chat conservé, aucun historique.",
    faq4q: "Que voit l’autre personne ?",
    faq4a: "Seulement ton drapeau, ta langue et tes intérêts choisis — jamais ton nom ni ta position exacte.",
    faq5q: "Avec qui serai-je jumelé ?",
    faq5a: "Un inconnu aléatoire en ligne. D’abord ta langue et région, puis on élargit.",
    faq6q: "Si quelqu’un est grossier ?",
    faq6a: "Touche Passer ou Terminer, ou signale-le. YAP est réservé aux adultes (18+).",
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
    micError: "L’accès au micro est nécessaire pour parler. Autorise-le et réessaie.",
    rateLimited: "Doucement — réessaie dans une minute.",
    cooldown: "Tu es en pause temporaire après plusieurs signalements. Réessaie plus tard.",
    disconnected: "Connexion perdue. Réessaie.",
    reported: "Merci pour ton signalement. Cet appel est terminé.",
    hiccup: "Petit souci de connexion — essaie Passer si tu n’entends pas l’autre personne.",
    footerTag: "YAP · sois gentil avec la personne de l’autre côté.",
    footerAbout: "YAP, c’est un chat vocal anonyme et gratuit avec de vrais inconnus. Sans compte, sans profil, sans enregistrement. Juste parler.",
    shareYAP: "Partager YAP", aboutLink: "About YAP",
    termsOfUse: "Conditions d’utilisation",
    pickNote: "On essaiera de te jumeler avec des inconnus qui aiment les mêmes choses que toi. Choisis-en jusqu’à cinq.",
    dark: "🌙 Sombre",
    light: "☀️ Clair",
    soundOn: "🔔 Activé",
    soundOff: "🔕 Désactivé",
    yourCode: "Ton code :",
    copy: "Copier",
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
    addFriend: "＋ Ajouter en ami",
    friendAdded: "✓ Ami ajouté",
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
    feedbackNote: "Suggestions, plaintes ou bugs — anonyme, sans connexion. N'incluez pas d'informations personnelles.",
    fbSuggestion: "💡 Suggestion",
    fbComplaint: "😤 Plainte",
    fbBug: "🐞 Bug",
    fbReport: "🚨 Signalement",
    feedbackPlaceholder: "Écrivez ici…",
    feedbackWriteFirst: "Écrivez d'abord quelque chose.",
    feedbackSending: "Envoi…",
    feedbackSent: "✅ Envoyé, merci !",
    feedbackFailed: "⚠️ Envoi impossible pour le moment, réessayez plus tard.",
    privacyP5: "Les avis sont facultatifs. Si vous en envoyez un, votre message est transmis à l'équipe YAP via Telegram ou conservé temporairement sur le serveur YAP jusqu'à ce que nous le lisions puis le supprimions (il expire aussi automatiquement). N'incluez pas d'informations personnelles ; le contenu des appels et des chats n'est pas joint.",
  },
  de: {
    helloBtn: "👋 Hallo",
    fromWhereBtn: "🌍 Woher kommst du?",
    hobbiesBtn: "🎉 Hobbys?",
    topicBtn: "🎲 Thema",
    wyrBtn: "🃏 Was wäre dir lieber?",
    partnerVolume: "🔊 Lautstärke des anderen",
    micTestLabel: "🎙️ Mikrofontest",
    testMic: "Mikrofon testen",
    stopTest: "Test stoppen",
    micBlocked: "Mikrofon blockiert",
    installApp: "📲 YAP-App installieren",
    statsLine: "🎙️ {calls} Anrufe · {mins} Min. gesprochen · {countries} Länder getroffen",
    tip1: "Tipp: Wähle Interessen, um Leute mit denselben Vorlieben zu treffen.",
    tip2: "Tipp: Untertitel übersetzen deinen Gesprächspartner live — tippe im Anruf auf CC.",
    tip3: "Tipp: Der Chat wird automatisch übersetzt, wenn die Sprachen verschieden sind.",
    tip4: "Tipp: Sprich 1 Minute, um jemanden als Freund hinzuzufügen.",
    tip5: "Tipp: 🎲 Thema bricht das Eis, wenn es still wird.",
    ccHint: "🎙 Live-Untertitel an — die Übersetzung erscheint hier",
 privacyP4: "Automatische Übersetzung und Live-Untertitel sind optionale Hilfen: Chat- und Untertiteltext kann an einen Übersetzungsdienst gesendet werden, und dein Browser kann seine eingebaute Spracherkennung zum Erstellen von Untertiteln nutzen. Schalte Untertitel jederzeit mit der CC-Taste aus. Wir speichern keine Transkripte.",
    consent: "Mit Tippen auf Start bestätigst du, dass du 18+ bist und stimmst unseren", terms: "Bedingungen", and: "und", privacy: "Datenschutzrichtlinie zu",
    online: "online",
    eyebrow: "Zwei Fremde. Eine Stimme. Keine Identität.",
    title: "SPRICH MIT<br />EINEM FREMDEN.",
    sub: "Öffne die Seite. Finde einen Fremden. Fang an zu reden.<br />Kein Konto. Kein Profil. Keine Aufnahme.",
    heroTrust: 'Keine Kamera. Kein Download. Nur deine Stimme.',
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
    faq1a: "Ja. Basisanrufe sind kostenlos und erfordern nie Token.",
    faq2q: "Brauche ich ein Konto?",
    faq2a: "Nein. Keine Anmeldung, E-Mail, Telefonnummer oder Profil. Seite öffnen und reden.",
    faq3q: "Werden Anrufe aufgezeichnet?",
    faq3a: "Nein. Keine Aufzeichnung, kein gespeicherter Chat, kein Verlauf.",
    faq4q: "Was sieht die andere Person?",
    faq4a: "Nur Flagge, Sprache und gewählte Interessen — nie Name oder genauer Ort.",
    faq5q: "Mit wem werde ich verbunden?",
    faq5a: "Mit einem zufälligen Fremden online. Erst Sprache und Region, dann weiter.",
    faq6q: "Wenn jemand unhöflich ist?",
    faq6a: "Tippe Weiter oder Beenden, oder melde ihn. YAP ist nur für Erwachsene (18+).",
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
    micError: "Zum Reden ist Zugriff auf dein Mikrofon nötig. Bitte erlaube ihn und versuch es noch einmal.",
    rateLimited: "Etwas langsamer — versuch es in einer Minute noch einmal.",
    cooldown: "Nach mehreren Meldungen bist du vorübergehend pausiert. Bitte versuch es später noch einmal.",
    disconnected: "Verbindung verloren. Bitte versuch es noch einmal.",
    reported: "Danke für deine Meldung. Dieser Anruf wurde beendet.",
    hiccup: "Verbindungsproblem — versuch es mit „Weiter“, wenn du die andere Person nicht hören kannst.",
    footerTag: "YAP · sei nett zu der Person am anderen Ende.",
    footerAbout: "YAP ist ein kostenloser anonymer Sprachchat mit echten Fremden. Kein Konto, kein Profil, keine Aufnahme. Einfach reden.",
    shareYAP: "YAP teilen", aboutLink: "About YAP",
    termsOfUse: "Nutzungsbedingungen",
    pickNote: "Wir versuchen, dich mit Fremden zu verbinden, die dasselbe mögen wie du. Wähle bis zu fünf.",
    dark: "🌙 Dunkel",
    light: "☀️ Hell",
    soundOn: "🔔 An",
    soundOff: "🔕 Aus",
    yourCode: "Dein Code:",
    copy: "Kopieren",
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
    addFriend: "＋ Als Freund hinzufügen",
    friendAdded: "✓ Freund hinzugefügt",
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
    feedbackNote: "Vorschläge, Beschwerden oder Fehler — anonym, ohne Anmeldung. Bitte keine persönlichen Daten angeben.",
    fbSuggestion: "💡 Vorschlag",
    fbComplaint: "😤 Beschwerde",
    fbBug: "🐞 Fehler",
    fbReport: "🚨 Meldung",
    feedbackPlaceholder: "Hier schreiben…",
    feedbackWriteFirst: "Bitte zuerst etwas schreiben.",
    feedbackSending: "Senden…",
    feedbackSent: "✅ Gesendet, danke!",
    feedbackFailed: "⚠️ Noch nicht gesendet, bitte später erneut versuchen.",
    privacyP5: "Feedback ist freiwillig. Wenn du es sendest, wird deine Nachricht über Telegram an das YAP-Team übermittelt oder vorübergehend auf dem YAP-Server gespeichert, bis wir sie lesen und löschen (sie läuft auch automatisch ab). Bitte keine persönlichen Daten angeben; Anruf- oder Chatinhalte werden nicht angehängt.",
  },
  pt: {
    helloBtn: "👋 Olá",
    fromWhereBtn: "🌍 De onde você é?",
    hobbiesBtn: "🎉 Hobbies?",
    topicBtn: "🎲 Tópico",
    wyrBtn: "🃏 O que você prefere?",
    partnerVolume: "🔊 Volume do outro",
    micTestLabel: "🎙️ Teste de microfone",
    testMic: "Testar microfone",
    stopTest: "Parar teste",
    micBlocked: "Microfone bloqueado",
    installApp: "📲 Instalar o app YAP",
    statsLine: "🎙️ {calls} chamadas · {mins} min conversando · {countries} países conhecidos",
    tip1: "Dica: escolha interesses para conhecer pessoas com os mesmos gostos.",
    tip2: "Dica: as legendas traduzem seu parceiro ao vivo — toque em CC na chamada.",
    tip3: "Dica: o chat é traduzido automaticamente quando os idiomas são diferentes.",
    tip4: "Dica: converse 1 minuto para adicionar alguém como amigo.",
    tip5: "Dica: 🎲 Tópico quebra o gelo quando fica quieto.",
    ccHint: "🎙 Legendas ao vivo ativadas — a tradução aparece aqui",
 privacyP4: "A tradução automática e as legendas ao vivo são ajudas opcionais: o texto do chat e das legendas pode ser enviado a um serviço de tradução, e seu navegador pode usar o reconhecimento de voz integrado para criar legendas. Desative as legendas quando quiser com o botão CC. Não guardamos transcrições.",
    consent: "Ao tocar em Começar, você confirma que tem 18+ e concorda com nossos", terms: "Termos", and: "e", privacy: "Política de privacidade",
    online: "online",
    eyebrow: "Dois estranhos. Uma voz. Sem identidade.",
    title: "FALE COM<br />UM ESTRANHO.",
    sub: "Abra o site. Encontre um estranho. Comece a falar.<br />Sem conta. Sem perfil. Sem gravação.",
    heroTrust: 'Sem câmera. Sem download. Só a sua voz.',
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
    faq1a: "Sim. Chamadas básicas são grátis e nunca exigirão tokens.",
    faq2q: "Preciso de conta?",
    faq2a: "Não. Sem cadastro, e-mail, telefone ou perfil. Abra o site e fale.",
    faq3q: "As chamadas são gravadas?",
    faq3a: "Não. Sem gravação, sem chat salvo, sem histórico.",
    faq4q: "O que a outra pessoa vê?",
    faq4a: "Só sua bandeira, idioma e interesses escolhidos — nunca nome ou localização exata.",
    faq5q: "Com quem serei conectado?",
    faq5a: "Um estranho aleatório online. Primeiro idioma e região, depois ampliamos.",
    faq6q: "E se alguém for rude?",
    faq6a: "Toque Pular ou Encerrar, ou denuncie. YAP é só para adultos (18+).",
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
    micError: "Precisamos do acesso ao microfone para conversar. Permita e tente de novo.",
    rateLimited: "Calma um pouquinho — tente de novo em um minuto.",
    cooldown: "Você está em uma pausa temporária após várias denúncias. Tente de novo mais tarde.",
    disconnected: "Conexão perdida. Tente de novo.",
    reported: "Obrigado por denunciar. Essa chamada terminou.",
    hiccup: "Falha na conexão — tente Pular se não estiver ouvindo a pessoa.",
    footerTag: "YAP · seja gentil com a pessoa do outro lado.",
    footerAbout: "O YAP é um chat de voz anônimo e grátis com estranhos de verdade. Sem conta, sem perfil, sem gravação. É só falar.",
    shareYAP: "Compartilhar o YAP", aboutLink: "About YAP",
    termsOfUse: "Termos de Uso",
    pickNote: "Vamos tentar conectar você com estranhos que gostam das mesmas coisas. Escolha até cinco.",
    dark: "🌙 Escuro",
    light: "☀️ Claro",
    soundOn: "🔔 Ligado",
    soundOff: "🔕 Desligado",
    yourCode: "Seu código:",
    copy: "Copiar",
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
    addFriend: "＋ Adicionar como amigo",
    friendAdded: "✓ Amigo adicionado",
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
    feedbackNote: "Sugestões, reclamações ou bugs — anônimo, sem login. Não inclua informações pessoais.",
    fbSuggestion: "💡 Sugestão",
    fbComplaint: "😤 Reclamação",
    fbBug: "🐞 Bug",
    fbReport: "🚨 Denúncia",
    feedbackPlaceholder: "Escreva aqui…",
    feedbackWriteFirst: "Escreva algo primeiro.",
    feedbackSending: "Enviando…",
    feedbackSent: "✅ Enviado, obrigado!",
    feedbackFailed: "⚠️ Ainda não foi possível enviar, tente mais tarde.",
    privacyP5: "O feedback é opcional. Se você enviar, sua mensagem é entregue à equipe YAP pelo Telegram ou fica guardada temporariamente no servidor do YAP até lermos e apagarmos (ela também expira automaticamente). Não inclua informações pessoais; não anexamos conteúdo de chamadas ou chats.",
  },
  zh: {
    helloBtn: "👋 你好",
    fromWhereBtn: "🌍 你来自哪里？",
    hobbiesBtn: "🎉 有什么爱好？",
    topicBtn: "🎲 话题",
    wyrBtn: "🃏 你更愿意？",
    partnerVolume: "🔊 对方音量",
    micTestLabel: "🎙️ 麦克风测试",
    testMic: "测试麦克风",
    stopTest: "停止测试",
    micBlocked: "麦克风被阻止",
    installApp: "📲 安装 YAP 应用",
    statsLine: "🎙️ {calls} 次通话 · 聊了 {mins} 分钟 · 遇见 {countries} 个国家的人",
    tip1: "提示：选择兴趣，遇见志同道合的人。",
    tip2: "提示：字幕实时翻译对方的话——通话时点 CC。",
    tip3: "提示：语言不同时，聊天会自动翻译。",
    tip4: "提示：聊 1 分钟就可以把对方加为好友。",
    tip5: "提示：冷场时用 🎲 话题破冰。",
    ccHint: "🎙 实时字幕已开启——翻译会显示在这里",
 privacyP4: "自动翻译和实时字幕是可选的辅助功能：聊天和字幕文本可能会发送到翻译服务，你的浏览器也可能使用内置语音识别来生成字幕。你可以随时用 CC 按钮关闭字幕。我们不保存文字记录。",
    consent: "点击开始即表示你已满18岁并同意我们的", terms: "条款", and: "和", privacy: "隐私政策",
    online: "在线",
    eyebrow: "两个陌生人。一个声音。没有身份。",
    title: "和陌生人<br />聊聊。",
    sub: "打开网站。找到陌生人。开始说话。<br />无需账号。没有资料。不会录音。",
    heroTrust: '无需摄像头。无需下载。只有你的声音。',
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
    faq1a: "是的。基本通话免费，永远不需要持有代币。",
    faq2q: "需要账号吗？",
    faq2a: "不需要。无需注册、邮箱、电话或资料。打开网站就能聊。",
    faq3q: "通话会被录音吗？",
    faq3a: "不会。不录音、不保存聊天、没有历史记录。",
    faq4q: "对方能看到什么？",
    faq4a: "只有你选择的国旗、语言和兴趣——永远看不到姓名或确切位置。",
    faq5q: "我会和谁匹配？",
    faq5a: "一个随机在线的陌生人。先按语言和地区寻找，然后扩大范围。",
    faq6q: "如果有人不礼貌？",
    faq6a: "点跳过或结束立即离开，或举报。YAP 仅限成年人（18+）。",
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
    micError: "聊天需要麦克风权限。请允许后再试一次。",
    rateLimited: "慢一点——一分钟后再试吧。",
    cooldown: "多次举报后你被暂时暂停了，请稍后再试。",
    disconnected: "连接断了，请再试一次。",
    reported: "谢谢你的举报，那通通话已经结束了。",
    hiccup: "连接有点卡——如果听不到对方，试试跳过。",
    footerTag: "YAP · 对另一头的人友善一点。",
    footerAbout: "YAP 是和真陌生人聊天的免费匿名语音聊天。没有账号，没有资料，不录音。聊就完了。",
    shareYAP: "分享 YAP", aboutLink: "About YAP",
    termsOfUse: "使用条款",
    pickNote: "我们会尽量让你和喜好相同的陌生人匹配。最多选五个。",
    dark: "🌙 深色",
    light: "☀️ 浅色",
    soundOn: "🔔 开",
    soundOff: "🔕 关",
    yourCode: "你的代码：",
    copy: "复制",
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
    addFriend: "＋ 加为好友",
    friendAdded: "✓ 已加为好友",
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
    feedbackNote: "建议、投诉或故障报告 — 匿名，无需登录。请勿填写个人信息。",
    fbSuggestion: "💡 建议",
    fbComplaint: "😤 投诉",
    fbBug: "🐞 故障",
    fbReport: "🚨 举报",
    feedbackPlaceholder: "在这里写…",
    feedbackWriteFirst: "请先写点内容。",
    feedbackSending: "发送中…",
    feedbackSent: "✅ 已发送，谢谢！",
    feedbackFailed: "⚠️ 暂时无法发送，请稍后再试。",
    privacyP5: "反馈是可选的。如果你发送，消息会通过 Telegram 传给 YAP 团队，或临时保存在 YAP 服务器上，直到我们阅读后删除（也会自动过期）。请勿填写个人信息；我们不会附上通话或聊天内容。",
  },
  ar: {
    helloBtn: "👋 مرحبًا",
    fromWhereBtn: "🌍 من أين أنت؟",
    hobbiesBtn: "🎉 ما هواياتك؟",
    topicBtn: "🎲 موضوع",
    wyrBtn: "🃏 أيهما تفضل؟",
    partnerVolume: "🔊 مستوى صوت الطرف الآخر",
    micTestLabel: "🎙️ اختبار الميكروفون",
    testMic: "اختبار الميكروفون",
    stopTest: "إيقاف الاختبار",
    micBlocked: "الميكروفون محظور",
    installApp: "📲 تثبيت تطبيق YAP",
    statsLine: "🎙️ {calls} مكالمة · {mins} دقيقة حديث · قابلت {countries} دولة",
    tip1: "نصيحة: اختر اهتماماتك لتقابل أشخاصًا يحبون الأشياء نفسها.",
    tip2: "نصيحة: الترجمة الفورية تترجم كلام الطرف الآخر مباشرة — اضغط CC أثناء المكالمة.",
    tip3: "نصيحة: تُترجم الدردشة تلقائيًا عندما تختلف اللغات.",
    tip4: "نصيحة: تحدث دقيقة واحدة لإضافة شخص كصديق.",
    tip5: "نصيحة: 🎲 موضوع يكسر الصمت عندما يهدأ الحديث.",
    ccHint: "🎙 الترجمة الفورية مفعّلة — ستظهر الترجمة هنا",
 privacyP4: "الترجمة التلقائية والترجمة الفورية مساعدات اختيارية: قد يُرسَل نص الدردشة والترجمة الفورية إلى خدمة ترجمة، وقد يستخدم متصفحك التعرف على الصوت المدمج فيه لإنشاء الترجمة الفورية. أوقف الترجمة الفورية في أي وقت بزر CC. نحن لا نحتفظ بنصوص المحادثات.",
    consent: "بالضغط على ابدأ، تؤكد أن عمرك 18+ وتوافق على", terms: "الشروط", and: "و", privacy: "سياسة الخصوصية",
    online: "متصل",
    eyebrow: "غريبان. صوت واحد. بلا هوية.",
    title: "تحدث مع<br />شخص غريب.",
    sub: "افتح الموقع. ابحث عن غريب. ابدأ الحديث.<br />بدون حساب. بدون ملف. بدون تسجيل.",
    heroTrust: 'بلا كاميرا. بلا تنزيل. صوتك فقط.',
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
    faq1a: "نعم. المكالمات الأساسية مجانية ولن تتطلب رموزًا أبدًا.",
    faq2q: "هل أحتاج حسابًا؟",
    faq2a: "لا. بدون تسجيل أو بريد أو هاتف أو ملف. افتح الموقع وتحدث.",
    faq3q: "هل تُسجَّل المكالمات؟",
    faq3a: "لا. لا تسجيل، ولا حفظ للدردشة، ولا سجل.",
    faq4q: "ماذا يرى الطرف الآخر؟",
    faq4a: "فقط علم بلدك ولغتك واهتماماتك المختارة — أبدًا اسمك أو موقعك الدقيق.",
    faq5q: "مع من سأقترن؟",
    faq5a: "غريب عشوائي متصل الآن. نبحث أولًا بلغتك ومنطقتك ثم نوسّع.",
    faq6q: "إذا كان أحدهم وقحًا؟",
    faq6a: "اضغط تخطي أو إنهاء أو أبلغ. YAP للبالغين فقط (18+).",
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
    micError: "نحتاج إلى إذن الميكروفون للتحدث. اسمح به وحاول مرة أخرى.",
    rateLimited: "تمهّل قليلًا — حاول مرة أخرى بعد دقيقة.",
    cooldown: "تم إيقافك مؤقتًا بعد عدة بلاغات. حاول مرة أخرى لاحقًا.",
    disconnected: "انقطع الاتصال. حاول مرة أخرى.",
    reported: "شكرًا على الإبلاغ. انتهت تلك المكالمة.",
    hiccup: "هناك خلل في الاتصال — جرّب التخطي إذا لم تسمع الطرف الآخر.",
    footerTag: "YAP · كن لطيفًا مع الشخص في الطرف الآخر.",
    footerAbout: "YAP دردشة صوتية مجهولة ومجانية مع غرباء حقيقيين. بدون حساب، بدون ملف شخصي، بدون تسجيل. تحدث فقط.",
    shareYAP: "شارك YAP", aboutLink: "About YAP",
    termsOfUse: "شروط الاستخدام",
    pickNote: "سنحاول مطابقتك مع غرباء يحبون الأشياء نفسها. اختر حتى خمسة.",
    dark: "🌙 داكن",
    light: "☀️ فاتح",
    soundOn: "🔔 تشغيل",
    soundOff: "🔕 إيقاف",
    yourCode: "رمزك:",
    copy: "نسخ",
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
    addFriend: "＋ أضف كصديق",
    friendAdded: "✓ تمت إضافة الصديق",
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
    feedbackNote: "اقتراحات أو شكاوى أو بلاغات عن أخطاء — مجهول، دون تسجيل دخول. لا تذكر معلومات شخصية.",
    fbSuggestion: "💡 اقتراح",
    fbComplaint: "😤 شكوى",
    fbBug: "🐞 خلل",
    fbReport: "🚨 بلاغ",
    feedbackPlaceholder: "اكتب هنا…",
    feedbackWriteFirst: "اكتب شيئًا أولًا.",
    feedbackSending: "جارٍ الإرسال…",
    feedbackSent: "✅ تم الإرسال، شكرًا لك!",
    feedbackFailed: "⚠️ تعذر الإرسال الآن، حاول لاحقًا.",
    privacyP5: "الملاحظات اختيارية. إذا أرسلتها، تصل رسالتك إلى فريق YAP عبر Telegram أو تُحفظ مؤقتًا على خادم YAP حتى نقرأها ثم نحذفها (وتنتهي صلاحيتها تلقائيًا أيضًا). لا تذكر معلومات شخصية؛ لا نرفق محتوى المكالمات أو الدردشة.",
  },
  hi: {
    helloBtn: "👋 नमस्ते",
    fromWhereBtn: "🌍 आप कहाँ से हैं?",
    hobbiesBtn: "🎉 शौक क्या हैं?",
    topicBtn: "🎲 विषय",
    wyrBtn: "🃏 आप क्या पसंद करेंगे?",
    partnerVolume: "🔊 साथी की आवाज़",
    micTestLabel: "🎙️ माइक्रोफ़ोन परीक्षण",
    testMic: "माइक जाँचें",
    stopTest: "परीक्षण रोकें",
    micBlocked: "माइक अवरुद्ध है",
    installApp: "📲 YAP ऐप इंस्टॉल करें",
    statsLine: "🎙️ {calls} कॉल · {mins} मिनट बात · {countries} देशों से मिले",
    tip1: "सुझाव: रुचियाँ चुनें ताकि समान पसंद वाले लोगों से मिल सकें।",
    tip2: "सुझाव: कैप्शन आपके साथी का लाइव अनुवाद करते हैं — कॉल में CC दबाएँ।",
    tip3: "सुझाव: भाषाएँ अलग हों तो चैट अपने-आप अनुवादित होती है।",
    tip4: "सुझाव: किसी को दोस्त बनाने के लिए 1 मिनट बात करें।",
    tip5: "सुझाव: जब चुप्पी हो जाए तो 🎲 विषय से बात शुरू करें।",
    ccHint: "🎙 लाइव कैप्शन चालू — अनुवाद यहाँ दिखेगा",
 privacyP4: "ऑटो-अनुवाद और लाइव कैप्शन वैकल्पिक सुविधाएँ हैं: चैट और कैप्शन का पाठ अनुवाद सेवा को भेजा जा सकता है, और आपका ब्राउज़र कैप्शन बनाने के लिए अपने अंतर्निहित वाक्-पहचान का उपयोग कर सकता है। CC बटन से कभी भी कैप्शन बंद करें। हम ट्रांसक्रिप्ट संग्रहीत नहीं करते।",
    consent: "शुरू दबाकर तुम पुष्टि करते हो कि तुम 18+ हो और हमारी", terms: "शर्तों", and: "और", privacy: "गोपनीयता नीति से सहमत हो",
    online: "ऑनलाइन",
    eyebrow: "दो अजनबी। एक आवाज़। कोई पहचान नहीं।",
    title: "किसी अजनबी से<br />बात करो।",
    sub: "साइट खोलो। अजनबी खोजो। बात शुरू करो।<br />कोई खाता नहीं। कोई प्रोफ़ाइल नहीं। कोई रिकॉर्डिंग नहीं।",
    heroTrust: 'कोई कैमरा नहीं। कोई डाउनलोड नहीं। सिर्फ़ आपकी आवाज़।',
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
    faq1a: "हाँ। बुनियादी कॉल मुफ़्त हैं और टोकन कभी नहीं चाहिए।",
    faq2q: "क्या खाता चाहिए?",
    faq2a: "नहीं। पंजीकरण, ईमेल, फ़ोन या प्रोफ़ाइल नहीं। साइट खोलो और बात करो।",
    faq3q: "क्या कॉल रिकॉर्ड होती हैं?",
    faq3a: "नहीं। रिकॉर्डिंग नहीं, चैट सहेजा नहीं जाता, इतिहास नहीं।",
    faq4q: "दूसरा व्यक्ति क्या देखता है?",
    faq4a: "सिर्फ़ तुम्हारा झंडा, भाषा और चुनी रुचियाँ — नाम या सटीक स्थान कभी नहीं।",
    faq5q: "मुझे किससे जोड़ा जाएगा?",
    faq5a: "ऑनलाइन किसी यादृच्छिक अजनबी से। पहले भाषा और क्षेत्र, फिर खोज बढ़ाते हैं।",
    faq6q: "कोई बदतमीज़ हो तो?",
    faq6a: "छोड़ो या समाप्त दबाओ, या रिपोर्ट करो। YAP केवल वयस्कों (18+) के लिए है।",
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
    micError: "बात करने के लिए माइक्रोफ़ोन की अनुमति ज़रूरी है। कृपया अनुमति दो और फिर कोशिश करो।",
    rateLimited: "थोड़ा धीरे — एक मिनट बाद फिर कोशिश करो।",
    cooldown: "कई रिपोर्ट के बाद तुम अस्थायी रूप से रोके गए हो। कृपया बाद में फिर कोशिश करो।",
    disconnected: "कनेक्शन टूट गया। कृपया फिर कोशिश करो।",
    reported: "रिपोर्ट के लिए धन्यवाद। वह कॉल खत्म हो गई है।",
    hiccup: "कनेक्शन में अड़चन है — अगर आवाज़ न आए तो छोड़ो दबाकर देखो।",
    footerTag: "YAP · दूसरी तरफ़ वाले इंसान के साथ अच्छा व्यवहार करो।",
    footerAbout: "YAP असली अजनबियों के साथ मुफ़्त गुमनाम वॉइस चैट है। कोई खाता नहीं, कोई प्रोफ़ाइल नहीं, कोई रिकॉर्डिंग नहीं। बस बात करो।",
    shareYAP: "YAP शेयर करो", aboutLink: "About YAP",
    termsOfUse: "उपयोग की शर्तें",
    pickNote: "हम तुम्हें उन्हीं अजनबियों से जोड़ने की कोशिश करेंगे जिन्हें वही चीज़ें पसंद हैं। अधिकतम पाँच चुनो।",
    dark: "🌙 डार्क",
    light: "☀️ लाइट",
    soundOn: "🔔 चालू",
    soundOff: "🔕 बंद",
    yourCode: "तुम्हारा कोड:",
    copy: "कॉपी करो",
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
    addFriend: "＋ दोस्त बनाओ",
    friendAdded: "✓ दोस्त जुड़ गया",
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
    feedbackNote: "सुझाव, शिकायत या बग रिपोर्ट — गुमनाम, लॉगिन नहीं। व्यक्तिगत जानकारी न लिखें।",
    fbSuggestion: "💡 सुझाव",
    fbComplaint: "😤 शिकायत",
    fbBug: "🐞 बग",
    fbReport: "🚨 रिपोर्ट",
    feedbackPlaceholder: "यहाँ लिखें…",
    feedbackWriteFirst: "पहले कुछ लिखें।",
    feedbackSending: "भेजा जा रहा है…",
    feedbackSent: "✅ भेज दिया, धन्यवाद!",
    feedbackFailed: "⚠️ अभी नहीं भेजा जा सका, बाद में फिर कोशिश करें।",
    privacyP5: "फ़ीडबैक वैकल्पिक है। भेजने पर आपका संदेश Telegram के ज़रिए YAP टीम तक पहुँचता है या हमारे पढ़कर हटाने तक YAP सर्वर पर अस्थायी रूप से रखा जाता है (यह अपने आप समाप्त भी हो जाता है)। व्यक्तिगत जानकारी न लिखें; कॉल या चैट की सामग्री नहीं जोड़ी जाती।",
  },
  th: {
    helloBtn: "👋 สวัสดี",
    fromWhereBtn: "🌍 มาจากไหน?",
    hobbiesBtn: "🎉 งานอดิเรกคืออะไร?",
    topicBtn: "🎲 หัวข้อ",
    wyrBtn: "🃏 ชอบแบบไหนมากกว่า?",
    partnerVolume: "🔊 ระดับเสียงคู่สนทนา",
    micTestLabel: "🎙️ ทดสอบไมโครโฟน",
    testMic: "ทดสอบไมค์",
    stopTest: "หยุดทดสอบ",
    micBlocked: "ไมค์ถูกบล็อก",
    installApp: "📲 ติดตั้งแอป YAP",
    statsLine: "🎙️ โทร {calls} ครั้ง · คุย {mins} นาที · เจอ {countries} ประเทศ",
    tip1: "เคล็ดลับ: เลือกความสนใจเพื่อเจอคนที่ชอบสิ่งเดียวกัน",
    tip2: "เคล็ดลับ: คำบรรยายแปลคู่สนทนาของคุณแบบสด ๆ — แตะ CC ระหว่างโทร",
    tip3: "เคล็ดลับ: แชทจะแปลอัตโนมัติเมื่อภาษาต่างกัน",
    tip4: "เคล็ดลับ: คุย 1 นาทีเพื่อเพิ่มใครสักคนเป็นเพื่อน",
    tip5: "เคล็ดลับ: 🎲 หัวข้อช่วยทำลายความเงียบ",
    ccHint: "🎙 เปิดคำบรรยายสดแล้ว — คำแปลจะแสดงที่นี่",
 privacyP4: "การแปลอัตโนมัติและคำบรรยายสดเป็นตัวช่วยเสริม: ข้อความแชทและคำบรรยายอาจถูกส่งไปยังบริการแปลภาษา และเบราว์เซอร์ของคุณอาจใช้การรู้จำเสียงในตัวเพื่อสร้างคำบรรยาย ปิดคำบรรยายได้ทุกเมื่อด้วยปุ่ม CC เราไม่เก็บข้อความถอดเสียง",
    consent: "การแตะเริ่มถือว่าคุณยืนยันว่าอายุ 18+ และยอมรับ", terms: "ข้อกำหนด", and: "และ", privacy: "นโยบายความเป็นส่วนตัว",
    online: "ออนไลน์",
    eyebrow: "คนแปลกหน้าสองคน เสียงเดียว ไม่มีตัวตน",
    title: "คุยกับ<br />คนแปลกหน้า",
    sub: "เปิดเว็บ หาคนแปลกหน้า เริ่มคุยเลย<br />ไม่ต้องมีบัญชี ไม่มีโปรไฟล์ ไม่บันทึก",
    heroTrust: 'ไม่มีกล้อง ไม่ต้องดาวน์โหลด มีแค่เสียงของคุณ',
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
    faq1a: "ฟรี การโทรพื้นฐานฟรีและไม่ต้องถือโทเคนเลย",
    faq2q: "ต้องมีบัญชีไหม?",
    faq2a: "ไม่ต้อง ไม่สมัคร ไม่มีอีเมล เบอร์ หรือโปรไฟล์ เปิดเว็บแล้วคุยเลย",
    faq3q: "สายถูกบันทึกไหม?",
    faq3a: "ไม่บันทึก ไม่เก็บแชท ไม่มีประวัติ",
    faq4q: "อีกฝ่ายเห็นอะไร?",
    faq4a: "แค่ธงประเทศ ภาษา และความสนใจที่เลือก ไม่เห็นชื่อหรือตำแหน่งที่แน่นอน",
    faq5q: "จะจับคู่กับใคร?",
    faq5a: "คนแปลกหน้าแบบสุ่มที่ออนไลน์อยู่ ค้นจากภาษาและภูมิภาคก่อนแล้วขยาย",
    faq6q: "ถ้ามีคนหยาบคาย?",
    faq6a: "กดข้ามหรือวางสาย หรือรายงาน YAP สำหรับผู้ใหญ่ (18+) เท่านั้น",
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
    micError: "ต้องอนุญาตไมค์ก่อนถึงจะคุยได้ อนุญาตแล้วลองอีกครั้งนะ",
    rateLimited: "ช้าลงหน่อย — ลองอีกครั้งในอีกหนึ่งนาที",
    cooldown: "คุณถูกพักชั่วคราวหลังมีรายงานหลายครั้ง ลองอีกครั้งภายหลังนะ",
    disconnected: "การเชื่อมต่อหลุด ลองอีกครั้งนะ",
    reported: "ขอบคุณที่รายงาน สายนั้นจบลงแล้ว",
    hiccup: "การเชื่อมต่อสะดุด — ถ้าไม่ได้ยินเสียงเขา ลองกดข้ามดู",
    footerTag: "YAP · ใจดีกับคนที่อยู่อีกฝั่งหน่อยนะ",
    footerAbout: "YAP คือแชทเสียงไม่ระบุตัวตนฟรีกับคนแปลกหน้าตัวจริง ไม่มีบัญชี ไม่มีโปรไฟล์ ไม่บันทึก แค่คุยเลย",
    shareYAP: "แชร์ YAP", aboutLink: "About YAP",
    termsOfUse: "ข้อกำหนดการใช้งาน",
    pickNote: "เราจะพยายามจับคู่คุณกับคนแปลกหน้าที่ชอบอะไรเหมือนกัน เลือกได้สูงสุดห้าอย่าง",
    dark: "🌙 มืด",
    light: "☀️ สว่าง",
    soundOn: "🔔 เปิด",
    soundOff: "🔕 ปิด",
    yourCode: "รหัสของคุณ:",
    copy: "คัดลอก",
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
    addFriend: "＋ เพิ่มเป็นเพื่อน",
    friendAdded: "✓ เพิ่มเพื่อนแล้ว",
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
    feedbackNote: "ข้อเสนอแนะ คำร้องเรียน หรือรายงานบั๊ก — ไม่ระบุตัวตน ไม่ต้องล็อกอิน โปรดอย่าใส่ข้อมูลส่วนตัว",
    fbSuggestion: "💡 ข้อเสนอแนะ",
    fbComplaint: "😤 คำร้องเรียน",
    fbBug: "🐞 บั๊ก",
    fbReport: "🚨 รายงาน",
    feedbackPlaceholder: "เขียนที่นี่…",
    feedbackWriteFirst: "เขียนอะไรก่อนนะ",
    feedbackSending: "กำลังส่ง…",
    feedbackSent: "✅ ส่งแล้ว ขอบคุณ!",
    feedbackFailed: "⚠️ ยังส่งไม่ได้ ลองอีกครั้งภายหลัง",
    privacyP5: "ความคิดเห็นเป็นทางเลือก หากคุณส่ง ข้อความจะถูกส่งถึงทีม YAP ผ่าน Telegram หรือเก็บไว้ชั่วคราวบนเซิร์ฟเวอร์ YAP จนกว่าเราจะอ่านแล้วลบ (และหมดอายุอัตโนมัติด้วย) โปรดอย่าใส่ข้อมูลส่วนตัว เราไม่แนบเนื้อหาการโทรหรือแชท",
  },
  vi: {
    helloBtn: "👋 Xin chào",
    fromWhereBtn: "🌍 Bạn đến từ đâu?",
    hobbiesBtn: "🎉 Sở thích của bạn?",
    topicBtn: "🎲 Chủ đề",
    wyrBtn: "🃏 Bạn thích cái nào hơn?",
    partnerVolume: "🔊 Âm lượng đối phương",
    micTestLabel: "🎙️ Kiểm tra micrô",
    testMic: "Kiểm tra mic",
    stopTest: "Dừng kiểm tra",
    micBlocked: "Mic bị chặn",
    installApp: "📲 Cài ứng dụng YAP",
    statsLine: "🎙️ {calls} cuộc gọi · nói chuyện {mins} phút · gặp {countries} quốc gia",
    tip1: "Mẹo: chọn sở thích để gặp người có cùng gu.",
    tip2: "Mẹo: phụ đề dịch trực tiếp đối phương — chạm CC khi gọi.",
    tip3: "Mẹo: chat tự động dịch khi khác ngôn ngữ.",
    tip4: "Mẹo: nói chuyện 1 phút để thêm ai đó làm bạn.",
    tip5: "Mẹo: 🎲 Chủ đề phá vỡ sự im lặng.",
    ccHint: "🎙 Phụ đề trực tiếp đã bật — bản dịch hiện ở đây",
 privacyP4: "Dịch tự động và phụ đề trực tiếp là tính năng hỗ trợ tùy chọn: văn bản chat và phụ đề có thể được gửi tới dịch vụ dịch, và trình duyệt của bạn có thể dùng nhận dạng giọng nói tích hợp để tạo phụ đề. Tắt phụ đề bất cứ lúc nào bằng nút CC. Chúng tôi không lưu bản ghi văn bản.",
    consent: "Nhấn Bắt đầu nghĩa là bạn xác nhận đủ 18+ và đồng ý với", terms: "Điều khoản", and: "và", privacy: "Chính sách bảo mật",
    online: "đang online",
    eyebrow: "Hai người lạ. Một giọng nói. Không danh tính.",
    title: "NÓI CHUYỆN VỚI<br />NGƯỜI LẠ.",
    sub: "Mở trang. Tìm người lạ. Bắt đầu nói.<br />Không tài khoản. Không hồ sơ. Không ghi âm.",
    heroTrust: 'Không camera. Không tải xuống. Chỉ giọng nói của bạn.',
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
    faq1a: "Có. Cuộc gọi cơ bản miễn phí và không bao giờ cần token.",
    faq2q: "Có cần tài khoản không?",
    faq2a: "Không. Không đăng ký, email, điện thoại hay hồ sơ. Mở trang và nói.",
    faq3q: "Cuộc gọi có bị ghi âm không?",
    faq3a: "Không. Không ghi âm, không lưu chat, không lịch sử.",
    faq4q: "Người kia thấy gì?",
    faq4a: "Chỉ cờ quốc gia, ngôn ngữ và sở thích bạn chọn — không bao giờ thấy tên hay vị trí chính xác.",
    faq5q: "Tôi sẽ ghép với ai?",
    faq5a: "Một người lạ ngẫu nhiên đang online. Tìm theo ngôn ngữ và khu vực trước, rồi mở rộng.",
    faq6q: "Nếu ai đó thô lỗ?",
    faq6a: "Nhấn Bỏ qua hoặc Kết thúc, hoặc Báo cáo. YAP chỉ dành cho người lớn (18+).",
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
    micError: "Cần quyền truy cập mic để nói chuyện. Hãy cho phép rồi thử lại nhé.",
    rateLimited: "Chậm lại một chút — thử lại sau một phút nhé.",
    cooldown: "Bạn tạm bị dừng sau nhiều báo cáo. Hãy thử lại sau.",
    disconnected: "Mất kết nối. Hãy thử lại.",
    reported: "Cảm ơn bạn đã báo cáo. Cuộc gọi đó đã kết thúc.",
    hiccup: "Kết nối hơi chập chờn — thử Bỏ qua nếu bạn không nghe thấy họ.",
    footerTag: "YAP · hãy tử tế với người ở đầu dây bên kia.",
    footerAbout: "YAP là chat giọng nói ẩn danh miễn phí với người lạ thật. Không tài khoản, không hồ sơ, không ghi âm. Cứ nói thôi.",
    shareYAP: "Chia sẻ YAP", aboutLink: "About YAP",
    termsOfUse: "Điều khoản sử dụng",
    pickNote: "Chúng tôi sẽ cố ghép bạn với người lạ có cùng sở thích. Chọn tối đa năm mục.",
    dark: "🌙 Tối",
    light: "☀️ Sáng",
    soundOn: "🔔 Bật",
    soundOff: "🔕 Tắt",
    yourCode: "Mã của bạn:",
    copy: "Sao chép",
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
    addFriend: "＋ Thêm làm bạn bè",
    friendAdded: "✓ Đã thêm bạn bè",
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
    feedbackNote: "Góp ý, khiếu nại hoặc báo lỗi — ẩn danh, không cần đăng nhập. Đừng ghi thông tin cá nhân.",
    fbSuggestion: "💡 Góp ý",
    fbComplaint: "😤 Khiếu nại",
    fbBug: "🐞 Lỗi",
    fbReport: "🚨 Báo cáo",
    feedbackPlaceholder: "Viết ở đây…",
    feedbackWriteFirst: "Hãy viết gì đó trước.",
    feedbackSending: "Đang gửi…",
    feedbackSent: "✅ Đã gửi, cảm ơn bạn!",
    feedbackFailed: "⚠️ Chưa gửi được, hãy thử lại sau.",
    privacyP5: "Góp ý là tùy chọn. Nếu bạn gửi, tin nhắn sẽ được chuyển tới đội YAP qua Telegram hoặc được giữ tạm thời trên máy chủ YAP cho đến khi chúng tôi đọc rồi xóa (nó cũng tự hết hạn). Đừng ghi thông tin cá nhân; chúng tôi không đính kèm nội dung cuộc gọi hay trò chuyện.",
  },
  bn: {
    helloBtn: "👋 হ্যালো",
    fromWhereBtn: "🌍 আপনি কোথা থেকে?",
    hobbiesBtn: "🎉 শখ কী?",
    topicBtn: "🎲 বিষয়",
    wyrBtn: "🃏 কোনটি পছন্দ করবেন?",
    partnerVolume: "🔊 সঙ্গীর ভলিউম",
    micTestLabel: "🎙️ মাইক্রোফোন পরীক্ষা",
    testMic: "মাইক পরীক্ষা করুন",
    stopTest: "পরীক্ষা থামান",
    micBlocked: "মাইক ব্লক করা হয়েছে",
    installApp: "📲 YAP অ্যাপ ইনস্টল করুন",
    statsLine: "🎙️ {calls}টি কল · {mins} মিনিট কথা · {countries}টি দেশের মানুষের সঙ্গে দেখা",
    tip1: "টিপস: আগ্রহ বেছে নিন, একই পছন্দের মানুষের সঙ্গে দেখা হবে।",
    tip2: "টিপস: ক্যাপশন আপনার সঙ্গীকে লাইভ অনুবাদ করে — কলে CC চাপুন।",
    tip3: "টিপস: ভাষা আলাদা হলে চ্যাট স্বয়ংক্রিয়ভাবে অনুবাদ হয়।",
    tip4: "টিপস: কাউকে বন্ধু করতে ১ মিনিট কথা বলুন।",
    tip5: "টিপস: নীরবতা এলে 🎲 বিষয় দিয়ে কথা শুরু করুন।",
    ccHint: "🎙 লাইভ ক্যাপশন চালু — অনুবাদ এখানে দেখা যাবে",
 privacyP4: "অটো-অনুবাদ ও লাইভ ক্যাপশন ঐচ্ছিক সহায়ক: চ্যাট ও ক্যাপশনের লেখা অনুবাদ পরিষেবায় পাঠানো হতে পারে, এবং আপনার ব্রাউজার ক্যাপশন তৈরি করতে তার অন্তর্নির্মিত বক্তৃতা শনাক্তকরণ ব্যবহার করতে পারে। CC বোতাম দিয়ে যেকোনো সময় ক্যাপশন বন্ধ করুন। আমরা ট্রান্সক্রিপ্ট সংরক্ষণ করি না।",
    consent: "শুরু চাপলে তুমি নিশ্চিত করো যে তোমার বয়স 18+ এবং আমাদের", terms: "শর্তাবলী", and: "ও", privacy: "গোপনীয়তা নীতিতে সম্মত",
    online: "অনলাইন",
    eyebrow: "দুজন অপরিচিত। এক কণ্ঠ। কোনো পরিচয় নেই।",
    title: "অপরিচিতের সাথে<br />কথা বলো।",
    sub: "সাইট খোলো। অপরিচিত খোঁজো। কথা শুরু করো।<br />অ্যাকাউন্ট নেই। প্রোফাইল নেই। রেকর্ডিং নেই।",
    heroTrust: 'ক্যামেরা নেই। ডাউনলোড নেই। শুধু আপনার কণ্ঠ।',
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
    faq1a: "হ্যাঁ। মৌলিক কল ফ্রি এবং কখনো টোকেন লাগবে না।",
    faq2q: "অ্যাকাউন্ট লাগবে?",
    faq2a: "না। নিবন্ধন, ইমেইল, ফোন বা প্রোফাইল নেই। সাইট খুলে কথা বলো।",
    faq3q: "কল রেকর্ড হয়?",
    faq3a: "না। রেকর্ডিং নেই, চ্যাট সংরক্ষণ নেই, ইতিহাস নেই।",
    faq4q: "অন্য জন কী দেখে?",
    faq4a: "শুধু তোমার পতাকা, ভাষা ও বেছে নেওয়া আগ্রহ — নাম বা সঠিক অবস্থান কখনো নয়।",
    faq5q: "কার সাথে মিলবো?",
    faq5a: "অনলাইনে থাকা এলোমেলো অপরিচিত। আগে ভাষা ও অঞ্চল, তারপর খোঁজ বাড়াই।",
    faq6q: "কেউ অভদ্র হলে?",
    faq6a: "এড়িয়ে যাও বা শেষ করো চাপো, অথবা রিপোর্ট করো। YAP শুধু প্রাপ্তবয়স্কদের (18+) জন্য।",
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
    micError: "কথা বলতে মাইক্রোফোনের অনুমতি লাগবে। অনুমতি দিয়ে আবার চেষ্টা করো।",
    rateLimited: "একটু ধীরে — এক মিনিট পর আবার চেষ্টা করো।",
    cooldown: "একাধিক রিপোর্টের পর তোমাকে সাময়িকভাবে থামানো হয়েছে। পরে আবার চেষ্টা করো।",
    disconnected: "সংযোগ বিচ্ছিন্ন হয়েছে। আবার চেষ্টা করো।",
    reported: "রিপোর্টের জন্য ধন্যবাদ। কলটা শেষ হয়েছে।",
    hiccup: "সংযোগে ঝামেলা হচ্ছে — শুনতে না পেলে এড়িয়ে যাও চেপে দেখো।",
    footerTag: "YAP · ওপাশের মানুষটার সাথে ভালো ব্যবহার করো।",
    footerAbout: "YAP হলো আসল অপরিচিতদের সাথে ফ্রি বেনামি ভয়েস চ্যাট। অ্যাকাউন্ট নেই, প্রোফাইল নেই, রেকর্ডিং নেই। শুধু কথা বলো।",
    shareYAP: "YAP শেয়ার করো", aboutLink: "About YAP",
    termsOfUse: "ব্যবহারের শর্তাবলী",
    pickNote: "আমরা তোমাকে এমন অপরিচিতদের সাথে মেলানোর চেষ্টা করব যাদের পছন্দ একই। সর্বোচ্চ পাঁচটি বেছে নাও।",
    dark: "🌙 ডার্ক",
    light: "☀️ লাইট",
    soundOn: "🔔 চালু",
    soundOff: "🔕 বন্ধ",
    yourCode: "তোমার কোড:",
    copy: "কপি করো",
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
    addFriend: "＋ বন্ধু হিসেবে যোগ করো",
    friendAdded: "✓ বন্ধু যোগ হয়েছে",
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
    feedbackNote: "পরামর্শ, অভিযোগ বা বাগ রিপোর্ট — বেনামি, লগইন লাগবে না। ব্যক্তিগত তথ্য লিখবেন না।",
    fbSuggestion: "💡 পরামর্শ",
    fbComplaint: "😤 অভিযোগ",
    fbBug: "🐞 বাগ",
    fbReport: "🚨 রিপোর্ট",
    feedbackPlaceholder: "এখানে লিখুন…",
    feedbackWriteFirst: "আগে কিছু লিখুন।",
    feedbackSending: "পাঠানো হচ্ছে…",
    feedbackSent: "✅ পাঠানো হয়েছে, ধন্যবাদ!",
    feedbackFailed: "⚠️ এখন পাঠানো যাচ্ছে না, পরে আবার চেষ্টা করুন।",
    privacyP5: "মতামত ঐচ্ছিক। পাঠালে আপনার বার্তা Telegram-এর মাধ্যমে YAP দলের কাছে পৌঁছায় অথবা আমরা পড়ে মুছে ফেলা পর্যন্ত YAP সার্ভারে সাময়িকভাবে রাখা হয় (এটি নিজে থেকেও মেয়াদ শেষ হয়)। ব্যক্তিগত তথ্য লিখবেন না; কল বা চ্যাটের বিষয়বস্তু যোগ করা হয় না।",
  },
  nl: {
    helloBtn: "👋 Hallo",
    fromWhereBtn: "🌍 Waar kom je vandaan?",
    hobbiesBtn: "🎉 Hobby's?",
    topicBtn: "🎲 Onderwerp",
    wyrBtn: "🃏 Wat heb je liever?",
    partnerVolume: "🔊 Volume van de ander",
    micTestLabel: "🎙️ Microfoontest",
    testMic: "Microfoon testen",
    stopTest: "Test stoppen",
    micBlocked: "Microfoon geblokkeerd",
    installApp: "📲 YAP-app installeren",
    statsLine: "🎙️ {calls} gesprekken · {mins} min gepraat · {countries} landen ontmoet",
    tip1: "Tip: kies interesses om mensen met dezelfde smaak te ontmoeten.",
    tip2: "Tip: ondertitels vertalen je gesprekspartner live — tik tijdens het gesprek op CC.",
    tip3: "Tip: chat wordt automatisch vertaald als de talen verschillen.",
    tip4: "Tip: praat 1 minuut om iemand als vriend toe te voegen.",
    tip5: "Tip: 🎲 Onderwerp breekt het ijs als het stil wordt.",
    ccHint: "🎙 Live ondertiteling aan — de vertaling verschijnt hier",
 privacyP4: "Automatische vertaling en live ondertitels zijn optionele hulpmiddelen: chat- en ondertiteltekst kan naar een vertaaldienst worden gestuurd, en je browser kan zijn ingebouwde spraakherkenning gebruiken om ondertitels te maken. Zet ondertitels uit wanneer je wilt met de CC-knop. We bewaren geen transcripten.",
    consent: "Door op Start te tikken bevestig je dat je 18+ bent en ga je akkoord met onze", terms: "Voorwaarden", and: "en", privacy: "Privacybeleid",
    online: "online",
    eyebrow: "Twee vreemden. Eén stem. Geen identiteit.",
    title: "PRAAT MET<br />EEN VREEMDE.",
    sub: "Open de site. Vind een vreemde. Begin te praten.<br />Geen account. Geen profiel. Geen opname.",
    heroTrust: 'Geen camera. Geen download. Alleen je stem.',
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
    faq1a: "Ja. Basisgesprekken zijn gratis en vereisen nooit tokens.",
    faq2q: "Heb ik een account nodig?",
    faq2a: "Nee. Geen registratie, e-mail, telefoon of profiel. Open de site en praat.",
    faq3q: "Worden gesprekken opgenomen?",
    faq3a: "Nee. Geen opname, geen bewaarde chat, geen geschiedenis.",
    faq4q: "Wat ziet de ander?",
    faq4a: "Alleen je vlag, taal en gekozen interesses — nooit je naam of exacte locatie.",
    faq5q: "Met wie word ik gekoppeld?",
    faq5a: "Een willekeurige vreemde online. Eerst taal en regio, dan breder.",
    faq6q: "Als iemand grof is?",
    faq6a: "Tik Overslaan of Beëindigen, of meld hem. YAP is alleen voor volwassenen (18+).",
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
    micError: "Toegang tot je microfoon is nodig om te praten. Geef toestemming en probeer het opnieuw.",
    rateLimited: "Rustig aan een beetje — probeer het over een minuut opnieuw.",
    cooldown: "Je bent tijdelijk gepauzeerd na meerdere meldingen. Probeer het later opnieuw.",
    disconnected: "Verbinding verbroken. Probeer het opnieuw.",
    reported: "Bedankt voor je melding. Dat gesprek is beëindigd.",
    hiccup: "Verbindingshik — probeer Overslaan als je ze niet kunt horen.",
    footerTag: "YAP · wees aardig voor de persoon aan de andere kant.",
    footerAbout: "YAP is een gratis anonieme voicechat met echte vreemden. Geen account, geen profiel, geen opname. Gewoon praten.",
    shareYAP: "Deel YAP", aboutLink: "About YAP",
    termsOfUse: "Gebruiksvoorwaarden",
    pickNote: "We proberen je te koppelen aan vreemden die dezelfde dingen leuk vinden. Kies er maximaal vijf.",
    dark: "🌙 Donker",
    light: "☀️ Licht",
    soundOn: "🔔 Aan",
    soundOff: "🔕 Uit",
    yourCode: "Je code:",
    copy: "Kopiëren",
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
    addFriend: "＋ Als vriend toevoegen",
    friendAdded: "✓ Vriend toegevoegd",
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
    feedbackNote: "Suggesties, klachten of bugs — anoniem, zonder inloggen. Vermeld geen persoonlijke gegevens.",
    fbSuggestion: "💡 Suggestie",
    fbComplaint: "😤 Klacht",
    fbBug: "🐞 Bug",
    fbReport: "🚨 Melding",
    feedbackPlaceholder: "Schrijf hier…",
    feedbackWriteFirst: "Schrijf eerst iets.",
    feedbackSending: "Versturen…",
    feedbackSent: "✅ Verstuurd, bedankt!",
    feedbackFailed: "⚠️ Nog niet verstuurd, probeer het later opnieuw.",
    privacyP5: "Feedback is optioneel. Als je het verstuurt, wordt je bericht via Telegram aan het YAP-team bezorgd of tijdelijk op de YAP-server bewaard tot we het lezen en verwijderen (het verloopt ook automatisch). Vermeld geen persoonlijke gegevens; we voegen geen gespreks- of chatinhoud toe.",
  },
  tl: {
    helloBtn: "👋 Kumusta",
    fromWhereBtn: "🌍 Taga-saan ka?",
    hobbiesBtn: "🎉 Mga hilig mo?",
    topicBtn: "🎲 Paksa",
    wyrBtn: "🃏 Alin ang mas gusto mo?",
    partnerVolume: "🔊 Volume ng kausap",
    micTestLabel: "🎙️ Pagsubok ng mikropono",
    testMic: "Subukan ang mic",
    stopTest: "Itigil ang pagsubok",
    micBlocked: "Naka-block ang mic",
    installApp: "📲 I-install ang YAP app",
    statsLine: "🎙️ {calls} tawag · {mins} min na usapan · {countries} bansang nakilala",
    tip1: "Tip: pumili ng mga interes para makilala ang mga taong kapareho mo ng hilig.",
    tip2: "Tip: isinasalin ng captions nang live ang kausap mo — pindutin ang CC habang tumatawag.",
    tip3: "Tip: awtomatikong isinasalin ang chat kapag magkaiba ang wika.",
    tip4: "Tip: makipag-usap ng 1 minuto para magdagdag ng kaibigan.",
    tip5: "Tip: 🎲 Paksa ang pangbasag ng katahimikan.",
    ccHint: "🎙 Naka-on ang live captions — dito lalabas ang salin",
 privacyP4: "Opsyonal na tulong ang auto-translate at live captions: maaaring ipadala ang teksto ng chat at caption sa serbisyo ng pagsasalin, at maaaring gamitin ng browser mo ang built-in nitong speech recognition para gumawa ng captions. I-off ang captions anumang oras gamit ang CC button. Hindi kami nag-iimbak ng transcript.",
    consent: "Sa pag-tap ng Simula, kinukumpirma mong 18+ ka at sumasang-ayon sa aming", terms: "Mga Tuntunin", and: "at", privacy: "Patakaran sa Privacy",
    online: "online",
    eyebrow: "Dalawang estranghero. Isang boses. Walang pagkakakilanlan.",
    title: "MAKIPAG-USAP SA<br />ESTRANGHERO.",
    sub: "Buksan ang site. Humanap ng estranghero. Magsimulang magsalita.<br />Walang account. Walang profile. Walang recording.",
    heroTrust: 'Walang camera. Walang download. Boses mo lang.',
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
    faq1a: "Oo. Libre ang basic calls at hindi kailanman mangangailangan ng token.",
    faq2q: "Kailangan ba ng account?",
    faq2a: "Hindi. Walang sign-up, email, telepono o profile. Buksan ang site at magsalita.",
    faq3q: "Nire-record ba ang calls?",
    faq3a: "Hindi. Walang recording, hindi sine-save ang chat, walang history.",
    faq4q: "Ano ang nakikita ng kausap?",
    faq4a: "Bandila, wika at piniling interests mo lang — hindi pangalan o eksaktong lokasyon.",
    faq5q: "Sino ang makaka-match ko?",
    faq5a: "Random na estrangherong online. Wika at rehiyon muna, tapos palawakin.",
    faq6q: "Kung may bastos?",
    faq6a: "Pindutin ang Laktawan o Tapusin, o i-report. Pang-adulto lang ang YAP (18+).",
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
    micError: "Kailangan ng access sa mikropono para makapagsalita. Pakipayagan at subukan ulit.",
    rateLimited: "Dahan-dahan lang — subukan ulit pagkalipas ng isang minuto.",
    cooldown: "Pansamantala kang naka-pause matapos ang ilang report. Pakisubukan ulit mamaya.",
    disconnected: "Naputol ang koneksyon. Pakisubukan ulit.",
    reported: "Salamat sa pag-report. Natapos na ang tawag na iyon.",
    hiccup: "May aberya sa koneksyon — subukan ang Laktawan kung hindi mo sila marinig.",
    footerTag: "YAP · maging mabait sa taong nasa kabilang linya.",
    footerAbout: "Ang YAP ay libreng anonymous voice chat kasama ang totoong estranghero. Walang account, walang profile, walang recording. Magsalita lang.",
    shareYAP: "I-share ang YAP", aboutLink: "About YAP",
    termsOfUse: "Mga Tuntunin ng Paggamit",
    pickNote: "Susubukan naming i-match ka sa mga estrangherong kapareho mo ng hilig. Pumili ng hanggang lima.",
    dark: "🌙 Madilim",
    light: "☀️ Maliwanag",
    soundOn: "🔔 Naka-on",
    soundOff: "🔕 Naka-off",
    yourCode: "Code mo:",
    copy: "Kopyahin",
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
    addFriend: "＋ Idagdag bilang kaibigan",
    friendAdded: "✓ Naidagdag na ang kaibigan",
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
    feedbackNote: "Mungkahi, reklamo, o bug — anonymous, walang login. Huwag maglagay ng personal na impormasyon.",
    fbSuggestion: "💡 Mungkahi",
    fbComplaint: "😤 Reklamo",
    fbBug: "🐞 Bug",
    fbReport: "🚨 Ulat",
    feedbackPlaceholder: "Isulat dito…",
    feedbackWriteFirst: "Magsulat muna.",
    feedbackSending: "Ipinapadala…",
    feedbackSent: "✅ Naipadala, salamat!",
    feedbackFailed: "⚠️ Hindi pa maipadala, subukan ulit mamaya.",
    privacyP5: "Opsyonal ang feedback. Kapag ipinadala mo, makakarating ang mensahe mo sa YAP team sa pamamagitan ng Telegram o pansamantalang itatago sa YAP server hanggang mabasa namin at mabura (kusang nag-e-expire din ito). Huwag maglagay ng personal na impormasyon; hindi namin ikinakabit ang laman ng tawag o chat.",
  },
  it: {
    helloBtn: "👋 Ciao",
    fromWhereBtn: "🌍 Di dove sei?",
    hobbiesBtn: "🎉 Hobby?",
    topicBtn: "🎲 Argomento",
    wyrBtn: "🃏 Cosa preferisci?",
    partnerVolume: "🔊 Volume dell'altro",
    micTestLabel: "🎙️ Test del microfono",
    testMic: "Prova il microfono",
    stopTest: "Ferma il test",
    micBlocked: "Microfono bloccato",
    installApp: "📲 Installa l'app YAP",
    statsLine: "🎙️ {calls} chiamate · {mins} min di conversazione · {countries} paesi incontrati",
    tip1: "Consiglio: scegli gli interessi per incontrare persone con i tuoi stessi gusti.",
    tip2: "Consiglio: i sottotitoli traducono il tuo interlocutore in diretta — tocca CC durante la chiamata.",
    tip3: "Consiglio: la chat si traduce automaticamente se le lingue sono diverse.",
    tip4: "Consiglio: parla 1 minuto per aggiungere qualcuno come amico.",
    tip5: "Consiglio: 🎲 Argomento rompe il ghiaccio quando cala il silenzio.",
    ccHint: "🎙 Sottotitoli live attivi — la traduzione appare qui",
 privacyP4: "La traduzione automatica e i sottotitoli in diretta sono aiuti facoltativi: il testo della chat e dei sottotitoli può essere inviato a un servizio di traduzione, e il tuo browser può usare il riconoscimento vocale integrato per creare i sottotitoli. Disattiva i sottotitoli quando vuoi con il pulsante CC. Non conserviamo trascrizioni.",
    consent: "Toccando Inizia confermi di avere 18+ e accetti i nostri", terms: "Termini", and: "e", privacy: "Informativa privacy",
    online: "online",
    eyebrow: "Due sconosciuti. Una voce. Nessuna identità.",
    title: "PARLA CON<br />UNO SCONOSCIUTO.",
    sub: "Apri il sito. Trova uno sconosciuto. Inizia a parlare.<br />Nessun account. Nessun profilo. Nessuna registrazione.",
    heroTrust: 'Niente fotocamera. Nessun download. Solo la tua voce.',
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
    faq1a: "Sì. Le chiamate base sono gratis e non richiederanno mai token.",
    faq2q: "Serve un account?",
    faq2a: "No. Niente registrazione, e-mail, telefono o profilo. Apri il sito e parla.",
    faq3q: "Le chiamate sono registrate?",
    faq3a: "No. Nessuna registrazione, chat non salvata, nessuna cronologia.",
    faq4q: "Cosa vede l’altra persona?",
    faq4a: "Solo bandiera, lingua e interessi scelti — mai nome o posizione esatta.",
    faq5q: "Con chi sarò abbinato?",
    faq5a: "Uno sconosciuto casuale online. Prima lingua e regione, poi allarghiamo.",
    faq6q: "Se qualcuno è maleducato?",
    faq6a: "Tocca Salta o Termina, oppure segnalalo. YAP è solo per adulti (18+).",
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
    micError: "Serve l’accesso al microfono per parlare. Consentilo e riprova.",
    rateLimited: "Piano piano — riprova tra un minuto.",
    cooldown: "Sei in pausa temporanea dopo più segnalazioni. Riprova più tardi.",
    disconnected: "Connessione persa. Riprova.",
    reported: "Grazie per la segnalazione. Quella chiamata è terminata.",
    hiccup: "Intoppo di connessione — prova Salta se non senti l’altra persona.",
    footerTag: "YAP · sii gentile con la persona dall’altra parte.",
    footerAbout: "YAP è una chat vocale anonima e gratuita con sconosciuti veri. Nessun account, nessun profilo, nessuna registrazione. Parla e basta.",
    shareYAP: "Condividi YAP", aboutLink: "About YAP",
    termsOfUse: "Termini di utilizzo",
    pickNote: "Proveremo ad abbinarti con sconosciuti a cui piacciono le stesse cose. Scegline fino a cinque.",
    dark: "🌙 Scuro",
    light: "☀️ Chiaro",
    soundOn: "🔔 Attivo",
    soundOff: "🔕 Disattivo",
    yourCode: "Il tuo codice:",
    copy: "Copia",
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
    addFriend: "＋ Aggiungi come amico",
    friendAdded: "✓ Amico aggiunto",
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
    feedbackNote: "Suggerimenti, reclami o bug — anonimo, senza accesso. Non inserire dati personali.",
    fbSuggestion: "💡 Suggerimento",
    fbComplaint: "😤 Reclamo",
    fbBug: "🐞 Bug",
    fbReport: "🚨 Segnalazione",
    feedbackPlaceholder: "Scrivi qui…",
    feedbackWriteFirst: "Scrivi prima qualcosa.",
    feedbackSending: "Invio…",
    feedbackSent: "✅ Inviato, grazie!",
    feedbackFailed: "⚠️ Non ancora inviato, riprova più tardi.",
    privacyP5: "Il feedback è facoltativo. Se lo invii, il messaggio viene recapitato al team YAP tramite Telegram o conservato temporaneamente sul server YAP finché non lo leggiamo e lo eliminiamo (scade anche automaticamente). Non inserire dati personali; non alleghiamo contenuti di chiamate o chat.",
  },
  ms: {
    helloBtn: "👋 Hai",
    fromWhereBtn: "🌍 Dari mana?",
    hobbiesBtn: "🎉 Hobi anda?",
    topicBtn: "🎲 Topik",
    wyrBtn: "🃏 Yang mana anda pilih?",
    partnerVolume: "🔊 Kelantangan rakan sembang",
    micTestLabel: "🎙️ Ujian mikrofon",
    testMic: "Uji mic",
    stopTest: "Hentikan ujian",
    micBlocked: "Mic disekat",
    installApp: "📲 Pasang aplikasi YAP",
    statsLine: "🎙️ {calls} panggilan · {mins} min berbual · {countries} negara ditemui",
    tip1: "Petua: pilih minat untuk bertemu orang yang suka perkara yang sama.",
    tip2: "Petua: kapsyen menterjemah rakan sembang anda secara langsung — ketik CC semasa panggilan.",
    tip3: "Petua: sembang diterjemah secara automatik apabila bahasa berbeza.",
    tip4: "Petua: berbual 1 minit untuk menambah seseorang sebagai kawan.",
    tip5: "Petua: 🎲 Topik memecahkan kesunyian.",
    ccHint: "🎙 Sari kata langsung aktif — terjemahan muncul di sini",
 privacyP4: "Terjemahan automatik dan kapsyen langsung ialah bantuan pilihan: teks sembang dan kapsyen mungkin dihantar ke perkhidmatan terjemahan, dan pelayar anda mungkin menggunakan pengecaman pertuturan terbina dalamnya untuk membuat kapsyen. Matikan kapsyen pada bila-bila masa dengan butang CC. Kami tidak menyimpan transkrip.",
    consent: "Dengan menekan Mula, anda mengesahkan berumur 18+ dan bersetuju dengan", terms: "Terma", and: "dan", privacy: "Dasar Privasi kami",
    online: "dalam talian",
    eyebrow: "Dua orang asing. Satu suara. Tiada identiti.",
    title: "BERBUAL DENGAN<br />ORANG ASING.",
    sub: "Buka laman. Cari orang asing. Mula berbual.<br />Tiada akaun. Tiada profil. Tiada rakaman.",
    heroTrust: 'Tanpa kamera. Tanpa muat turun. Cukup suara anda.',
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
    faq1a: "Ya. Panggilan asas percuma dan tidak akan memerlukan token.",
    faq2q: "Perlu akaun?",
    faq2a: "Tidak. Tiada pendaftaran, e-mel, telefon atau profil. Buka laman dan berbual.",
    faq3q: "Adakah panggilan dirakam?",
    faq3a: "Tidak. Tiada rakaman, chat tidak disimpan, tiada sejarah.",
    faq4q: "Apa yang dilihat orang lain?",
    faq4a: "Hanya bendera, bahasa dan minat pilihan anda — tidak sekali-kali nama atau lokasi tepat.",
    faq5q: "Siapa pasangan saya?",
    faq5a: "Orang asing rawak yang dalam talian. Bahasa dan wilayah dahulu, kemudian luaskan.",
    faq6q: "Jika seseorang biadab?",
    faq6a: "Tekan Langkau atau Tamat, atau Lapor. YAP untuk dewasa sahaja (18+).",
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
    micError: "Akses mikrofon diperlukan untuk berbual. Benarkan dan cuba lagi.",
    rateLimited: "Perlahan sikit — cuba lagi seminit lagi.",
    cooldown: "Anda direhatkan buat sementara selepas beberapa laporan. Cuba lagi nanti.",
    disconnected: "Sambungan terputus. Cuba lagi.",
    reported: "Terima kasih kerana melaporkan. Panggilan itu telah tamat.",
    hiccup: "Sambungan tersangkut — cuba Langkau kalau tak dengar suara mereka.",
    footerTag: "YAP · bersikap baiklah dengan orang di sebelah sana.",
    footerAbout: "YAP ialah chat suara anonim percuma dengan orang asing sebenar. Tiada akaun, tiada profil, tiada rakaman. Berbual saja.",
    shareYAP: "Kongsi YAP", aboutLink: "About YAP",
    termsOfUse: "Terma Penggunaan",
    pickNote: "Kami akan cuba padankan anda dengan orang asing yang suka perkara yang sama. Pilih hingga lima.",
    dark: "🌙 Gelap",
    light: "☀️ Terang",
    soundOn: "🔔 Hidup",
    soundOff: "🔕 Mati",
    yourCode: "Kod anda:",
    copy: "Salin",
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
    addFriend: "＋ Tambah sebagai rakan",
    friendAdded: "✓ Rakan ditambah",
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
    feedbackNote: "Cadangan, aduan atau laporan pepijat — tanpa nama, tanpa log masuk. Jangan sertakan maklumat peribadi.",
    fbSuggestion: "💡 Cadangan",
    fbComplaint: "😤 Aduan",
    fbBug: "🐞 Pepijat",
    fbReport: "🚨 Laporan",
    feedbackPlaceholder: "Tulis di sini…",
    feedbackWriteFirst: "Tulis sesuatu dahulu.",
    feedbackSending: "Menghantar…",
    feedbackSent: "✅ Dihantar, terima kasih!",
    feedbackFailed: "⚠️ Belum dapat dihantar, cuba lagi nanti.",
    privacyP5: "Maklum balas adalah pilihan. Jika anda menghantarnya, mesej anda disampaikan kepada pasukan YAP melalui Telegram atau disimpan sementara di pelayan YAP sehingga kami membacanya lalu memadamkannya (ia juga luput secara automatik). Jangan sertakan maklumat peribadi; kami tidak melampirkan kandungan panggilan atau sembang.",
  },
  fa: {
    helloBtn: "👋 سلام",
    fromWhereBtn: "🌍 اهل کجایی؟",
    hobbiesBtn: "🎉 سرگرمی‌هایت چیست؟",
    topicBtn: "🎲 موضوع",
    wyrBtn: "🃏 کدام را ترجیح می‌دهی؟",
    partnerVolume: "🔊 صدای طرف مقابل",
    micTestLabel: "🎙️ آزمایش میکروفون",
    testMic: "آزمایش میکروفون",
    stopTest: "توقف آزمایش",
    micBlocked: "میکروفون مسدود شده است",
    installApp: "📲 نصب برنامه YAP",
    statsLine: "🎙️ {calls} تماس · {mins} دقیقه گفت‌وگو · با {countries} کشور آشنا شدی",
    tip1: "نکته: علاقه‌مندی‌ها را انتخاب کن تا با افرادی با سلیقه مشابه آشنا شوی.",
    tip2: "نکته: زیرنویس، حرف‌های طرف مقابل را زنده ترجمه می‌کند — در تماس روی CC بزن.",
    tip3: "نکته: وقتی زبان‌ها متفاوت باشند، چت خودکار ترجمه می‌شود.",
    tip4: "نکته: ۱ دقیقه صحبت کن تا کسی را به‌عنوان دوست اضافه کنی.",
    tip5: "نکته: وقتی سکوت شد، 🎲 موضوع یخ را می‌شکند.",
    ccHint: "🎙 زیرنویس زنده فعال است — ترجمه اینجا نمایش داده می‌شود",
 privacyP4: "ترجمه خودکار و زیرنویس زنده کمک‌های اختیاری‌اند: متن چت و زیرنویس ممکن است به یک سرویس ترجمه فرستاده شود و مرورگرت ممکن است از تشخیص گفتار داخلی خود برای ساخت زیرنویس استفاده کند. هر وقت خواستی با دکمه CC زیرنویس را خاموش کن. ما هیچ متن گفت‌وگویی ذخیره نمی‌کنیم.",
    consent: "با زدن شروع، تأیید می‌کنی که 18+ هستی و با", terms: "شرایط", and: "و", privacy: "حریم خصوصی ما موافقی",
    online: "آنلاین",
    eyebrow: "دو غریبه. یک صدا. بدون هویت.",
    title: "با یک غریبه<br />صحبت کن.",
    sub: "سایت را باز کن. یک غریبه پیدا کن. شروع به صحبت کن.<br />بدون حساب. بدون پروفایل. بدون ضبط.",
    heroTrust: 'بدون دوربین. بدون دانلود. فقط صدای تو.',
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
    faq1a: "بله. تماس‌های پایه رایگان‌اند و هرگز توکن نمی‌خواهند.",
    faq2q: "حساب لازم است؟",
    faq2a: "نه. بدون ثبت‌نام، ایمیل، تلفن یا پروفایل. سایت را باز کن و صحبت کن.",
    faq3q: "تماس‌ها ضبط می‌شوند؟",
    faq3a: "نه. ضبطی نیست، چت ذخیره نمی‌شود، سابقه‌ای نیست.",
    faq4q: "طرف مقابل چه می‌بیند؟",
    faq4a: "فقط پرچم، زبان و علایق انتخابی تو — هرگز نام یا مکان دقیق.",
    faq5q: "با چه کسی جفت می‌شوم؟",
    faq5a: "یک غریبه تصادفی آنلاین. اول زبان و منطقه، بعد گسترده‌تر.",
    faq6q: "اگر کسی بی‌ادب بود؟",
    faq6a: "رد کردن یا پایان را بزن یا گزارش کن. YAP فقط برای بزرگسالان (18+) است.",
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
    micError: "برای صحبت کردن به دسترسی میکروفون نیاز است. لطفاً اجازه بده و دوباره تلاش کن.",
    rateLimited: "کمی آهسته‌تر — یک دقیقه دیگر دوباره تلاش کن.",
    cooldown: "بعد از چند گزارش، موقتاً متوقف شده‌ای. لطفاً بعداً دوباره تلاش کن.",
    disconnected: "اتصال قطع شد. لطفاً دوباره تلاش کن.",
    reported: "ممنون که گزارش دادی. آن تماس تمام شد.",
    hiccup: "اتصال دچار اختلال شده — اگر صدایشان را نمی‌شنوی، رد کردن را امتحان کن.",
    footerTag: "YAP · با آدمی که آن طرف خط است مهربان باش.",
    footerAbout: "YAP یک چت صوتی ناشناس و رایگان با غریبه‌های واقعی است. بدون حساب، بدون پروفایل، بدون ضبط. فقط صحبت کن.",
    shareYAP: "اشتراک‌گذاری YAP", aboutLink: "About YAP",
    termsOfUse: "شرایط استفاده",
    pickNote: "سعی می‌کنیم تو را با غریبه‌هایی که چیزهای مشابهی دوست دارند جفت کنیم. تا پنج تا انتخاب کن.",
    dark: "🌙 تیره",
    light: "☀️ روشن",
    soundOn: "🔔 روشن",
    soundOff: "🔕 خاموش",
    yourCode: "کد تو:",
    copy: "کپی",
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
    addFriend: "＋ به‌عنوان دوست اضافه کن",
    friendAdded: "✓ دوست اضافه شد",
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
    feedbackNote: "پیشنهاد، شکایت یا گزارش اشکال — ناشناس، بدون ورود. اطلاعات شخصی ننویسید.",
    fbSuggestion: "💡 پیشنهاد",
    fbComplaint: "😤 شکایت",
    fbBug: "🐞 اشکال",
    fbReport: "🚨 گزارش",
    feedbackPlaceholder: "اینجا بنویسید…",
    feedbackWriteFirst: "اول چیزی بنویسید.",
    feedbackSending: "در حال ارسال…",
    feedbackSent: "✅ ارسال شد، ممنون!",
    feedbackFailed: "⚠️ هنوز ارسال نشد، بعداً دوباره تلاش کنید.",
    privacyP5: "بازخورد اختیاری است. اگر آن را بفرستید، پیامتان از طریق Telegram به تیم YAP می‌رسد یا موقتاً روی سرور YAP نگه داشته می‌شود تا آن را بخوانیم و حذف کنیم (خودکار هم منقضی می‌شود). اطلاعات شخصی ننویسید؛ محتوای تماس یا گفت‌وگو پیوست نمی‌شود.",
  },
  pl: {
    helloBtn: "👋 Cześć",
    fromWhereBtn: "🌍 Skąd jesteś?",
    hobbiesBtn: "🎉 Hobby?",
    topicBtn: "🎲 Temat",
    wyrBtn: "🃏 Co wolisz?",
    partnerVolume: "🔊 Głośność rozmówcy",
    micTestLabel: "🎙️ Test mikrofonu",
    testMic: "Przetestuj mikrofon",
    stopTest: "Zatrzymaj test",
    micBlocked: "Mikrofon zablokowany",
    installApp: "📲 Zainstaluj aplikację YAP",
    statsLine: "🎙️ Rozmów: {calls} · minut rozmowy: {mins} · spotkanych krajów: {countries}",
    tip1: "Wskazówka: wybierz zainteresowania, aby spotykać ludzi o podobnych gustach.",
    tip2: "Wskazówka: napisy tłumaczą rozmówcę na żywo — dotknij CC podczas rozmowy.",
    tip3: "Wskazówka: czat tłumaczy się automatycznie, gdy języki się różnią.",
    tip4: "Wskazówka: rozmawiaj 1 minutę, aby dodać kogoś do znajomych.",
    tip5: "Wskazówka: 🎲 Temat przełamuje ciszę.",
    ccHint: "🎙 Napisy na żywo włączone — tłumaczenie pojawi się tutaj",
 privacyP4: "Automatyczne tłumaczenie i napisy na żywo to opcjonalne pomoce: tekst czatu i napisów może być wysyłany do usługi tłumaczenia, a Twoja przeglądarka może używać wbudowanego rozpoznawania mowy do tworzenia napisów. Wyłącz napisy w dowolnej chwili przyciskiem CC. Nie przechowujemy transkrypcji.",
    consent: "Dotykając Start, potwierdzasz, że masz 18+ i zgadzasz się z naszymi", terms: "Warunkami", and: "i", privacy: "Polityką prywatności",
    online: "online",
    eyebrow: "Dwoje obcych. Jeden głos. Bez tożsamości.",
    title: "POROZMAWIAJ Z<br />OBCYM.",
    sub: "Otwórz stronę. Znajdź obcego. Zacznij rozmawiać.<br />Bez konta. Bez profilu. Bez nagrywania.",
    heroTrust: 'Bez kamery. Bez pobierania. Tylko twój głos.',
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
    faq1a: "Tak. Podstawowe rozmowy są darmowe i nigdy nie będą wymagać tokenów.",
    faq2q: "Czy potrzebuję konta?",
    faq2a: "Nie. Bez rejestracji, e-maila, telefonu i profilu. Otwórz stronę i rozmawiaj.",
    faq3q: "Czy rozmowy są nagrywane?",
    faq3a: "Nie. Bez nagrywania, czat nie jest zapisywany, brak historii.",
    faq4q: "Co widzi druga osoba?",
    faq4a: "Tylko flagę, język i wybrane zainteresowania — nigdy imienia ani dokładnej lokalizacji.",
    faq5q: "Z kim zostanę połączony?",
    faq5a: "Z losowym obcym online. Najpierw język i region, potem szerzej.",
    faq6q: "Jeśli ktoś jest nieuprzejmy?",
    faq6a: "Dotknij Pomiń lub Zakończ, albo zgłoś. YAP jest tylko dla dorosłych (18+).",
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
    micError: "Żeby rozmawiać, potrzebny jest dostęp do mikrofonu. Zezwól na niego i spróbuj ponownie.",
    rateLimited: "Trochę wolniej — spróbuj ponownie za minutę.",
    cooldown: "Po kilku zgłoszeniach masz tymczasową pauzę. Spróbuj ponownie później.",
    disconnected: "Utracono połączenie. Spróbuj ponownie.",
    reported: "Dziękujemy za zgłoszenie. Ta rozmowa została zakończona.",
    hiccup: "Zakłócenie połączenia — spróbuj „Pomiń”, jeśli nie słyszysz rozmówcy.",
    footerTag: "YAP · bądź miły dla osoby po drugiej stronie.",
    footerAbout: "YAP to darmowy anonimowy czat głosowy z prawdziwymi obcymi. Bez konta, bez profilu, bez nagrywania. Po prostu rozmawiaj.",
    shareYAP: "Udostępnij YAP", aboutLink: "About YAP",
    termsOfUse: "Warunki korzystania",
    pickNote: "Postaramy się połączyć Cię z obcymi, którzy lubią to samo co Ty. Wybierz maksymalnie pięć.",
    dark: "🌙 Ciemny",
    light: "☀️ Jasny",
    soundOn: "🔔 Wł.",
    soundOff: "🔕 Wył.",
    yourCode: "Twój kod:",
    copy: "Kopiuj",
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
    addFriend: "＋ Dodaj do znajomych",
    friendAdded: "✓ Dodano do znajomych",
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
    feedbackNote: "Sugestie, skargi lub błędy — anonimowo, bez logowania. Nie podawaj danych osobowych.",
    fbSuggestion: "💡 Sugestia",
    fbComplaint: "😤 Skarga",
    fbBug: "🐞 Błąd",
    fbReport: "🚨 Zgłoszenie",
    feedbackPlaceholder: "Napisz tutaj…",
    feedbackWriteFirst: "Najpierw coś napisz.",
    feedbackSending: "Wysyłanie…",
    feedbackSent: "✅ Wysłano, dziękujemy!",
    feedbackFailed: "⚠️ Nie udało się wysłać, spróbuj później.",
    privacyP5: "Opinia jest dobrowolna. Po wysłaniu wiadomość trafia do zespołu YAP przez Telegram albo jest tymczasowo przechowywana na serwerze YAP, aż ją przeczytamy i usuniemy (wygasa też automatycznie). Nie podawaj danych osobowych; nie dołączamy treści rozmów ani czatu.",
  },
  sw: {
    helloBtn: "👋 Habari",
    fromWhereBtn: "🌍 Unatoka wapi?",
    hobbiesBtn: "🎉 Burudani zako?",
    topicBtn: "🎲 Mada",
    wyrBtn: "🃏 Ungependelea lipi?",
    partnerVolume: "🔊 Sauti ya mwenzako",
    micTestLabel: "🎙️ Jaribio la kipaza sauti",
    testMic: "Jaribu kipaza sauti",
    stopTest: "Sitisha jaribio",
    micBlocked: "Kipaza sauti kimezuiwa",
    installApp: "📲 Sakinisha programu ya YAP",
    statsLine: "🎙️ Simu {calls} · dakika {mins} za mazungumzo · nchi {countries} ulizokutana nazo",
    tip1: "Kidokezo: chagua mambo unayopenda ili ukutane na watu wenye ladha kama yako.",
    tip2: "Kidokezo: manukuu humtafsiri mwenzako moja kwa moja — gusa CC wakati wa simu.",
    tip3: "Kidokezo: gumzo hutafsiriwa kiotomatiki lugha zinapotofautiana.",
    tip4: "Kidokezo: ongea dakika 1 ili kumwongeza mtu kama rafiki.",
    tip5: "Kidokezo: 🎲 Mada huvunja ukimya.",
    ccHint: "🎙 Manukuu ya moja kwa moja yamewashwa — tafsiri itaonekana hapa",
 privacyP4: "Tafsiri ya kiotomatiki na manukuu ya moja kwa moja ni visaidizi vya hiari: maandishi ya gumzo na manukuu yanaweza kutumwa kwa huduma ya tafsiri, na kivinjari chako kinaweza kutumia utambuzi wake wa usemi uliojengwa ndani kutengeneza manukuu. Zima manukuu wakati wowote kwa kitufe cha CC. Hatuhifadhi nakala za mazungumzo.",
    consent: "Kwa kugusa Anza, unathibitisha una miaka 18+ na unakubali", terms: "Masharti", and: "na", privacy: "Sera ya Faragha",
    online: "mtandaoni",
    eyebrow: "Wageni wawili. Sauti moja. Hakuna utambulisho.",
    title: "ONGEA NA<br />MGENI.",
    sub: "Fungua tovuti. Tafuta mgeni. Anza kuongea.<br />Hakuna akaunti. Hakuna wasifu. Hakuna kurekodi.",
    heroTrust: 'Hakuna kamera. Hakuna kupakua. Sauti yako tu.',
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
    faq1a: "Ndiyo. Simu za msingi ni bure na hazitahitaji tokeni kamwe.",
    faq2q: "Nahitaji akaunti?",
    faq2a: "Hapana. Hakuna kujisajili, barua pepe, simu wala wasifu. Fungua tovuti na ongea.",
    faq3q: "Simu zinarekodiwa?",
    faq3a: "Hapana. Hakuna kurekodi, gumzo haihifadhiwi, hakuna historia.",
    faq4q: "Mtu mwingine anaona nini?",
    faq4a: "Bendera, lugha na mapendeleo uliyochagua tu — kamwe jina au mahali halisi.",
    faq5q: "Nitaunganishwa na nani?",
    faq5a: "Mgeni wa nasibu aliye mtandaoni. Lugha na eneo kwanza, kisha panua.",
    faq6q: "Mtu akiwa mkorofi?",
    faq6a: "Gusa Ruka au Maliza, au ripoti. YAP ni kwa watu wazima tu (18+).",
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
    micError: "Ufikiaji wa kipaza sauti unahitajika ili kuongea. Tafadhali ruhusu na ujaribu tena.",
    rateLimited: "Punguza mwendo kidogo — jaribu tena baada ya dakika moja.",
    cooldown: "Umesitishwa kwa muda baada ya ripoti nyingi. Tafadhali jaribu tena baadaye.",
    disconnected: "Muunganisho umepotea. Tafadhali jaribu tena.",
    reported: "Asante kwa kuripoti. Simu hiyo imeisha.",
    hiccup: "Muunganisho umekwama — jaribu Ruka kama huwezi kuwasikia.",
    footerTag: "YAP · kuwa mwema kwa mtu aliye upande mwingine.",
    footerAbout: "YAP ni gumzo la sauti la bure lisilojulikana na wageni halisi. Hakuna akaunti, hakuna wasifu, hakuna kurekodi. Ongea tu.",
    shareYAP: "Shiriki YAP", aboutLink: "About YAP",
    termsOfUse: "Masharti ya Matumizi",
    pickNote: "Tutajaribu kukuunganisha na wageni wanaopenda vitu vilevile. Chagua hadi vitano.",
    dark: "🌙 Giza",
    light: "☀️ Mwanga",
    soundOn: "🔔 Washa",
    soundOff: "🔕 Zima",
    yourCode: "Msimbo wako:",
    copy: "Nakili",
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
    addFriend: "＋ Ongeza kama rafiki",
    friendAdded: "✓ Rafiki ameongezwa",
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
    feedbackNote: "Mapendekezo, malalamiko au hitilafu — bila jina, bila kuingia. Usiandike taarifa binafsi.",
    fbSuggestion: "💡 Pendekezo",
    fbComplaint: "😤 Malalamiko",
    fbBug: "🐞 Hitilafu",
    fbReport: "🚨 Ripoti",
    feedbackPlaceholder: "Andika hapa…",
    feedbackWriteFirst: "Andika kitu kwanza.",
    feedbackSending: "Inatuma…",
    feedbackSent: "✅ Imetumwa, asante!",
    feedbackFailed: "⚠️ Bado haijatumwa, jaribu tena baadaye.",
    privacyP5: "Maoni ni ya hiari. Ukituma, ujumbe wako hufikishwa kwa timu ya YAP kupitia Telegram au huhifadhiwa kwa muda kwenye seva ya YAP hadi tuusome kisha tuufute (pia huisha muda wake kiotomatiki). Usiandike taarifa binafsi; hatuambatanishi maudhui ya simu au gumzo.",
  },
  tr: {
    helloBtn: "👋 Merhaba",
    fromWhereBtn: "🌍 Nerelisin?",
    hobbiesBtn: "🎉 Hobilerin neler?",
    topicBtn: "🎲 Konu",
    wyrBtn: "🃏 Hangisini tercih edersin?",
    partnerVolume: "🔊 Karşı tarafın sesi",
    micTestLabel: "🎙️ Mikrofon testi",
    testMic: "Mikrofonu test et",
    stopTest: "Testi durdur",
    micBlocked: "Mikrofon engellendi",
    installApp: "📲 YAP uygulamasını yükle",
    statsLine: "🎙️ {calls} arama · {mins} dk konuşma · {countries} ülkeyle tanıştın",
    tip1: "İpucu: aynı şeyleri seven insanlarla tanışmak için ilgi alanları seç.",
    tip2: "İpucu: altyazılar karşı tarafı canlı çevirir — aramada CC'ye dokun.",
    tip3: "İpucu: diller farklıysa sohbet otomatik çevrilir.",
    tip4: "İpucu: birini arkadaş eklemek için 1 dakika konuş.",
    tip5: "İpucu: sessizlik olunca 🎲 Konu buzu kırar.",
    ccHint: "🎙 Canlı altyazı açık — çeviri burada görünecek",
 privacyP4: "Otomatik çeviri ve canlı altyazılar isteğe bağlı yardımcılar: sohbet ve altyazı metni bir çeviri hizmetine gönderilebilir ve tarayıcın altyazı oluşturmak için yerleşik konuşma tanımasını kullanabilir. Altyazıları istediğin zaman CC düğmesiyle kapat. Konuşma dökümlerini saklamıyoruz.",
    consent: "Başla'ya dokunarak 18+ olduğunu ve", terms: "Şartlarımızı", and: "ve", privacy: "Gizlilik Politikamızı kabul ettiğini onaylarsın",
    online: "çevrimiçi",
    eyebrow: "İki yabancı. Tek ses. Kimlik yok.",
    title: "BİR YABANCIYLA<br />KONUŞ.",
    sub: "Siteyi aç. Bir yabancı bul. Konuşmaya başla.<br />Hesap yok. Profil yok. Kayıt yok.",
    heroTrust: 'Kamera yok. İndirme yok. Sadece sesin.',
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
    faq1a: "Evet. Temel aramalar ücretsizdir ve asla token gerektirmez.",
    faq2q: "Hesap gerekli mi?",
    faq2a: "Hayır. Kayıt, e-posta, telefon veya profil yok. Siteyi aç ve konuş.",
    faq3q: "Aramalar kaydediliyor mu?",
    faq3a: "Hayır. Kayıt yok, sohbet saklanmaz, geçmiş yok.",
    faq4q: "Diğer kişi ne görür?",
    faq4a: "Sadece bayrağın, dilin ve seçtiğin ilgi alanları — asla adın veya tam konumun.",
    faq5q: "Kiminle eşleşeceğim?",
    faq5a: "Çevrimiçi rastgele bir yabancı. Önce dil ve bölge, sonra genişletiriz.",
    faq6q: "Biri kaba olursa?",
    faq6a: "Geç veya Bitir’e dokun ya da bildir. YAP yalnızca yetişkinler içindir (18+).",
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
    micError: "Konuşmak için mikrofon erişimi gerekli. Lütfen izin ver ve tekrar dene.",
    rateLimited: "Biraz yavaşla — bir dakika sonra tekrar dene.",
    cooldown: "Birden fazla bildirim sonrası geçici olarak duraklatıldın. Lütfen daha sonra tekrar dene.",
    disconnected: "Bağlantı koptu. Lütfen tekrar dene.",
    reported: "Bildirdiğin için teşekkürler. O arama sona erdi.",
    hiccup: "Bağlantı takıldı — onları duyamıyorsan Geç'i dene.",
    footerTag: "YAP · diğer taraftaki kişiye nazik ol.",
    footerAbout: "YAP, gerçek yabancılarla ücretsiz anonim sesli sohbettir. Hesap yok, profil yok, kayıt yok. Sadece konuş.",
    shareYAP: "YAP'ı paylaş", aboutLink: "About YAP",
    termsOfUse: "Kullanım Şartları",
    pickNote: "Seni aynı şeyleri seven yabancılarla eşleştirmeye çalışacağız. En fazla beş tane seç.",
    dark: "🌙 Koyu",
    light: "☀️ Açık",
    soundOn: "🔔 Açık",
    soundOff: "🔕 Kapalı",
    yourCode: "Kodun:",
    copy: "Kopyala",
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
    addFriend: "＋ Arkadaş olarak ekle",
    friendAdded: "✓ Arkadaş eklendi",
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
    feedbackNote: "Öneri, şikayet veya hata bildirimi — anonim, giriş yok. Kişisel bilgi yazmayın.",
    fbSuggestion: "💡 Öneri",
    fbComplaint: "😤 Şikayet",
    fbBug: "🐞 Hata",
    fbReport: "🚨 Bildirim",
    feedbackPlaceholder: "Buraya yazın…",
    feedbackWriteFirst: "Önce bir şey yazın.",
    feedbackSending: "Gönderiliyor…",
    feedbackSent: "✅ Gönderildi, teşekkürler!",
    feedbackFailed: "⚠️ Henüz gönderilemedi, sonra tekrar deneyin.",
    privacyP5: "Geri bildirim isteğe bağlıdır. Gönderirseniz mesajınız Telegram üzerinden YAP ekibine iletilir veya biz okuyup silene kadar YAP sunucusunda geçici olarak saklanır (kendiliğinden de sona erer). Kişisel bilgi yazmayın; arama veya sohbet içeriği eklenmez.",
  },
  uk: {
    helloBtn: "👋 Привіт",
    fromWhereBtn: "🌍 Звідки ти?",
    hobbiesBtn: "🎉 Хобі?",
    topicBtn: "🎲 Тема",
    wyrBtn: "🃏 Що обереш?",
    partnerVolume: "🔊 Гучність співрозмовника",
    micTestLabel: "🎙️ Перевірка мікрофона",
    testMic: "Перевірити мікрофон",
    stopTest: "Зупинити перевірку",
    micBlocked: "Мікрофон заблоковано",
    installApp: "📲 Встановити застосунок YAP",
    statsLine: "🎙️ Дзвінків: {calls} · хвилин розмови: {mins} · країн зустріто: {countries}",
    tip1: "Порада: обери інтереси, щоб зустрічати людей із тими самими вподобаннями.",
    tip2: "Порада: субтитри перекладають співрозмовника наживо — натисни CC під час дзвінка.",
    tip3: "Порада: чат перекладається автоматично, якщо мови різні.",
    tip4: "Порада: поговори 1 хвилину, щоб додати людину в друзі.",
    tip5: "Порада: 🎲 Тема розрядить тишу.",
    ccHint: "🎙 Субтитри увімкнено — переклад з'явиться тут",
 privacyP4: "Автопереклад і живі субтитри — необов'язкові помічники: текст чату й субтитрів може надсилатися до служби перекладу, а твій браузер може використовувати вбудоване розпізнавання мовлення для створення субтитрів. Вимкни субтитри будь-коли кнопкою CC. Ми не зберігаємо розшифровки.",
    consent: "Натискаючи «Почати», ти підтверджуєш, що тобі 18+, і погоджуєшся з", terms: "Умовами", and: "та", privacy: "Політикою конфіденційності",
    online: "онлайн",
    eyebrow: "Двоє незнайомців. Один голос. Без особистості.",
    title: "ПОГОВОРИ З<br />НЕЗНАЙОМЦЕМ.",
    sub: "Відкрий сайт. Знайди незнайомця. Почни говорити.<br />Без акаунта. Без профілю. Без запису.",
    heroTrust: 'Без камери. Без завантажень. Лише твій голос.',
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
    faq1a: "Так. Базові дзвінки безкоштовні й ніколи не потребуватимуть токенів.",
    faq2q: "Потрібен акаунт?",
    faq2a: "Ні. Без реєстрації, пошти, телефону та профілю. Відкрий сайт і говори.",
    faq3q: "Дзвінки записуються?",
    faq3a: "Ні. Без запису, чат не зберігається, історії немає.",
    faq4q: "Що бачить співрозмовник?",
    faq4a: "Лише прапор, мову та обрані інтереси — ніколи ім’я чи точне місце.",
    faq5q: "З ким мене з’єднають?",
    faq5a: "З випадковим незнайомцем онлайн. Спочатку мова й регіон, потім ширше.",
    faq6q: "Якщо хтось грубий?",
    faq6a: "Натисни Пропустити або Завершити, або поскаржся. YAP лише для дорослих (18+).",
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
    micError: "Щоб говорити, потрібен доступ до мікрофона. Дозволь його і спробуй ще раз.",
    rateLimited: "Трохи повільніше — спробуй ще раз за хвилину.",
    cooldown: "Тебе тимчасово поставили на паузу після кількох скарг. Спробуй пізніше.",
    disconnected: "З’єднання втрачено. Спробуй ще раз.",
    reported: "Дякуємо за скаргу. Цей дзвінок завершено.",
    hiccup: "Збій з’єднання — спробуй «Пропустити», якщо не чуєш співрозмовника.",
    footerTag: "YAP · будь добрим до людини на іншому кінці.",
    footerAbout: "YAP — безкоштовний анонімний голосовий чат зі справжніми незнайомцями. Без акаунта, без профілю, без запису. Просто говори.",
    shareYAP: "Поділитися YAP", aboutLink: "About YAP",
    termsOfUse: "Умови використання",
    pickNote: "Ми спробуємо з’єднати тебе з незнайомцями, яким подобається те саме, що й тобі. Обери до п’яти.",
    dark: "🌙 Темна",
    light: "☀️ Світла",
    soundOn: "🔔 Увімк.",
    soundOff: "🔕 Вимк.",
    yourCode: "Твій код:",
    copy: "Копіювати",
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
    addFriend: "＋ Додати в друзі",
    friendAdded: "✓ Друга додано",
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
    feedbackNote: "Пропозиції, скарги або помилки — анонімно, без входу. Не вказуйте особисті дані.",
    fbSuggestion: "💡 Пропозиція",
    fbComplaint: "😤 Скарга",
    fbBug: "🐞 Помилка",
    fbReport: "🚨 Порушення",
    feedbackPlaceholder: "Напишіть тут…",
    feedbackWriteFirst: "Спочатку щось напишіть.",
    feedbackSending: "Надсилання…",
    feedbackSent: "✅ Надіслано, дякуємо!",
    feedbackFailed: "⚠️ Поки не вдалося надіслати, спробуйте пізніше.",
    privacyP5: "Відгук необов'язковий. Якщо ви надішлете його, повідомлення надійде команді YAP через Telegram або тимчасово зберігатиметься на сервері YAP, доки ми його не прочитаємо й не видалимо (воно також завершується автоматично). Не вказуйте особисті дані; вміст дзвінків і чату не додається.",
  },
  ur: {
    helloBtn: "👋 السلام علیکم",
    fromWhereBtn: "🌍 آپ کہاں سے ہیں؟",
    hobbiesBtn: "🎉 آپ کے مشاغل کیا ہیں؟",
    topicBtn: "🎲 موضوع",
    wyrBtn: "🃏 آپ کیا پسند کریں گے؟",
    partnerVolume: "🔊 ساتھی کی آواز",
    micTestLabel: "🎙️ مائیکروفون ٹیسٹ",
    testMic: "مائیک آزمائیں",
    stopTest: "ٹیسٹ روکیں",
    micBlocked: "مائیک بلاک ہے",
    installApp: "📲 YAP ایپ انسٹال کریں",
    statsLine: "🎙️ {calls} کالز · {mins} منٹ گفتگو · {countries} ممالک سے ملاقات",
    tip1: "مشورہ: دلچسپیاں منتخب کریں تاکہ ایک جیسی پسند والے لوگوں سے مل سکیں۔",
    tip2: "مشورہ: کیپشن آپ کے ساتھی کا براہ راست ترجمہ کرتے ہیں — کال میں CC دبائیں۔",
    tip3: "مشورہ: زبانیں مختلف ہوں تو چیٹ خودکار ترجمہ ہو جاتی ہے۔",
    tip4: "مشورہ: کسی کو دوست بنانے کے لیے 1 منٹ بات کریں۔",
    tip5: "مشورہ: خاموشی ہو جائے تو 🎲 موضوع سے بات شروع کریں۔",
    ccHint: "🎙 لائیو کیپشن آن ہیں — ترجمہ یہاں نظر آئے گا",
 privacyP4: "خودکار ترجمہ اور لائیو کیپشن اختیاری سہولتیں ہیں: چیٹ اور کیپشن کا متن ترجمہ سروس کو بھیجا جا سکتا ہے، اور آپ کا براؤزر کیپشن بنانے کے لیے اپنی بلٹ ان تقریر شناخت استعمال کر سکتا ہے۔ CC بٹن سے کسی بھی وقت کیپشن بند کریں۔ ہم ٹرانسکرپٹ محفوظ نہیں کرتے۔",
    consent: "شروع دبا کر تم تصدیق کرتے ہو کہ تم 18+ ہو اور ہماری", terms: "شرائط", and: "اور", privacy: "رازداری پالیسی سے متفق ہو",
    online: "آن لائن",
    eyebrow: "دو اجنبی۔ ایک آواز۔ کوئی شناخت نہیں۔",
    title: "کسی اجنبی سے<br />بات کرو۔",
    sub: "سائٹ کھولو۔ اجنبی تلاش کرو۔ بات شروع کرو۔<br />کوئی اکاؤنٹ نہیں۔ کوئی پروفائل نہیں۔ کوئی ریکارڈنگ نہیں۔",
    heroTrust: 'کوئی کیمرہ نہیں۔ کوئی ڈاؤن لوڈ نہیں۔ صرف آپ کی آواز۔',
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
    faq1a: "ہاں۔ بنیادی کالیں مفت ہیں اور کبھی ٹوکن نہیں چاہیے۔",
    faq2q: "اکاؤنٹ چاہیے؟",
    faq2a: "نہیں۔ رجسٹریشن، ای میل، فون یا پروفائل نہیں۔ سائٹ کھولو اور بات کرو۔",
    faq3q: "کالیں ریکارڈ ہوتی ہیں؟",
    faq3a: "نہیں۔ ریکارڈنگ نہیں، چیٹ محفوظ نہیں، تاریخ نہیں۔",
    faq4q: "دوسرا شخص کیا دیکھتا ہے؟",
    faq4a: "صرف تمہارا جھنڈا، زبان اور چنی دلچسپیاں — نام یا درست مقام کبھی نہیں۔",
    faq5q: "مجھے کس سے جوڑا جائے گا؟",
    faq5a: "آن لائن کسی بے ترتیب اجنبی سے۔ پہلے زبان اور علاقہ، پھر تلاش بڑھاتے ہیں۔",
    faq6q: "کوئی بدتمیز ہو تو؟",
    faq6a: "چھوڑو یا ختم کرو دباؤ، یا رپورٹ کرو۔ YAP صرف بالغوں (18+) کے لیے ہے۔",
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
    micError: "بات کرنے کے لیے مائیکروفون کی اجازت چاہیے۔ براہ کرم اجازت دو اور دوبارہ کوشش کرو۔",
    rateLimited: "تھوڑا آہستہ — ایک منٹ بعد دوبارہ کوشش کرو۔",
    cooldown: "متعدد رپورٹوں کے بعد تمہیں عارضی طور پر روکا گیا ہے۔ براہ کرم بعد میں دوبارہ کوشش کرو۔",
    disconnected: "کنکشن ختم ہو گیا۔ براہ کرم دوبارہ کوشش کرو۔",
    reported: "رپورٹ کرنے کا شکریہ۔ وہ کال ختم ہو گئی ہے۔",
    hiccup: "کنکشن میں رکاوٹ آ گئی ہے — اگر ان کی آواز نہ آئے تو چھوڑو آزماؤ۔",
    footerTag: "YAP · دوسری طرف موجود شخص سے اچھے سے پیش آؤ۔",
    footerAbout: "YAP اصل اجنبیوں کے ساتھ مفت گمنام آواز چیٹ ہے۔ کوئی اکاؤنٹ نہیں، کوئی پروفائل نہیں، کوئی ریکارڈنگ نہیں۔ بس بات کرو۔",
    shareYAP: "YAP شیئر کرو", aboutLink: "About YAP",
    termsOfUse: "استعمال کی شرائط",
    pickNote: "ہم تمہیں ایسے اجنبیوں سے جوڑنے کی کوشش کریں گے جنہیں وہی چیزیں پسند ہیں۔ پانچ تک چنو۔",
    dark: "🌙 گہرا",
    light: "☀️ روشن",
    soundOn: "🔔 آن",
    soundOff: "🔕 آف",
    yourCode: "تمہارا کوڈ:",
    copy: "کاپی",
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
    addFriend: "＋ دوست کے طور پر شامل کرو",
    friendAdded: "✓ دوست شامل ہو گیا",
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
    feedbackNote: "تجویز، شکایت یا بگ رپورٹ — گمنام، لاگ ان نہیں۔ ذاتی معلومات نہ لکھیں۔",
    fbSuggestion: "💡 تجویز",
    fbComplaint: "😤 شکایت",
    fbBug: "🐞 بگ",
    fbReport: "🚨 رپورٹ",
    feedbackPlaceholder: "یہاں لکھیں…",
    feedbackWriteFirst: "پہلے کچھ لکھیں۔",
    feedbackSending: "بھیجا جا رہا ہے…",
    feedbackSent: "✅ بھیج دیا، شکریہ!",
    feedbackFailed: "⚠️ ابھی نہیں بھیجا جا سکا، بعد میں دوبارہ کوشش کریں۔",
    privacyP5: "رائے اختیاری ہے۔ بھیجنے پر آپ کا پیغام Telegram کے ذریعے YAP ٹیم تک پہنچتا ہے یا ہمارے پڑھ کر حذف کرنے تک YAP سرور پر عارضی طور پر رکھا جاتا ہے (یہ خودکار طور پر ختم بھی ہو جاتا ہے)۔ ذاتی معلومات نہ لکھیں؛ کال یا چیٹ کا مواد شامل نہیں کیا جاتا۔",
  },
};

function uiLang() {
  const lang = $('prefLanguage').value;
  return I18N[lang] ? lang : 'en';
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

function applyI18n() {
  document.documentElement.lang = uiLang();
  document.documentElement.dir = ['ar', 'fa', 'ur'].includes(uiLang()) ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  [...$('prefRegion').options].forEach((opt) => {
    opt.textContent = t('regions')[opt.value] || opt.value;
  });
  populateCountries();
  document.querySelectorAll('#interestChips .chip, #interestChipsHome .chip').forEach((c) => {
    const label = t('interests')[c.dataset.value];
    if (label) c.textContent = label;
  });
  try { renderFriends(); } catch (_) { /* friends UI not built yet */ }
  try { updateInterestsEntry(); } catch (_) { /* entry not built yet */ }
  try { renderStats(); } catch (_) { /* stats not built yet */ }
  updateMuteUI();
  if (state === 'in-call') $('callHint').textContent = t('hint');
  renderChatEmpty();
}

const store = {
  get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (_) {} },
};
function savePrefs() {
  try { localStorage.setItem('yap-prefs', JSON.stringify(prefs())); } catch (_) { /* private mode */ }
}
function loadPrefs() {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem('yap-prefs')); } catch (_) { /* ignore */ }
  const browserLang = (navigator.language || 'en').slice(0, 2);
  const browserCountry = (navigator.language || '').split('-')[1];
  $('prefLanguage').value =
    (saved && LANGUAGE_NAMES[saved.language] && saved.language) ||
    (LANGUAGE_NAMES[browserLang] ? browserLang : 'en');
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
  document.body.dataset.screen = name;
  Object.entries(screens).forEach(([key, el]) => el.classList.toggle('active', key === name));
}
function setError(msg) { $('homeError').textContent = msg || ''; }

async function loadConfig() {
  try {
    const res = await fetch('/config.json');
    if (res.ok) rtcConfig = await res.json();
  } catch (_) { /* fall back to default STUN */ }
}

function updateFindingScope() {
  const elapsed = (Date.now() - findingSince) / 1000;
  const lang = LANGUAGE_NAMES[prefs().language] || prefs().language;
  const region = t('regions')[prefs().region];
  let text;
  if (elapsed > 18) text = t('scopeAny');
  else if (elapsed > 8 || prefs().region === 'global') text = t('scopeGlobal').replace('{lang}', lang);
  else text = t('scopeStrict').replace('{lang}', lang).replace('{region}', region);
  $('findingScope').textContent = text;
  const line=$('findingScopeLine'); if(line) line.textContent=text;
}
function startFinding() {
  state = 'finding';
  findingSince = Date.now();
  show('finding');
  updateFindingScope();
  clearInterval(findingInterval);
  findingInterval = setInterval(updateFindingScope, 1000);
}
function stopFinding() { clearInterval(findingInterval); }

let partnerLangCode = null;
function showPartner(partner) {
  partnerLangCode = (partner && partner.language) || null; window._partnerMeta = partner ? { country: partner.country, language: partner.language } : {};
  const country = partner && partner.country;
  const language = partner && partner.language;
  $('partnerFlag').textContent = flagEmoji(country);
  $('partnerCountry').textContent = country ? countryName(country) : t('stranger');
  $('partnerLanguage').textContent = language ? (LANGUAGE_NAMES[language] || language) : '';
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
  const empty = box.querySelector('.chat-empty');
  if (empty) empty.remove();
  const div = document.createElement('div');
  div.className = 'bubble ' + (mine ? 'mine' : 'theirs');
  div.textContent = text;
  if (original) {
    const small = document.createElement('div');
    small.className = 'bubble-original';
    small.textContent = original;
    div.appendChild(small);
  }
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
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
  socket.emit('chat', { text });
  addChatBubble(text, true);
  input.value = '';
  input.focus();
}

// ---------------------------------------------------------------------------
// Socket + WebRTC
// ---------------------------------------------------------------------------
function statsEvent(type){ try{ fetch('/stats/event',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type,country:prefs().country}),keepalive:true}).catch(()=>{}); }catch(_){} }
function joinQueue() { socket.emit('join_queue', prefs()); }

function connectSocket() {
  socket = io({ transports: ['websocket', 'polling'] });

  socket.on('online_count', (n) => { $('onlineCount').textContent = n; });
  socket.on('connect', () => socket.emit('register_code', { code: myFriendCode() }));
  socket.on('partner_code', ({ code }) => { partnerCode = code; });
  socket.on('friend_invite', ({ from }) => {
    if (state === 'in-call' || state === 'connecting') { socket.emit('friend_decline'); return; }
    document.getElementById('inviteText').textContent = t('inviteCalling').replace('{code}', from);
    document.getElementById('inviteBox').hidden = false;
  });
  socket.on('friend_offline', () => { alert(t('friendOffline')); show('home'); });
  socket.on('friend_busy', () => { alert(t('friendBusy')); show('home'); });
  socket.on('friend_declined', () => { alert(t('friendDeclined')); show('home'); });
  let captionSeq = 0;
  socket.on('caption', async ({ text }) => {
    if (!ccOn || typeof text !== 'string') return;
    const seq = ++captionSeq;
    const mine = $('prefLanguage').value;
    if (partnerLangCode && partnerLangCode !== mine) {
      const translated = await translateText(text, partnerLangCode, mine);
      if (seq === captionSeq) showCaption(translated || text, text);
    } else showCaption(text);
  });
  socket.on('typing', () => {
    const note = document.getElementById('typingNote');
    if (!note) return; note.hidden = false;
    clearTimeout(note._t); note._t = setTimeout(() => { note.hidden = true; }, 2600);
  });
  socket.on('reaction', ({ emoji }) => floatReaction(emoji));

  socket.on('waiting', () => {
    if (state === 'finding' || state === 'connecting') show('finding');
  });

  socket.on('matched', async ({ initiator, partner }) => {
    stopFinding();
    state = 'connecting';
    clearTimeout(window._connectTimer);
    window._connectTimer = setTimeout(() => {
      if (state === 'connecting') { closePeerConnection(); startFinding(); socket.emit('skip'); }
    }, 25000);
    clearChat();
    showPartner(partner);
    show('call');
    $('callHint').textContent = t('connecting');
    await startPeerConnection(initiator);
    startCaptions();
  });

  let chatChain = Promise.resolve();
  socket.on('chat', ({ text }) => { chatChain = chatChain.then(() => handleChat(text)).catch(() => {}); });
  async function handleChat(text) {
    if (typeof text !== 'string') return;
    const clean = maskProfanity(text.slice(0, 500));
    const mine = $('prefLanguage').value;
    if (partnerLangCode && partnerLangCode !== mine) {
      try {
        const translated = await translateText(clean, partnerLangCode, mine);
        if (translated && translated.trim().toLowerCase() !== clean.trim().toLowerCase()) {
          addChatBubble(translated, false, clean);
          return;
        }
      } catch {}
    }
    addChatBubble(clean, false);
  }

  socket.on('signal', async (data) => {
    if (!pc) return;
    try {
      if (data.type === 'offer') {
        await pc.setRemoteDescription(data.sdp);
        await flushIce();
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit('signal', { type: 'answer', sdp: pc.localDescription });
      } else if (data.type === 'answer') {
        await pc.setRemoteDescription(data.sdp);
        await flushIce();
      } else if (data.type === 'ice' && data.candidate) {
        if (pc.remoteDescription) await pc.addIceCandidate(data.candidate);
        else pendingIce.push(data.candidate);
      }
    } catch (err) {
      console.error('signaling error', err);
    }
  });

  socket.on('partner_left', () => {
    closePeerConnection();
    if (state === 'finding' && localStream) { joinQueue(); return; }
    if (state === 'in-call' || state === 'connecting') {
      $('endedDuration').textContent = $('callTimer').textContent;
      $('endedCountry').textContent = $('partnerCountry').textContent;
      $('endedLanguage').textContent = $('partnerLanguage').textContent || '—';
      $('endedTitle').textContent = LEFT_TITLE[document.getElementById('prefLanguage')?.value] || LEFT_TITLE.en;
      $('endedSub').textContent = LEFT_SUB[document.getElementById('prefLanguage')?.value] || LEFT_SUB.en;
      resetRate();
      state = 'idle'; stopFinding(); clearChat(); stopMic();
      show('ended');
      try { navigator.vibrate && navigator.vibrate(60); } catch (_) {}
    }
  });

  socket.on('rate_limited', () => goHome(t('rateLimited')));
  socket.on('cooldown', () => goHome(t('cooldown')));
  socket.on('disconnect', () => {
    if (state !== 'idle') goHome(t('disconnected'));
  });
}

async function flushIce() {
  for (const candidate of pendingIce) {
    try { await pc.addIceCandidate(candidate); } catch (_) { /* stale candidate */ }
  }
  pendingIce = [];
}

let isInitiator=false;
async function startPeerConnection(initiator) {
  isInitiator=initiator;
  closePeerConnection();
  pendingIce = [];
  pc = new RTCPeerConnection(rtcConfig);
  localStream.getTracks().forEach((track) => pc.addTrack(track, localStream));

  pc.onicecandidate = (event) => {
    if (event.candidate) socket.emit('signal', { type: 'ice', candidate: event.candidate });
  };
  pc.ontrack = (event) => {
    const [remoteStream] = event.streams;
    $('remoteAudio').srcObject = remoteStream;
    $('remoteAudio').play().catch(() => {});
    watchLevels(remoteStream);
    onConnected();
  };
  pc.onconnectionstatechange = () => {
    if (!pc) return;
    if (pc.connectionState === 'connected') onConnected();
    if (['failed', 'disconnected', 'closed'].includes(pc.connectionState) && state === 'in-call') {
      $('callHint').textContent = t('hiccup');
      if (pc.connectionState === 'failed' && isInitiator) {
        pc.createOffer({ iceRestart: true }).then(async (offer) => {
          await pc.setLocalDescription(offer);
          socket.emit('signal', { type: 'offer', sdp: pc.localDescription });
        }).catch(() => {});
      }
    }
  };

  if (initiator) {
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    socket.emit('signal', { type: 'offer', sdp: pc.localDescription });
  }
}

function onConnected() {
  if (state === 'in-call') return;
  clearTimeout(window._connectTimer);
  state = 'in-call';
  if(typeof keepAwake==='function')keepAwake(true);
  playConnectSound();
  partnerCode = null; callSeconds = 0; codeShared = false; statsRecorded=false;
  $('callHint').textContent = t('hint');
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
function watchLevels(remoteStream) {
  const token = ++levelToken;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    const source = audioCtx.createMediaStreamSource(remoteStream);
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
  if(typeof recordStats==='function')recordStats();
  if (pc) { pc.close(); pc = null; } if (typeof stopCaptions === 'function') stopCaptions(); if(typeof keepAwake==='function')keepAwake(false);
  pendingIce = [];
  $('remoteAudio').srcObject = null;
  clearInterval(timerInterval);
  $('callTimer').textContent = '00:00';
  if (levelRaf) cancelAnimationFrame(levelRaf);
  analyser = null;
  $('voiceOrb').classList.remove('speaking');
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
  try {
    localStream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      video: false,
    });
  } catch (_) {
    setError(t('micError'));
    return;
  }
  startFinding();
  joinQueue();
}

function updateMuteUI() {
  $('btnMute').setAttribute('aria-pressed', String(muted));
  $('muteLabel').textContent = muted ? t('unmute') : t('mute');
  $('muteIcon').classList.toggle('muted', muted);
}


// --- Overlay history: tombol kembali HP menutup drawer/modal, bukan keluar
// situs. Buka overlay = pushState satu entri; back = popstate menutup yang
// paling atas; tutup lewat UI mengonsumsi entri itu (history.back teredam).
const overlayStack = [];
let overlaySuppressPop = false;
let overlayTransfer = false;
function openOverlay(el) {
  if (!el || !el.hidden) return;
  el.hidden = false;
  try {
    if (overlayTransfer) {
      overlayTransfer = false;
      if (overlayStack.length) overlayStack[overlayStack.length - 1] = el.id;
      else overlayStack.push(el.id);
      history.replaceState({ yapOverlay: el.id }, '');
      return;
    }
    overlayStack.push(el.id);
    history.pushState({ yapOverlay: el.id }, '');
  } catch (_) {}
}
function closeOverlay(el) {
  if (!el || el.hidden) return;
  el.hidden = true;
  const i = overlayStack.lastIndexOf(el.id);
  if (i < 0) return;
  const wasTop = i === overlayStack.length - 1;
  overlayStack.splice(i, 1);
  if (wasTop) {
    try { overlaySuppressPop = true; history.back(); } catch (_) { overlaySuppressPop = false; }
  }
}
function closeAllOverlays() {
  closeAllOverlays();
  const depth = overlayStack.length;
  overlayStack.length = 0;
  if (depth) {
    try { overlaySuppressPop = true; history.go(-depth); } catch (_) { overlaySuppressPop = false; }
  }
}
window.addEventListener('popstate', () => {
  if (overlaySuppressPop) { overlaySuppressPop = false; return; }
  const topId = overlayStack.pop();
  if (topId) { const el = document.getElementById(topId); if (el) el.hidden = true; }
});

// --- UI wiring -------------------------------------------------------------
loadPrefs();
applyI18n();

['prefLanguage', 'prefRegion', 'prefCountry'].forEach((id) => {
  $(id).addEventListener('change', () => { savePrefs(); applyI18n(); });
});
function updatePrefSummary() {
  const lang = $('prefLanguage').selectedOptions[0]?.textContent || '';
  const region = $('prefRegion').selectedOptions[0]?.textContent || '';
  updateInterestsEntry();
}
['prefLanguage', 'prefRegion', 'prefCountry'].forEach((id) =>
  $(id).addEventListener('change', updatePrefSummary));
updatePrefSummary();
$('btnSettings').addEventListener('click', () => { openOverlay($('settingsModal')); });
$('prefSummary').addEventListener('click', () => { openOverlay($('interestsModal')); });
$('btnStart').addEventListener('click', startTalking);
$('btnCancel').addEventListener('click', () => { socket.emit('leave_queue'); socket.emit('cancel_invite'); goHome(''); });
$('btnMute').addEventListener('click', () => {
  if (!localStream) return;
  muted = !muted;
  localStream.getAudioTracks().forEach((track) => { track.enabled = !muted; });
  updateMuteUI();
});
$('btnSkip').addEventListener('click', () => {
  closePeerConnection();
  clearChat();
  startFinding();
  socket.emit('skip');
});
$('btnEnd').addEventListener('click', () => {
  socket.emit('end_call');
  $('endedTitle').textContent = t('endedTitle');
  $('endedSub').textContent = t('endedSub');
  $('endedDuration').textContent = $('callTimer').textContent;
  $('endedCountry').textContent = $('partnerCountry').textContent;
  $('endedLanguage').textContent = $('partnerLanguage').textContent || '—';
  state = 'idle'; stopFinding(); closePeerConnection(); clearChat(); stopMic();
  show('ended');
});
$('btnAgain').addEventListener('click', startTalking);
$('btnHome').addEventListener('click', () => goHome(''));
$('btnReport').addEventListener('click', () => { openOverlay($('reportModal')); });
$('reportCancel').addEventListener('click', () => { closeOverlay($('reportModal')); });
document.querySelectorAll('.report-reasons button').forEach((btn) => {
  btn.addEventListener('click', () => {
    closeOverlay($('reportModal'));
    socket.emit('report', { reason: btn.dataset.reason });
    goHome(t('reported'));
  });
});
$('btnSendChat').addEventListener('click', sendChat);
$('chatInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { e.preventDefault(); sendChat(); }
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  document.querySelectorAll('.modal-backdrop:not([hidden])').forEach((m) => { m.hidden = true; });
});
document.querySelectorAll('[data-open]').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    openOverlay($(btn.dataset.open + 'Modal'));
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
window.addEventListener('beforeunload', () => { if (socket) socket.disconnect(); });

loadConfig().then(connectSocket);

// --- Skeleton loading + stagger reveal (shadcn skeleton/accordion language) ---
window.addEventListener('load', () => {
  setTimeout(() => document.getElementById('skeleton')?.classList.add('done'), 650);
});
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
let leftToastTimer = null;
const LEFT_TEXT = {
  en: 'Stranger left. Finding someone new…',
  id: 'Orang asing pergi. Mencari yang baru…',
  ja: '相手が退出しました。新しい相手を探しています…',
  ko: '상대방이 나갔어요. 새로운 사람을 찾는 중…',
};
function showLeftToast() {
  const toast = document.getElementById('leftToast');
  if (!toast) return;
  document.getElementById('leftToastText').textContent =
    LEFT_TEXT[document.getElementById('prefLanguage')?.value] || LEFT_TEXT.en;
  toast.hidden = false;
  requestAnimationFrame(() => toast.classList.add('show'));
  clearTimeout(leftToastTimer);
  leftToastTimer = setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => { toast.hidden = true; }, 400);
  }, 3200);
  try { navigator.vibrate && navigator.vibrate(60); } catch (_) {}
}


const LEFT_TITLE = { en: 'Stranger left the call.', id: 'Orang asing keluar dari panggilan.',
  ja: '相手が通話を退出しました。', ko: '상대방이 통화를 나갔어요.' };
const LEFT_SUB = { en: 'No hard feelings. Someone new is one tap away.',
  id: 'Tidak apa-apa. Orang baru tinggal satu ketukan.',
  ja: '大丈夫。次の相手はワンタップです。', ko: '괜찮아요. 다음 사람은 한 번의 탭으로 만나요.' };
function resetRate() {
  document.getElementById('rateThanks').hidden = true;
  document.querySelectorAll('.rate-btn').forEach((b) => b.classList.remove('picked'));
}
document.querySelectorAll('.rate-btn').forEach((b) => b.addEventListener('click', () => {
  document.querySelectorAll('.rate-btn').forEach((x) => x.classList.remove('picked'));
  b.classList.add('picked');
  document.getElementById('rateThanks').hidden = false;
}));


// --- Interests, typing, reactions, share -----------------------------------
const INTEREST_LIST = [['music','🎵 Music'],['gaming','🎮 Gaming'],['movies','🎬 Movies'],
  ['sports','⚽ Sports'],['tech','💻 Tech'],['travel','✈️ Travel'],['food','🍜 Food'],
  ['books','📚 Books'],['crypto','🪙 Crypto'],['life','💬 Life']];
(function buildInterests() {
  const boxes = [document.getElementById('interestChips'), document.getElementById('interestChipsHome')].filter(Boolean);
  if (!boxes.length) return;
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem('yap-prefs'))?.interests || []; } catch (_) {}
  INTEREST_LIST.forEach(([value, label]) => boxes.forEach((box) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip' + (saved.includes(value) ? ' on' : '');
    b.dataset.value = value; b.textContent = label;
    b.addEventListener('click', () => {
      const on = !b.classList.contains('on');
      document.querySelectorAll(`#interestChips .chip[data-value="${value}"], #interestChipsHome .chip[data-value="${value}"]`)
        .forEach((x) => x.classList.toggle('on', on));
      savePrefs(); updateInterestsEntry();
    });
    box.appendChild(b);
  }));
})();
let typingSentAt = 0;
document.getElementById('chatInput')?.addEventListener('input', () => {
  const now = Date.now();
  if (socket && now - typingSentAt > 1800) { typingSentAt = now; socket.emit('typing'); }
});
document.querySelectorAll('#reactions button').forEach((b) =>
  b.addEventListener('click', () => { if (socket) socket.emit('reaction', { emoji: b.dataset.emoji }); floatReaction(b.dataset.emoji); }));
function floatReaction(emoji) {
  const el = document.createElement('div');
  el.className = 'float-reaction'; el.textContent = emoji;
  el.style.left = (42 + Math.random() * 16) + '%';
  document.getElementById('screen-call').appendChild(el);
  setTimeout(() => el.remove(), 2400);
}
document.getElementById('btnShare')?.addEventListener('click', async () => {
  const data = { title: 'YAP — Talk to a Stranger', text: 'Two strangers. One voice. No identity. Just talk.',
    url: 'https://globalyap.live' };
  try { if (navigator.share) await navigator.share(data);
    else { await navigator.clipboard.writeText(data.url); alert(t('linkCopied') + data.url); } } catch (_) {}
});

// --- Theme, sound, friends --------------------------------------------------
const yapSettings = {
  get theme() { return new URLSearchParams(location.search).get('theme') || store.get('yap-theme') || 'light'; },
  get sound() { return store.get('yap-sound') !== 'off'; },
};
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  store.set('yap-theme', theme);
  const tg = document.getElementById('btnThemeToggle');
  if (tg) tg.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
}
function applySound(on) {
  store.set('yap-sound', on ? 'on' : 'off');
  document.querySelectorAll('#soundChips .chip').forEach((c) =>
    c.classList.toggle('on', (c.dataset.sound === 'on') === on));
}
document.getElementById('btnThemeToggle')?.addEventListener('click', () =>
  applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));
document.querySelectorAll('#soundChips .chip').forEach((c) =>
  c.addEventListener('click', () => applySound(c.dataset.sound === 'on')));
applyTheme(yapSettings.theme); applySound(yapSettings.sound);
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
    });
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
    const raw = JSON.parse(store.get('yap-friends')) || [];
    return raw.map((f) => typeof f === 'string' ? { code: f } : f).filter((f) => f && f.code);
  } catch (_) { return []; }
}
function storeFriends(list) { store.set('yap-friends', JSON.stringify(list)); }
function saveFriend(code, meta, fromCall) {
  const list = friendList();
  if (!code || code === myFriendCode()) return;
  const found = list.find((f) => f.code === code);
  if (found) {
    Object.assign(found, meta || {});
    if (fromCall) { found.lastTalked = Date.now(); found.calls = (found.calls || 0) + 1; }
  } else {
    list.push(Object.assign({ code, addedAt: Date.now(), calls: fromCall ? 1 : 0 },
      fromCall ? { lastTalked: Date.now() } : {}, meta || {}));
  }
  storeFriends(list); renderFriends();
}
function renderFriends() {
  const list = friendList();
  const count = document.getElementById('friendsCount');
  if (count) count.textContent = list.length ? '(' + list.length + ')' : '';
  ['friendsList', 'friendsList2'].forEach((id) => {
    const box = document.getElementById(id); if (!box) return;
    box.innerHTML = '';
    if (!list.length) {
      const p = document.createElement('p'); p.className = 'prefs-note';
      p.textContent = t('noFriends'); box.appendChild(p); return;
    }
    list.forEach((f) => {
      const row = document.createElement('div'); row.className = 'friend-row';
      const info = document.createElement('span'); info.className = 'friend-info';
      const dot = document.createElement('i'); dot.className = 'presence-dot'; dot.dataset.code = f.code;
      const name = document.createElement('b');
      name.textContent = (f.country ? flagEmoji(f.country) + ' ' : '🧑 ') + (f.name || f.code);
      const sub = document.createElement('small');
      sub.textContent = [f.name ? f.code : '', f.language ? (LANGUAGE_NAMES[f.language] || f.language) : '',
        f.calls ? f.calls + '×' : ''].filter(Boolean).join(' · ');
      info.append(dot, name, sub);
      const call = document.createElement('button'); call.className = 'btn-send'; call.textContent = '📞 ' + t('callBtn');
      call.addEventListener('click', async () => {
        closeAllOverlays();
        try { await ensureMicAndSocket(); } catch (_) { show('home'); setError(t('micError')); return; }
        socket.emit('call_friend', { code: f.code, prefs: prefs() });
        state = 'finding'; findingSince = Date.now();
        show('finding');
        document.getElementById('findingScope').textContent = t('callingFriend');
      });
      const edit = document.createElement('button'); edit.className = 'link'; edit.textContent = '✏️';
      edit.title = 'Name';
      edit.addEventListener('click', () => {
        const name2 = prompt('Name for ' + f.code, f.name || '');
        if (name2 !== null) {
          const l = friendList(); const x = l.find((y) => y.code === f.code);
          if (x) { x.name = name2.trim().slice(0, 24); storeFriends(l); renderFriends(); }
        }
      });
      const del = document.createElement('button'); del.className = 'link'; del.textContent = t('remove');
      del.addEventListener('click', () => { storeFriends(friendList().filter((c) => c.code !== f.code)); renderFriends(); });
      row.append(info, call, edit, del); box.appendChild(row);
    });
  });
}
async function ensureMicAndSocket() {
  if (!localStream) {
    localStream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false });
  }
  if (!socket) connectSocket();
  socket.emit('register_code', { code: myFriendCode() });
}
document.getElementById('myCode').textContent = myFriendCode();
document.getElementById('copyCode')?.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(myFriendCode()); } catch (_) {}
});
document.getElementById('btnAddFriend')?.addEventListener('click', () => {
  const v = document.getElementById('friendCodeInput').value.trim().toUpperCase();
  if (/^YAP-[A-Z0-9]{4}$/.test(v)) { saveFriend(v); document.getElementById('friendCodeInput').value = ''; }
});
renderFriends();
// partner code sharing after 60s together
let partnerCode = null, callSeconds = 0, codeShared = false;
document.getElementById('btnAddPartner')?.addEventListener('click', () => {
  if (partnerCode) { saveFriend(partnerCode, window._partnerMeta, true); document.getElementById('btnAddPartner').textContent = t('friendAdded'); }
});


document.getElementById('inviteAccept')?.addEventListener('click', async () => {
  document.getElementById('inviteBox').hidden = true;
  try { await ensureMicAndSocket(); } catch (_) {
    if (socket) socket.emit('friend_decline');
    show('home'); setError(t('micError')); return;
  }
  socket.emit('friend_accept', { prefs: prefs() });
});
document.getElementById('inviteDecline')?.addEventListener('click', () => {
  document.getElementById('inviteBox').hidden = true;
  if (socket) socket.emit('friend_decline');
});
const _show = show;
show = function (name) {
  _show(name);
  if (name === 'ended') {
    const btn = document.getElementById('btnAddPartner');
    const eligible = partnerCode && callSeconds >= 60;
    btn.hidden = !eligible;
    btn.textContent = t('addFriend');
  }
};
if (location.hash === '#settings') openOverlay(document.getElementById('settingsModal'));
document.querySelectorAll('#settingsModal details.acc').forEach(d=>d.addEventListener('toggle',()=>{
  if(d.open)document.querySelectorAll('#settingsModal details.acc[open]').forEach(o=>{if(o!==d)o.open=false;});
}));
if (location.hash === '#settings-how') { openOverlay(document.getElementById('settingsModal'));
  const h=document.querySelector('#settingsModal details.acc:has(#howTitle)'); if(h){h.open=true;setTimeout(()=>h.scrollIntoView(),50);} }
if (location.hash === '#interests') openOverlay(document.getElementById('interestsModal'));


function updateInterestsEntry() {
  const picked = [...document.querySelectorAll('#interestChipsHome .chip.on')].map((c) => c.textContent);
  document.getElementById('prefSummary').textContent =
    picked.length ? '✨ ' + picked.join(' · ') : '✨ ' + t('pickTitle');
}
updateInterestsEntry();
const langParam = new URLSearchParams(location.search).get('lang');
if (langParam && LANGUAGE_NAMES[langParam]) {
  document.getElementById('prefLanguage').value = langParam;
  document.getElementById('prefLanguage').dispatchEvent(new Event('change'));
}
if (location.hash === '#finding') show('finding');
if (location.hash === '#call') show('call');
if (location.hash === '#ended') show('ended');


document.getElementById('btnAddPartnerCall')?.addEventListener('click', () => {
  if (partnerCode) {
    saveFriend(partnerCode, window._partnerMeta, true);
    const b = document.getElementById('btnAddPartnerCall');
    b.textContent = '✓ ' + t('friendAdded'); b.disabled = true;
  }
});

// --- Auto-translate + live captions -----------------------------------------
async function fetchTimeout(url, opts, ms) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms || 6000);
  try { return await fetch(url, { ...(opts || {}), signal: ctl.signal }); }
  finally { clearTimeout(t); }
}
async function translateText(text, from, to) {
  if (!from || !to || from === to) return text;
  try {
    const r = await fetchTimeout('https://translate.googleapis.com/translate_a/single?client=gtx&sl=' + from + '&tl=' + to + '&dt=t&q=' + encodeURIComponent(text));
    const j = await r.json();
    const out = j && j[0] && j[0].map((x) => x[0]).join('');
    if (out) return out;
  } catch {}
  try {
    const r = await fetchTimeout('/translate', { method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, from, to }) });
    const out = (await r.json()).translated;
    if (out) return out;
  } catch {}
  try {
    const r = await fetchTimeout('https://api.mymemory.translated.net/get?q=' +
      encodeURIComponent(text) + '&langpair=' + from + '|' + to);
    const j = await r.json();
    const out = j && j.responseData && j.responseData.translatedText;
    if (out && !/MYMEMORY WARNING|QUERY LENGTH LIMIT|SELECT TWO DISTINCT/i.test(out)) return out;
  } catch {}
  return null;
}

const BCP47 = { en:'en-US', id:'id-ID', ms:'ms-MY', ja:'ja-JP', ko:'ko-KR', zh:'zh-CN',
  ar:'ar-SA', bn:'bn-IN', nl:'nl-NL', tl:'fil-PH', fr:'fr-FR', de:'de-DE', hi:'hi-IN',
  it:'it-IT', fa:'fa-IR', pl:'pl-PL', pt:'pt-BR', ru:'ru-RU', es:'es-ES', sw:'sw-KE',
  th:'th-TH', tr:'tr-TR', uk:'uk-UA', ur:'ur-PK', vi:'vi-VN' };
let recognition = null, ccOn = store.get('yap-cc') !== 'off', recognitionDead = false;
function paintCC() {
  const b = document.getElementById('btnCC');
  b.classList.toggle('cc-off', !ccOn);
  b.setAttribute('aria-pressed', String(ccOn));
}
function showCaption(main, original) {
  const box = $('captionBox'); if (!box) return;
  box.hidden = false;
  $('captionText').textContent = main;
  $('captionOriginal').textContent = original && original !== main ? original : '';
  clearTimeout(box._t);
  box._t = setTimeout(() => { box.hidden = true; }, 6000);
}
function startCaptions() {
  if (!ccOn) return;
  showCaption(t('ccHint'));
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
      if (e.results[i].isFinal && !muted) socket.emit('caption', { text });
    }
  };
  let restartDelay = 300;
  recognition.onresult = ((orig) => (e) => { restartDelay = 300; orig(e); })(recognition.onresult);
  recognition.onend = () => {
    if (!recognitionDead && ccOn && (state === 'in-call' || state === 'connecting')) {
      const rec = recognition;
      setTimeout(() => { if (recognition === rec && ccOn) { try { rec.start(); } catch {} } }, restartDelay);
      restartDelay = Math.min(restartDelay * 2, 5000);
    }
  };
  recognition.onerror = (e) => {
    if (e && (e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'audio-capture')) recognitionDead = true;
  };
  try { recognition.start(); } catch {}
}
function stopCaptions(keepBox) {
  if (recognition) { recognition.onend = null; try { recognition.stop(); } catch {} recognition = null; }
  if (!keepBox) { const box = $('captionBox'); if (box) box.hidden = true; }
}
document.getElementById('btnCC').addEventListener('click', () => {
  ccOn = !ccOn;
  store.set('yap-cc', ccOn ? 'on' : 'off');
  paintCC();
  if (ccOn) startCaptions(); else stopCaptions();
});
paintCC();


// --- PWA + wake lock ---------------------------------------------------------
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(()=>{});
let wakeLock=null;
async function keepAwake(on){
  try{
    if(on && 'wakeLock' in navigator) wakeLock=await navigator.wakeLock.request('screen');
    else if(wakeLock){await wakeLock.release();wakeLock=null;}
  }catch{}
}
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='visible'&&(state==='in-call'||state==='connecting'))keepAwake(true);
});


// --- Icebreakers, topics, shortcuts, profanity mask --------------------------
const TOPICS=['If you could live anywhere, where?','What song is stuck in your head?','Best food from your country?','What did you want to be as a kid?','Cats or dogs?','What is your dream trip?','Tell me something funny that happened this week','What movie can you watch forever?','Morning person or night owl?','If money did not matter, what would you do?','What is the weirdest food you tried?','Your favorite word in your language?'];
async function sendPhrase(text){
  if(state!=='in-call'&&state!=='connecting')return;
  let out=text;
  const mine=$('prefLanguage').value;
  if(partnerLangCode&&partnerLangCode!==mine){
    const tr=await translateText(text,'en',partnerLangCode);
    if(tr)out=tr;
  }
  socket.emit('chat',{text:out});
  addChatBubble(out,true);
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
  if(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'||e.target.tagName==='SELECT')return;
  if(state!=='in-call'&&state!=='connecting')return;
  const k=e.key.toLowerCase();
  if(k==='m')document.getElementById('btnMute').click();
  else if(k==='s')document.getElementById('btnSkip').click();
  else if(k==='escape')document.getElementById('btnEnd').click();
});


// --- Local stats + finding tips (browser only, never sent anywhere) ----------
let statsRecorded=false;
function recordStats(){
  if(statsRecorded||typeof callSeconds!=='number'||callSeconds<5)return;
  statsRecorded=true;
  try{
    const s=JSON.parse(localStorage.getItem('yap-stats')||'{"calls":0,"seconds":0,"countries":[]}');
    s.calls++; s.seconds+=callSeconds;
    const c=$('partnerCountry').textContent.trim();
    if(c&&!s.countries.includes(c))s.countries.push(c);
    localStorage.setItem('yap-stats',JSON.stringify(s));
    renderStats();
  }catch{}
}
function renderStats(){
  try{
    const s=JSON.parse(localStorage.getItem('yap-stats')||'null');
    const el=$('myStats'); if(!el||!s||!s.calls)return;
    const mins=Math.round(s.seconds/60);
    const labels=t('statsLine').split('·').map(x=>x.replace(/\{\w+\}/g,'').replace(/[^\p{L}\p{N} ]/gu,'').trim());
    el.textContent='';
    [s.calls,mins,s.countries.length].forEach((n,i)=>{const sp=document.createElement('span');const b=document.createElement('b');b.textContent=n;const sm=document.createElement('small');sm.textContent=labels[i]||'';sp.append(b,sm);el.appendChild(sp);});
    el.hidden=false;
  }catch{}
}
renderStats();
setInterval(()=>{
  const el=$('findingTip');
  if(el&&document.body.dataset.screen==='finding'){
    const tips=[t('tip1'),t('tip2'),t('tip3'),t('tip4'),t('tip5')];
    el.textContent=tips[Math.floor(Date.now()/4000)%tips.length];
  }
},1000);


// --- Volume + mic test --------------------------------------------------------
const volSlider=document.getElementById('volumeSlider');
volSlider.value=store.get('yap-volume')||100;
function applyVolume(){const a=$('remoteAudio');if(a)a.volume=volSlider.value/100;}
volSlider.addEventListener('input',()=>{store.set('yap-volume',volSlider.value);applyVolume();});
applyVolume();
let micTestStream=null,micTestRAF=null;
document.getElementById('btnMicTest').addEventListener('click',async(e)=>{
  const btn=e.currentTarget;
  if(micTestStream){
    micTestStream.getTracks().forEach(tr=>tr.stop());micTestStream=null;
    cancelAnimationFrame(micTestRAF);$('micLevel').style.width='0%';btn.textContent=t('testMic');return;
  }
  try{
    micTestStream=await navigator.mediaDevices.getUserMedia({audio:true});
    btn.textContent=t('stopTest');
    const ctx=new (window.AudioContext||window.webkitAudioContext)();
    const an=ctx.createAnalyser();an.fftSize=256;
    ctx.createMediaStreamSource(micTestStream).connect(an);
    const data=new Uint8Array(an.frequencyBinCount);
    (function loop(){
      if(!micTestStream)return;
      an.getByteFrequencyData(data);
      const avg=data.reduce((a,b)=>a+b,0)/data.length;
      $('micLevel').style.width=Math.min(100,avg*2.2)+'%';
      micTestRAF=requestAnimationFrame(loop);
    })();
  }catch{btn.textContent=t('micBlocked');}
});


// --- Games + install prompt ---------------------------------------------------
const WYR=['Would you rather fly or be invisible?','Would you rather live at the beach or in the mountains?','Would you rather always whisper or always shout?','Would you rather travel to the past or the future?','Would you rather have unlimited money or unlimited time?','Would you rather speak every language or play every instrument?','Would you rather never use a phone again or never watch TV again?','Would you rather be famous or be rich but unknown?'];
document.getElementById('btnGame').addEventListener('click',()=>{
  sendPhrase('🃏 '+WYR[Math.floor(Math.random()*WYR.length)]);
});
let deferredInstall=null;
addEventListener('beforeinstallprompt',(e)=>{
  e.preventDefault();deferredInstall=e;
  const b=document.createElement('button');
  b.className='install-btn';b.textContent=t('installApp');
  b.addEventListener('click',async()=>{b.remove();deferredInstall.prompt();});
  document.querySelector('.consent').after(b);
});


// --- Friend presence ----------------------------------------------------------
function checkPresence(){
  if(!socket||!socket.connected)return;
  const open=!document.getElementById('settingsModal').hidden||!document.getElementById('friendsModal').hidden;
  if(!open)return;
  const codes=friendList().map(f=>f.code); if(codes.length)socket.emit('check_friends',{codes});
}
setInterval(checkPresence,4000);
function hookPresence(){
  if(!socket||socket._presenceHooked)return; socket._presenceHooked=true;
  socket.on('friends_online',({online})=>{
    document.querySelectorAll('.presence-dot').forEach(d=>{
      d.classList.toggle('online',online.includes(d.dataset.code));
    });
  });
}
setInterval(hookPresence,1500);


// --- Connection quality indicator ---------------------------------------------
setInterval(async()=>{
  const el=document.getElementById('qualityDot');
  if(!el)return;
  if(!pc||state!=='in-call'){el.hidden=true;return;}
  try{
    const stats=await pc.getStats();let rtt=null;
    stats.forEach(r=>{if(r.type==='candidate-pair'&&r.state==='succeeded'&&r.currentRoundTripTime!=null)rtt=r.currentRoundTripTime*1000;});
    el.hidden=false;
    el.className='quality-dot '+(rtt==null?'':rtt<150?'good':rtt<400?'ok':'bad');
    el.title=rtt==null?'Connection':'Ping '+Math.round(rtt)+'ms';
  }catch{el.hidden=true;}
},3000);


// --- Call screen declutter: icebreakers fade after 45s or first chat ---------
function resetIcebreakers(){
  const el=document.getElementById('icebreakers');
  el.classList.remove('gone');
  clearTimeout(el._t);
  el._t=setTimeout(()=>el.classList.add('gone'),45000);
}
setInterval(()=>{
  if(state==='connecting')resetIcebreakers();
},60000);
document.getElementById('chatInput').addEventListener('input',()=>{
  document.getElementById('icebreakers').classList.add('gone');
});

// Hero accent: last word orange in every language
(function accentTitle(){
  const h=document.querySelector('h1'); if(!h) return;
  const paint=()=>{ if(h.querySelector('.accent'))return;
    const parts=h.innerHTML.split('<br>');
    const last=parts[parts.length-1].trim();
    const words=last.split(/\s+/);
    if(words.length>1){words[words.length-1]='<span class="accent">'+words[words.length-1]+'</span>';parts[parts.length-1]=words.join(' ');h.innerHTML=parts.join('<br>');}
  };
  paint(); new MutationObserver(paint).observe(h,{childList:true});
})();

// Finding title: second line orange
(function findingAccent(){
  const h=document.querySelector('#screen-finding .status-title'); if(!h)return;
  const paint=()=>{ if(h.querySelector('.accent'))return;
    const words=h.textContent.trim().split(/\s+/);
    if(words.length>1)h.innerHTML=words[0]+'<br /><span class="accent">'+words.slice(1).join(' ')+'</span>';
  };
  paint(); new MutationObserver(paint).observe(h,{childList:true});
})();

document.getElementById('btnFriendsHome')?.addEventListener('click',()=>{
  renderFriends(); setTimeout(checkPresence,300);
  document.getElementById('myCode2').textContent = myFriendCode();
  openOverlay(document.getElementById('friendsModal'));
  if (!socket) { try { connectSocket(); } catch (_) {} }
});
document.getElementById('copyCode2')?.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(myFriendCode()); } catch (_) {}
});
document.getElementById('shareCode')?.addEventListener('click', async () => {
  const url = location.origin + '/?add=' + myFriendCode();
  if (navigator.share) { try { await navigator.share({ title: 'YAP', text: 'Add me on YAP: ' + myFriendCode(), url }); } catch (_) {} }
  else { try { await navigator.clipboard.writeText(url); alert(url); } catch (_) {} }
});
document.getElementById('btnAddFriend2')?.addEventListener('click', () => {
  const v = document.getElementById('friendCodeInput2').value.trim().toUpperCase();
  if (/^YAP-[A-Z0-9]{4}$/.test(v)) { saveFriend(v); document.getElementById('friendCodeInput2').value = ''; }
});
const addParam = new URLSearchParams(location.search).get('add');
if (addParam && /^YAP-[A-Z0-9]{4}$/i.test(addParam)) saveFriend(addParam.toUpperCase());
if (location.hash === '#friends') document.getElementById('btnFriendsHome')?.click();

// --- Feedback to Telegram ---------------------------------------------------
document.getElementById('btnFeedback')?.addEventListener('click',()=>{
  openOverlay(document.getElementById('feedbackModal'));
  document.getElementById('feedbackStatus').textContent='';
  setTimeout(()=>document.getElementById('feedbackText')?.focus(),50);
});
document.querySelectorAll('#feedbackCats .chip').forEach(c=>c.addEventListener('click',()=>{
  document.querySelectorAll('#feedbackCats .chip').forEach(x=>{x.classList.remove('on');x.setAttribute('aria-pressed','false');});
  c.classList.add('on'); c.setAttribute('aria-pressed','true');
}));
document.getElementById('btnSendFeedback')?.addEventListener('click',async()=>{
  const btn=document.getElementById('btnSendFeedback');
  const text=document.getElementById('feedbackText').value.trim();
  const status=document.getElementById('feedbackStatus');
  if(!text){status.textContent=t('feedbackWriteFirst');return;}
  btn.disabled=true; status.textContent=t('feedbackSending');
  try{
    const r=await fetch('/feedback',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({category:document.querySelector('#feedbackCats .chip.on')?.dataset.cat,lang:uiLang(),text})});
    const j=await r.json().catch(()=>({}));
    status.textContent=j.ok?t('feedbackSent'):(j.reason==='rate'?t('rateLimited'):t('feedbackFailed'));
    if(j.ok)document.getElementById('feedbackText').value='';
  }catch{status.textContent=t('feedbackFailed');}
  btn.disabled=false;
});
if (location.hash === '#feedback') document.getElementById('btnFeedback')?.click();
if (location.hash === '#feedback') openOverlay(document.getElementById('feedbackModal'));

// Aggregate, anonymous stats beacon (no identity sent; see /about).
try{ const seen=store.get('yap-visited'); statsEvent('visit'); if(seen) statsEvent('returning'); store.set('yap-visited','1'); }catch(_){}

// Menu drawer items: close drawer, then run the existing action.
document.querySelectorAll('[data-menu]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const k = btn.dataset.menu;
    const drawer = document.getElementById('settingsModal');
    // Pindah ke modal lain: entri history drawer dipakai ulang (replaceState)
    // supaya satu tombol kembali tetap cukup untuk menutup modal tujuan.
    const toModal = ['friends', 'interests', 'feedback', 'privacy', 'terms'].includes(k);
    if (toModal) { overlayTransfer = true; drawer.hidden = true; }
    else closeOverlay(drawer);
    if (k === 'start') document.getElementById('btnStart')?.focus();
    else if (k === 'friends') document.getElementById('btnFriendsHome')?.click();
    else if (k === 'interests') openOverlay(document.getElementById('interestsModal'));
    else if (k === 'faq') document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' });
    else if (k === 'feedback') document.getElementById('btnFeedback')?.click();
    else if (k === 'share') document.getElementById('btnShare')?.click();
    else if (k === 'privacy') openOverlay(document.getElementById('privacyModal'));
    else if (k === 'terms') openOverlay(document.getElementById('termsModal'));
    if (overlayTransfer) { // tujuan gagal terbuka: konsumsi entri drawer
      overlayTransfer = false;
      const i = overlayStack.lastIndexOf('settingsModal');
      if (i >= 0) overlayStack.splice(i, 1);
      try { overlaySuppressPop = true; history.back(); } catch (_) { overlaySuppressPop = false; }
    }
  });
});
