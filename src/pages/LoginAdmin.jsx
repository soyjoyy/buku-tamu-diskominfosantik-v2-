import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Lock, User, Eye, EyeOff, ArrowLeft, LogIn, KeyRound, Building } from 'lucide-react';
import { OPD_BEKASI_OPTIONS } from '../data/dummyData';

export default function LoginAdmin() {
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState({
    username: '',
    password: ''
  });
  const [loginRole, setLoginRole] = useState('super_admin');
  const [selectedOPD, setSelectedOPD] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCredentials((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleLogin = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    
    const u = credentials.username.trim();
    const p = credentials.password.trim();

    if (!u || !p) {
      setError('Silakan masukkan Username dan Password!');
      return;
    }

    if (loginRole === 'opd_admin' && !selectedOPD) {
      setError('Silakan pilih Instansi / OPD Anda!');
      return;
    }

    setIsLoading(true);

    // Dummy authentication logic
    setTimeout(() => {
      // Simpan role ke localStorage
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('userRole', loginRole);
      if (loginRole === 'opd_admin') {
        localStorage.setItem('userOPD', selectedOPD);
      } else {
        localStorage.removeItem('userOPD');
      }
      
      setIsLoading(false);
      navigate('/admin/dashboard');
    }, 400);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900 to-emerald-950 flex flex-col justify-center items-center p-3 sm:p-6 relative overflow-hidden">
      
      {/* Background Decorative Glow Elements */}
      <div className="absolute top-1/4 left-1/4 w-72 sm:w-96 h-72 sm:h-96 bg-emerald-600/15 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-72 sm:w-96 h-72 sm:h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none"></div>

      {/* Tombol Kembali ke Halaman Publik */}
      <div className="w-full max-w-md mb-4 sm:mb-6 px-1">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-300 hover:text-white transition-colors bg-white dark:bg-slate-800/5 hover:bg-white dark:bg-slate-800/10 px-3.5 py-2 rounded-xl border border-white/10 backdrop-blur-sm active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Halaman Tamu</span>
        </Link>
      </div>

      {/* Card Login */}
      <div className="w-full max-w-md bg-white dark:bg-slate-800/95 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-6 sm:p-10 shadow-2xl border border-white/20 relative z-10">
        
        {/* Header Card */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-tr from-emerald-700 to-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-3 sm:mb-4 shadow-lg shadow-emerald-600/30">
            <ShieldCheck className="w-8 h-8 sm:w-9 sm:h-9 text-white" />
          </div>
          <span className="text-[10px] sm:text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200 uppercase tracking-wide">
            Diskominfosantik
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1.5">
            Login Administrator
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Panel Monitoring Buku Tamu Digital
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-5 p-3 sm:p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs sm:text-sm flex items-center gap-2 font-medium">
            <Lock className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form Login (Menggunakan div agar tidak men-trigger Microsoft Edge Password Prompt) */}
        <div className="space-y-4 sm:space-y-5" onKeyDown={(e) => e.key === 'Enter' && handleLogin(e)}>
          
          {/* Pemilihan Tipe Akun */}
          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 mb-2">
              Tipe Akun Login
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setLoginRole('super_admin')}
                className={`py-2 px-3 rounded-xl border text-xs sm:text-sm font-semibold transition-all ${
                  loginRole === 'super_admin'
                    ? 'bg-emerald-50 dark:bg-emerald-900/30 border-emerald-500 text-emerald-700 dark:text-emerald-400 ring-1 ring-emerald-500'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50'
                }`}
              >
                Super Admin
              </button>
              <button
                type="button"
                onClick={() => setLoginRole('opd_admin')}
                className={`py-2 px-3 rounded-xl border text-xs sm:text-sm font-semibold transition-all ${
                  loginRole === 'opd_admin'
                    ? 'bg-emerald-50 dark:bg-emerald-900/30 border-emerald-500 text-emerald-700 dark:text-emerald-400 ring-1 ring-emerald-500'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50'
                }`}
              >
                Admin OPD
              </button>
            </div>
          </div>

          {/* Pilihan OPD (Jika Admin OPD) */}
          {loginRole === 'opd_admin' && (
            <div className="animate-in fade-in slide-in-from-top-2 duration-200">
              <label className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 mb-1.5 sm:mb-2">
                Pilih Instansi / OPD Anda
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Building className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <select
                  value={selectedOPD}
                  onChange={(e) => { setSelectedOPD(e.target.value); if(error) setError(''); }}
                  className="block w-full pl-10 sm:pl-11 pr-10 py-2.5 sm:py-3 text-xs sm:text-sm rounded-xl border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 bg-white dark:bg-slate-800 text-slate-900 dark:text-white transition-all outline-none appearance-none"
                >
                  <option value="" disabled>-- Pilih Instansi / OPD --</option>
                  {OPD_BEKASI_OPTIONS.map(opd => (
                    <option key={opd} value={opd}>{opd}</option>
                  ))}
                </select>
                {/* Custom chevron */}
                <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
              </div>
            </div>
          )}

          {/* Input Username */}
          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 mb-1.5 sm:mb-2">
              Username
            </label>
            <div className="relative rounded-xl shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <User className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <input
                type="text"
                name="username"
                value={credentials.username}
                onChange={handleChange}
                placeholder={loginRole === 'super_admin' ? "Masukkan username super admin" : "Masukkan username admin dinas"}
                autoComplete="off"
                data-lpignore="true"
                className="block w-full pl-10 sm:pl-11 pr-4 py-2.5 sm:py-3 text-xs sm:text-sm rounded-xl border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 bg-white dark:bg-slate-800 placeholder-slate-400 text-slate-900 dark:text-white transition-all outline-none"
              />
            </div>
          </div>

          {/* Input Password */}
          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 mb-1.5 sm:mb-2">
              Password
            </label>
            <div className="relative rounded-xl shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={credentials.password}
                onChange={handleChange}
                placeholder="Masukkan password admin"
                autoComplete="new-password"
                data-lpignore="true"
                className="block w-full pl-10 sm:pl-11 pr-11 py-2.5 sm:py-3 text-xs sm:text-sm rounded-xl border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 bg-white dark:bg-slate-800 placeholder-slate-400 text-slate-900 dark:text-white transition-all outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:text-slate-300 transition-colors"
                aria-label="Lihat Password"
              >
                {showPassword ? <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <Eye className="w-4 h-4 sm:w-5 sm:h-5" />}
              </button>
            </div>
          </div>

          {/* Tombol Masuk */}
          <button
            type="button"
            onClick={handleLogin}
            disabled={isLoading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 sm:py-3.5 px-4 rounded-xl text-xs sm:text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] shadow-lg shadow-emerald-600/30 transition-all disabled:opacity-60 disabled:cursor-not-allowed mt-2"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span>Memverifikasi...</span>
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span>Masuk ke Dashboard</span>
              </>
            )}
          </button>
        </div>

        {/* Demo Credentials Info Badge */}
        <div className="mt-5 sm:mt-6 pt-4 border-t border-slate-100 dark:border-slate-700/50 bg-slate-50 dark:bg-slate-900/80 -mx-6 -mb-6 sm:-mx-10 sm:-mb-10 px-6 sm:px-10 py-3.5 rounded-b-2xl sm:rounded-b-3xl text-center">
          <div className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium">
            <KeyRound className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Kredensial Demo: <strong>admin</strong> / <strong>admin</strong></span>
          </div>
        </div>
      </div>
      
      {/* Footer copyright */}
      <p className="mt-6 sm:mt-8 text-[11px] sm:text-xs text-slate-400 text-center px-4">
        Sistem Keamanan Informasi Terintegrasi &bull; Diskominfosantik &copy; {new Date().getFullYear()}
      </p>
    </div>
  );
}
