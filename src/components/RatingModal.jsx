import React, { useState } from 'react';
import { Star, X, CheckCircle2, Search } from 'lucide-react';
import { submitGuestRating, getGuests } from '../data/dummyData';

export default function RatingModal({ isOpen, onClose }) {
  const [step, setStep] = useState(1);
  const [searchId, setSearchId] = useState('');
  const [foundGuest, setFoundGuest] = useState(null);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSearch = async () => {
    setErrorMsg('');
    setIsSearching(true);
    try {
      const allGuests = await getGuests();
      const guest = allGuests.find(g => g.id.toLowerCase() === searchId.toLowerCase().trim());

      if (!guest) {
        setErrorMsg('ID Registrasi tidak ditemukan. Pastikan Anda mengetik dengan benar (contoh: TMU-2026-001).');
        return;
      }

      if (guest.rating) {
        setErrorMsg('Anda sudah pernah memberikan penilaian untuk kunjungan ini. Terima kasih!');
        return;
      }

      setFoundGuest(guest);
      setStep(2);
    } catch (e) {
      console.error('Gagal mencari tamu:', e);
      setErrorMsg('Gagal mencari data. Silakan coba lagi.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleSubmit = async () => {
    if (rating === 0) {
      setErrorMsg('Silakan pilih minimal 1 bintang.');
      return;
    }
    setIsSubmitting(true);
    try {
      await submitGuestRating(foundGuest.id, rating, feedback);
      setStep(3);
    } catch (e) {
      console.error('Gagal submit rating:', e);
      setErrorMsg('Gagal menyimpan penilaian. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setStep(1);
    setSearchId('');
    setFoundGuest(null);
    setRating(0);
    setFeedback('');
    setErrorMsg('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative bg-white dark:bg-slate-800 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl animate-in fade-in zoom-in duration-200">
        
        {/* Close Button */}
        <button 
          onClick={resetAndClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:bg-slate-800 rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {step === 1 && (
          <div className="text-center space-y-4 pt-2">
            <div className="w-16 h-16 bg-amber-100 text-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-2 transform -rotate-6">
              <Star className="w-8 h-8 fill-current" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Indeks Kepuasan Masyarakat</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">Bantu kami meningkatkan layanan dengan memberikan penilaian (rating) untuk kunjungan Anda.</p>
            
            <div className="pt-4 text-left">
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">Masukkan ID Registrasi Anda</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="w-4 h-4 text-slate-400" />
                </div>
                <input
                  type="text"
                  placeholder="Contoh: DKIS-2026-001 atau TMU-2026-001"
                  value={searchId}
                  onChange={(e) => setSearchId(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 text-sm font-medium uppercase transition-all"
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
              {errorMsg && <p className="text-xs text-rose-500 mt-2 font-medium">{errorMsg}</p>}
            </div>

            <button
              onClick={handleSearch}
              className="w-full mt-2 py-3 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 active:scale-95 transition-all shadow-md shadow-emerald-600/20"
            >
              Cari Data Kunjungan
            </button>
          </div>
        )}

        {step === 2 && foundGuest && (
          <div className="text-center space-y-4 pt-2">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Beri Penilaian</h2>
            <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-xl text-left border border-slate-100 dark:border-slate-700/50">
              <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold mb-1">Tujuan Kunjungan:</p>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{foundGuest.tujuan}</p>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{foundGuest.divisi && `(${foundGuest.divisi})`}</p>
            </div>

            <div className="py-4">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">Seberapa puas Anda dengan layanan kami?</p>
              <div className="flex items-center justify-center gap-2">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                    className="transform transition-transform hover:scale-110 focus:outline-none"
                  >
                    <Star 
                      className={`w-10 h-10 transition-colors duration-200 ${
                        star <= (hoverRating || rating) 
                          ? 'text-amber-400 fill-current drop-shadow-md' 
                          : 'text-slate-200'
                      }`} 
                    />
                  </button>
                ))}
              </div>
              {errorMsg && <p className="text-xs text-rose-500 mt-3 font-medium">{errorMsg}</p>}
            </div>

            <div className="text-left">
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">Kritik & Saran (Opsional)</label>
              <textarea
                rows="3"
                placeholder="Tuliskan pengalaman Anda di sini..."
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 text-sm transition-all resize-none"
              ></textarea>
            </div>

            <button
              onClick={handleSubmit}
              className="w-full mt-2 py-3 rounded-xl bg-amber-500 text-white font-bold hover:bg-amber-600 active:scale-95 transition-all shadow-md shadow-amber-500/20"
            >
              Kirim Penilaian
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="text-center space-y-4 py-6">
            <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Terima Kasih!</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 px-4">
              Penilaian Anda sangat berharga bagi kami untuk terus meningkatkan kualitas pelayanan di Pemerintah Kabupaten Bekasi.
            </p>
            <button
              onClick={resetAndClose}
              className="mt-6 px-6 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold hover:bg-slate-200 active:scale-95 transition-all"
            >
              Tutup
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
