import React from 'react';
import { CheckCircle2, X, Printer, UserCheck, Building, Compass, FileText } from 'lucide-react';

export default function AlertModal({ isOpen, onClose, guestData }) {
  if (!isOpen || !guestData) return null;

  // Mengubah format "YYYY-MM-DD HH:mm WIB" menjadi "DD Bulan YYYY, pukul HH:mm WIB"
  const formatTanggalIndo = (tanggalString) => {
    if (!tanggalString) return '';
    try {
      const [datePart, timePart, tz] = tanggalString.split(' ');
      if (!datePart) return tanggalString;
      
      const dateObj = new Date(datePart);
      if (isNaN(dateObj.getTime())) return tanggalString;
      
      const bulanIndo = [
        "Januari", "Februari", "Maret", "April", "Mei", "Juni", 
        "Juli", "Agustus", "September", "Oktober", "November", "Desember"
      ];
      
      const tanggal = dateObj.getDate();
      const bulan = bulanIndo[dateObj.getMonth()];
      const tahun = dateObj.getFullYear();
      
      if (timePart) {
        return `${tanggal} ${bulan} ${tahun}, pukul ${timePart} ${tz || 'WIB'}`;
      }
      return `${tanggal} ${bulan} ${tahun}`;
    } catch (e) {
      return tanggalString;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 print:static print:inset-auto print:bg-transparent print:p-0">
      <div 
        className="relative bg-white dark:bg-slate-800 rounded-3xl max-w-lg w-full p-5 sm:p-8 shadow-2xl border border-slate-100 dark:border-slate-700/50 transform transition-all animate-in fade-in zoom-in duration-200 my-auto print:shadow-none print:border-none print:max-w-none print:w-full print:p-0 print:m-0"
        role="dialog"
      >
        {/* ========================================================= */}
        {/* TAMPILAN LAYAR (UI MODAL) - Disembunyikan saat di-print */}
        {/* ========================================================= */}
        <div className="print:hidden">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 sm:top-5 sm:right-5 p-2 rounded-full text-slate-400 hover:text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:bg-slate-800 transition-colors"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Icon & Heading */}
          <div className="text-center">
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-3 sm:mb-4 shadow-inner">
              <CheckCircle2 className="w-8 h-8 sm:w-10 sm:h-10" />
            </div>
            <h3 className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-white">
              Data Tamu Berhasil Disimpan!
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Terima kasih telah berkunjung ke instansi <strong>Pemerintah Kabupaten Bekasi</strong>. Silakan menunggu untuk dipanggil.
            </p>
          </div>

          {/* Ticket Box */}
          <div className="mt-5 sm:mt-6 bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-700/80 space-y-3">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-200 dark:border-slate-700">
              <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                ID Registrasi Tamu
              </span>
              <span className="text-xs sm:text-sm font-mono font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/40 px-2.5 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800/50">
                {guestData.id}
              </span>
            </div>

            <div className="space-y-2.5 text-xs sm:text-sm">
              <div className="flex items-start gap-2.5">
                <UserCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-slate-400 text-[10px] sm:text-[11px] font-semibold uppercase">Nama Lengkap</p>
                  <p className="font-semibold text-slate-800 dark:text-slate-100 break-words mt-1">{guestData.nama}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Building className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-slate-400 text-[10px] sm:text-[11px] font-semibold uppercase">Instansi / Asal</p>
                  <p className="font-semibold text-slate-800 dark:text-slate-100 break-words mt-1">{guestData.instansi}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Compass className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-slate-400 text-[10px] sm:text-[11px] font-semibold uppercase">Tujuan Dinas / OPD</p>
                  <p className="font-semibold text-slate-800 dark:text-slate-100 break-words mt-1">{guestData.tujuan}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <UserCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-slate-400 text-[10px] sm:text-[11px] font-semibold uppercase">Divisi / Bidang / Pegawai</p>
                  <p className="font-semibold text-slate-800 dark:text-slate-100 break-words mt-1">{guestData.divisi}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <FileText className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-slate-400 text-[10px] sm:text-[11px] font-semibold uppercase">Keperluan</p>
                  <p className="text-slate-700 dark:text-slate-200 leading-snug break-words mt-1">{guestData.keperluan}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-5 sm:mt-6 flex flex-col sm:flex-row gap-2.5 sm:gap-3">
            <button
              onClick={() => window.print()}
              type="button"
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:bg-slate-900 font-medium text-xs sm:text-sm active:scale-95 transition-all"
            >
              <Printer className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              <span>Cetak Bukti Tamu</span>
            </button>
            <button
              onClick={onClose}
              type="button"
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs sm:text-sm shadow-md shadow-emerald-600/20 active:scale-95 transition-all"
            >
              <span>Selesai & Tutup</span>
            </button>
          </div>
        </div>

        {/* ========================================================= */}
        {/* TAMPILAN CETAK (PRINT) - Format Administrasi Resmi */}
        {/* ========================================================= */}
        <div className="hidden print:block text-black font-serif print:p-8">
          {/* KOP Surat Resmi */}
          <div className="flex items-center gap-6 border-b-[3px] border-black pb-4 mb-1">
            <img src="/logo-bekasi.png" alt="Logo Bekasi" className="w-24 h-24 object-contain shrink-0" />
            <div className="text-center flex-1 pr-6">
              <h2 className="text-xl font-bold uppercase tracking-wide">
                Pemerintah Kabupaten Bekasi
              </h2>
              <h1 className="text-2xl font-extrabold mt-1">
                BUKU TAMU DIGITAL TERPADU
              </h1>
              <p className="text-sm mt-1.5 whitespace-nowrap">
                Komplek Perkantoran Pemkab Bekasi, Desa Sukamahi, Kec. Cikarang Pusat 17530
              </p>
            </div>
          </div>
          <div className="border-b border-black mb-6"></div>

          {/* Judul Surat */}
          <div className="text-center mb-8">
            <h3 className="text-lg font-bold underline underline-offset-4">
              TANDA TERIMA KUNJUNGAN TAMU
            </h3>
            <p className="text-sm mt-1">Nomor Registrasi: <span className="font-mono font-bold">{guestData.id}</span></p>
          </div>

          {/* Isi Surat / Tabel */}
          <div className="mb-8 text-sm leading-relaxed text-justify">
            <p className="mb-4">Pada hari ini, tanggal <strong>{formatTanggalIndo(guestData.waktuKedatangan)}</strong>, telah diterima pendaftaran kunjungan tamu pada instansi Pemerintah Kabupaten Bekasi dengan rincian identitas sebagai berikut:</p>
            
            <table className="w-full border-collapse mb-6 ml-4">
              <tbody>
                <tr>
                  <td className="w-1/3 py-2 pr-4 font-semibold align-top">Nama Lengkap</td>
                  <td className="w-[1%] py-2 align-top">:</td>
                  <td className="py-2 pl-4 align-top font-bold uppercase">{guestData.nama}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-semibold align-top">Instansi / Asal</td>
                  <td className="py-2 align-top">:</td>
                  <td className="py-2 pl-4 align-top">{guestData.instansi}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-semibold align-top">Tujuan Dinas / OPD</td>
                  <td className="py-2 align-top">:</td>
                  <td className="py-2 pl-4 align-top">{guestData.tujuan}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-semibold align-top">Divisi / Bidang / Pegawai</td>
                  <td className="py-2 align-top">:</td>
                  <td className="py-2 pl-4 align-top">{guestData.divisi}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-semibold align-top">Keperluan Kunjungan</td>
                  <td className="py-2 align-top">:</td>
                  <td className="py-2 pl-4 align-top">{guestData.keperluan}</td>
                </tr>
              </tbody>
            </table>

            <p>Demikian tanda terima ini dicetak melalui Sistem Buku Tamu Digital Terpadu sebagai bukti registrasi kedatangan yang sah. Tanda terima ini harap ditunjukkan kepada petugas terkait.</p>
          </div>

          {/* Kolom Tanda Tangan */}
          <div className="flex justify-between mt-16 text-center text-sm px-8">
            <div className="w-1/3">
              <p className="mb-24">Tamu Kunjungan,</p>
              <p className="font-bold underline decoration-1 uppercase">{guestData.nama}</p>
            </div>
            <div className="w-1/3">
              <p className="mb-24">Petugas Piket / Penerima Tamu,</p>
              <p className="font-bold underline decoration-1">( ........................................ )</p>
            </div>
          </div>
        </div>


      </div>
    </div>
  );
}
