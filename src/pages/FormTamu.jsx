import React, { useState, useEffect } from 'react';
import Select from 'react-select';
import { 
  User, 
  Building2, 
  Phone, 
  Send, 
  CheckCircle, 
  Sparkles, 
  Info, 
  Clock, 
  ShieldAlert, 
  MapPin,
  Link as LinkIcon
} from 'lucide-react';
import Navbar from '../components/Navbar';
import AlertModal from '../components/AlertModal';
import ActionModal from '../components/ActionModal';
import RatingModal from '../components/RatingModal';
import { OPD_BEKASI_OPTIONS, addGuest } from '../data/dummyData';
import { detectInputAnomaly } from '../data/securityValidator';

// Format opsi OPD Kabupaten Bekasi untuk library react-select
const selectOptions = OPD_BEKASI_OPTIONS.map((opd) => ({
  value: opd,
  label: opd
}));

export default function FormTamu() {
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [formData, setFormData] = useState({
    nama: '',
    instansi: '',
    noHp: '',
    tujuan: '',
    divisi: '',
    keperluan: ''
  });
  const [isMttDetected, setIsMttDetected] = useState(false);

  // Poin 2: Auto-Fill Nama Tamu via Query Parameter HTML MTT (?mtt= atau ?to= atau ?nama=)
  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && window.location.search) {
        const params = new URLSearchParams(window.location.search);
        const mttVal = params.get('mtt') || params.get('to') || params.get('nama');
        const instansiVal = params.get('instansi') || params.get('asal');
        const tujuanVal = params.get('tujuan') || params.get('opd');

        if (mttVal) {
          const decodedNama = decodeURIComponent(mttVal.replace(/\+/g, ' '));
          setFormData(prev => ({ ...prev, nama: decodedNama }));
          setIsMttDetected(true);
        }
        if (instansiVal) {
          setFormData(prev => ({ ...prev, instansi: decodeURIComponent(instansiVal.replace(/\+/g, ' ')) }));
        }
        if (tujuanVal) {
          const matched = OPD_BEKASI_OPTIONS.find(o => o.toLowerCase() === tujuanVal.toLowerCase());
          if (matched) {
            setFormData(prev => ({ ...prev, tujuan: matched }));
          }
        }
      }
    } catch (e) {
      console.warn('Gagal membaca query parameter MTT:', e);
    }
  }, []);

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedGuest, setSubmittedGuest] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [actionModal, setActionModal] = useState({
    isOpen: false,
    title: '',
    message: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  // Handler khusus untuk react-select
  const handleSelectTujuan = (selectedOption) => {
    setFormData((prev) => ({
      ...prev,
      tujuan: selectedOption ? selectedOption.value : ''
    }));
    if (errors.tujuan) {
      setErrors((prev) => ({ ...prev, tujuan: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    const namaClean = formData.nama.trim();
    const instansiClean = formData.instansi.trim();
    const noHpClean = formData.noHp.trim();
    const divisiClean = formData.divisi.trim();
    const keperluanClean = formData.keperluan.trim();

    if (!namaClean) {
      newErrors.nama = 'Nama lengkap wajib diisi';
    } else if (namaClean.length < 3) {
      newErrors.nama = 'Nama minimal 3 karakter';
    }

    if (!instansiClean) {
      newErrors.instansi = 'Instansi / asal pengunjung wajib diisi';
    }

    if (!noHpClean) {
      newErrors.noHp = 'Nomor HP / WhatsApp wajib diisi';
    } else if (!/^[0-9+ -]{8,18}$/.test(noHpClean)) {
      newErrors.noHp = 'Format nomor HP tidak valid (hanya angka/tanda +)';
    }

    if (!formData.tujuan) {
      newErrors.tujuan = 'Silakan cari dan pilih Dinas / OPD yang Anda tuju';
    }

    if (!divisiClean) {
      newErrors.divisi = 'Tujuan Divisi / Bidang / Pegawai wajib diisi';
    }

    if (!keperluanClean) {
      newErrors.keperluan = 'Keperluan kunjungan wajib dijelaskan';
    } else if (keperluanClean.length < 5) {
      newErrors.keperluan = 'Jelaskan keperluan kunjungan minimal 5 karakter';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validate()) return;

    setIsSubmitting(true);

    try {
      const createdGuest = await addGuest(formData);
      setSubmittedGuest(createdGuest);
      setShowModal(true);
      
      // Kosongkan form kembali secara bersih
      setFormData({
        nama: '',
        instansi: '',
        noHp: '',
        tujuan: '',
        divisi: '',
        keperluan: ''
      });
    } catch (err) {
      console.error("Gagal menyimpan data tamu:", err);
      setActionModal({
        isOpen: true,
        title: 'Gagal Menyimpan',
        message: 'Terjadi kendala saat menyimpan data. Silakan coba lagi.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Custom styling react-select agar selaras dengan tema Tailwind Disemerald / Pemkab Bekasi
  const customSelectStyles = {
    control: (base, state) => {
      const isDark = document.documentElement.classList.contains('dark');
      return {
        ...base,
        minHeight: '44px',
        borderColor: errors.tujuan
          ? '#fb7185'
          : state.isFocused 
            ? '#10b981' 
            : (isDark ? '#334155' : '#cbd5e1'),
        backgroundColor: errors.tujuan
          ? (isDark ? 'rgba(225, 29, 72, 0.2)' : 'rgba(255, 241, 242, 0.6)')
          : (isDark ? '#1e293b' : '#ffffff'),
        boxShadow: state.isFocused 
          ? (isDark ? '0 0 0 1px #10b981' : '0 0 0 2px rgba(16, 185, 129, 0.2)') 
          : 'none',
        '&:hover': {
          borderColor: state.isFocused ? '#10b981' : (isDark ? '#475569' : '#94a3b8')
        },
        borderRadius: '0.75rem',
        cursor: 'pointer'
      };
    },
    valueContainer: (base) => ({
      ...base,
      padding: '2px 8px'
    }),
    placeholder: (base) => {
      const isDark = document.documentElement.classList.contains('dark');
      return {
        ...base,
        color: isDark ? '#94a3b8' : '#94a3b8',
        fontSize: '0.875rem'
      };
    },
    singleValue: (base) => {
      const isDark = document.documentElement.classList.contains('dark');
      return {
        ...base,
        color: isDark ? '#f8fafc' : '#0f172a', // slate-50 / slate-900
        fontWeight: '600'
      };
    },
    input: (base) => {
      const isDark = document.documentElement.classList.contains('dark');
      return {
        ...base,
        color: isDark ? '#f8fafc' : '#0f172a',
      };
    },
    menu: (base) => {
      const isDark = document.documentElement.classList.contains('dark');
      return {
        ...base,
        backgroundColor: isDark ? '#1e293b' : '#ffffff',
        border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
        borderRadius: '0.75rem',
        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        zIndex: 50,
        overflow: 'hidden'
      };
    },
    menuList: (base) => ({
      ...base,
      padding: '6px',
      maxHeight: '260px'
    }),
    option: (base, state) => {
      const isDark = document.documentElement.classList.contains('dark');
      return {
        ...base,
        borderRadius: '0.5rem',
        margin: '2px 0',
        padding: '10px 14px',
        fontSize: '0.875rem',
        cursor: 'pointer',
        fontWeight: state.isSelected ? '700' : '500',
        backgroundColor: state.isSelected
          ? '#059669' // emerald-600
          : state.isFocused
          ? (isDark ? '#334155' : '#ecfdf5') // slate-700 / emerald-50
          : 'transparent',
        color: state.isSelected 
          ? '#ffffff' 
          : state.isFocused 
          ? (isDark ? '#f8fafc' : '#047857') // slate-50 / emerald-700
          : (isDark ? '#cbd5e1' : '#1e293b'), // slate-300 / slate-800
        '&:active': {
          backgroundColor: '#10b981', // emerald-500
          color: '#ffffff'
        }
      };
    },
    indicatorSeparator: () => ({
      display: 'none'
    }),
    dropdownIndicator: (base, state) => ({
      ...base,
      color: state.isFocused ? '#10b981' : '#94a3b8',
      '&:hover': {
        color: '#10b981'
      },
      padding: '6px 8px'
    }),
    clearIndicator: (base) => ({
      ...base,
      color: '#94a3b8',
      '&:hover': {
        color: '#e11d48'
      },
      padding: '6px 8px',
      cursor: 'pointer'
    }),
    noOptionsMessage: (base) => {
      const isDark = document.documentElement.classList.contains('dark');
      return {
        ...base,
        fontSize: '0.875rem',
        color: isDark ? '#94a3b8' : '#64748b',
        padding: '16px'
      };
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-emerald-50 print:bg-white dark:bg-slate-800 relative">
      {/* Pola Dotted Background agar tidak terlalu polos putih/biru */}
      <div className="absolute inset-0 pointer-events-none print:hidden z-0" style={{ backgroundImage: 'radial-gradient(#059669 1px, transparent 1px)', backgroundSize: '32px 32px', opacity: '0.08' }}></div>

      <div className="print:hidden relative z-10">
        <Navbar />
      </div>

      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 lg:py-10 print:hidden relative z-10">
        
        {/* Banner Hero Pengantar Pemda Kabupaten Bekasi */}
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-emerald-800 via-emerald-600 to-emerald-900 text-white p-5 sm:p-8 lg:p-10 mb-5 sm:mb-8 shadow-2xl border border-emerald-500/30">
          
          {/* Ornamen Latar & Logo Samar */}
          <div className="absolute top-0 right-0 w-full h-full overflow-hidden pointer-events-none">
            <div className="absolute -right-20 -top-20 w-96 h-96 bg-bekasi-gold/30 rounded-full blur-3xl mix-blend-overlay"></div>
            <img src="/logo-bekasi.png" alt="" className="absolute -right-4 top-1/2 -translate-y-1/2 w-72 opacity-10 mix-blend-overlay" />
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-7">
            <div className="shrink-0 bg-white dark:bg-slate-800/95 p-3 rounded-2xl shadow-xl backdrop-blur-sm border border-white/20 transform hover:scale-105 transition-transform">
              <img src="/logo-bekasi.png" alt="Pemkab Bekasi" className="w-16 h-20 sm:w-20 sm:h-24 object-contain" />
            </div>
            
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-slate-800/15 backdrop-blur-md border border-white/20 text-[10px] sm:text-xs font-semibold tracking-wide text-bekasi-light mb-3">
                <MapPin className="w-3.5 h-3.5 text-bekasi-gold shrink-0" />
                <span>Pemerintah Kabupaten Bekasi &bull; Sistem Terpadu</span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-emerald-100">
                Buku Tamu Digital Instansi / OPD
              </h2>
              <p className="mt-2.5 text-xs sm:text-sm text-emerald-50 leading-relaxed font-medium">
                Selamat datang! Silakan isi formulir kehadiran di bawah ini dan ketik pada kolom pencarian untuk memilih Dinas / Badan yang Anda tuju di Lingkungan Pemerintah Kabupaten Bekasi.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-start">
          
          {/* Sisi Kiri: Form Tamu */}
          <div className="lg:col-span-8">
            <div className="bg-white dark:bg-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-7 lg:p-9 border border-slate-200 dark:border-slate-700/90 shadow-soft">
              
              <div className="border-b border-slate-100 dark:border-slate-700/50 pb-3.5 sm:pb-4 mb-5 sm:mb-6 flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-base sm:text-xl font-bold text-slate-900 dark:text-white">
                    Formulir Kunjungan Tamu
                  </h3>
                  <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Lengkapi identitas dan maksud kedinasan Anda secara akurat.
                  </p>
                </div>
                <span className="text-[10px] sm:text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 shrink-0">
                  Formulir Wajib
                </span>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
                
                {/* 1. Nama Lengkap */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="nama" className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200">
                      Nama Lengkap <span className="text-rose-500">*</span>
                    </label>
                    {isMttDetected ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                        <LinkIcon className="w-3 h-3" /> Terisi Otomatis (Link MTT)
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-400 font-normal hidden sm:inline">
                        Mendukung Parameter URL (?mtt=Nama)
                      </span>
                    )}
                  </div>
                  <div className="relative rounded-xl">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <User className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <input
                      type="text"
                      id="nama"
                      name="nama"
                      value={formData.nama}
                      onChange={handleChange}
                      placeholder="Contoh: Budi Santoso, S.Kom / Dr. H. Ahmad..."
                      className={`block w-full pl-10 sm:pl-11 pr-4 py-2.5 sm:py-3 text-xs sm:text-sm rounded-xl border ${
                        errors.nama ? 'border-rose-400 bg-rose-50/20 ring-1 ring-rose-400' : 'border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
                      } bg-white dark:bg-slate-800 placeholder-slate-400 text-slate-900 dark:text-white outline-none transition-all`}
                    />
                  </div>
                  {errors.nama && (
                    <p className="mt-1 text-[11px] text-rose-500 font-medium flex items-center gap-1">
                      <Info className="w-3.5 h-3.5 shrink-0" /> {errors.nama}
                    </p>
                  )}
                </div>

                {/* Grid 2 kolom: Instansi & Nomor HP */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  
                  {/* 2. Instansi / Asal */}
                  <div>
                    <label htmlFor="instansi" className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 mb-1">
                      Instansi / Perusahaan / Asal <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative rounded-xl">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Building2 className="w-4 h-4 sm:w-5 sm:h-5" />
                      </div>
                      <input
                        type="text"
                        id="instansi"
                        name="instansi"
                        value={formData.instansi}
                        onChange={handleChange}
                        placeholder="Contoh: PT. Jababeka / Kemendagri / Pribadi"
                        className={`block w-full pl-10 sm:pl-11 pr-4 py-2.5 sm:py-3 text-xs sm:text-sm rounded-xl border ${
                          errors.instansi ? 'border-rose-400 bg-rose-50/20 ring-1 ring-rose-400' : 'border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
                        } bg-white dark:bg-slate-800 placeholder-slate-400 text-slate-900 dark:text-white outline-none transition-all`}
                      />
                    </div>
                    {errors.instansi && (
                      <p className="mt-1 text-[11px] text-rose-500 font-medium flex items-center gap-1">
                        <Info className="w-3.5 h-3.5 shrink-0" /> {errors.instansi}
                      </p>
                    )}
                  </div>

                  {/* 3. Nomor HP/WA */}
                  <div>
                    <label htmlFor="noHp" className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 mb-1">
                      Nomor HP / WhatsApp <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative rounded-xl">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Phone className="w-4 h-4 sm:w-5 sm:h-5" />
                      </div>
                      <input
                        type="tel"
                        id="noHp"
                        name="noHp"
                        value={formData.noHp}
                        onChange={handleChange}
                        placeholder="Contoh: 081234567890"
                        className={`block w-full pl-10 sm:pl-11 pr-4 py-2.5 sm:py-3 text-xs sm:text-sm rounded-xl border ${
                          errors.noHp ? 'border-rose-400 bg-rose-50/20 ring-1 ring-rose-400' : 'border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
                        } bg-white dark:bg-slate-800 placeholder-slate-400 text-slate-900 dark:text-white outline-none transition-all`}
                      />
                    </div>
                    {errors.noHp && (
                      <p className="mt-1 text-[11px] text-rose-500 font-medium flex items-center gap-1">
                        <Info className="w-3.5 h-3.5 shrink-0" /> {errors.noHp}
                      </p>
                    )}
                  </div>
                </div>

                {/* 4. Tujuan Dinas / OPD (SEARCHABLE DROPDOWN DENGAN REACT-SELECT) */}
                <div>
                  <label htmlFor="tujuan-select" className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                    Tujuan Dinas / OPD Kabupaten Bekasi <span className="text-rose-500">*</span>
                  </label>
                  <Select
                    inputId="tujuan-select"
                    options={selectOptions}
                    value={formData.tujuan ? { value: formData.tujuan, label: formData.tujuan } : null}
                    onChange={handleSelectTujuan}
                    placeholder="-- Ketik untuk mencari Dinas/OPD (misal: Disemerald, Bappeda, PUPR...) --"
                    isSearchable={true}
                    isClearable={true}
                    styles={customSelectStyles}
                    noOptionsMessage={({ inputValue }) =>
                      inputValue 
                        ? `Tidak ada Dinas/OPD yang cocok dengan "${inputValue}"` 
                        : "Ketik nama Dinas atau OPD..."
                    }
                  />
                  {errors.tujuan && (
                    <p className="mt-1 text-[11px] text-rose-500 font-medium flex items-center gap-1">
                      <Info className="w-3.5 h-3.5 shrink-0" /> {errors.tujuan}
                    </p>
                  )}
                  <p className="text-[11px] text-slate-400 mt-1.5 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-emerald-500" />
                    <span>Mencakup 28 Dinas, Badan, & Sekretariat Daerah Kabupaten Bekasi</span>
                  </p>
                </div>

                {/* 5. Tujuan Divisi / Bidang / Pegawai */}
                <div>
                  <label htmlFor="divisi" className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Tujuan Divisi / Bidang / Pegawai <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative rounded-xl">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <User className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <input
                      type="text"
                      id="divisi"
                      name="divisi"
                      value={formData.divisi}
                      onChange={handleChange}
                      placeholder="Contoh: Bidang Kepegawaian / Bpk. Budi Santoso"
                      className={`block w-full pl-10 sm:pl-11 pr-4 py-2.5 sm:py-3 text-xs sm:text-sm rounded-xl border ${
                        errors.divisi ? 'border-rose-400 bg-rose-50/20 ring-1 ring-rose-400' : 'border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
                      } bg-white dark:bg-slate-800 placeholder-slate-400 text-slate-900 dark:text-white outline-none transition-all`}
                    />
                  </div>
                  {errors.divisi && (
                    <p className="mt-1 text-[11px] text-rose-500 font-medium flex items-center gap-1">
                      <Info className="w-3.5 h-3.5 shrink-0" /> {errors.divisi}
                    </p>
                  )}
                </div>

                {/* 6. Keperluan (Textarea) */}
                <div>
                  <label htmlFor="keperluan" className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Keperluan Kunjungan <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    id="keperluan"
                    name="keperluan"
                    rows={3}
                    value={formData.keperluan}
                    onChange={handleChange}
                    placeholder="Jelaskan secara singkat maksud kunjungan kedinasan / urusan yang dituju..."
                    className={`block w-full p-3 sm:p-3.5 text-xs sm:text-sm rounded-xl border ${
                      errors.keperluan ? 'border-rose-400 bg-rose-50/20 ring-1 ring-rose-400' : 'border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20'
                    } bg-white dark:bg-slate-800 placeholder-slate-400 text-slate-900 dark:text-white outline-none transition-all resize-y min-h-[90px]`}
                  ></textarea>
                  {errors.keperluan && (
                    <p className="mt-1 text-[11px] text-rose-500 font-medium flex items-center gap-1">
                      <Info className="w-3.5 h-3.5 shrink-0" /> {errors.keperluan}
                    </p>
                  )}
                </div>

                {/* Tombol Kirim Data Tamu */}
                <div className="pt-2 sm:pt-3 border-t border-slate-100 dark:border-slate-700/50">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-3.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] shadow-md shadow-emerald-600/25 transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <span>Menyimpan Data...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Kirim Data Tamu</span>
                      </>
                    )}
                  </button>
                  <p className="text-[10px] sm:text-xs text-slate-400 mt-2">
                    * Data kunjungan Anda tersimpan otomatis pada sistem buku tamu terpadu Pemerintah Kabupaten Bekasi.
                  </p>
                </div>

              </form>
            </div>
          </div>

          {/* Sisi Kanan: Panduan & Info Layanan Pemkab Bekasi */}
          <div className="lg:col-span-4 space-y-4 sm:space-y-5">
            
            {/* Card Jam Operasional */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-slate-200 dark:border-slate-700/90 shadow-soft">
              <div className="flex items-center gap-2 mb-3 text-emerald-700">
                <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
                <h4 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
                  Jam Layanan Kantor Pemkab Bekasi
                </h4>
              </div>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                <li className="flex items-center justify-between pb-1.5 border-b border-slate-100 dark:border-slate-700/50">
                  <span className="font-medium text-slate-700 dark:text-slate-200">Senin - Kamis</span>
                  <span className="font-semibold text-slate-900 dark:text-white">08.00 - 16.00 WIB</span>
                </li>
                <li className="flex items-center justify-between pb-1.5 border-b border-slate-100 dark:border-slate-700/50">
                  <span className="font-medium text-slate-700 dark:text-slate-200">Jumat</span>
                  <span className="font-semibold text-slate-900 dark:text-white">08.00 - 16.30 WIB</span>
                </li>
                <li className="flex items-center justify-between text-rose-600 font-medium">
                  <span>Sabtu, Minggu & Hari Libur</span>
                  <span>Tutup</span>
                </li>
              </ul>
            </div>

            {/* Card Alur Kunjungan */}
            <div className="bg-gradient-to-br from-slate-900 to-emerald-950 text-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-soft">
              <h4 className="font-bold text-xs sm:text-sm text-white mb-3 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                <span>Alur Registrasi Kunjungan</span>
              </h4>
              <ol className="space-y-2.5 text-xs text-slate-300">
                <li className="flex items-start gap-2">
                  <span className="w-4 h-4 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>Ketik nama Dinas/OPD yang Anda tuju (misal: Disemerald).</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-4 h-4 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>Lengkapi identitas dan maksud kunjungan kedinasan.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-4 h-4 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <span>Tekan kirim dan simpan/cetak bukti registrasi kedatangan.</span>
                </li>
              </ol>
            </div>

            {/* Card Jaminan Keamanan */}
            <div className="bg-emerald-50 rounded-2xl sm:rounded-3xl p-4 border border-emerald-200">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <h5 className="font-bold text-xs text-emerald-900">
                    Kerahasiaan Data Terjamin
                  </h5>
                  <p className="text-[11px] text-emerald-700 mt-0.5 leading-relaxed">
                    Data buku tamu dilindungi sesuai standar keamanan informasi Pemerintah Daerah Kabupaten Bekasi.
                  </p>
                </div>
              </div>
            </div>

          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="mt-8 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 py-4 text-center text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 px-4 print:hidden">
        <p>© {new Date().getFullYear()} Pemerintah Kabupaten Bekasi. Buku Tamu Digital Terpadu.</p>
      </footer>

      {/* Modal Tiket Tamu */}
      <AlertModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        guestData={submittedGuest}
      />

      {/* Modal Pesan Error */}
      <ActionModal
        isOpen={actionModal.isOpen}
        type="error"
        title={actionModal.title}
        message={actionModal.message}
        onClose={() => setActionModal({ ...actionModal, isOpen: false })}
      />

      {/* Modal Penilaian Layanan */}
      <RatingModal 
        isOpen={showRatingModal}
        onClose={() => setShowRatingModal(false)}
      />

      {/* Floating Button IKM */}
      <div className="fixed bottom-6 right-6 z-40 print:hidden animate-in slide-in-from-bottom-5 duration-500">
        <button 
          onClick={() => setShowRatingModal(true)}
          className="group flex items-center gap-3 bg-white dark:bg-slate-800 p-2 pr-4 rounded-full shadow-2xl shadow-emerald-900/20 border border-emerald-100 hover:border-amber-300 hover:shadow-amber-500/20 transition-all hover:-translate-y-1"
        >
          <div className="w-10 h-10 rounded-full bg-amber-400 text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 fill-current" />
          </div>
          <div className="text-left">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider group-hover:text-amber-500 transition-colors">Survei Layanan</p>
            <p className="text-xs font-black text-slate-800 dark:text-slate-100">Beri Penilaian</p>
          </div>
        </button>
      </div>
    </div>
  );
}
