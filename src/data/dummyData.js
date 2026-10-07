// Daftar Lengkap Dinas / OPD Pemerintah Kabupaten Bekasi
export const OPD_BEKASI_OPTIONS = [
  "Diskominfosantik", "DPMPTSP", "Disdukcapil", "Dinas Kesehatan",
  "Dinas Pendidikan", "Dinas Perhubungan", "Dinas Tenaga Kerja",
  "Dinas Sosial", "Dinas SDABMBK (PUPR)", "Disperkimtan",
  "Dinas Lingkungan Hidup", "Disdagperin", "Diskop UKM", "Disbudpora",
  "Dinas Pertanian", "Dinas Perikanan dan Kelautan", "Dinas Pemadam Kebakaran",
  "Bappeda", "Bapenda", "BKPSDM", "BPKD", "Kesbangpol", "BPBD",
  "Sekretariat Daerah (Setda)", "Sekretariat DPRD (Setwan)",
  "Satpol PP", "Inspektorat Daerah", "RSUD Kabupaten Bekasi"
];

export const BIDANG_OPTIONS = OPD_BEKASI_OPTIONS;

export const INITIAL_GUESTS = [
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
    feedback: "Pelayanan sangat baik dan cepat!"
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
    feedback: "Sangat membantu, namun antrian cukup panjang."
  },
  {
    id: "TMU-2026-003",
    nama: "Rian Hidayat, S.T",
    instansi: "Balai Besar Wilayah Sungai (BBWS)",
    noHp: "087712348899",
    tujuan: "Dinas SDABMBK (PUPR)",
    divisi: "Bidang Pengelolaan Sumber Daya Air (PSDA)",
    keperluan: "Sinkronisasi program normalisasi sungai dan penanganan banjir wilayah Cikarang",
    waktuKedatangan: "2026-08-28 10:00 WIB",
    status: "Belum",
    catatan: "Menunggu di Ruang Rapat Dinas SDABMBK"
  },
  {
    id: "TMU-2026-004",
    nama: "Hendra Wijaya, S.Kom",
    instansi: "BPK RI Perwakilan Jawa Barat",
    noHp: "082187654321",
    tujuan: "Inspektorat Daerah",
    divisi: "Inspektur Daerah",
    keperluan: "Entry meeting pemeriksaan kepatuhan belanja modal APBD Kabupaten Bekasi",
    waktuKedatangan: "2026-08-28 11:30 WIB",
    status: "Belum",
    catatan: "Audiensi bersama Inspektur Daerah"
  },
  {
    id: "TMU-2026-005",
    nama: "Annisa Putri & Tim",
    instansi: "Universitas Indonesia (Fakultas Kesehatan Masyarakat)",
    noHp: "081399887766",
    tujuan: "Dinas Kesehatan",
    divisi: "Bidang Kesehatan Masyarakat",
    keperluan: "Riset evaluasi penurunan angka stunting di puskesmas wilayah Kabupaten Bekasi",
    waktuKedatangan: "2026-08-28 13:10 WIB",
    status: "Belum",
    catatan: "Verifikasi surat izin penelitian"
  }
];

// ============================================================
// localStorage fallback (dipakai saat Firebase belum dikonfigurasi)
// ============================================================
const STORAGE_KEY = "pemda_bekasi_buku_tamu_data";
const LEGACY_KEY = "diskominfosantik_buku_tamu_data";
let inMemoryStorage = null;

const getGuestsLocal = () => {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return (inMemoryStorage || INITIAL_GUESTS).map(g => ({ ...g, firestoreId: g.firestoreId || g.id }));
    }
    let data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      const legacy = localStorage.getItem(LEGACY_KEY);
      if (legacy) { 
        data = legacy; 
        localStorage.setItem(STORAGE_KEY, legacy); 
      } else { 
        const seeded = INITIAL_GUESTS.map(g => ({ ...g, firestoreId: g.id }));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded)); 
        return seeded; 
      }
    }
    const parsed = JSON.parse(data);
    const list = Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_GUESTS;
    return list.map(g => ({ ...g, firestoreId: g.firestoreId || g.id }));
  } catch { 
    return (inMemoryStorage || INITIAL_GUESTS).map(g => ({ ...g, firestoreId: g.firestoreId || g.id })); 
  }
};

const saveGuestsLocal = (guests) => {
  if (!Array.isArray(guests)) return;
  inMemoryStorage = guests;
  try { if (typeof window !== "undefined" && window.localStorage) localStorage.setItem(STORAGE_KEY, JSON.stringify(guests)); }
  catch (e) { console.warn("Gagal simpan ke localStorage:", e); }
};

const getFormattedWIBTime = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())} WIB`;
};

// ============================================================
// Socket.IO Functions (Lokal Server)
// ============================================================
import socket from '../socketClient';

export const getGuests = async () => {
  try {
    const res = await fetch('http://localhost:3001/api/guests');
    if (!res.ok) throw new Error('Gagal fetch API');
    return await res.json();
  } catch (e) {
    console.error('Server lokal tidak menyala, menggunakan fallback:', e);
    return getGuestsLocal();
  }
};

export const addGuest = async (guestData) => {
  return new Promise((resolve) => {
    const year = new Date().getFullYear();
    const tempGuest = {
      nama: (guestData?.nama || "").trim(),
      instansi: (guestData?.instansi || "").trim(),
      noHp: (guestData?.noHp || "").trim(),
      tujuan: guestData?.tujuan || "Diskominfosantik",
      divisi: (guestData?.divisi || "").trim(),
      keperluan: (guestData?.keperluan || "").trim(),
      waktuKedatangan: getFormattedWIBTime()
    };
    socket.emit('addGuest', tempGuest);
    resolve(tempGuest);
  });
};

export const updateGuestStatus = async (id, newStatus) => {
  const validStatus = ["Belum", "Selesai"].includes(newStatus) ? newStatus : "Belum";
  socket.emit('updateStatus', { id, status: validStatus });
};

export const deleteGuest = async (id) => {
  socket.emit('deleteGuest', id);
};

export const submitGuestRating = async (id, ratingValue, feedback) => {
  socket.emit('submitRating', { id, rating: ratingValue, feedback });
};
