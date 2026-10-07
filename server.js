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

const writeDB = (data) => {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
};

app.get('/api/guests', (req, res) => {
  res.json(readDB());
});

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('addGuest', (guestData) => {
    const db = readDB();
    const year = new Date().getFullYear();
    const newGuest = {
      id: `TMU-${year}-${String(db.length + 1).padStart(3, "0")}`,
      ...guestData,
      status: "Belum",
      catatan: "Menunggu konfirmasi petugas piket OPD",
      createdAt: new Date().toISOString()
    };
    db.unshift(newGuest); // add to top
    writeDB(db);
    io.emit('guestsUpdated', db);
  });

  socket.on('updateStatus', ({ id, status }) => {
    const db = readDB();
    const updated = db.map(g => g.id === id ? { ...g, status } : g);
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
