// Enkripsi data rahasia pemilik toko (mis. kampanye diskon supplier).
// Repo & situs ini publik, jadi data rahasia disimpan TERENKRIPSI: AES-256-GCM dengan kunci
// dari password pemilik (PBKDF2-SHA256, 600.000 iterasi). Tanpa password, file hanya berisi data acak.
// Semua proses terjadi di browser; password tidak pernah dikirim ke mana pun.

const RAHASIA_ITER = 600000;

/**
 * Web Crypto (crypto.subtle) hanya tersedia di "secure context": halaman https:// (atau localhost).
 * Kalau situs dibuka lewat http://, enkripsi tidak bisa jalan. Kembalikan alamat https-nya (atau '').
 */
function kriptoTersedia() { return !!(window.crypto && window.crypto.subtle); }
function alamatHttps() { return location.protocol === 'http:' ? location.href.replace(/^http:/, 'https:') : ''; }
function pesanKriptoTidakAda() {
    return alamatHttps()
        ? 'Halaman ini dibuka lewat http:// (tidak aman), jadi browser mematikan fitur enkripsi. Buka alamat aman'
        : 'Browser ini tidak mendukung enkripsi (Web Crypto). Gunakan Chrome, Edge, Firefox, atau Safari versi terbaru.';
}
/** HTML peringatan + tautan ke versi https (dipakai di halaman impor & dialog pemilik). */
function peringatanKriptoHTML() {
    const https = alamatHttps();
    return `${pesanKriptoTidakAda()}${https ? `: <a href="${https.replace(/"/g, '&quot;')}" class="underline font-semibold">${https.replace(/</g, '&lt;')}</a>` : ''}`;
}
function _cekKripto() {
    if (kriptoTersedia()) return;
    const e = new Error(pesanKriptoTidakAda() + (alamatHttps() ? ': ' + alamatHttps() : ''));
    e.kode = 'KRIPTO_TIDAK_ADA'; throw e;
}

function _b64(buf) {
    const bytes = new Uint8Array(buf); let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
}
function _unb64(s) { return Uint8Array.from(atob(s), c => c.charCodeAt(0)); }

async function _kunci(password, salt, iter) {
    _cekKripto();
    const bahan = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter },
        bahan, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

/** Objek -> {v, kdf, iter, salt, iv, data} (semua base64). */
async function enkripsi(obj, password) {
    _cekKripto();
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await _kunci(password, salt, RAHASIA_ITER);
    const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(obj)));
    return { v: 1, kdf: 'PBKDF2-SHA256', iter: RAHASIA_ITER, salt: _b64(salt), iv: _b64(iv), data: _b64(data) };
}

/** Kebalikan enkripsi(). Melempar Error('PASSWORD_SALAH') kalau password tidak cocok. */
async function dekripsi(berkas, password) {
    _cekKripto();
    const key = await _kunci(password, _unb64(berkas.salt), berkas.iter || RAHASIA_ITER);
    try {
        const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: _unb64(berkas.iv) }, key, _unb64(berkas.data));
        return JSON.parse(new TextDecoder().decode(plain));
    } catch (e) {
        throw new Error('PASSWORD_SALAH');
    }
}

// ---------- kampanye ----------
// Isi file data/kampanye.enc.json setelah didekripsi:
// { kampanye: [{ id, nama, merek, mulai, selesai, catatan, items: [{ kode, nama, harga? , diskon? }] }] }
// harga = harga khusus (Rp), diskon = potongan % dari HET.

/** Harga setelah kampanye untuk HET tertentu. */
function hargaKampanye(entri, het) {
    if (entri.harga) return entri.harga;
    if (entri.diskon && het) return Math.round(het * (1 - entri.diskon / 100));
    return 0;
}
