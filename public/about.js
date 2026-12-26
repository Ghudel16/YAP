(function(){var t='light';try{var qt=new URLSearchParams(location.search).get('theme');t=(qt==='dark'||qt==='light')?qt:(localStorage.getItem('yap-theme')||'light')}catch(e){}
document.documentElement.dataset.theme=t==='dark'?'dark':'light';document.documentElement.style.colorScheme=t==='dark'?'dark':'light';var scheme=document.querySelector('meta[name="color-scheme"]');if(scheme)scheme.content=t==='dark'?'dark':'light';
var chrome=t==='dark'?'#0a0a0b':'#faf6f0';document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.content=chrome});
var bar=document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');if(bar)bar.content=t==='dark'?'black-translucent':'default';
/* Tema diganti di tab YAP lain: halaman ini ikut seketika (pola
   beranda), bukan tetap tema lama sampai reload. Override
   kunjungan ?theme= tetap menang di tab ini. */
window.addEventListener('storage',function(e){if(e.key!=='yap-theme'||qt==='dark'||qt==='light')return;var nt=e.newValue==='dark'?'dark':'light';document.documentElement.dataset.theme=nt;document.documentElement.style.colorScheme=nt;var sc=document.querySelector('meta[name="color-scheme"]');if(sc)sc.content=nt;document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.content=nt==='dark'?'#0a0a0b':'#faf6f0'});var b2=document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');if(b2)b2.content=nt==='dark'?'black-translucent':'default';});
var lang='en';var visitOtherLang=null;var explicitEn=false;var langVisitOverride=false;try{var q=new URLSearchParams(location.search).get('lang');lang=(q==='id'||q==='en')?q:((JSON.parse(localStorage.getItem('yap-prefs')||'{}').language)==='id'?'id':'en');explicitEn=q==='en';if('ar bn zh nl tl fr de hi it ja ko ms fa pl pt ru es sw th tr uk ur vi'.split(' ').indexOf(q)>=0)visitOtherLang=q;langVisitOverride=q==='id'||q==='en'||!!visitOtherLang}catch(e){}
/* Teks Inggris ditulis eksplisit, bukan ditangkap dari DOM: respons
   ?lang=id kini sudah membawa title/meta Indonesia dari server, jadi
   tangkapan DOM akan menyimpan teks Indonesia sebagai "Inggris" dan
   toggle balik ke EN meninggalkan judul/meta Indonesia. */
