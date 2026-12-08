// Bot WhatsApp MIYOO STORE — panel perintah
// Peringatan: memakai WhatsApp Web (Baileys), bukan API resmi.
// Nomor bisa diblokir WhatsApp. Pakai nomor khusus bot, bukan nomor utama toko.
// Jalankan: npm install lalu npm start, scan QR dengan WhatsApp HP.

const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const qrcode = require('qrcode-terminal');
const fs = require('fs');

const STORE_URL = 'https://miyoo-store.vercel.app';
const OWNER_WA = '6281533278757';

const MENU = `╭─「 MIYOO STORE 」─╮
│ Your Digital Needs,
│ One Elegant Place
╰─────────────────╯

Halo! Selamat datang di MIYOO STORE.
Ketik salah satu perintah di bawah ini:

🛍️ TOKO
!produk — daftar produk
!harga — harga produk
!order — cara order
!cekpesanan <kode> — cek status pesanan
!bayar — cara bayar
!cs — hubungi Owner

🎵 SERU-SERUAN
!lagu <judul> — cari lagu
!stiker — kirim foto dengan caption !stiker, jadi stiker
!quotes — kata-kata motivasi
!gambar <kata> — cari gambar

🌐 Web toko: ${STORE_URL}
💬 Owner: wa.me/${OWNER_WA}`;

const PRODUK = `Produk MIYOO STORE:
1. Canva Invite — Rp1.000
   Undangan digital Canva

Lihat dan beli di: ${STORE_URL}/products/canva-invite`;

let pairingRequested = false;

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('auth');
  const sock = makeWASocket({ auth: state, printQRInTerminal: false });
  // Pairing code: isi nomor bot di Railway Variables sebagai WA_BOT_NUMBER,
  // contoh 6281234567890 (kode negara, tanpa + dan tanpa spasi).
  // Bot akan cetak kode 8 huruf di log, kamu masukkan kode itu di HP:
  // WhatsApp > Pengaturan > Perangkat Tertaut > Tautkan dengan nomor telepon.
  // PENTING: kode hanya diminta SEKALI per proses. Kalau bot reconnect,
  // jangan minta kode baru, karena kode lama jadi tidak berlaku.
  if (!state.creds.registered && process.env.WA_BOT_NUMBER && !pairingRequested) {
    pairingRequested = true;
    setTimeout(async () => {
      try {
        const code = await sock.requestPairingCode(process.env.WA_BOT_NUMBER.trim());
        console.log('KODE PAIRING WA:', code, '— masukkan kode ini di WhatsApp HP kamu.');
      } catch (e) { console.log('Gagal minta kode pairing:', e.message); }
    }, 3000);
  }

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', (u) => {
    const { connection, lastDisconnect } = u;
    if (connection === 'close') {
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      console.log('Koneksi tertutup, reconnect?', shouldReconnect);
      // Jangan reconnect langsung: tunggu 15 detik supaya kode pairing
      // yang sudah dicetak tidak langsung diganti kode baru.
      if (shouldReconnect) setTimeout(start, 15000);
    } else if (connection === 'open') {
      console.log('Bot WA online!');
    }
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const m = messages[0];
    if (!m.message || m.key.fromMe) return;
    const from = m.key.remoteJid;
    const text = m.message.conversation
      || m.message.extendedTextMessage?.text
      || m.message.imageMessage?.caption
      || '';

    const cmd = text.trim();
    const lower = cmd.toLowerCase();

    try {
      if (lower === '!menu' || lower === 'menu' || lower === 'hi' || lower === 'halo') {
        await sock.sendMessage(from, { text: MENU });
      } else if (lower === '!produk') {
        await sock.sendMessage(from, { text: PRODUK });
      } else if (lower === '!harga') {
        await sock.sendMessage(from, { text: 'Canva Invite — Rp1.000\nBeli di: ' + STORE_URL + '/products/canva-invite' });
      } else if (lower === '!order') {
        await sock.sendMessage(from, { text: 'Cara order:\n1. Buka ' + STORE_URL + '\n2. Pilih produk, klik Beli sekarang\n3. Isi nama, email, WhatsApp\n4. Simpan kode pesananmu\n5. Hubungi Owner via tombol WhatsApp di web untuk pembayaran' });
      } else if (lower === '!bayar') {
        await sock.sendMessage(from, { text: 'Cara bayar:\n• Transfer bank — hubungi Owner untuk nomor rekening\n• QRIS — hubungi Owner untuk QRIS\nSetelah bayar, kirim bukti ke Owner di wa.me/' + OWNER_WA + '\nWeb: ' + STORE_URL });
      } else if (lower === '!cs') {
        await sock.sendMessage(from, { text: 'Hubungi Owner MIYOO STORE di sini: https://wa.me/' + OWNER_WA });
      } else if (lower.startsWith('!cekpesanan ')) {
        const kode = cmd.slice(13).trim().toUpperCase();
        await sock.sendMessage(from, { text: `Cek pesanan ${kode} di sini:\n${STORE_URL}/orders/${kode}\n\nDi halaman itu kamu bisa lihat produk, total, status pembayaran, dan status pesananmu.` });
      } else if (lower === '!quotes') {
        const quotes = [
          'Jangan menyerah, hari ini mungkin berat, tapi besok bisa lebih baik.',
          'Sedikit demi sedikit, lama-lama menjadi bukit.',
          'Belanja boleh, tapi ingat tabungan juga ya.',
        ];
        await sock.sendMessage(from, { text: quotes[Math.floor(Math.random() * quotes.length)] });
      } else if (lower.startsWith('!gambar ')) {
        const kata = cmd.slice(8).trim();
        const q = encodeURIComponent(kata);
        await sock.sendMessage(from, { text: `Gambar "${kata}":\nhttps://www.google.com/search?tbm=isch&q=${q}` });
      } else if (lower.startsWith('!lagu ')) {
        const judul = cmd.slice(6).trim();
        if (!judul) return sock.sendMessage(from, { text: 'Tulis judul lagunya, contoh: !lagu bunga maaf' });
        const q = encodeURIComponent(judul);
        await sock.sendMessage(from, { text: `Lagu: ${judul}\nCari di YouTube: https://www.youtube.com/results?search_query=${q}\nCari di Spotify: https://open.spotify.com/search/${q}` });
      } else if (lower === '!stiker' && m.message.imageMessage) {
        // Unduh gambar lalu kirim balik sebagai stiker
        const { downloadMediaMessage } = require('@whiskeysockets/baileys');
        const buffer = await downloadMediaMessage(m, 'buffer', {});
        await sock.sendMessage(from, { sticker: buffer });
      } else if (lower === '!stiker') {
        await sock.sendMessage(from, { text: 'Kirim foto dengan caption !stiker, nanti aku ubah jadi stiker.' });
      }
    } catch (e) {
      console.error('Error balas pesan:', e);
    }
  });
}

start();
