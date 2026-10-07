# Buku Tamu Digital - Dinas Komunikasi, Informatika, Statistik dan Persandian (Diskominfosantik)

Aplikasi web modern **Buku Tamu Digital Diskominfosantik** berbasis **React (Vite)** dan **Tailwind CSS** dengan arsitektur modular, antarmuka ultra-responsif (mendukung HP, Tablet, Laptop & Desktop), anti-bug, dan dapat diakses dari perangkat manapun dalam jaringan lokal.

---

## 🚀 Fitur Utama

1. **Halaman Publik Form Tamu (`/`)**
   - Header resmi Diskominfosantik dengan jam & tanggal digital realtime.
   - Form input modern:
     - Nama Lengkap (Validasi minimal 3 karakter)
     - Instansi / Lembaga / Asal Tamu
     - Nomor HP / WhatsApp (Sanitasi angka/telepon)
     - Tujuan Bidang / Bertemu Siapa (Dropdown Bidang Diskominfosantik)
     - Keperluan Kunjungan (Textarea minimal 5 karakter)
   - Validasi formulir interaktif anti-bug & anti double-submission.
   - Modal Tiket Registrasi Tamu otomatis dengan tombol cetak bukti.
   - Otomatis mengosongkan form dan menyimpan data ke `localStorage` (dengan fallback memori).
   - Card informasi jam layanan dan alur kunjungan resmi.

2. **Halaman Login Admin (`/login`)**
   - Card login terpusat dengan efek glassmorphism profesional.
   - Input username dan password dengan fitur show/hide password.
   - Kredensial demo: `admin` / `admin`.

3. **Halaman Dashboard Admin (`/admin/dashboard`)**
   - Sidebar navigasi responsif dengan profil admin dan status piket (bisa ditutup dengan tombol ESC).
   - 3 Card statistik rekapitulasi (Total Tamu, Status: Belum, Status: Selesai).
   - Tabel Data Tamu responsif dengan horizontal scroll container.
   - **Fitur Kontrol:**
     - **Filter Tanggal**: Memilih tanggal spesifik kunjungan.
     - **Export ke Excel**: Mengunduh data tamu ke format `.csv` ber-BOM UTF-8 (kompatibel langsung dibuka di Microsoft Excel).
     - **Pencarian Cepat**: Filter realtime berdasarkan nama, instansi, ID, atau keperluan.
     - **Filter Status & Filter Bidang**.
     - **Ubah Status**: Mengubah status tamu (`Belum` / `Selesai`).
     - **Detail & Hapus**: Modal detail lengkap dan hapus data.

---

## 📱 Akses dari HP / Perangkat Lain (Bisa Dibuka di Mana Saja)

Server Vite telah dikonfigurasi dengan `host: true` sehingga bisa dibuka dari smartphone, tablet, atau komputer lain di jaringan Wi-Fi/LAN yang sama:

1. **Jalankan Aplikasi:**
   ```bash
   npm run dev
   ```

2. **Lihat Output Terminal:**
   ```
     VITE v5.4.11  ready in 350 ms

     ➜  Local:   http://localhost:5173/
     ➜  Network: http://192.168.x.x:5173/
   ```

3. **Buka di HP / Tablet:**
   Ketik alamat **Network** (contoh: `http://192.168.1.10:5173`) pada browser di smartphone/tablet Anda yang terhubung ke jaringan Wi-Fi yang sama.

---

## 🛠️ Perintah Pengembangan

- **Mode Pengembangan:** `npm run dev`
- **Build Produksi:** `npm run build`
- **Preview Build:** `npm run preview`
