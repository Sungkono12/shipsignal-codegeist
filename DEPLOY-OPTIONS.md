# ShipSignal — opsi deploy tanpa wizard token scoped (riset 14 Des 2026)

Konteks: Forge CLI 16.1.0 lokal, akun Raman Ag `agentraman21@gmail.com`,
situs dev https://shipsignal-codegeist.atlassian.net, deadline Codegeist
23 Des 2026 03.00 WIB. Bloker: wizard "Create API token with scopes" di
Chrome Android tidak menampilkan tombol Next. Token TIDAK boleh lewat chat.

## Kesimpulan: jalur termudah untuk user

**Buat token KLASIK (tanpa scopes) — form satu halaman, tanpa wizard —
lalu tempel SEKALI ke secure entry Muse (atau ke secret GitHub).**
Agent yang menjalankan register/deploy/install. User tidak perlu menyentuh
wizard scoped lagi.

Langkah persis user (~2 menit, di HP):

1. Buka https://id.atlassian.com/manage-profile/security/api-tokens
   (login sebagai Raman Ag / agentraman21@gmail.com; mungkin diminta kode
   verifikasi email — itu normal).
2. Ketuk **Create API token** — yang TANPA kata "with scopes".
   (Jangan pilih "Create API token with scopes", itu wizard yang macet.)
3. Nama: `forge-shipsignal` · Expiry: 30 hari · ketuk **Create**.
4. Ketuk **Copy**.
5. Tempel token HANYA di kartu secure entry yang agent kirim
   (atau, kalau memilih jalur GitHub di bawah, ke secret repo).
   Jangan tempel di chat.

Setelah itu agent menjalankan (lokal, token via env var):

```bash
export XDG_CONFIG_HOME=/tmp/forge-cfg XDG_DATA_HOME=/tmp/forge-data  # wajib di sandbox ini, lihat catatan EPERM
export FORGE_EMAIL=agentraman21@gmail.com
export FORGE_API_TOKEN=<dari secure entry>
F=~/workspace/tools/forge-cli/node_modules/.bin/forge
cd ~/workspace/web3-agent/codegeist-shipsignal
$F settings set usage-analytics false --non-interactive
$F whoami --non-interactive          # uji token diterima atau tidak
$F register --non-interactive --accept-terms shipsignal   # tulis app id asli ke manifest.yml
$F lint --non-interactive
$F deploy --non-interactive --environment development
$F install --non-interactive --confirm-scopes \
  --site shipsignal-codegeist.atlassian.net --product jira \
  --environment development
```

## Bukti per opsi

### (a) Token klasik (unscoped) di Forge CLI 16 — LAYAK DICOBA, bukti kuat

