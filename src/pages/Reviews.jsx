import React, { useState, useEffect } from 'react';
import { 
  Menu, Upload, Star, MessageSquare, ThumbsUp, ThumbsDown, Building, BarChart3, Filter, Award, CheckCircle2
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import ThemeToggle from '../components/ThemeToggle';
import StatCard from '../components/StatCard';
import { getGuests, getGuestsLocal } from '../data/dummyData';
import socket from '../socketClient';

export default function Reviews() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [selectedOpdFilter, setSelectedOpdFilter] = useState('ALL');
  const [activeTab, setActiveTab] = useState('reporting'); // 'reporting' | 'list'

  useEffect(() => {
    const userRole = localStorage.getItem('userRole');
    const userOPD = localStorage.getItem('userOPD');

    const applyFilter = (data) => {
      let filtered = (Array.isArray(data) ? data : []).filter(g => g && typeof g.rating === 'number');
      if (userRole === 'opd_admin' && userOPD) {
        filtered = filtered.filter(g => g && g.tujuan === userOPD);
      }
      return filtered;
    };

    const fetchReviews = async () => {
      try {
        const data = await getGuests();
        setReviews(applyFilter(data));
      } catch (e) {
        console.error(e);
        setReviews([]);
      }
    };

    fetchReviews();

    const handleServerUpdate = (data) => {
      setReviews(applyFilter(data));
    };
    socket.on('guestsUpdated', handleServerUpdate);

    const handleLocalUpdate = (e) => {
      const data = e.detail || getGuestsLocal();
      setReviews(applyFilter(data));
    };
    window.addEventListener('guestsUpdatedLocal', handleLocalUpdate);

    const handleStorageUpdate = (e) => {
      if (!e || e.key === 'pemda_bekasi_buku_tamu_data' || !e.key) {
        const data = getGuestsLocal();
        setReviews(applyFilter(data));
      }
    };
    window.addEventListener('storage', handleStorageUpdate);

    return () => {
      socket.off('guestsUpdated', handleServerUpdate);
      window.removeEventListener('guestsUpdatedLocal', handleLocalUpdate);
      window.removeEventListener('storage', handleStorageUpdate);
    };
  }, []);

  const totalReviews = reviews.length;
  // Positif jika rating 4 atau 5, Netral jika 3, Negatif/Kritik jika 1 atau 2
  const positiveReviews = reviews.filter(r => r && r.rating >= 4);
  const neutralReviews = reviews.filter(r => r && r.rating === 3);
  const negativeReviews = reviews.filter(r => r && r.rating <= 2);

  // Poin 9: Kalkulasi Reporting Rating per Dinas / OPD
  const opdReport = React.useMemo(() => {
    const map = {};
    reviews.forEach(r => {
      const dinas = r.tujuan || 'Tanpa Keterangan';
      if (!map[dinas]) {
        map[dinas] = {
          dinas,
          total: 0,
          sumRating: 0,
          positif: 0,
          netral: 0,
          negatif: 0,
          feedbacks: []
        };
      }
      map[dinas].total += 1;
      map[dinas].sumRating += r.rating;
      if (r.rating >= 4) map[dinas].positif += 1;
      else if (r.rating === 3) map[dinas].netral += 1;
      else map[dinas].negatif += 1;
      if (r.feedback) map[dinas].feedbacks.push(r.feedback);
    });

    return Object.values(map).map(item => {
      const avg = item.total > 0 ? (item.sumRating / item.total) : 0;
      const ikm = (avg / 5) * 100;
      let grade = "D";
      let predikat = "Tidak Baik";
      let color = "text-rose-600 bg-rose-50 border-rose-200";

      if (ikm >= 88.31) {
        grade = "A";
        predikat = "Sangat Baik";
        color = "text-emerald-700 bg-emerald-50 border-emerald-200";
      } else if (ikm >= 76.61) {
        grade = "B";
        predikat = "Baik";
        color = "text-blue-700 bg-blue-50 border-blue-200";
      } else if (ikm >= 65.00) {
        grade = "C";
        predikat = "Kurang Baik";
        color = "text-amber-700 bg-amber-50 border-amber-200";
      }

      return {
        ...item,
        avgRating: avg.toFixed(2),
        ikmScore: ikm.toFixed(1),
        grade,
        predikat,
        color,
        satisfactionRate: Math.round((item.positif / item.total) * 100)
      };
    }).sort((a, b) => parseFloat(b.avgRating) - parseFloat(a.avgRating));
  }, [reviews]);

  // Filter ulasan berdasarkan Dinas yang dipilih
  const filteredReviews = reviews.filter(r => {
    if (selectedOpdFilter === 'ALL') return true;
    return r.tujuan === selectedOpdFilter;
  });

  // Export Laporan Rating per Dinas ke Excel
  const handleExportOpdReport = () => {
    if (opdReport.length === 0) {
      alert("Tidak ada data ulasan untuk diekspor");
      return;
    }
    const headers = ['No', 'Nama Dinas / OPD', 'Total Responden', 'Rata-rata Rating (Skala 5)', 'Nilai Konversi IKM (Skala 100)', 'Mutu Pelayanan', 'Predikat', '% Responden Puas', 'Positif', 'Kritik/Negatif'];
    const tableHeaders = headers.map(h => `<th style="background-color: #10b981; color: white; border: 1px solid #000; padding: 6px;">${h}</th>`).join('');
    
    const tableRows = opdReport.map((opd, i) => `
      <tr>
        <td style="border: 1px solid #000; text-align: center;">${i + 1}</td>
        <td style="border: 1px solid #000; font-weight: bold;">${opd.dinas}</td>
        <td style="border: 1px solid #000; text-align: center;">${opd.total}</td>
        <td style="border: 1px solid #000; text-align: center;">${opd.avgRating}</td>
        <td style="border: 1px solid #000; text-align: center; font-weight: bold;">${opd.ikmScore}</td>
        <td style="border: 1px solid #000; text-align: center;">${opd.grade}</td>
        <td style="border: 1px solid #000;">${opd.predikat}</td>
        <td style="border: 1px solid #000; text-align: center;">${opd.satisfactionRate}%</td>
        <td style="border: 1px solid #000; text-align: center;">${opd.positif}</td>
        <td style="border: 1px solid #000; text-align: center;">${opd.negatif}</td>
      </tr>
    `).join('');

    const htmlContent = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="utf-8" /></head>
      <body>
        <h2>LAPORAN KINERJA RATING & IKM PER DINAS / OPD KABUPATEN BEKASI</h2>
        <table border="1">
          <thead><tr>${tableHeaders}</tr></thead>
          <tbody>${tableRows}</tbody>
        </table>
      </body>
      </html>
    `;
    const blob = new Blob([htmlContent], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const todayStr = new Date().toISOString().slice(0, 10);
    link.setAttribute('href', url);
    link.setAttribute('download', `Laporan_Rating_IKM_Dinas_${todayStr}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportExcel = () => {
    if (reviews.length === 0) {
      alert("Tidak ada data ulasan untuk diekspor");
      return;
    }
    const headers = ['No', 'Nama Tamu', 'Instansi', 'Waktu', 'Rating', 'Ulasan/Kritik', 'Tujuan'];
    const tableHeaders = headers.map(h => `<th style="background-color: #10b981; color: white; border: 1px solid #000; padding: 5px;">${h}</th>`).join('');
    
    const tableRows = reviews.map((r, i) => `
      <tr>
        <td style="border: 1px solid #000; text-align: center;">${i + 1}</td>
        <td style="border: 1px solid #000;">${r.nama || ''}</td>
        <td style="border: 1px solid #000;">${r.instansi || ''}</td>
        <td style="border: 1px solid #000;">${r.waktuKedatangan || ''}</td>
        <td style="border: 1px solid #000; text-align: center;">${r.rating}</td>
        <td style="border: 1px solid #000;">${r.feedback || ''}</td>
        <td style="border: 1px solid #000;">${r.tujuan || ''}</td>
      </tr>
    `).join('');

    const htmlContent = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8" />
        <style>table { border-collapse: collapse; width: 100%; }</style>
      </head>
      <body>
        <table>
          <thead><tr>${tableHeaders}</tr></thead>
          <tbody>${tableRows}</tbody>
        </table>
      </body>
      </html>
    `;
    
    const blob = new Blob([htmlContent], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const todayStr = new Date().toISOString().slice(0, 10);
    link.setAttribute('href', url);
    link.setAttribute('download', `Rekap_Ulasan_Kritik_${todayStr}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const userRole = localStorage.getItem('userRole');
  const userOPD = localStorage.getItem('userOPD');
  const isOpdAdmin = userRole === 'opd_admin';

  return (
    <div className="h-screen w-full bg-slate-50 dark:bg-slate-900 flex overflow-hidden font-sans">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeFilter="ALL"
        onFilterChange={() => {}}
      />
      <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden">
        <header className="shrink-0 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between shadow-sm z-10">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button 
              onClick={() => setSidebarOpen(true)} 
              className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:bg-slate-800 active:scale-95 border border-slate-200 dark:border-slate-700 shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 truncate">
                  Admin Panel
                </span>
              </div>
              <h1 className="text-base sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight truncate mt-0.5">
                Ulasan & Kritik {isOpdAdmin ? userOPD : ''}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <ThemeToggle />
            <button 
              onClick={handleExportOpdReport} 
              title="Export Laporan Rekap Rating per Dinas"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 hover:bg-emerald-100 active:scale-95 transition-all shadow-xs"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export Rekap Dinas</span>
            </button>
            <button 
              onClick={handleExportExcel} 
              title="Export Seluruh Ulasan ke Excel"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-95 shadow-sm shadow-emerald-600/20 transition-all"
            >
              <Upload className="w-4 h-4" />
              <span>Export Ulasan</span>
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-5">
          {/* Dashboard Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Total Ulasan"
              value={totalReviews}
              icon={MessageSquare}
              note="Semua ulasan dan kritik tamu"
              theme="indigo"
            />
            <StatCard
              title="Ulasan Positif"
              value={positiveReviews.length}
              icon={ThumbsUp}
              note="Tamu memberi rating 4-5 Bintang"
              theme="emerald"
            />
            <StatCard
              title="Ulasan Netral"
              value={neutralReviews.length}
              icon={MessageSquare}
              note="Tamu memberi rating 3 Bintang"
              theme="slate"
            />
            <StatCard
              title="Kritik & Saran"
              value={negativeReviews.length}
              icon={ThumbsDown}
              note="Tamu memberi rating 1-2 Bintang"
              theme="rose"
            />
          </div>

          {/* List of Reviews */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white dark:bg-slate-800 p-3 sm:p-4 rounded-2xl border border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
              <button
                onClick={() => setActiveTab('reporting')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'reporting'
                    ? 'bg-white dark:bg-slate-800 text-emerald-700 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>Reporting Rating Dinas</span>
              </button>
              <button
                onClick={() => setActiveTab('list')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'list'
                    ? 'bg-white dark:bg-slate-800 text-emerald-700 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Detail Ulasan & Kritik</span>
              </button>
            </div>

            {/* Filter OPD Dropdown */}
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Filter className="w-4 h-4 text-slate-400 shrink-0" />
              <select
                value={selectedOpdFilter}
                onChange={(e) => setSelectedOpdFilter(e.target.value)}
                className="w-full sm:w-64 px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value="ALL">Semua Dinas / OPD</option>
                {Array.from(new Set(reviews.map(r => r.tujuan).filter(Boolean))).map((opd, i) => (
                  <option key={i} value={opd}>{opd}</option>
                ))}
              </select>
            </div>
          </div>

          {activeTab === 'reporting' ? (
            /* TABEL REPORTING RATING PER DINAS (Poin 9) */
            <div className="bg-white dark:bg-slate-800 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-700 shadow-soft overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-700/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-tight flex items-center gap-2">
                    <Award className="w-5 h-5 text-emerald-600" />
                    Rekapitulasi Kinerja Rating & IKM per Dinas / OPD
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Evaluasi kepuasan masyarakat berdasarkan PermenPAN-RB No. 14 Tahun 2017
                  </p>
                </div>
                <span className="text-xs font-semibold text-slate-500">
                  Total: {opdReport.length} Dinas Terdata
                </span>
              </div>

              <div className="overflow-x-auto w-full">
                <table className="w-full text-left border-collapse min-w-[700px]">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 text-[10px] sm:text-xs uppercase font-bold tracking-wider border-b border-slate-200 dark:border-slate-700">
                      <th className="py-3 px-3 sm:px-4 text-center w-12">No</th>
                      <th className="py-3 px-3 sm:px-4">Nama Dinas / Instansi</th>
                      <th className="py-3 px-3 sm:px-4 text-center">Total Ulasan</th>
                      <th className="py-3 px-3 sm:px-4 text-center">Rata-rata Rating</th>
                      <th className="py-3 px-3 sm:px-4 text-center">Konversi IKM</th>
                      <th className="py-3 px-3 sm:px-4 text-center">Mutu Pelayanan</th>
                      <th className="py-3 px-3 sm:px-4 text-center">% Kepuasan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50 text-xs sm:text-sm">
                    {opdReport.length > 0 ? (
                      opdReport.map((opd, idx) => (
                        <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-colors">
                          <td className="py-3 px-3 sm:px-4 text-center font-bold text-slate-500 dark:text-slate-400 text-xs">
                            {idx + 1}
                          </td>
                          <td className="py-3 px-3 sm:px-4">
                            <div className="flex items-center gap-2">
                              <Building className="w-4 h-4 text-emerald-600 shrink-0" />
                              <span className="font-bold text-slate-900 dark:text-white">{opd.dinas}</span>
                            </div>
                          </td>
                          <td className="py-3 px-3 sm:px-4 text-center font-semibold text-slate-700 dark:text-slate-200">
                            {opd.total} Responden
                          </td>
                          <td className="py-3 px-3 sm:px-4 text-center">
                            <div className="inline-flex items-center gap-1 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-lg border border-amber-200 dark:border-amber-800">
                              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                              <span className="font-bold text-amber-700 dark:text-amber-400">{opd.avgRating}</span>
                              <span className="text-[10px] text-slate-400">/ 5</span>
                            </div>
                          </td>
                          <td className="py-3 px-3 sm:px-4 text-center">
                            <span className="font-mono font-black text-emerald-700 dark:text-emerald-400 text-sm">
                              {opd.ikmScore}
                            </span>
                            <span className="text-[10px] text-slate-400 ml-0.5">/ 100</span>
                          </td>
                          <td className="py-3 px-3 sm:px-4 text-center">
                            <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${opd.color}`}>
                              Mutu {opd.grade} ({opd.predikat})
                            </span>
                          </td>
                          <td className="py-3 px-3 sm:px-4 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <div className="w-16 bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                                <div 
                                  className="bg-emerald-500 h-full rounded-full" 
                                  style={{ width: `${opd.satisfactionRate}%` }}
                                ></div>
                              </div>
                              <span className="font-bold text-xs text-slate-800 dark:text-slate-100">{opd.satisfactionRate}%</span>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-slate-400">
                          Belum ada data ulasan per dinas
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* TABEL DETAIL ULASAN & KRITIK */
            <div className="bg-white dark:bg-slate-800 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-700 shadow-soft overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-700/80 flex items-center justify-between">
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-tight">
                  Daftar Detail Kritik & Saran {selectedOpdFilter !== 'ALL' ? `(${selectedOpdFilter})` : ''}
                </h3>
                <span className="text-xs text-slate-400 font-medium">Menampilkan {filteredReviews.length} ulasan</span>
              </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
              {filteredReviews.length > 0 ? filteredReviews.map(r => (
                <div key={r.id} className="p-4 sm:p-5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                    <div>
                      <div className="flex items-center flex-wrap gap-2">
                        <div className="font-bold text-slate-900 dark:text-white text-sm">{r.nama}</div>
                        <span className="font-normal text-slate-500 text-xs px-2 py-0.5 bg-slate-100 dark:bg-slate-700 rounded-md">
                          {r.instansi}
                        </span>
                        <span className={`font-semibold text-[10px] px-2 py-0.5 rounded-md uppercase tracking-wide border ${
                          r.rating >= 4 
                            ? 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20' 
                            : r.rating === 3
                              ? 'bg-slate-100 text-slate-600 border-slate-300 dark:bg-slate-700/50 dark:text-slate-300 dark:border-slate-600'
                              : 'bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20'
                        }`}>
                          {r.rating >= 4 ? 'Positif' : r.rating === 3 ? 'Netral' : 'Kritik / Negatif'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1">
                        Waktu Kunjungan: {r.waktuKedatangan} | Tujuan: {r.tujuan}
                      </div>
                      <div className="mt-3 text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-700">
                        {r.feedback ? (
                          <span className="italic">"{r.feedback}"</span>
                        ) : (
                          <span className="italic text-slate-400">Tidak ada pesan ulasan tambahan.</span>
                        )}
                      </div>
                    </div>
                    <div className="flex bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 items-center gap-1.5 shrink-0 self-start">
                      <Star className={`w-4 h-4 ${r.rating >= 4 ? 'text-amber-400' : 'text-slate-400'}`} fill={r.rating >= 4 ? "currentColor" : "none"} />
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{r.rating}/5</span>
                    </div>
                  </div>
                </div>
              )) : (
                <div className="p-10 text-center text-slate-400 flex flex-col items-center">
                  <MessageSquare className="w-10 h-10 mb-3 text-slate-300 dark:text-slate-600" />
                  <span className="text-sm font-medium">Belum ada ulasan atau kritik yang masuk saat ini.</span>
                </div>
              )}
            </div>
          </div>
          )} 
        </main>
      </div>
    </div>
  );
}
