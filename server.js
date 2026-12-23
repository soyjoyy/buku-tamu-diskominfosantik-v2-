import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, 'db.json');

const app = express();
app.use(cors());
app.use(express.json());

const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // allow all browsers
    methods: ["GET", "POST"]
  }
});

// Seed data fallback
const INITIAL_GUESTS = [
  {
    id: "TMU-2026-001",
    nama: "Dr. Bambang Setiawan, M.Kom",
    instansi: "Kementerian Kominfo RI",
    noHp: "081234567890",
    tujuan: "Diskominfosantik",
    divisi: "Bidang Aplikasi Informatika (APTIKA)",
    keperluan: "Koordinasi integrasi Pusat Data Nasional (PDN) dan arsitektur SPBE Pemda Kab. Bekasi",
    waktuKedatangan: "2026-08-28 08:30 WIB",
    status: "Selesai",
    catatan: "Diterima di Ruang Command Center Diskominfosantik",
    rating: 5,
    feedback: "Pelayanan sangat baik dan cepat!",
    createdAt: new Date("2026-08-28T08:30:00Z").toISOString()
  },
  {
    id: "TMU-2026-002",
    nama: "Siti Rahmawati, S.Sos",
    instansi: "PT. Jababeka Infrastruktur",
    noHp: "085698765432",
    tujuan: "DPMPTSP",
    divisi: "Bidang Penanaman Modal",
    keperluan: "Konsultasi percepatan izin operasional kawasan industri dan perizinan OSS-RBA",
    waktuKedatangan: "2026-08-28 09:15 WIB",
    status: "Selesai",
    catatan: "Pelayanan Loket Investasi DPMPTSP",
    rating: 4,
    feedback: "Sangat membantu, namun antrian cukup panjang.",
    createdAt: new Date("2026-08-28T09:15:00Z").toISOString()
  }
];

// Helper to read and write DB
const readDB = () => {
  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(dbPath, JSON.stringify(INITIAL_GUESTS, null, 2));
    return INITIAL_GUESTS;
  }
  return JSON.parse(fs.readFileSync(dbPath, 'utf8'));
};

