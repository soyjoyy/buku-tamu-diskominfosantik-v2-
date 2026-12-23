import { detectInputAnomaly, sanitizeInput } from './securityValidator';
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

// Mapping kode registrasi per OPD/Dinas (Point 3)
export const OPD_CODE_MAP = {
  "Diskominfosantik": "DKIS",
  "DPMPTSP": "DPMPTSP",
  "Disdukcapil": "DKCP",
  "Dinas Kesehatan": "DKES",
  "Dinas Pendidikan": "DPND",
  "Dinas Perhubungan": "DHUB",
  "Dinas Tenaga Kerja": "DTKR",
  "Dinas Sosial": "DSOS",
  "Dinas SDABMBK (PUPR)": "DPUPR",
  "Disperkimtan": "DPKT",
  "Dinas Lingkungan Hidup": "DLH",
  "Disdagperin": "DDGP",
  "Diskop UKM": "DKUM",
  "Disbudpora": "DBDP",
  "Dinas Pertanian": "DPTN",
  "Dinas Perikanan dan Kelautan": "DPKL",
  "Dinas Pemadam Kebakaran": "DPMK",
  "Bappeda": "BPPD",
  "Bapenda": "BPND",
  "BKPSDM": "BKPSDM",
  "BPKD": "BPKD",
  "Kesbangpol": "KBP",
  "BPBD": "BPBD",
  "Sekretariat Daerah (Setda)": "SETDA",
  "Sekretariat DPRD (Setwan)": "SETWAN",
  "Satpol PP": "SPP",
  "Inspektorat Daerah": "IRDA",
  "RSUD Kabupaten Bekasi": "RSUD"
};

export const getOpdCode = (tujuan) => {
  if (!tujuan) return "DKIS";
  if (OPD_CODE_MAP[tujuan]) return OPD_CODE_MAP[tujuan];
  const found = Object.keys(OPD_CODE_MAP).find(k => k.toLowerCase() === String(tujuan).toLowerCase());
  if (found) return OPD_CODE_MAP[found];
  const clean = String(tujuan).replace(/[^a-zA-Z ]/g, "").trim();
  const words = clean.split(/\s+/);
  if (words.length > 1) {
    return words.slice(0, 4).map(w => w[0].toUpperCase()).join("");
  }
  return clean.substring(0, 4).toUpperCase() || "TMU";
};

