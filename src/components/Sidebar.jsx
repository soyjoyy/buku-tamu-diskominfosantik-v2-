import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import ActionModal from './ActionModal';
import {
  LayoutDashboard,
  Users,
  ExternalLink,
  LogOut,
  ShieldCheck,
  X,
  Clock
} from 'lucide-react';

export default function Sidebar({ isOpen, onClose, activeFilter, onFilterChange }) {
  const navigate = useNavigate();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Anti-bug: tutup sidebar mobile dengan tombol ESC
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen && onClose) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const performLogout = () => {
    if (onClose) onClose();
    navigate('/');
  };

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Aside (Fixed / Rigid, NEVER scrolls out of view) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 h-full w-64 xl:w-72 bg-emerald-900 text-white flex flex-col justify-between transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:h-full lg:shrink-0 shadow-2xl lg:shadow-none border-r border-emerald-800 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* 1. TOP HEADER (SHRINK-0: Selalu tampil di atas) */}
        <div className="p-4 sm:p-5 border-b border-emerald-800 flex items-center justify-between shrink-0 bg-emerald-900">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center shadow-md shadow-emerald-500/30 shrink-0">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-400 block truncate">
                Panel Administrator
              </span>
              <h2 className="text-sm sm:text-base font-extrabold text-white leading-tight truncate">
                {localStorage.getItem('userRole') === 'opd_admin' && localStorage.getItem('userOPD') ? localStorage.getItem('userOPD') : 'Buku Tamu Terpadu'}
              </h2>
            </div>
          </div>
          {/* Mobile close button */}
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-emerald-800 active:scale-95 transition-colors"
            aria-label="Tutup Menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 2. MIDDLE NAVIGATION AREA (FLEX-1 & OVERFLOW-Y-AUTO: Hanya area ini yang discroll jika layar vertikal sempit) */}
        <div className="px-3 py-4 space-y-5 overflow-y-auto flex-1">
          <div>
            <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              Menu Utama
            </p>
            <nav className="space-y-1">
              <NavLink
                to="/admin/dashboard"
                onClick={() => {
                  if (onFilterChange) onFilterChange('ALL');
                  if (onClose) onClose();
                }}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                      : 'text-slate-300 hover:text-white hover:bg-emerald-800'
                  }`
                }
              >
                <LayoutDashboard className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                <span>Dashboard Tamu</span>
              </NavLink>

              <NavLink
                to="/admin/ulasan"
                onClick={() => {
                  if (onClose) onClose();
                }}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                      : 'text-slate-300 hover:text-white hover:bg-emerald-800'
                  }`
                }
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
                <span>Ulasan & Kritik</span>
              </NavLink>

              <button
                type="button"
                onClick={() => {
                  if (onFilterChange) onFilterChange('Belum');
                  if (onClose) onClose();
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                  activeFilter === 'Belum'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold'
                    : 'text-slate-300 hover:text-white hover:bg-emerald-800'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400 shrink-0" />
                  <span>Status: Belum</span>
                </div>
                <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0"></span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (onFilterChange) onFilterChange('Selesai');
                  if (onClose) onClose();
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                  activeFilter === 'Selesai'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold'
                    : 'text-slate-300 hover:text-white hover:bg-emerald-800'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Users className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400 shrink-0" />
                  <span>Status: Selesai</span>
                </div>
                <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"></span>
              </button>
            </nav>
          </div>

          <div>
            <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              Akses Publik
            </p>
            <NavLink
              to="/"
              onClick={onClose}
              className="flex items-center justify-between px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-slate-300 hover:text-white hover:bg-emerald-800 transition-all border border-slate-700/50"
            >
              <div className="flex items-center gap-3">
                <ExternalLink className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400 shrink-0" />
                <span>Formulir Tamu</span>
              </div>
              <span className="text-[10px] bg-emerald-800 text-emerald-300 px-2 py-0.5 rounded border border-slate-700">
                Publik
              </span>
            </NavLink>
          </div>
        </div>

        {/* 3. BOTTOM USER INFO & LOGOUT (SHRINK-0: Selalu terkunci di bagian bawah) */}
        <div className="p-3 sm:p-4 border-t border-emerald-800 bg-emerald-950/90 shrink-0">
          <div className="flex items-center gap-2.5 p-1.5 rounded-xl mb-2.5">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-500 to-indigo-500 flex items-center justify-center font-bold text-white shadow-inner text-xs shrink-0">
              AD
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white truncate">
                {localStorage.getItem('userRole') === 'opd_admin' && localStorage.getItem('userOPD') ? `Admin ${localStorage.getItem('userOPD')}` : 'Super Administrator'}
              </p>
              <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 truncate">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-pulse"></span>
                <span>{localStorage.getItem('userRole') === 'opd_admin' ? 'Akses Terbatas' : 'Akses Penuh'}</span>
              </div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 hover:text-rose-200 border border-rose-500/20 active:scale-95 transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar (Logout)</span>
          </button>
        </div>
      </aside>

      {/* Logout Modal */}
      <ActionModal
        isOpen={showLogoutModal}
        type="confirm_logout"
        title="Konfirmasi Keluar"
        message="Apakah Anda yakin ingin keluar dari panel admin Diskominfosantik?"
        onConfirm={performLogout}
        onClose={() => setShowLogoutModal(false)}
      />
    </>
  );
}

