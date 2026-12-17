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
  'MA','DZ','TN','ET','TZ','AO','AU','NZ','FJ','PG','AE','SA','QA','KW','IL','TR',
  'IQ','IR','JO','LB','OM','BH',
];
const REGION_KEYS = ['global','asia','europe','north-america','south-america','africa','oceania','middle-east'];

const I18N = {
  en: {
    online: 'online', eyebrow: 'Two strangers. One voice. No identity.',
    title: 'TALK TO<br />A STRANGER.',
    sub: 'Open the site. Find a stranger. Start talking.<br />No account. No profile. No recording.',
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
    shareYAP: "Share YAP", termsOfUse: "Terms of Use",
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
  },
  id: {
    online: 'online', eyebrow: 'Dua orang asing. Satu suara. Tanpa identitas.',
    title: 'NGOBROL DENGAN<br />ORANG ASING.',
    sub: 'Buka situsnya. Temukan orang asing. Mulai ngobrol.<br />Tanpa akun. Tanpa profil. Tanpa rekaman.',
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
    shareYAP: "Bagikan YAP", termsOfUse: "Ketentuan Penggunaan",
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
  },
  ja: {
    online: 'オンライン', eyebrow: '二人の他人。一つの声。身元なし。',
    title: '知らない人と<br />話そう。',
    sub: 'サイトを開いて、相手を見つけて、話し始めよう。<br />アカウントなし。プロフィールなし。録音なし。',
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
    shareYAP: "YAPを共有", termsOfUse: "利用規約",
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
  },
  ko: {
    online: '온라인', eyebrow: '두 명의 낯선 사람. 하나의 목소리. 신원 없음.',
    title: '낯선 사람과<br />이야기하세요.',
    sub: '사이트를 열고, 상대를 찾고, 대화를 시작하세요.<br />계정 없음. 프로필 없음. 녹음 없음.',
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
    shareYAP: "YAP 공유", termsOfUse: "이용약관",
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
  updateMuteUI();
  if (state === 'in-call') $('callHint').textContent = t('hint');
  renderChatEmpty();
}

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

function showPartner(partner) {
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
function addChatBubble(text, mine) {
  const box = $('chatMessages');
  const empty = box.querySelector('.chat-empty');
  if (empty) empty.remove();
  const div = document.createElement('div');
  div.className = 'bubble ' + (mine ? 'mine' : 'theirs');
  div.textContent = text;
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
function joinQueue() { socket.emit('join_queue', prefs()); }

function connectSocket() {
  socket = io({ transports: ['websocket', 'polling'] });

  socket.on('online_count', (n) => { $('onlineCount').textContent = n; });
  socket.on('connect', () => socket.emit('register_code', { code: myFriendCode() }));
  socket.on('partner_code', ({ code }) => { partnerCode = code; });
  socket.on('friend_invite', ({ from }) => {
    document.getElementById('inviteText').textContent = t('inviteCalling').replace('{code}', from);
    document.getElementById('inviteBox').hidden = false;
  });
  socket.on('friend_offline', () => { alert(t('friendOffline')); show('home'); });
  socket.on('friend_busy', () => { alert(t('friendBusy')); show('home'); });
  socket.on('friend_declined', () => { alert(t('friendDeclined')); show('home'); });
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
    clearChat();
    showPartner(partner);
    show('call');
    $('callHint').textContent = t('connecting');
    await startPeerConnection(initiator);
  });

  socket.on('chat', ({ text }) => {
    if (typeof text === 'string') addChatBubble(text.slice(0, 500), false);
  });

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

async function startPeerConnection(initiator) {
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
    watchLevels(remoteStream);
    onConnected();
  };
  pc.onconnectionstatechange = () => {
    if (!pc) return;
    if (pc.connectionState === 'connected') onConnected();
    if (['failed', 'disconnected', 'closed'].includes(pc.connectionState) && state === 'in-call') {
      $('callHint').textContent = t('hiccup');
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
  state = 'in-call';
  playConnectSound();
  partnerCode = null; callSeconds = 0; codeShared = false;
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
  $('callTimer').textContent =
    String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}

function watchLevels(remoteStream) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const source = audioCtx.createMediaStreamSource(remoteStream);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);
    const data = new Uint8Array(analyser.frequencyBinCount);
    const bars = document.querySelectorAll('.bars span');
    const orb = $('voiceOrb');
    const tick = () => {
      if (!analyser) return;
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
  if (pc) { pc.close(); pc = null; }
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

async function startTalking() {
  setError('');
  savePrefs();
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
  $('muteIcon').textContent = muted ? '🔇' : '🎙';
}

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
$('btnSettings').addEventListener('click', () => { $('settingsModal').hidden = false; });
$('prefSummary').addEventListener('click', () => { $('interestsModal').hidden = false; });
$('btnStart').addEventListener('click', startTalking);
$('btnCancel').addEventListener('click', () => { socket.emit('leave_queue'); goHome(''); });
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
$('btnReport').addEventListener('click', () => { $('reportModal').hidden = false; });
$('reportCancel').addEventListener('click', () => { $('reportModal').hidden = true; });
document.querySelectorAll('.report-reasons button').forEach((btn) => {
  btn.addEventListener('click', () => {
    $('reportModal').hidden = true;
    socket.emit('report', { reason: btn.dataset.reason });
    goHome(t('reported'));
  });
});
$('btnSendChat').addEventListener('click', sendChat);
$('chatInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { e.preventDefault(); sendChat(); }
});
document.querySelectorAll('[data-open]').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    $(btn.dataset.open + 'Modal').hidden = false;
  });
});
document.querySelectorAll('[data-close]').forEach((btn) => {
  btn.addEventListener('click', () => { btn.closest('.modal-backdrop').hidden = true; });
});
document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) backdrop.hidden = true;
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
    url: 'https://yap-i3gd.onrender.com' };
  try { if (navigator.share) await navigator.share(data);
    else { await navigator.clipboard.writeText(data.url); alert(t('linkCopied') + data.url); } } catch (_) {}
});

