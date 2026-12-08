# Bot WhatsApp MIYOO STORE — Panel Perintah

> Peringatan: bot ini memakai koneksi WhatsApp Web (bukan WhatsApp Business API resmi).
> Nomor bisa diblokir WhatsApp kalau dipakai berlebihan. Gunakan nomor kedua / nomor khusus bot,
> jangan nomor utama tokomu, dan jangan spam.

## Perintah yang ada

- `!menu` — tampilkan panel perintah
- `!produk` — daftar produk MIYOO STORE
- `!harga` — harga Canva Invite Rp1.000
- `!order` — cara order di https://miyoo-store.vercel.app
- `!lagu <judul>` — cari lagu (balas dengan link hasil pencarian)
- `!stiker` — kirim foto dengan caption `!stiker`, bot balas jadi stiker

## Cara jalan (butuh laptop / server, tidak bisa dari HP saja)

1. Install Node.js 18+
2. `npm install`
3. `npm start`
4. Lihat kode pairing 8 huruf di log (`KODE PAIRING WA:`), lalu masukkan di WhatsApp HP (Pengaturan > Perangkat Tertaut > Tautkan dengan nomor telepon)
5. Bot online selama laptop/server menyala

## File

- `bot.js` — kode utama bot
- `package.json` — dependensi (Baileys, dll)