var enTitles={'/about':'About YAP \u2014 Free Anonymous Voice Chat, Privacy & Safety','/anonymous-voice-chat':'Anonymous Voice Chat With Strangers \u2014 Free | YAP'};
var enTitle=enTitles[location.pathname]||'Page Not Found \u2014 YAP | Free Anonymous Voice Chat';var idTitles={'/about':'Tentang YAP \u2014 Chat Suara Anonim Gratis, Privasi & Keamanan','/anonymous-voice-chat':'Chat Suara Anonim dengan Orang Asing \u2014 Gratis | YAP'};
var idMeta={'/about':{desc:'Cara kerja YAP: chat suara anonim, batas privasi jujur, laporan dan kontrol keamanan. Gratis, khusus 18+, tanpa daftar, kamera, rekaman, atau unduhan. Suara terenkripsi. 25 bahasa.',share:'Cara kerja YAP: chat suara anonim, batas privasi jujur, laporan dan kontrol keamanan. Gratis, khusus 18+, tanpa daftar, kamera, rekaman, atau unduhan. Suara terenkripsi. 25 bahasa.',title:'Tentang YAP \u2014 Chat Suara Anonim Gratis, Privasi & Keamanan',alt:'Tentang YAP \u2014 Chat Suara Anonim Gratis, Privasi & Keamanan. Dua orang asing. Satu suara. Tanpa identitas. Langsung ngobrol.'},'/anonymous-voice-chat':{desc:'Chat suara anonim dengan orang asing acak — alternatif Omegle khusus suara. Gratis, 18+, tanpa daftar, kamera, rekaman, atau unduhan. Suara terenkripsi. 25 bahasa.',share:'Chat suara anonim dengan orang asing acak — alternatif Omegle khusus suara. Gratis, 18+, tanpa daftar, kamera, rekaman, atau unduhan. Suara terenkripsi. 25 bahasa.',title:'Chat Suara Anonim dengan Orang Asing \u2014 Gratis | YAP',alt:'Chat Suara Anonim dengan Orang Asing \u2014 Gratis | YAP. Dua orang asing. Satu suara. Tanpa identitas. Langsung ngobrol.'}};
var id404Desc='Halaman itu tidak ada di YAP. Ngobrol suara dengan orang asing — gratis, anonim, khusus 18+, tanpa daftar, kamera, rekaman, atau unduhan. Suara terenkripsi. 25 bahasa.';
var id404Title='Halaman Tidak Ditemukan \u2014 YAP | Chat Suara Anonim Gratis';
var metaSels=['meta[name="description"]','meta[property="og:description"]','meta[name="twitter:description"]','meta[property="og:title"]','meta[name="twitter:title"]','meta[property="og:locale"]','meta[property="og:locale:alternate"]','meta[property="og:image:alt"]','meta[name="twitter:image:alt"]'];
var enMetaMap={'/about':{desc:'How YAP works: anonymous voice chat, honest privacy limits, reporting and safety controls. Free, 18+, no sign-up, camera, recording, or download. Encrypted voice. 25 languages.',share:'How YAP works: anonymous voice chat, honest privacy limits, reporting and safety controls. Free, 18+, no sign-up, camera, recording, or download. Encrypted voice. 25 languages.',title:'About YAP \u2014 Free Anonymous Voice Chat, Privacy & Safety',alt:'About YAP \u2014 Free Anonymous Voice Chat, Privacy & Safety. Two strangers. One voice. No identity. Just talk.'},'/anonymous-voice-chat':{desc:'Anonymous voice chat with a random stranger — a voice-only Omegle alternative. Free, 18+, no sign-up, camera, recording, or download. Encrypted voice. 25 languages.',share:'Anonymous voice chat with a random stranger — a voice-only Omegle alternative. Free, 18+, no sign-up, camera, recording, or download. Encrypted voice. 25 languages.',title:'Anonymous Voice Chat With Strangers \u2014 Free | YAP',alt:'Anonymous Voice Chat With Strangers \u2014 Free | YAP. Two strangers. One voice. No identity. Just talk.'}};
var en404Desc='That page does not exist on YAP. Talk to a stranger by voice — free, anonymous, 18+, no sign-up, camera, recording, or download. Encrypted voice. 25 languages.';
var enD=enMetaMap[location.pathname];
var enMeta=[enD?enD.desc:en404Desc,enD?enD.share:en404Desc,enD?enD.share:en404Desc,enD?enD.title:enTitle,enD?enD.title:enTitle,'en_US','id_ID',enD?enD.alt:'Page Not Found \u2014 YAP | Free Anonymous Voice Chat. Two strangers. One voice. No identity. Just talk.',enD?enD.alt:'Page Not Found \u2014 YAP | Free Anonymous Voice Chat. Two strangers. One voice. No identity. Just talk.'];
function syncMeta(l){var d=idMeta[location.pathname];metaSels.forEach(function(sel,i){var m=document.querySelector(sel);if(!m||enMeta[i]==null)return;if(l!=='id'){m.content=enMeta[i];return}if(i===0)m.content=d?d.desc:id404Desc;else if(i===1||i===2){m.content=d?d.share:id404Desc}else if(i===3||i===4){m.content=d?d.title:id404Title}else if(i===5)m.content='id_ID';else if(i===6)m.content='en_US';else if(i===7||i===8)m.content=d?d.alt:'Halaman Tidak Ditemukan \u2014 YAP | Chat Suara Anonim Gratis. Dua orang asing. Satu suara. Tanpa identitas. Langsung ngobrol.';});}
var enMainLabel=(function(){var m=document.querySelector('main');return m?m.getAttribute('aria-label'):null})();
function setLang(l){lang=l;syncMeta(l);document.title=l==='id'?(idTitles[location.pathname]||id404Title):enTitle;document.documentElement.lang=l;document.documentElement.dataset.uiLang=l;document.querySelectorAll('[data-lang]').forEach(function(el){el.hidden=el.dataset.lang!==l});var hd=document.querySelector('.about-top');var mn=document.querySelector('main');var idMain={'/about':'APA ITU YAP?: Chat suara anonim dengan orang asing','/anonymous-voice-chat':'CHAT SUARA ANONIM DENGAN ORANG ASING: Chat suara anonim dengan orang asing'};if(hd)hd.setAttribute('aria-label',l==='en'?'Two strangers. One voice. No identity.: Anonymous voice chat with strangers':'Dua orang asing. Satu suara. Tanpa identitas.: Chat suara anonim dengan orang asing');if(mn)mn.setAttribute('aria-label',l==='en'?enMainLabel:(idMain[location.pathname]||'HALAMAN INI MENINGGALKAN PANGGILAN.: Chat suara anonim dengan orang asing'));var b=document.getElementById('langToggle');var lg=document.querySelector('.about-logo');var sk=document.querySelector('.skip-link');if(sk)sk.setAttribute('aria-label',l==='en'?'Skip to content: Anonymous voice chat with strangers':'Lewati ke konten: Chat suara anonim dengan orang asing');if(lg)lg.setAttribute('aria-label',l==='en'?'YAP \u2014 home: Anonymous voice chat with strangers':'YAP \u2014 beranda: Chat suara anonim dengan orang asing');if(b)b.setAttribute('aria-label',l==='en'?'EN / ID — switch to Bahasa Indonesia':'EN / ID — ganti ke English');}
/* Pilihan EN/ID harus ikut terbawa: tanpa ini toggle hanya mengubah
   halaman ini — klik logo/tautan pulang atau reload kembali ke Inggris
   karena tautan internal polos dan URL tidak pernah diperbarui.
   Samakan dengan URL hreflang yang sudah ada (?lang=id): perbarui URL
   halaman ini (replaceState, parameter lain + hash dipertahankan) dan
   tautan halaman internal, tanpa menyentuh yap-prefs — bahasa panggilan
   pilihan pengguna (mis. Arab) tidak boleh tertimpa toggle EN/ID ini.
   Di beranda ?lang=id memang jalur resminya (app.js menyetel bahasa).
   Bahasa kunjungan selain EN/ID (mis. ?lang=ja dari beranda) tidak bisa
   ditampilkan halaman ini, tetapi dipertahankan di URL/tautan agar
   pulang ke beranda bahasa itu tidak hilang; ?lang=en eksplisit juga
   dipertahankan, kalau tidak beranda jatuh ke bahasa tersimpan (mis. ID)
   dan kunjungan EN berubah sendiri. Toggle EN/ID menggantikan keduanya. */
