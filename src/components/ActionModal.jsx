import React from 'react';
import { AlertTriangle, Info, CheckCircle2, Trash2, LogOut, X } from 'lucide-react';

export default function ActionModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  type = 'alert', // 'alert', 'confirm_delete', 'confirm_logout'
}) {
  if (!isOpen) return null;

  // Tentukan ikon, warna latar, dan teks tombol berdasarkan tipe
  let Icon = Info;
  let iconBg = 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300';
  let confirmBtnClass = 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20';
  let confirmText = 'OK Mengerti';
  let showCancel = false;

  if (type === 'alert') {
    Icon = Info;
    iconBg = 'bg-blue-100 text-blue-600';
    confirmBtnClass = 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/20';
    confirmText = 'Tutup';
  } else if (type === 'confirm_delete') {
    Icon = Trash2;
    iconBg = 'bg-rose-100 text-rose-600';
    confirmBtnClass = 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/20';
    confirmText = 'Ya, Hapus Data';
    showCancel = true;
  } else if (type === 'confirm_logout') {
    Icon = LogOut;
    iconBg = 'bg-amber-100 text-amber-600';
    confirmBtnClass = 'bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/20';
    confirmText = 'Ya, Keluar';
    showCancel = true;
  } else if (type === 'error') {
    Icon = AlertTriangle;
    iconBg = 'bg-rose-100 text-rose-600';
    confirmBtnClass = 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/20';
    confirmText = 'Tutup';
  } else if (type === 'success') {
    Icon = CheckCircle2;
    iconBg = 'bg-emerald-100 text-emerald-600';
    confirmBtnClass = 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20';
    confirmText = 'Tutup';
  }

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div 
        className="relative bg-white dark:bg-slate-800 rounded-2xl sm:rounded-3xl max-w-sm w-full p-5 sm:p-6 shadow-2xl border border-slate-100 dark:border-slate-700/50 animate-in fade-in zoom-in-95 duration-200"
        role="dialog"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center mt-2">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 shadow-inner ${iconBg}`}>
            <Icon className="w-7 h-7" />
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-2">
            {title}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            {message}
          </p>
        </div>

        <div className="mt-6 sm:mt-8 flex gap-3 w-full">
          {showCancel && (
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:bg-slate-900 font-semibold text-sm transition-all active:scale-95"
            >
              Batal
            </button>
          )}
          <button
            onClick={() => {
              if (onConfirm) onConfirm();
              onClose();
            }}
            className={`flex-1 px-4 py-2.5 rounded-xl font-semibold text-sm shadow-md transition-all active:scale-95 ${confirmBtnClass}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