// --- Theme, sound, friends --------------------------------------------------
const yapSettings = {
  get theme() { return localStorage.getItem('yap-theme') || 'dark'; },
  get sound() { return localStorage.getItem('yap-sound') !== 'off'; },
};
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem('yap-theme', theme);
  document.querySelectorAll('#themeChips .chip').forEach((c) =>
    c.classList.toggle('on', c.dataset.theme === theme));
}
function applySound(on) {
  localStorage.setItem('yap-sound', on ? 'on' : 'off');
  document.querySelectorAll('#soundChips .chip').forEach((c) =>
    c.classList.toggle('on', (c.dataset.sound === 'on') === on));
}
document.querySelectorAll('#themeChips .chip').forEach((c) =>
  c.addEventListener('click', () => applyTheme(c.dataset.theme)));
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
function myFriendCode() {
  let code = localStorage.getItem('yap-code');
  if (!code) {
    const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    code = 'YAP-' + Array.from({length:4}, () => chars[Math.floor(Math.random()*chars.length)]).join('');
    localStorage.setItem('yap-code', code);
  }
  return code;
}
function friendList() { try { return JSON.parse(localStorage.getItem('yap-friends')) || []; } catch (_) { return []; } }
function saveFriend(code) {
  const list = friendList();
  if (code && code !== myFriendCode() && !list.includes(code)) {
    list.push(code); localStorage.setItem('yap-friends', JSON.stringify(list)); renderFriends();
  }
}
function renderFriends() {
  const box = document.getElementById('friendsList'); if (!box) return;
  const list = friendList();
  box.innerHTML = list.length ? '' : '<p class="prefs-note"></p>';
  if (!list.length) box.querySelector('.prefs-note').textContent = t('noFriends');
  list.forEach((code) => {
    const row = document.createElement('div'); row.className = 'friend-row';
    row.innerHTML = `<span>🧑 ${code}</span>`;
    const call = document.createElement('button'); call.className = 'btn-send'; call.textContent = t('callBtn');
    call.addEventListener('click', async () => {
      document.getElementById('settingsModal').hidden = true;
      try { await ensureMicAndSocket(); } catch (_) { show('home'); setError(t('micError')); return; }
      socket.emit('call_friend', { code });
      show('finding');
      document.getElementById('findingScope').textContent = t('callingFriend');
    });
    const del = document.createElement('button'); del.className = 'link'; del.textContent = t('remove');
    del.addEventListener('click', () => {
      localStorage.setItem('yap-friends', JSON.stringify(friendList().filter((c) => c !== code)));
      renderFriends();
    });
    row.append(call, del); box.appendChild(row);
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
  if (partnerCode) { saveFriend(partnerCode); document.getElementById('btnAddPartner').textContent = t('friendAdded'); }
});


document.getElementById('inviteAccept')?.addEventListener('click', async () => {
  document.getElementById('inviteBox').hidden = true;
  try { await ensureMicAndSocket(); } catch (_) {
    if (socket) socket.emit('friend_decline');
    show('home'); setError(t('micError')); return;
  }
  socket.emit('friend_accept');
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
if (location.hash === '#settings') document.getElementById('settingsModal').hidden = false;
if (location.hash === '#interests') document.getElementById('interestsModal').hidden = false;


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