function syncLangUrl(l){try{var eff=visitOtherLang||(l==='id'?'id':(explicitEn?'en':null));var u=new URL(location.href);if(eff)u.searchParams.set('lang',eff);else u.searchParams.delete('lang');history.replaceState(null,'',u.pathname+u.search+u.hash);document.querySelectorAll('a[href^="/"]').forEach(function(a){var h=new URL(a.getAttribute('href'),location.origin);if(['/','/about','/anonymous-voice-chat'].indexOf(h.pathname)<0)return;if(eff)h.searchParams.set('lang',eff);else h.searchParams.delete('lang');a.setAttribute('href',h.pathname+h.search+h.hash);});}catch(e){}}
var baseSetLang=setLang;setLang=function(l){baseSetLang(l);syncLangUrl(l);};
document.getElementById('langToggle').addEventListener('click',function(){var next=lang==='en'?'id':'en';visitOtherLang=null;explicitEn=next==='en';langVisitOverride=true;setLang(next)});
setLang(lang);
/* Bahasa diganti di tab YAP lain (yap-prefs): halaman ini ikut seketika
   (pola tema di atas + beranda), bukan tetap bahasa lama sampai reload.
   Override kunjungan ?lang= dan toggle EN/ID di halaman ini tetap
   menang; bahasa tersimpan selain ID tampil EN seperti saat load. */
window.addEventListener('storage',function(e){if(e.key!=='yap-prefs'||langVisitOverride)return;var nl='en';try{nl=JSON.parse(e.newValue||'{}').language==='id'?'id':'en'}catch(_){}if(nl!==lang)setLang(nl)});
/* Tema kunjungan dari ?theme= ikut dibawa tautan internal (pola beranda):
   tanpa ini klik logo/CTA pulang membuat tema balik ke preferensi
   tersimpan di tengah kunjungan yang sama. syncLangUrl mempertahankan
   parameter ini saat toggle EN/ID. */
try{var qt2=new URLSearchParams(location.search).get('theme');if(qt2==='dark'||qt2==='light')document.querySelectorAll('a[href^="/"]').forEach(function(a){var h=new URL(a.getAttribute('href'),location.origin);if(['/','/about','/anonymous-voice-chat'].indexOf(h.pathname)<0)return;h.searchParams.set('theme',qt2);a.setAttribute('href',h.pathname+h.search+h.hash);});}catch(e){}
/* Pulih dari bfcache (tombol Back): halaman dibekukan selama tersimpan,
   jadi event storage tema/bahasa dari tab YAP lain bisa terlewat dan
   halaman About/SEO/404 tampil lagi dengan tema/bahasa lama padahal
   pilihan tersimpan sudah berubah. Baca ulang storage saat pageshow
   persisted; override kunjungan ?theme=/?lang= dan toggle EN/ID di
   halaman ini tetap menang (pola handler storage di atas). */
window.addEventListener('pageshow',function(e){if(!e.persisted)return;try{if(qt!=='dark'&&qt!=='light'){var nt=localStorage.getItem('yap-theme')==='dark'?'dark':'light';if(nt!==document.documentElement.dataset.theme){document.documentElement.dataset.theme=nt;document.documentElement.style.colorScheme=nt;var sc=document.querySelector('meta[name="color-scheme"]');if(sc)sc.content=nt;document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.content=nt==='dark'?'#0a0a0b':'#faf6f0'});var b2=document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');if(b2)b2.content=nt==='dark'?'black-translucent':'default';}}if(!langVisitOverride){var nl='en';try{nl=JSON.parse(localStorage.getItem('yap-prefs')||'{}').language==='id'?'id':'en'}catch(_){}if(nl!==lang)setLang(nl);}}catch(_){}});
/* Service worker juga didaftarkan dari halaman About/SEO/404, bukan hanya
   beranda (app.js): pengunjung yang masuk dari Google ke /about atau
   /anonymous-voice-chat tidak pernah memicu registrasi, jadi cache offline
   PWA tidak pernah terisi dan cek update SW tidak jalan sampai mereka
   membuka beranda. Baris yang sama persis dengan app.js. */
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(function(){});
})();
