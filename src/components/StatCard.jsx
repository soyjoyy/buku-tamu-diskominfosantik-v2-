import React from 'react';

const colorThemes = {
  blue: {
    bgIcon: 'bg-blue-50 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-500/20',
    badge: 'bg-blue-50 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300',
    border: 'hover:border-blue-300 dark:hover:border-blue-500/50'
  },
  amber: {
    bgIcon: 'bg-amber-50 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-500/20',
    badge: 'bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300',
    border: 'hover:border-amber-300 dark:hover:border-amber-500/50'
  },
  emerald: {
    bgIcon: 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-500/20',
    badge: 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300',
    border: 'hover:border-emerald-300 dark:hover:border-emerald-500/50'
  },
  indigo: {
    bgIcon: 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-500/20',
    badge: 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300',
    border: 'hover:border-indigo-300 dark:hover:border-indigo-500/50'
  },
  rose: {
    bgIcon: 'bg-rose-50 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-500/20',
    badge: 'bg-rose-50 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300',
    border: 'hover:border-rose-300 dark:hover:border-rose-500/50'
  },
  slate: {
    bgIcon: 'bg-slate-100 dark:bg-slate-700/50 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-600',
    badge: 'bg-slate-100 dark:bg-slate-700/50 text-slate-700 dark:text-slate-300',
    border: 'hover:border-slate-300 dark:hover:border-slate-500'
  }
};

export default function StatCard({ title, value, icon: Icon, note, theme = 'blue' }) {
  const currentTheme = colorThemes[theme] || colorThemes.blue;

  return (
    <div className={`bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700/80 shadow-soft transition-all duration-200 hover:shadow-card ${currentTheme.border}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            {value}
          </p>
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${currentTheme.bgIcon}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      {note && (
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700/50 flex items-center text-xs text-slate-500 dark:text-slate-400">
          <span>{note}</span>
        </div>
      )}
    </div>
  );
}