export const INITIAL_GUESTS = [
  {
    id: "DKCP-2026-002",
    nama: "Ghina Aura",
    instansi: "Cibitung",
    noHp: "089528435145",
    tujuan: "Disdukcapil",
    divisi: "bapak yuyus",
    keperluan: "pengen ketemuuu",
    waktuKedatangan: "2026-09-10 13:48 WIB",
    waktuSelesai: "2026-09-10 14:15 WIB",
    status: "Selesai",
    catatan: "Selesai dilayani di Disdukcapil"
  },
  {
    id: "DKCP-2026-001",
    nama: "Ahmad Said Abdurrahman",
    instansi: "Universitas pendidikan Indonesia",
    noHp: "089528435145",
    tujuan: "Disdukcapil",
    divisi: "pegawai",
    keperluan: "nyari ktp",
    waktuKedatangan: "2026-09-02 09:57 WIB",
    waktuSelesai: "2026-09-02 10:30 WIB",
    status: "Selesai",
    catatan: "Selesai dilayani di Disdukcapil"
  },
  {
    id: "DKIS-2026-001",
    nama: "Dr. Bambang Setiawan, M.Kom",
    instansi: "Kementerian Kominfo RI",
    noHp: "081234567890",
    tujuan: "Diskominfosantik",
    divisi: "Bidang Aplikasi Informatika (APTIKA)",
    keperluan: "Koordinasi integrasi Pusat Data Nasional (PDN) dan arsitektur SPBE Pemda Kab. Bekasi",
    waktuKedatangan: "2026-08-28 08:30 WIB",
    waktuSelesai: "2026-08-28 09:20 WIB",
    status: "Selesai",
    catatan: "Diterima di Ruang Command Center Diskominfosantik",
    rating: 5,
    feedback: "Pelayanan sangat baik dan cepat tanggap!"
  },
  {
    id: "DPMPTSP-2026-001",
    nama: "Siti Rahmawati, S.Sos",
    instansi: "PT. Jababeka Infrastruktur",
    noHp: "085698765432",
    tujuan: "DPMPTSP",
    divisi: "Bidang Penanaman Modal",
    keperluan: "Konsultasi percepatan izin operasional kawasan industri dan perizinan OSS-RBA",
    waktuKedatangan: "2026-08-28 09:15 WIB",
    waktuSelesai: "2026-08-28 10:05 WIB",
    status: "Selesai",
    catatan: "Pelayanan Loket Investasi DPMPTSP",
    rating: 4,
    feedback: "Sangat membantu dalam proses perizinan, petugas ramah."
  },
  {
    id: "DKIS-2026-002",
    nama: "said",
    instansi: "pwk",
    noHp: "089528435145",
    tujuan: "Diskominfosantik",
    divisi: "b",
    keperluan: "persatuan",
    waktuKedatangan: "2026-10-02 14:48 WIB",
    waktuSelesai: "2026-10-02 15:10 WIB",
    status: "Selesai",
    catatan: "Menunggu konfirmasi petugas piket OPD"
  },
  {
    id: "IRDA-2026-001",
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
    id: "DKES-2026-001",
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
// localStorage storage & fallback
// ============================================================
const STORAGE_KEY = "pemda_bekasi_buku_tamu_data_v2";
const LEGACY_KEY = "pemda_bekasi_buku_tamu_data";
let inMemoryStorage = null;

export const generateNewGuestId = (tujuan, currentGuests = []) => {
  const code = getOpdCode(tujuan);
  const year = new Date().getFullYear();
  let maxNum = 0;
  
  const regex = new RegExp(`^${code}-${year}-(\\d+)`, 'i');
  (currentGuests || []).forEach(g => {
    if (g && g.id) {
      const match = String(g.id).match(regex);
      if (match) {
        const num = parseInt(match[1], 10);
        if (!isNaN(num) && num > maxNum) {
          maxNum = num;
        }
      }
    }
  });

  return `${code}-${year}-${String(maxNum + 1).padStart(3, "0")}`;
};

export const getGuestsLocal = () => {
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

export const saveGuestsLocal = (guests) => {
  if (!Array.isArray(guests)) return;
  inMemoryStorage = guests;
  try { 
    if (typeof window !== "undefined" && window.localStorage) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(guests)); 
    }
  } catch (e) { 
    console.warn("Gagal simpan ke localStorage:", e); 
  }
};

const notifyLocalUpdate = (data) => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent('guestsUpdatedLocal', { detail: data }));
  }
};

const getFormattedWIBTime = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())} WIB`;
};

// ============================================================
// Socket.IO & API Functions (Sinkronisasi Server + LocalStorage)
// ============================================================
import socket from '../socketClient';

export const getGuests = async () => {
  const host = typeof window !== 'undefined' && window.location.hostname ? window.location.hostname : 'localhost';
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1200);
    const res = await fetch(`http://${host}:3001/api/guests`, { signal: controller.signal });
    clearTimeout(timeoutId);
    if (!res.ok) throw new Error('Gagal fetch API');
    const data = await res.json();
    if (Array.isArray(data) && data.length > 0) {
      saveGuestsLocal(data);
      return data;
    }
    return getGuestsLocal();
  } catch (e) {
    return getGuestsLocal();
  }
};

