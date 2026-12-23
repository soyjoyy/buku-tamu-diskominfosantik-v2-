/**
 * Modul Deteksi Anomali & Validasi Keamanan Input
 * Sistem Buku Tamu Digital Terpadu Pemerintah Kabupaten Bekasi
 */

export const detectInputAnomaly = (value, fieldType = 'text') => {
  if (value === undefined || value === null) {
    return { isAnomaly: false, reason: null };
  }

  const raw = String(value).trim();
  if (!raw) {
    return { isAnomaly: false, reason: null };
  }

  // 1. Deteksi Tag Script & Script Injection (XSS)
  const scriptTagRegex = /<\s*script\b[^>]*>[\s\S]*?<\s*\/\s*script\s*>/i;
  const standaloneScriptRegex = /<\s*\/?\s*script\b[^>]*>/i;
  const htmlTagRegex = /<\s*\/?[a-zA-Z][^>]*>/;
  const eventHandlerRegex = /\b(onload|onerror|onclick|onmouseover|onfocus|onblur|eval|alert|prompt|confirm)\s*=/i;
  const jsProtocolRegex = /(javascript\s*:|vbscript\s*:|data\s*:\s*text\/html)/i;

  if (
    scriptTagRegex.test(raw) || 
    standaloneScriptRegex.test(raw) || 
    htmlTagRegex.test(raw) || 
    eventHandlerRegex.test(raw) || 
    jsProtocolRegex.test(raw)
  ) {
    return {
      isAnomaly: true,
      reason: 'Terdeteksi anomali: Mengandung kode script / tag HTML berbahaya (<script> / HTML dilarang)!'
    };
  }

  // 2. Deteksi Karakter Simbol Bahaya / Injeksi
  if (/[<>{}`~\\;]/.test(raw)) {
    return {
      isAnomaly: true,
      reason: 'Terdeteksi anomali: Karakter simbol (<, >, {, }, `, ~, \\, ;) dilarang pada isian ini!'
    };
  }

  // 3. Khusus Validasi Nama Lengkap:
  if (fieldType === 'nama') {
    // a. Nama tidak boleh memuat angka (contoh: alert(1), budi123)
    if (/\d/.test(raw)) {
      return {
        isAnomaly: true,
        reason: 'Terdeteksi anomali: Nama orang tidak boleh mengandung angka!'
      };
    }

    // b. Cek kata kunci injeksi umum pada kolom nama (alert, script, exec, select)
    if (/\b(alert|script|eval|document\.cookie|window\.)\b/i.test(raw)) {
      return {
        isAnomaly: true,
        reason: 'Terdeteksi anomali: Dilarang menggunakan istilah script / fungsi sistem pada nama!'
      };
    }

    // c. Nama hanya boleh memuat huruf alfabet, spasi, titik, koma, tanda petik satu ('), dan strip (-)
    // Mendukung karakter beraksen untuk gelar dan nama adat/internasional
    const validNamaRegex = /^[a-zA-ZÀ-ÿ\s'.,-]+$/;
    if (!validNamaRegex.test(raw)) {
      return {
        isAnomaly: true,
        reason: 'Terdeteksi anomali: Nama hanya boleh menggunakan huruf alfabet dan tanda baca resmi (. , \' -)!'
      };
    }

    // d. Cek pengulangan karakter aneh / spam (misal: 'aaaaaaa', 'zzzzzzz')
    if (/(.)\1{4,}/i.test(raw)) {
      return {
        isAnomaly: true,
        reason: 'Terdeteksi anomali: Ditemukan pengulangan karakter yang tidak wajar!'
      };
    }
  }

  // 4. Khusus Nomor HP: hanya boleh angka, tanda +, spasi, dan tanda -
  if (fieldType === 'noHp') {
    if (/[^0-9+ -]/.test(raw)) {
      return {
        isAnomaly: true,
        reason: 'Terdeteksi anomali: Nomor HP / WhatsApp hanya boleh memuat angka dan tanda +!'
      };
    }
  }

  return { isAnomaly: false, reason: null };
};

/**
 * Sanitasi string untuk mencegah eksekusi kode berbahaya
 */
export const sanitizeInput = (str) => {
  if (!str || typeof str !== 'string') return '';
  return str
    .replace(/[<>]/g, '') // Hapus tanda kurung sudut
    .replace(/javascript:/gi, '')
    .trim();
};