// Helper Deteksi Anomali Input di Backend
const isAnomalyPayload = (data) => {
  if (!data) return false;
  const check = (val, isNama = false) => {
    if (!val || typeof val !== 'string') return false;
    const raw = val.trim();
    if (/<s*script|<s*\/?s*script\b|<s*\/?[a-zA-Z]|javascript:|onload=|onerror=/i.test(raw)) return true;
    if (/[<>{}`~\\;]/.test(raw)) return true;
    if (isNama && (/\d/.test(raw) || /\b(alert|script|eval)\b/i.test(raw))) return true;
    return false;
  };
  return check(data.nama, true) || check(data.instansi) || check(data.keperluan);
};

const writeDB = (data) => {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
};

app.get('/api/guests', (req, res) => {
  res.json(readDB());
});

app.post('/api/guests', (req, res) => {
  const guestData = req.body || {};
  if (isAnomalyPayload(guestData)) {
    return res.status(400).json({ error: "Terdeteksi anomali: Mengandung kode script / karakter berbahaya (<script> dilarang)!" });
  }
  const db = readDB();
  const year = new Date().getFullYear();
  let maxNum = 0;
  db.forEach(g => {
    if (g && g.id) {
      const match = String(g.id).match(/TMU-\d{4}-(\d+)/);
      if (match) {
        const num = parseInt(match[1], 10);
        if (!isNaN(num) && num > maxNum) maxNum = num;
      }
    }
  });
  const id = guestData.id || `TMU-${year}-${String(maxNum + 1).padStart(3, "0")}`;
  const existingIdx = db.findIndex(g => g.id === id);

  const newGuest = {
    id,
    nama: guestData.nama || "",
    instansi: guestData.instansi || "",
    noHp: guestData.noHp || "",
    tujuan: guestData.tujuan || "Diskominfosantik",
    divisi: guestData.divisi || "",
    keperluan: guestData.keperluan || "",
    waktuKedatangan: guestData.waktuKedatangan || new Date().toISOString(),
    status: guestData.status || "Belum",
    catatan: guestData.catatan || "Menunggu konfirmasi petugas piket OPD",
    createdAt: guestData.createdAt || new Date().toISOString()
  };

  if (existingIdx >= 0) {
    db[existingIdx] = { ...db[existingIdx], ...newGuest };
  } else {
    db.unshift(newGuest);
  }

  writeDB(db);
  io.emit('guestsUpdated', db);
  res.status(201).json(newGuest);
});

app.patch('/api/guests/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, waktuSelesai } = req.body;
  const db = readDB();
  const existing = db.find(g => g.id === id);

  if (existing && existing.status === "Selesai") {
    return res.status(400).json({ error: "Status 'Selesai' bersifat permanen dan tidak dapat diubah kembali." });
  }

  const validStatus = ["Belum", "Selesai"].includes(status) ? status : "Belum";
  const nowWib = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) + " WIB";
  const resolvedWaktuSelesai = validStatus === "Selesai" ? (waktuSelesai || existing?.waktuSelesai || nowWib) : null;

  const updated = db.map(g => g.id === id ? { 
    ...g, 
    status: validStatus,
    waktuSelesai: resolvedWaktuSelesai
  } : g);

  writeDB(updated);
  io.emit('guestsUpdated', updated);
  res.json({ success: true, id, status: validStatus, waktuSelesai: resolvedWaktuSelesai });
});

app.delete('/api/guests/:id', (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const updated = db.filter(g => g.id !== id);
  writeDB(updated);
  io.emit('guestsUpdated', updated);
  res.json({ success: true, id });
});

app.post('/api/guests/:id/rating', (req, res) => {
  const { id } = req.params;
  const { rating, feedback } = req.body;
  const db = readDB();
  const updated = db.map(g => g.id === id ? { ...g, rating, feedback: feedback || "", ratingDate: new Date().toISOString() } : g);
  writeDB(updated);
  io.emit('guestsUpdated', updated);
  res.json({ success: true, id, rating, feedback });
});

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('addGuest', (guestData) => {
    if (isAnomalyPayload(guestData)) {
      console.warn('[Security] Ditolak: Anomali script injection terdeteksi dari socket client:', guestData.nama);
      return;
    }
    const db = readDB();
    const year = new Date().getFullYear();
    let maxNum = 0;
    db.forEach(g => {
      if (g && g.id) {
        const match = String(g.id).match(/TMU-\d{4}-(\d+)/);
        if (match) {
          const num = parseInt(match[1], 10);
          if (!isNaN(num) && num > maxNum) maxNum = num;
        }
      }
    });

    const id = guestData.id || `TMU-${year}-${String(maxNum + 1).padStart(3, "0")}`;
    const existingIdx = db.findIndex(g => g.id === id);

    const newGuest = {
      id,
      nama: guestData.nama || "",
      instansi: guestData.instansi || "",
      noHp: guestData.noHp || "",
      tujuan: guestData.tujuan || "Diskominfosantik",
      divisi: guestData.divisi || "",
      keperluan: guestData.keperluan || "",
      waktuKedatangan: guestData.waktuKedatangan || new Date().toISOString(),
      status: guestData.status || "Belum",
      catatan: guestData.catatan || "Menunggu konfirmasi petugas piket OPD",
      createdAt: guestData.createdAt || new Date().toISOString()
    };

    if (existingIdx >= 0) {
      db[existingIdx] = { ...db[existingIdx], ...newGuest };
    } else {
      db.unshift(newGuest); // add to top
    }
    writeDB(db);
    io.emit('guestsUpdated', db);
  });

  socket.on('updateStatus', ({ id, status, waktuSelesai }) => {
    const db = readDB();
    const existing = db.find(g => g.id === id);
    if (existing && existing.status === "Selesai") {
      console.warn(`[Socket] Tamu ${id} sudah berstatus Selesai, perubahan ditolak.`);
      return;
    }
    const validStatus = ["Belum", "Selesai"].includes(status) ? status : "Belum";
    const nowWib = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) + " WIB";
    const resolvedWaktuSelesai = validStatus === "Selesai" ? (waktuSelesai || existing?.waktuSelesai || nowWib) : null;

    const updated = db.map(g => g.id === id ? { 
      ...g, 
      status: validStatus,
      waktuSelesai: resolvedWaktuSelesai
    } : g);
    writeDB(updated);
    io.emit('guestsUpdated', updated);
  });

  socket.on('deleteGuest', (id) => {
    const db = readDB();
    const updated = db.filter(g => g.id !== id);
    writeDB(updated);
    io.emit('guestsUpdated', updated);
  });

  socket.on('submitRating', ({ id, rating, feedback }) => {
    const db = readDB();
    const updated = db.map(g => g.id === id ? { ...g, rating, feedback: feedback || "", ratingDate: new Date().toISOString() } : g);
    writeDB(updated);
    io.emit('guestsUpdated', updated);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = 3001;
server.listen(PORT, () => {
  console.log(`Server lokal berjalan di http://localhost:${PORT}`);
});