export const addGuest = async (guestData) => {
  // Pengecekan Anomali & Injeksi Kode pada Data Tamu
  const anomalyNama = detectInputAnomaly(guestData?.nama, 'nama');
  if (anomalyNama.isAnomaly) {
    throw new Error(anomalyNama.reason);
  }
  const anomalyInstansi = detectInputAnomaly(guestData?.instansi, 'text');
  if (anomalyInstansi.isAnomaly) {
    throw new Error(anomalyInstansi.reason);
  }
  const anomalyKeperluan = detectInputAnomaly(guestData?.keperluan, 'text');
  if (anomalyKeperluan.isAnomaly) {
    throw new Error(anomalyKeperluan.reason);
  }

  const currentGuests = getGuestsLocal();
  const tujuanDinas = guestData?.tujuan || "Diskominfosantik";
  const newId = generateNewGuestId(tujuanDinas, currentGuests);

  const newGuest = {
    id: newId,
    firestoreId: newId,
    nama: (guestData?.nama || "").trim(),
    instansi: (guestData?.instansi || "").trim(),
    noHp: (guestData?.noHp || "").trim(),
    tujuan: tujuanDinas,
    divisi: (guestData?.divisi || "").trim(),
    keperluan: (guestData?.keperluan || "").trim(),
    waktuKedatangan: getFormattedWIBTime(),
    waktuSelesai: null,
    status: "Belum",
    catatan: "Menunggu konfirmasi petugas piket OPD",
    createdAt: new Date().toISOString()
  };

  // 1. Simpan langsung ke localStorage agar tidak pernah hilang
  const updatedGuests = [newGuest, ...currentGuests.filter(g => g.id !== newId)];
  saveGuestsLocal(updatedGuests);
  notifyLocalUpdate(updatedGuests);

  // 2. Kirim via Socket.IO jika server online
  try {
    if (socket && socket.connected) {
      socket.emit('addGuest', newGuest);
    }
  } catch (e) {
    console.warn('Socket emit error:', e);
  }

  // 3. Fallback request ke REST API
  const host = typeof window !== 'undefined' && window.location.hostname ? window.location.hostname : 'localhost';
  try {
    fetch(`http://${host}:3001/api/guests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newGuest)
    }).catch(() => {});
  } catch (e) {}

  return newGuest;
};

export const updateGuestStatus = async (id, newStatus) => {
  const currentGuests = getGuestsLocal();
  const targetGuest = currentGuests.find(g => g.id === id || g.firestoreId === id);

  // Aturan flow permanen: Jika sudah selesai, tidak boleh diubah lagi
  if (targetGuest && targetGuest.status === "Selesai") {
    console.warn("Status 'Selesai' sudah permanen dan tidak dapat diubah kembali.");
    return false;
  }

  const validStatus = ["Belum", "Selesai"].includes(newStatus) ? newStatus : "Belum";
  const waktuSelesaiNow = validStatus === "Selesai" ? getFormattedWIBTime() : null;

  const updatedGuests = currentGuests.map(g => {
    if (g.id === id || g.firestoreId === id) {
      return { 
        ...g, 
        status: validStatus,
        waktuSelesai: validStatus === "Selesai" ? (g.waktuSelesai || waktuSelesaiNow) : null
      };
    }
    return g;
  });

  saveGuestsLocal(updatedGuests);
  notifyLocalUpdate(updatedGuests);

  try {
    if (socket && socket.connected) {
      socket.emit('updateStatus', { id, status: validStatus, waktuSelesai: waktuSelesaiNow });
    }
  } catch (e) {
    console.warn('Socket updateStatus error:', e);
  }

  const host = typeof window !== 'undefined' && window.location.hostname ? window.location.hostname : 'localhost';
  try {
    fetch(`http://${host}:3001/api/guests/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: validStatus, waktuSelesai: waktuSelesaiNow })
    }).catch(() => {});
  } catch (e) {}

  return true;
};

export const deleteGuest = async (id) => {
  const currentGuests = getGuestsLocal();
  const updatedGuests = currentGuests.filter(g => g.id !== id && g.firestoreId !== id);
  saveGuestsLocal(updatedGuests);
  notifyLocalUpdate(updatedGuests);

  try {
    if (socket && socket.connected) {
      socket.emit('deleteGuest', id);
    }
  } catch (e) {
    console.warn('Socket deleteGuest error:', e);
  }

  const host = typeof window !== 'undefined' && window.location.hostname ? window.location.hostname : 'localhost';
  try {
    fetch(`http://${host}:3001/api/guests/${id}`, {
      method: 'DELETE'
    }).catch(() => {});
  } catch (e) {}
};

export const submitGuestRating = async (id, ratingValue, feedback) => {
  const currentGuests = getGuestsLocal();
  const updatedGuests = currentGuests.map(g => (g.id === id || g.firestoreId === id) 
    ? { ...g, rating: ratingValue, feedback: feedback || "", ratingDate: new Date().toISOString() } 
    : g
  );
  saveGuestsLocal(updatedGuests);
  notifyLocalUpdate(updatedGuests);

  try {
    if (socket && socket.connected) {
      socket.emit('submitRating', { id, rating: ratingValue, feedback });
    }
  } catch (e) {
    console.warn('Socket submitRating error:', e);
  }

  const host = typeof window !== 'undefined' && window.location.hostname ? window.location.hostname : 'localhost';
  try {
    fetch(`http://${host}:3001/api/guests/${id}/rating`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rating: ratingValue, feedback })
    }).catch(() => {});
  } catch (e) {}
};
