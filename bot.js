// Bot WhatsApp MIYOO STORE — panel perintah
// Peringatan: memakai WhatsApp Web (Baileys), bukan API resmi.
// Nomor bisa diblokir WhatsApp. Pakai nomor khusus bot, bukan nomor utama toko.
// Jalankan: npm install lalu npm start, scan QR dengan WhatsApp HP.

const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const qrcode = require('qrcode-terminal');
const fs = require('fs');

const STORE_URL = 'https://miyoo-store.vercel.app';
const OWNER_WA = '6281533278757';

const MENU = `Halo, selamat datang di MIYOO STORE!
Toko digital — Your Digital Needs, One Elegant Place.

Panel perintah:
!menu — tampilkan menu ini
!produk — daftar produk
!harga — harga produk
!order — cara order
!lagu <judul> — cari lagu
!stiker — kirim foto dengan caption !stiker, jadi stiker

Web toko: ${STORE_URL}`;

const PRODUK = `Produk MIYOO STORE:
1. Canva Invite — Rp1.000
   Undangan digital Canva

Lihat dan beli di: ${STORE_URL}/products/canva-invite`;

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('auth');
  const sock = makeWASocket({ auth: state, printQRInTerminal: true });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', (u) => {
    const { connection, lastDisconnect } = u;
    if (connection === 'close') {
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      console.log('Koneksi tertutup, reconnect?', shouldReconnect);
      if (shouldReconnect) start();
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
