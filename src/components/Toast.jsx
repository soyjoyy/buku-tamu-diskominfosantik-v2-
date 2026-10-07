import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

export default function Toast({ isOpen, message, type = 'success', onClose, duration = 3000 }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onClose, 300); // Wait for animation to finish before unmounting
      }, duration);
      return () => clearTimeout(timer);
    } else {
      setIsVisible(false);
    }
  }, [isOpen, duration, onClose]);

  if (!isOpen) return null;

  let Icon = CheckCircle2;
  let bgClass = 'bg-white border-emerald-500/20';
  let iconColor = 'text-emerald-500';
  let textColor = 'text-slate-800';

  if (type === 'error') {
    Icon = AlertTriangle;
    bgClass = 'bg-white border-rose-500/20';
    iconColor = 'text-rose-500';
  } else if (type === 'info') {
    Icon = Info;
    bgClass = 'bg-white border-blue-500/20';
    iconColor = 'text-blue-500';
  }

  return (
    <div 
      className={`fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[100] transition-all duration-300 transform ${
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
      }`}
    >
      <div className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl shadow-slate-200/50 border ${bgClass} min-w-[280px]`}>
        <div className={`shrink-0 ${iconColor}`}>
          <Icon className="w-5 h-5" />
        </div>
        <p className={`text-sm font-semibold flex-1 pr-2 ${textColor}`}>
          {message}
        </p>
        <button 
          onClick={() => {
            setIsVisible(false);
            setTimeout(onClose, 300);
          }}
          className="p-1 rounded-md hover:bg-slate-100 text-slate-400 transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
