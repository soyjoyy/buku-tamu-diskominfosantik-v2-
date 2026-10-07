import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Clock, 
  CheckCircle2, 
  Search, 
  Filter, 
  Download, 
  Menu, 
  Trash2, 
  Eye, 
  RefreshCw, 
  Building, 
  Phone, 
  Compass, 
  FileText, 
  Calendar, 
  X, 
  Plus,
  LayoutGrid,
  List,
  Star
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend
} from 'recharts';
import Sidebar from '../components/Sidebar';
import StatCard from '../components/StatCard';
import ActionModal from '../components/ActionModal';
import ThemeToggle from '../components/ThemeToggle';
import Toast from '../components/Toast';
import { 
  updateGuestStatus, 
  deleteGuest, 
  BIDANG_OPTIONS,
  getGuests
} from '../data/dummyData';
import socket from '../socketClient';

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [guests, setGuests] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [bidangFilter, setBidangFilter] = useState('ALL');
  const [selectedDate, setSelectedDate] = useState('');
  const [timeRangeFilter, setTimeRangeFilter] = useState('ALL');
  const [showDateFilterModal, setShowDateFilterModal] = useState(false);
  const [selectedGuestDetail, setSelectedGuestDetail] = useState(null);
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'card'

  // State untuk Toast Notification
  const [toast, setToast] = useState({
    isOpen: false,
    message: '',
    type: 'success'
  });

  // State untuk Custom Action Modal
  const [actionModal, setActionModal] = useState({
    isOpen: false,
    type: 'alert',
    title: '',
    message: '',
    onConfirm: null
  });

  const loadGuestData = async (showToast = true) => {
    const userRole = localStorage.getItem('userRole');
    const userOPD = localStorage.getItem('userOPD');

    const applyFilter = (data) => {
      if (!Array.isArray(data)) return [];
      if (userRole === 'opd_admin' && userOPD) {
        return data.filter(guest => guest && guest.tujuan === userOPD);
      }
      return data;
    };

    try {
      const data = await getGuests();
      setGuests(applyFilter(data));
      if (showToast) {
        setToast({
          isOpen: true,
          message: 'Data kunjungan berhasil diperbarui.',
          type: 'info'
        });
      }
    } catch (e) {
      console.error('Gagal memuat data tamu:', e);
      if (showToast) {
        setToast({
          isOpen: true,
          message: 'Gagal memperbarui data tamu.',
          type: 'error'
        });
      }
    }
  };

  // Realtime listener dari Firestore (atau fallback localStorage)
  useEffect(() => {
    const userRole = localStorage.getItem('userRole');
    const userOPD = localStorage.getItem('userOPD');

    const applyFilter = (data) => {
      if (!Array.isArray(data)) return [];
      if (userRole === 'opd_admin' && userOPD) {
        return data.filter(guest => guest && guest.tujuan === userOPD);
      }
      return data;
    };

    const fetchGuests = async () => {
      try {
        const data = await getGuests();
        setGuests(applyFilter(data));
      } catch (e) {
        console.error('Gagal memuat data tamu:', e);
        setGuests([]);
      }
    };

    fetchGuests();

    socket.on('guestsUpdated', (data) => {
      setGuests(applyFilter(data));
    });

    return () => {
      socket.off('guestsUpdated');
    };
  }, []);


  // Filter logic anti-bug
  const filteredGuests = guests.filter((guest) => {
    if (!guest) return false;
    const nameStr = (guest.nama || '').toLowerCase();
    const instansiStr = (guest.instansi || '').toLowerCase();
    const keperluanStr = (guest.keperluan || '').toLowerCase();
    const idStr = (guest.id || '').toLowerCase();
    const searchLower = searchTerm.toLowerCase().trim();

    const matchSearch = !searchLower || (
      nameStr.includes(searchLower) ||
      instansiStr.includes(searchLower) ||
      keperluanStr.includes(searchLower) ||
      idStr.includes(searchLower)
    );

    const guestStatus = guest.status || 'Belum';
    const matchStatus = statusFilter === 'ALL' || (
      statusFilter === 'Belum' 
        ? (guestStatus === 'Belum' || guestStatus === 'Menunggu' || guestStatus === 'Sedang Berlangsung')
        : guestStatus === 'Selesai'
    );

    const matchBidang = bidangFilter === 'ALL' || guest.tujuan === bidangFilter;
    const matchDate = !selectedDate || (guest.waktuKedatangan && guest.waktuKedatangan.startsWith(selectedDate));

    // Time Range Filter Logic
    const isDateInRange = (dateStr, range) => {
      if (range === 'ALL') return true;
      if (!dateStr) return false;
      const [datePart] = dateStr.split(' ');
      const gDate = new Date(datePart);
      const now = new Date();
      now.setHours(0,0,0,0);
      
      if (range === 'TODAY') {
        return gDate.getTime() === now.getTime();
      }
      
      if (range === 'THIS_WEEK') {
        const firstDay = new Date(now);
        firstDay.setDate(firstDay.getDate() - firstDay.getDay());
        return gDate >= firstDay;
      }
      
      if (range === 'THIS_MONTH') {
        return gDate.getMonth() === now.getMonth() && gDate.getFullYear() === now.getFullYear();
      }
      
      if (range === 'THIS_YEAR') {
        return gDate.getFullYear() === now.getFullYear();
      }
      return true;
    };

    const matchTimeRange = isDateInRange(guest.waktuKedatangan, timeRangeFilter);

    return matchSearch && matchStatus && matchBidang && matchDate && matchTimeRange;
  });

  // Kalkulasi statistik
  const totalGuests = guests.length;
  const belumGuests = guests.filter(g => g && (g.status === 'Belum' || g.status === 'Menunggu' || g.status === 'Sedang Berlangsung')).length;
  const selesaiGuests = guests.filter(g => g && g.status === 'Selesai').length;

  // Data Statistik untuk Chart
  const userRole = localStorage.getItem('userRole');
  const userOPD = localStorage.getItem('userOPD');
  const isOpdAdmin = userRole === 'opd_admin';
  
  // Data Grafik: Top 5 OPD atau Top 5 Divisi (tergantung Role)
  const barChartCounts = guests.reduce((acc, guest) => {
    if (!guest) return acc;
    const key = isOpdAdmin ? (guest.divisi || 'Umum') : (guest.tujuan || 'Tanpa Keterangan');
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
  const chartDataOPD = Object.keys(barChartCounts)
    .map(key => ({ name: key, Kunjungan: barChartCounts[key] }))
    .sort((a, b) => b.Kunjungan - a.Kunjungan)
    .slice(0, 5); // Ambil 5 Terbanyak

  // Data Rating IKM
  const ratedGuests = guests.filter(g => g && typeof g.rating === 'number');
  const avgRating = ratedGuests.length > 0 
    ? (ratedGuests.reduce((acc, g) => acc + g.rating, 0) / ratedGuests.length).toFixed(1)
    : "0";
  const ratingDistribution = [1, 2, 3, 4, 5].map(star => ({
    name: `Bintang ${star}`,
    Jumlah: ratedGuests.filter(g => g.rating === star).length
  }));

  // Handle status update (async, Firestore atau localStorage)
  const handleStatusChange = async (targetId, newStatus, nama = 'Tamu') => {
    try {
      await updateGuestStatus(targetId, newStatus);
      setGuests(prev => prev.map(g => (g.firestoreId === targetId || g.id === targetId) ? { ...g, status: newStatus } : g));
      if (selectedGuestDetail && (selectedGuestDetail.firestoreId === targetId || selectedGuestDetail.id === targetId)) {
        setSelectedGuestDetail(prev => ({ ...prev, status: newStatus }));
      }
      setToast({
        isOpen: true,
        message: `Status ${nama} berhasil diubah menjadi ${newStatus}.`,
        type: 'info'
      });
    } catch (e) {
      console.error('Gagal update status:', e);
      setToast({ isOpen: true, message: 'Gagal mengubah status. Coba lagi.', type: 'error' });
    }
  };

  // Handle delete (async, Firestore atau localStorage)
  const handleDelete = (targetId, nama) => {
    setActionModal({
      isOpen: true,
      type: 'confirm_delete',
      title: 'Hapus Kunjungan?',
      message: `Tindakan ini tidak dapat dibatalkan. Hapus data kunjungan dari ${nama || 'Tamu'}?`,
      onConfirm: async () => {
        try {
          await deleteGuest(targetId);
          setGuests(prev => prev.filter(g => g.firestoreId !== targetId && g.id !== targetId));
          if (selectedGuestDetail && (selectedGuestDetail.firestoreId === targetId || selectedGuestDetail.id === targetId)) {
            setSelectedGuestDetail(null);
          }
          setToast({
            isOpen: true,
            message: `Data kunjungan ${nama || 'Tamu'} berhasil dihapus.`,
            type: 'success'
          });
        } catch (e) {
          console.error('Gagal hapus data:', e);
          setToast({ isOpen: true, message: 'Gagal menghapus data. Coba lagi.', type: 'error' });
        }
      }
    });
  };

  // Export ke PDF
  const handleExportToPDF = () => {
    if (filteredGuests.length === 0) {
      setActionModal({
        isOpen: true,
        type: 'alert',
        title: 'Data Kosong',
        message: 'Tidak ada data tamu yang cocok dengan filter saat ini untuk diekspor ke PDF.',
        onConfirm: null
      });
      return;
    }

    try {
      import('jspdf').then(({ jsPDF }) => {
        import('jspdf-autotable').then(({ default: autoTable }) => {
          
          const doc = new jsPDF('landscape');
          
          const drawTableAndSave = (docToSave, yOffset = 30) => {
            try {
              const tableColumn = ["No", "ID Registrasi", "Waktu", "Nama Lengkap", "Instansi", "Tujuan OPD", "Keperluan", "Status"];
              const tableRows = [];

              filteredGuests.forEach((g, idx) => {
                const rowData = [
                  idx + 1,
                  g.id || '-',
                  g.waktuKedatangan || '-',
                  g.nama || '-',
                  g.instansi || '-',
                  `${g.tujuan || '-'}\n${g.divisi ? '('+g.divisi+')' : ''}`,
                  g.keperluan || '-',
                  g.status || '-'
                ];
                tableRows.push(rowData);
              });

              autoTable(docToSave, {
                head: [tableColumn],
                body: tableRows,
                startY: yOffset,
                styles: { fontSize: 8, cellPadding: 3 },
                headStyles: { fillColor: [16, 185, 129] }, // emerald-500
                alternateRowStyles: { fillColor: [248, 250, 252] } // slate-50
              });

              const dateStr = new Date().toISOString().split('T')[0];
              docToSave.save(`Laporan_Tamu_Pemkab_Bekasi_${dateStr}.pdf`);
            } catch (innerErr) {
              console.error("Gagal saat membuat tabel PDF:", innerErr);
              setActionModal({
                isOpen: true,
                type: 'error',
                title: 'Gagal Export',
                message: 'Terjadi kesalahan internal saat membuat tabel PDF.',
                onConfirm: null
              });
            }
          };

          // Tambahkan Logo
          const img = new Image();
          img.src = '/logo-bekasi.png';
          
          img.onload = () => {
            try {
              doc.addImage(img, 'PNG', 14, 10, 16, 20); // x, y, width, height
              doc.setFontSize(16);
              doc.text('Laporan Buku Tamu Digital', 35, 18);
              doc.setFontSize(10);
              doc.text('Pemerintah Kabupaten Bekasi', 35, 25);
              drawTableAndSave(doc, 35);
            } catch (imgErr) {
              console.error("Gagal memproses gambar logo:", imgErr);
              drawTableAndSave(doc, 30); // Lanjut tanpa gambar jika error
            }
          };
          
          img.onerror = () => {
            doc.setFontSize(16);
            doc.text('Laporan Buku Tamu Digital', 14, 15);
            doc.setFontSize(10);
            doc.text('Pemerintah Kabupaten Bekasi', 14, 22);
            drawTableAndSave(doc, 30);
          };

        }).catch(err => {
          console.error("Gagal import jspdf-autotable:", err);
        });
      }).catch(err => {
        console.error("Gagal import jspdf:", err);
      });
    } catch (err) {
      console.error("Gagal export PDF:", err);
      setActionModal({
        isOpen: true,
        type: 'error',
        title: 'Gagal Export',
        message: 'Terjadi kesalahan saat memproses file PDF.',
        onConfirm: null
      });
    }
  };

  // Export ke Excel / CSV
  const handleExportToExcel = () => {
    if (filteredGuests.length === 0) {
      setActionModal({
        isOpen: true,
        type: 'alert',
        title: 'Data Kosong',
        message: 'Tidak ada data tamu yang cocok dengan filter saat ini untuk diekspor.',
        onConfirm: null
      });
      return;
    }

    const headers = [
      'No', 
      'ID Registrasi', 
      'Waktu Kedatangan', 
      'Nama Lengkap', 
      'Instansi / Asal', 
      'Nomor HP/WA', 
      'Tujuan Dinas / OPD',
      'Divisi / Bidang / Pegawai',
      'Keperluan', 
      'Status'
    ];
    
    const tableHeaders = headers.map(h => `<th style="background-color: #10b981; color: white; border: 1px solid #000; padding: 5px;">${h}</th>`).join('');
    
    const tableRows = filteredGuests.map((g, idx) => `
      <tr>
        <td style="border: 1px solid #000; text-align: center;">${idx + 1}</td>
        <td style="border: 1px solid #000;">${g.id || ''}</td>
        <td style="border: 1px solid #000;">${g.waktuKedatangan || ''}</td>
        <td style="border: 1px solid #000;">${g.nama || ''}</td>
        <td style="border: 1px solid #000;">${g.instansi || ''}</td>
        <td style="border: 1px solid #000;">${g.noHp || ''}</td>
        <td style="border: 1px solid #000;">${g.tujuan || ''}</td>
        <td style="border: 1px solid #000;">${g.divisi || ''}</td>
        <td style="border: 1px solid #000;">${g.keperluan || ''}</td>
        <td style="border: 1px solid #000; text-align: center;">${g.status || 'Belum'}</td>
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
    link.setAttribute('download', `Rekap_Buku_Tamu_Pemda_Bekasi_${todayStr}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-screen w-full bg-slate-50 dark:bg-slate-900 flex overflow-hidden font-sans">
      {/* 1. SIDEBAR (Tetap utuh di kiri, tidak pernah ikut ter-scroll keluar layar) */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeFilter={statusFilter}
        onFilterChange={(filter) => setStatusFilter(filter)}
      />

      {/* 2. MAIN CONTENT WRAPPER (Full Height, Flex Col, Overflow Hidden) */}
      <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden">
        
        {/* Topbar Header (Fixed Top, Shrink-0, Selalu tampil di atas) */}
        <header className="shrink-0 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between shadow-sm z-10">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:bg-slate-800 active:scale-95 border border-slate-200 dark:border-slate-700 shrink-0"
              aria-label="Buka Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 truncate">
                  Admin Panel
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              </div>
              <h1 className="text-base sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight truncate mt-0.5">
                Dashboard {isOpdAdmin && userOPD ? userOPD : 'Diskominfosantik'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <ThemeToggle />
            <button
              onClick={() => loadGuestData(true)}
              title="Perbarui Data"
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:text-emerald-600 hover:bg-emerald-50 active:scale-95 border border-slate-200 dark:border-slate-700 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <Link
              to="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-95 shadow-sm shadow-emerald-600/20 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Input Tamu</span>
            </Link>
          </div>
        </header>

        {/* 3. SCROLLABLE BODY AREA (HANYA AREA INI YANG DISCROLL SECARA INDEPENDEN!) */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-5">
          
          {/* Stat Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              title="Total Tamu"
              value={totalGuests}
              icon={Users}
              note="Seluruh tamu tercatat di sistem"
              theme="blue"
            />
            <StatCard
              title="Status: Belum"
              value={belumGuests}
              icon={Clock}
              note="Tamu yang belum selesai dilayani"
              theme="amber"
            />
            <StatCard
              title="Status: Selesai"
              value={selesaiGuests}
              icon={CheckCircle2}
              note="Tamu yang telah selesai dilayani"
              theme="emerald"
            />
          </div>

          {/* Analytics Charts Area */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            
            {/* Chart 1: Top 5 OPD */}
            <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <div className="mb-4">
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">{isOpdAdmin ? 'Top 5 Divisi / Bidang Tujuan' : 'Top 5 Instansi / OPD Tujuan'}</h3>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">Berdasarkan total kunjungan tamu</p>
              </div>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartDataOPD} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--chart-text)' }} tickFormatter={(val) => val.length > 10 ? val.substring(0,10)+'...' : val} />
                    <YAxis tick={{ fontSize: 10, fill: 'var(--chart-text)' }} allowDecimals={false} />
                    <RechartsTooltip cursor={{fill: 'var(--chart-cursor)'}} contentStyle={{ backgroundColor: 'var(--chart-tooltip-bg)', color: 'var(--chart-tooltip-text)', borderRadius: '8px', border: '1px solid var(--chart-grid)', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Bar dataKey="Kunjungan" fill="#059669" radius={[4, 4, 0, 0]} barSize={30} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Indeks Kepuasan (Rating) */}
            <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col sm:flex-row gap-5 items-center">
              <div className="flex-1 w-full text-center sm:text-left">
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Indeks Kepuasan Masyarakat</h3>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mb-4">Rating pelayanan dari total {ratedGuests.length} ulasan</p>
                
                <div className="flex items-end justify-center sm:justify-start gap-2 mb-2">
                  <span className="text-4xl font-black text-amber-500 leading-none">{avgRating}</span>
                  <span className="text-sm font-semibold text-slate-400 mb-1">/ 5.0</span>
                </div>
                
                <div className="flex items-center justify-center sm:justify-start gap-1">
                  {[1, 2, 3, 4, 5].map(star => (
                    <svg key={star} className={`w-5 h-5 ${star <= Math.round(avgRating) ? 'text-amber-400' : 'text-slate-200'}`} fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
              </div>
              
              <div className="h-32 w-full sm:w-48 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={ratingDistribution.filter(d => d.Jumlah > 0)}
                      cx="50%"
                      cy="50%"
                      innerRadius={30}
                      outerRadius={45}
                      paddingAngle={5}
                      dataKey="Jumlah"
                    >
                      {ratingDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={['#f43f5e', '#f97316', '#eab308', '#84cc16', '#10b981'][index]} />
                      ))}
                    </Pie>
                    <RechartsTooltip contentStyle={{ backgroundColor: 'var(--chart-tooltip-bg)', color: 'var(--chart-tooltip-text)', borderRadius: '8px', border: '1px solid var(--chart-grid)', fontSize: '11px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

          {/* Table Container Card */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-700 shadow-soft overflow-hidden">
            
            {/* Header & Controls Toolbar */}
            <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-700/80 space-y-3.5">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-tight">
                    Data Kehadiran Tamu
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Menampilkan <span className="font-semibold text-slate-800 dark:text-slate-100">{filteredGuests.length}</span> dari {totalGuests} data
                  </p>
                </div>

                {/* Toolbar Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  
                  {/* View Mode Toggle (Tabel vs Kartu) */}
                  <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-100 dark:bg-slate-800/80 shrink-0">
                    <button
                      onClick={() => setViewMode('table')}
                      title="Tampilan Tabel"
                      className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                        viewMode === 'table' 
                          ? 'bg-white dark:bg-slate-800 text-emerald-700 shadow-sm' 
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      <List className="w-3.5 h-3.5" />
                      <span className="text-xs hidden md:inline">Tabel</span>
                    </button>
                    <button
                      onClick={() => setViewMode('card')}
                      title="Tampilan Kartu"
                      className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                        viewMode === 'card' 
                          ? 'bg-white dark:bg-slate-800 text-emerald-700 shadow-sm' 
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      <span className="text-xs hidden md:inline">Kartu</span>
                    </button>
                  </div>

                  {/* Tombol Filter Tanggal */}
                  <button
                    onClick={() => setShowDateFilterModal(!showDateFilterModal)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all active:scale-95 ${
                      selectedDate 
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm' 
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:bg-slate-900 border-slate-300'
                    }`}
                  >
                    <Filter className="w-3.5 h-3.5" />
                    <span>{selectedDate ? selectedDate : 'Tanggal'}</span>
                  </button>

                  {/* Tombol Export */}
                  <div className="flex gap-1.5 items-center">
                    <button
                      onClick={handleExportToExcel}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-95 shadow-sm shadow-emerald-600/25 transition-all"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Excel</span>
                    </button>
                    <button
                      onClick={handleExportToPDF}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 active:scale-95 shadow-sm shadow-rose-600/25 transition-all"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>PDF</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Filter Bar (Search, Time, Status, Bidang Filter) */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-3">
                {/* Search Input */}
                <div className="sm:col-span-4 lg:col-span-4 relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Search className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Cari nama, instansi..."
                    className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 focus:bg-white dark:bg-slate-800 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                  />
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm('')}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:text-slate-300"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Filter Waktu (Rentang) */}
                <div className="sm:col-span-3 lg:col-span-3">
                  <select
                    value={timeRangeFilter}
                    onChange={(e) => setTimeRangeFilter(e.target.value)}
                    className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 focus:bg-white dark:bg-slate-800 focus:border-emerald-500 outline-none cursor-pointer"
                  >
                    <option value="ALL">Semua Waktu</option>
                    <option value="TODAY">Hari Ini</option>
                    <option value="THIS_WEEK">Minggu Ini</option>
                    <option value="THIS_MONTH">Bulan Ini</option>
                    <option value="THIS_YEAR">Tahun Ini</option>
                  </select>
                </div>

                {/* Filter Status */}
                <div className="sm:col-span-2 lg:col-span-2">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 focus:bg-white dark:bg-slate-800 focus:border-emerald-500 outline-none cursor-pointer"
                  >
                    <option value="ALL">Semua Status</option>
                    <option value="Belum">Belum</option>
                    <option value="Selesai">Selesai</option>
                  </select>
                </div>

                {/* Filter Bidang / OPD */}
                {!isOpdAdmin && (
                  <div className="sm:col-span-3 lg:col-span-3">
                    <select
                      value={bidangFilter}
                      onChange={(e) => setBidangFilter(e.target.value)}
                      className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 focus:bg-white dark:bg-slate-800 focus:border-emerald-500 outline-none cursor-pointer truncate"
                    >
                      <option value="ALL">Semua Dinas</option>
                      {BIDANG_OPTIONS.map((b, idx) => (
                        <option key={idx} value={b}>{b}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Date Filter Popover */}
              {showDateFilterModal && (
                <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2.5 animate-in fade-in duration-150">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Calendar className="w-4 h-4 text-emerald-600" />
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                      Filter Tanggal:
                    </span>
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="px-2.5 py-1 text-xs rounded-lg border border-slate-300 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    {selectedDate && (
                      <button
                        onClick={() => setSelectedDate('')}
                        className="px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      >
                        Reset
                      </button>
                    )}
                    <button
                      onClick={() => setShowDateFilterModal(false)}
                      className="px-2.5 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 rounded-lg transition-colors"
                    >
                      Tutup
                    </button>
                  </div>
                </div>
              )}

            </div>

            {/* DATA VIEW CONTAINER */}
            {viewMode === 'table' ? (
              /* TABEL VIEW */
              <div className="overflow-x-auto w-full">
                <table className="w-full text-left border-collapse min-w-[760px]">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 text-[10px] sm:text-xs uppercase font-bold tracking-wider border-b border-slate-200 dark:border-slate-700">
                      <th className="py-3 px-3 sm:px-4 w-12 text-center">No</th>
                      <th className="py-3 px-3 sm:px-4 whitespace-nowrap">Waktu Kedatangan</th>
                      <th className="py-3 px-3 sm:px-4">Nama Lengkap</th>
                      <th className="py-3 px-3 sm:px-4">Instansi</th>
                      <th className="py-3 px-3 sm:px-4">Tujuan</th>
                      <th className="py-3 px-3 sm:px-4 min-w-[180px]">Keperluan</th>
                      <th className="py-3 px-3 sm:px-4 text-center">Status</th>
                      <th className="py-3 px-3 sm:px-4 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                    {filteredGuests.length > 0 ? (
                      filteredGuests.map((guest, index) => (
                        <tr 
                          key={guest.id || index}
                          className="hover:bg-slate-50 dark:bg-slate-900/80 transition-colors group"
                        >
                          {/* No */}
                          <td className="py-3 px-3 sm:px-4 text-center font-medium text-slate-500 dark:text-slate-400 text-xs">
                            {index + 1}
                          </td>

                          {/* Waktu Kedatangan */}
                          <td className="py-3 px-3 sm:px-4 whitespace-nowrap font-medium text-slate-700 dark:text-slate-200 text-xs">
                            <div className="flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                              <span>{guest.waktuKedatangan}</span>
                            </div>
                            <span className="text-[10px] font-mono text-slate-400 block mt-0.5">
                              {guest.id}
                            </span>
                          </td>

                          {/* Nama */}
                          <td className="py-3 px-3 sm:px-4 font-bold text-slate-900 dark:text-white">
                            {guest.nama}
                            {guest.noHp && (
                              <span className="block text-[11px] font-normal text-slate-500 dark:text-slate-400 mt-0.5">
                                {guest.noHp}
                              </span>
                            )}
                          </td>

                          {/* Instansi */}
                          <td className="py-3 px-3 sm:px-4 font-medium text-slate-700 dark:text-slate-200">
                            <span className="inline-block bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 px-2 py-0.5 rounded-md text-[11px] font-semibold border border-slate-200 dark:border-slate-700">
                              {guest.instansi}
                            </span>
                          </td>

                          {/* Tujuan */}
                          <td className="py-3 px-3 sm:px-4 text-slate-700 dark:text-slate-200 max-w-[200px]">
                            <span className="font-semibold text-emerald-800 line-clamp-2 text-xs">
                              {guest.tujuan}
                            </span>
                            {guest.divisi && (
                              <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 border-t border-slate-200 dark:border-slate-700/60 pt-0.5">
                                {guest.divisi}
                              </span>
                            )}
                          </td>

                          {/* Keperluan */}
                          <td className="py-3 px-3 sm:px-4 text-slate-600 dark:text-slate-300 max-w-[240px]">
                            <p className="line-clamp-2 leading-relaxed text-xs">
                              {guest.keperluan}
                            </p>
                          </td>

                          {/* Status */}
                          <td className="py-3 px-3 sm:px-4 text-center whitespace-nowrap">
                            <select
                              value={guest.status || 'Belum'}
                              onChange={(e) => handleStatusChange(guest.firestoreId || guest.id, e.target.value, guest.nama)}
                              className={`text-[11px] sm:text-xs font-bold px-2.5 py-1 rounded-full border outline-none cursor-pointer transition-all ${
                                guest.status === 'Selesai'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100'
                                  : 'bg-amber-50 text-amber-700 border-amber-300 hover:bg-amber-100'
                              }`}
                            >
                              <option value="Belum">Belum</option>
                              <option value="Selesai">Selesai</option>
                            </select>
                          </td>

                          {/* Aksi */}
                          <td className="py-3 px-3 sm:px-4 text-center whitespace-nowrap">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                onClick={() => setSelectedGuestDetail(guest)}
                                title="Lihat Detail Tamu"
                                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(guest.firestoreId || guest.id, guest.nama)}
                                title="Hapus Data Tamu"
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={8} className="py-10 text-center text-slate-400">
                          <Users className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                            Tidak ada data tamu yang ditemukan
                          </p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              /* CARD VIEW */
              <div className="p-3 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
                {filteredGuests.length > 0 ? (
                  filteredGuests.map((guest, index) => (
                    <div 
                      key={guest.id || index}
                      className="bg-slate-50 dark:bg-slate-900/90 rounded-2xl p-4 border border-slate-200 dark:border-slate-700 hover:border-emerald-300 transition-all flex flex-col justify-between space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-700/80">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono font-bold bg-white dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                              #{index + 1} &bull; {guest.id}
                            </span>
                          </div>
                          <h4 className="font-bold text-sm text-slate-900 dark:text-white mt-1">
                            {guest.nama}
                          </h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{guest.instansi}</p>
                        </div>

                        <select
                          value={guest.status || 'Belum'}
                          onChange={(e) => handleStatusChange(guest.firestoreId || guest.id, e.target.value, guest.nama)}
                          className={`text-xs font-bold px-2.5 py-1 rounded-full border outline-none cursor-pointer shrink-0 ${
                            guest.status === 'Selesai'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                              : 'bg-amber-50 text-amber-700 border-amber-300'
                          }`}
                        >
                          <option value="Belum">Belum</option>
                          <option value="Selesai">Selesai</option>
                        </select>
                      </div>

                      <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                        <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                          <Clock className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          <span>{guest.waktuKedatangan}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-emerald-800 block">Tujuan:</span>
                          <span className="text-slate-700 dark:text-slate-200 font-semibold">{guest.tujuan}</span>
                          {guest.divisi && (
                            <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                              {guest.divisi}
                            </span>
                          )}
                        </div>
                        <div>
                          <span className="font-semibold text-slate-700 dark:text-slate-200 block">Keperluan:</span>
                          <p className="line-clamp-2 text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 mt-0.5">
                            {guest.keperluan}
                          </p>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-200 dark:border-slate-700/80 flex items-center justify-between gap-2">
                        {guest.noHp ? (
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                            <Phone className="w-3 h-3 text-slate-400" /> {guest.noHp}
                          </span>
                        ) : <span></span>}

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => setSelectedGuestDetail(guest)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Detail</span>
                          </button>
                          <button
                            onClick={() => handleDelete(guest.firestoreId || guest.id, guest.nama)}
                            className="p-1 rounded-lg text-rose-500 hover:bg-rose-50 transition-colors"
                            title="Hapus"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full py-10 text-center text-slate-400">
                    <Users className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                    <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                      Tidak ada data tamu yang ditemukan
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Footer Summary */}
            <div className="p-3.5 sm:px-6 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-center justify-between text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 gap-1">
              <span>Sistem Manajemen Buku Tamu &bull; Diskominfosantik</span>
              <span>Total: {guests.length} Pengunjung</span>
            </div>
          </div>

          {/* Ulasan & Rating Section */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-700 shadow-soft overflow-hidden mt-6">
            <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/50">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                Daftar Ulasan & Penilaian Layanan
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Daftar komentar dan rating yang diberikan oleh tamu setelah pelayanan selesai.</p>
            </div>
            <div className="p-4 sm:p-5">
              {ratedGuests.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {ratedGuests.map((guest, idx) => (
                    <div key={idx} className="p-4 border border-slate-200 dark:border-slate-700 rounded-2xl bg-white dark:bg-slate-800 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <p className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1">{guest.nama}</p>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">{guest.tujuan} {guest.divisi ? `(${guest.divisi})` : ''}</p>
                        </div>
                        <div className="flex items-center bg-amber-50 px-2 py-1 rounded-lg border border-amber-100 shrink-0">
                          <span className="text-xs font-bold text-amber-600 mr-1">{guest.rating}.0</span>
                          <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                        </div>
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-700/50 min-h-[60px]">
                        {guest.feedback ? (
                          <p className="text-xs text-slate-600 dark:text-slate-300 italic leading-relaxed">"{guest.feedback}"</p>
                        ) : (
                          <p className="text-xs text-slate-400 italic">Tidak ada komentar tambahan.</p>
                        )}
                      </div>
                      <p className="text-[9px] text-slate-400 mt-3 text-right">
                        {guest.id} &bull; {guest.waktuKedatangan}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Star className="w-8 h-8 mx-auto text-slate-200 mb-2" />
                  <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Belum ada ulasan dari tamu.</p>
                </div>
              )}
            </div>
          </div>

        </main>
      </div>

      {/* Modal Detail Tamu */}
      {selectedGuestDetail && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl sm:rounded-3xl max-w-lg w-full p-4 sm:p-6 lg:p-8 shadow-2xl border border-slate-100 dark:border-slate-700/50 relative animate-in fade-in zoom-in duration-200 my-auto">
            <button
              onClick={() => setSelectedGuestDetail(null)}
              className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:bg-slate-800"
              aria-label="Tutup"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4 sm:mb-5">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div className="min-w-0 pr-6">
                <span className="text-[10px] font-bold text-emerald-600 uppercase block">
                  Detail Kunjungan Tamu
                </span>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
                  {selectedGuestDetail.nama}
                </h3>
              </div>
            </div>

            <div className="space-y-2.5 sm:space-y-3.5 bg-slate-50 dark:bg-slate-900 p-3.5 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm">
              <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-700">
                <div>
                  <span className="text-slate-400 text-[10px] block">ID Registrasi</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-100">{selectedGuestDetail.id}</span>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 text-[10px] block">Waktu Kedatangan</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-100">{selectedGuestDetail.waktuKedatangan}</span>
                </div>
              </div>

              <div>
                <span className="text-slate-400 text-[10px] block">Instansi / Asal</span>
                <span className="font-semibold text-slate-800 dark:text-slate-100">{selectedGuestDetail.instansi}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block">Nomor HP / WhatsApp</span>
                <span className="font-semibold text-slate-800 dark:text-slate-100">{selectedGuestDetail.noHp || '-'}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block">Tujuan Dinas / OPD</span>
                <span className="font-semibold text-emerald-700 block">{selectedGuestDetail.tujuan}</span>
                {selectedGuestDetail.divisi && (
                  <span className="font-semibold text-slate-800 dark:text-slate-100 text-[13px] block mt-0.5">
                    ({selectedGuestDetail.divisi})
                  </span>
                )}
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block">Keperluan</span>
                <p className="text-slate-700 dark:text-slate-200 leading-relaxed bg-white dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 mt-1 max-h-32 overflow-y-auto">
                  {selectedGuestDetail.keperluan}
                </p>
              </div>

              {/* Tampilkan Hasil Rating (jika ada) */}
              {selectedGuestDetail.rating && (
                <div className="bg-emerald-50/50 p-2.5 rounded-xl border border-emerald-100">
                  <span className="text-emerald-600 text-[10px] font-bold block mb-1">Hasil Survei IKM</span>
                  <div className="flex items-center gap-1 mb-1.5">
                    {[1, 2, 3, 4, 5].map(star => (
                      <svg key={star} className={`w-4 h-4 ${star <= selectedGuestDetail.rating ? 'text-amber-400' : 'text-slate-200'}`} fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200 ml-1">{selectedGuestDetail.rating}.0</span>
                  </div>
                  {selectedGuestDetail.feedback && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 italic">"{selectedGuestDetail.feedback}"</p>
                  )}
                </div>
              )}

              <div className="pt-1">
                <span className="text-slate-400 text-[10px] block mb-1 font-semibold">Ubah Status Kunjungan:</span>
                <select
                  value={selectedGuestDetail.status || 'Belum'}
                  onChange={(e) => handleStatusChange(selectedGuestDetail.firestoreId || selectedGuestDetail.id, e.target.value, selectedGuestDetail.nama)}
                  className="w-full p-2 rounded-xl border border-slate-300 font-semibold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-800 outline-none"
                >
                  <option value="Belum">Belum</option>
                  <option value="Selesai">Selesai</option>
                </select>
              </div>
            </div>

            <div className="mt-4 sm:mt-5 flex justify-end">
              <button
                onClick={() => setSelectedGuestDetail(null)}
                className="w-full sm:w-auto px-6 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs sm:text-sm font-bold transition-all active:scale-95"
              >
                Tutup Detail
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Action Modal */}
      <ActionModal
        isOpen={actionModal.isOpen}
        type={actionModal.type}
        title={actionModal.title}
        message={actionModal.message}
        onConfirm={actionModal.onConfirm}
        onClose={() => setActionModal({ ...actionModal, isOpen: false })}
      />

      {/* Toast Notification */}
      <Toast 
        isOpen={toast.isOpen}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ ...toast, isOpen: false })}
      />

    </div>
  );
}

