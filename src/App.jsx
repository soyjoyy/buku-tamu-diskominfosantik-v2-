import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import FormTamu from './pages/FormTamu';
import LoginAdmin from './pages/LoginAdmin';
import Dashboard from './pages/Dashboard';
import Reviews from './pages/Reviews';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 1. Halaman Form Tamu (Halaman Publik) */}
        <Route path="/" element={<FormTamu />} />

        {/* 2. Halaman Login Admin */}
        <Route path="/login" element={<LoginAdmin />} />

        {/* Redirect /admin ke /admin/dashboard */}
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />

        {/* 3. Halaman Dashboard Admin */}
        <Route path="/admin/dashboard" element={<Dashboard />} />

        {/* 4. Halaman Ulasan & Kritik */}
        <Route path="/admin/ulasan" element={<Reviews />} />

        {/* Fallback redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
