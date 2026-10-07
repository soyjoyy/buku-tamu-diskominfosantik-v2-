import React, { useState, useEffect } from 'react';
import { 
  Menu, Download, Star, MessageSquare, ThumbsUp, ThumbsDown
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import ThemeToggle from '../components/ThemeToggle';
import StatCard from '../components/StatCard';
import { getGuests } from '../data/dummyData';
import socket from '../socketClient';

export default function Reviews() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [reviews, setReviews] = useState([]);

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

    socket.on('guestsUpdated', (data) => {
      setReviews(applyFilter(data));
    });

    return () => {
      socket.off('guestsUpdated');
    };
  }, []);

  const totalReviews = reviews.length;
  // Positif jika rating 4 atau 5, Netral jika 3, Negatif/Kritik jika 1 atau 2
  const positiveReviews = reviews.filter(r => r && r.rating >= 4);
  const neutralReviews = reviews.filter(r => r && r.rating === 3);
  const negativeReviews = reviews.filter(r => r && r.rating <= 2);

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
              onClick={handleExportExcel} 
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-95 shadow-sm shadow-emerald-600/20 transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Export Spreadsheet</span>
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
          <div className="bg-white dark:bg-slate-800 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-700 shadow-soft overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-700/80">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-tight">
                Daftar Detail Kritik & Saran
              </h3>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
              {reviews.length > 0 ? reviews.map(r => (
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
        </main>
      </div>
    </div>
  );
}
