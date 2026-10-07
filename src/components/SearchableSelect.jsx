import React, { useState, useRef, useEffect } from 'react';
import { Search, ChevronDown, Check, X, Building2, Info } from 'lucide-react';

export default function SearchableSelect({
  options = [],
  value = '',
  onChange,
  placeholder = '-- Pilih Tujuan Dinas / OPD --',
  error = '',
  label = 'Tujuan Dinas / OPD',
  required = true,
  id = 'tujuan-dinas-select'
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  // Filter opsi berdasarkan kata kunci pencarian
  const filteredOptions = options.filter((opt) =>
    opt.toLowerCase().includes(searchTerm.toLowerCase().trim())
  );

  // Tutup dropdown saat klik di luar komponen
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  // Autofocus input pencarian saat dropdown dibuka
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleSelect = (option) => {
    onChange(option);
    setIsOpen(false);
    setSearchTerm('');
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange('');
    setSearchTerm('');
  };

  return (
    <div className="relative w-full" ref={containerRef}>
      {/* Label */}
      {label && (
        <label htmlFor={id} className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}

      {/* Trigger Button */}
      <div
        id={id}
        tabIndex={0}
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
            e.preventDefault();
            setIsOpen(true);
          }
        }}
        className={`w-full flex items-center justify-between px-3.5 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm rounded-xl border cursor-pointer transition-all ${
          error
            ? 'border-rose-400 bg-rose-50/20 ring-1 ring-rose-400'
            : isOpen
            ? 'border-emerald-500 ring-2 ring-emerald-500/20 bg-white'
            : 'border-slate-300 hover:border-slate-400 bg-white'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <Building2 className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 shrink-0" />
          {value ? (
            <span className="font-semibold text-slate-900 truncate">
              {value}
            </span>
          ) : (
            <span className="text-slate-400 truncate">
              {placeholder}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0 ml-2">
          {value && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              title="Hapus Pilihan"
              aria-label="Hapus Pilihan"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <ChevronDown
            className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-emerald-600' : ''
            }`}
          />
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <p className="mt-1 text-[11px] text-rose-500 font-medium flex items-center gap-1">
          <Info className="w-3.5 h-3.5 shrink-0" /> {error}
        </p>
      )}

      {/* Dropdown Menu / Search Container */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-2 z-50 bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          
          {/* Search Box Input */}
          <div className="p-2.5 sm:p-3 border-b border-slate-100 bg-slate-50/80">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                ref={inputRef}
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Ketik untuk mencari Dinas / OPD..."
                className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-slate-900 placeholder-slate-400"
                onClick={(e) => e.stopPropagation()}
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className="flex items-center justify-between mt-1.5 px-1 text-[10px] text-slate-400">
              <span>Menampilkan {filteredOptions.length} dari {options.length} OPD</span>
              <span>Pemerintah Kab. Bekasi</span>
            </div>
          </div>

          {/* Options List */}
          <ul
            role="listbox"
            className="max-h-60 sm:max-h-72 overflow-y-auto p-1.5 divide-y divide-slate-50 focus:outline-none"
          >
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option, index) => {
                const isSelected = value === option;
                return (
                  <li
                    key={index}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(option)}
                    className={`flex items-center justify-between px-3 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-emerald-50 text-emerald-800 font-bold border border-emerald-200/80 shadow-xs'
                        : 'text-slate-700 hover:bg-slate-100/80 hover:text-slate-900 font-medium'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          isSelected ? 'bg-emerald-600 ring-2 ring-emerald-300' : 'bg-slate-300'
                        }`}
                      />
                      <span className="truncate">{option}</span>
                    </div>

                    {isSelected && (
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 ml-2" />
                    )}
                  </li>
                );
              })
            ) : (
              <li className="py-6 text-center text-xs text-slate-400">
                <Building2 className="w-8 h-8 mx-auto text-slate-300 mb-1.5" />
                <p className="font-semibold text-slate-600">
                  Tidak ada Dinas / OPD yang cocok
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Coba gunakan kata kunci lain (misal: "Disdik", "PUPR", "Kesehatan")
                </p>
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