- Changelog resmi Atlassian CHANGE-3069 (3 Mar 2026, saat scoped token
  untuk Forge CLI dirilis di CLI 12.15.0): *"Existing unscoped tokens will
  continue to work."* Tidak ada tanggal akhir dukungan yang diumumkan
  sesudahnya. (developer.atlassian.com/changelog/#CHANGE-3069)
- Docs Forge saat ini memang hanya menyebut scoped token
  (developer.atlassian.com/platform/forge/getting-started/ dan
  .../cli-reference/login/: "Both methods require ... an Atlassian API
  scoped token") — itu bahasa rekomendasi/keamanan, bukan pernyataan
  token klasik ditolak.
- Support Atlassian masih mendokumentasikan pembuatan token tanpa scopes:
  "You can create an API token with or without scopes... If you need to
  use an app that does not currently support API token with scopes, you
  can create a token without scopes", form-nya: nama → expiry → Create →
  Copy. (support.atlassian.com/atlassian-account/docs/manage-api-tokens-for-your-atlassian-account)
- Inspeksi lokal CLI 16.1.0: autentikasi hanya Basic `email:token` ke
  GraphQL gateway (`@forge/cli-shared/out/auth/personal/token-authenticator.js`);
  tidak ada penolakan token klasik di sisi klien. Keputusan akhir di server.
- Risiko sisa: server bisa saja sudah menolak unscoped untuk endpoint
  Forge tanpa pengumuman. Karena itu urutan agent: `forge whoami` dulu —
  kalau gagal, token klasik langsung ketahuan tidak diterima dan kita
  pindah ke rencana B di bawah, tanpa kerugian apa pun (token tinggal
  di-revoke user).
- Catatan keamanan: token klasik = akses penuh akun Raman Ag. Mitigasi:
  expiry pendek (30 hari), akun ini akun agent khusus (bukan akun pribadi
  user), revoke setelah Codegeist selesai.

### (b) `forge login` OAuth/browser flow — TIDAK ADA

`forge login --help` (16.1.0, diuji lokal): hanya `--email`, `--read-token`
(baca token dari stdin), `--non-interactive`. Tidak ada flow browser/OAuth.
Docs login resmi sama. Jadi tidak ada jalan "klik authorize di browser".

### (c) Register/deploy via developer console web tanpa CLI — TIDAK BISA

- Docs Developer Spaces: "To create a new app: Open your terminal and use
  the Forge CLI. Run the `forge create` command"
  (developer.atlassian.com/platform/forge/developer-space/developer-space-apps/).
- `forge register` resmi: "Forge contacts an Atlassian service to register
  the specified app... and updates the manifest with a new app ID"
  (developer.atlassian.com/platform/forge/cli-reference/register/).
- Developer console hanya untuk mengelola app yang SUDAH terdaftar
  (distribution/install link, dsb. — developer.atlassian.com/platform/forge/distribute-your-apps/),
  bukan upload kode/deploy. Deploy selalu lewat CLI (lokal atau CI).

### (d) GitHub Actions + secret sekali isi — LAYAK, workflow sudah disiapkan

- Resmi didukung: tutorial Atlassian "Set up continuous delivery for
  Forge apps" (developer.atlassian.com/platform/forge/set-up-cicd/):
  `FORGE_EMAIL` + `FORGE_API_TOKEN` sebagai secret CI, pin major CLI,
  `forge deploy` + `forge install --non-interactive`; GitHub disebut
  eksplisit ("GitHub also lets you set encrypted repository variables").
  Getting-started juga: env var untuk CI, "you do not need to use the
  `forge login` command".
- Sudah disiapkan: `.github/workflows/forge-deploy.yml` di folder ini
  (workflow_dispatch manual; Node 24; `@forge/cli@16`; npm ci + test;
  whoami sebagai cek token; register bila manifest masih placeholder +
  commit balik app id; lint; deploy; install/upgrade ke
  shipsignal-codegeist.atlassian.net). YAML tervalidasi parse lokal.
- Langkah user bila jalur ini dipilih: agent push repo dulu ke
  github.com/sungkono12 (gh CLI sudah login sebagai Sungkono12), lalu
  user buka repo → Settings → Secrets and variables → Actions →
  New repository secret → Name `FORGE_API_TOKEN`, Value tempel token →
  Add secret. Setelah itu agent memicu workflow via `gh workflow run`
  dan memantau log; token tidak pernah terlihat agent/chat.
- Kelebihan vs secure entry: token tidak menyentuh mesin agent, redeploy
  kapan pun tanpa minta token lagi. Kekurangan: navigasi Settings GitHub
  di HP lebih banyak ketukan daripada satu kartu secure entry.

### (e) Opsi resmi lain

- **Service account Atlassian**: gratis s.d. 5/org
  (support.atlassian.com/user-management/docs/manage-api-tokens-for-service-accounts),
  tapi tokennya WAJIB scoped dan dibuat lewat wizard admin
  (Directory → Service accounts → Create credentials → Next → scopes →
  Next) — wizard yang sama macetnya di HP, plus tidak ada bukti resmi
  service account bisa jadi owner/deploy Forge app. Ditolak.
- **Token scoped lewat perangkat lain**: kalau user nanti pegang
  laptop/desktop, wizard scoped normal di sana; token scoped Forge
  (app = Forge, scopes default) diterima semua jalur di atas. Ini
  rencana B kalau token klasik ditolak server DAN tidak ada desktop:
  agent buat token scoped di browser agent lalu user sendiri yang
  menempelkannya ke secret GitHub dari sesi yang sama — hanya bila
  parent/user menyetujui cara itu; jangan salin token ke chat/log.

## Yang sudah diuji lokal (tanpa token, 14 Des 2026)

- `forge --version` = 16.1.0; `--help`/`login --help`/`deploy`/`register`/
  `install`/`lint`/`create`/`console`/`manifest`/`developer-spaces`/
  `settings` semua terbaca; flag non-interactive tersedia untuk semua
  perintah deploy (`--confirm-scopes` ada di install).
- `npm test` lulus (skor ready 100, critical 11, avg 56; extended lulus).
- Node v24.22.1 — memenuhi syarat CLI 16 (24.22.1+).
- Manifest ter-parse YAML valid; modul jira:issuePanel + jira:projectPage
  + function; kedua resource frontend ada; scopes read:jira-work,
  read:jira-user; app id masih placeholder (menunggu register).
- `forge lint` dan `forge manifest render` TANPA login → "Not logged in"
  (memang butuh auth; validasi penuh setelah token masuk, sebelum deploy).
- ⚠️ Temuan sandbox: perintah forge gagal `EPERM chown
  ~/.config/@forge/cli-nodejs/config.json.tmp-*` dengan HOME default.
  Workaround terverifikasi: `XDG_CONFIG_HOME=/tmp/forge-cfg
  XDG_DATA_HOME=/tmp/forge-data` → `forge settings set` sukses. Pakai
  env ini untuk semua perintah forge lokal, atau deploy lewat CI.

## Rekomendasi urutan eksekusi untuk parent

1. Kirim kartu secure entry + instruksi token klasik di atas ke user
   (satu-satunya langkah user). Tunggu user istirahat selesai — tidak
   perlu dibangunkan; deadline masih 9 hari.
2. Token masuk → agent: whoami → register → lint → deploy → install
   (dengan XDG workaround). Commit manifest app id.
3. Kalau whoami menolak token klasik → push repo + workflow yang sudah
   siap, minta user isi secret GitHub dengan token scoped dari desktop
   (atau rencana B lain yang disetujui user), agent picu workflow.
4. Setelah install: seed demo, aktifkan sharing untuk juri
   (deploy production + Distribution di developer console), video demo,
   submit Devpost — sesuai SUBMISSION.md.
