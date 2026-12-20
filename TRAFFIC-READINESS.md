# YAP traffic readiness checklist (2026-12-20, lokal)

## Sudah teruji lokal (npm test)
- Matchmaking pengguna sedikit: beda bahasa tidak match prematur, widening, skip+rematch sebahasa, skip di luar pairing tidak bypass gate.
- Report/skip/end: alur end, skip, report cooldown (3 pelapor berbeda -> 30 menit), call_friend kena cooldown.
- Anti-bot/spam: rate limit join/skip/chat/caption/typing/reaction/signal/check_friends/register_code, feedback 5/10mnt, translate 60/mnt, config/TURN 60/mnt, stats event 30/mnt, invite teman 6/mnt + kedaluwarsa 45 dtk, path traversal ditolak, /stats terkunci kunci.
- Statistik agregat: kunjungan, Start, panggilan tersambung, rata-rata durasi, returning (flag browser anonim), negara self-declared terbanyak, report/skip. In-memory, reset saat restart/sleep; tanpa IP mentah/identitas.
- Halaman /about + SEO dasar (meta/OG/JSON-LD FAQ+sitemap+robots).

## Butuh coc2 / orang lain sebelum promosi besar
- [ ] 2 HP beda jaringan (WiFi vs data seluler) di Indonesia: audio dua arah, mute, skip, report, caption CC, translate chat.
- [ ] Partner negara lain (mis. US/EU/JP): latensi audio, TURN relay benar-benar kepakai, caption beda bahasa.
- [ ] Pengguna sedikit jam sepi: waktu tunggu finding + widening terasa wajar, scope text benar.
- [ ] iPhone Safari: mic permission, audio autoplay, caption (speech recognition terbatas), PWA install.
- [ ] Android Chrome kelas bawah: sphere smooth, baterai, reconnect saat pindah jaringan.
- [ ] Uji abuse manual: spam Start/skip/chat, report berulang, kode teman ditebak.
- [ ] Pantau kuota TURN Metered 500MB/bulan selama promosi; siapkan rencana upgrade sebelum habis.
- [ ] Cek /stats berkala setelah deploy (kunci FEEDBACK_INBOX_KEY/STATS_KEY) — ingat reset tiap restart, jadi catat berkala bila mau tren.
- [ ] Submit sitemap ke Google Search Console + cek OG preview di X/WhatsApp setelah deploy.
