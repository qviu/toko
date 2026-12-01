// Utilitas tanggal bersama untuk index.html & impor.html.
// Semua tanggal disimpan sebagai teks ISO "YYYY-MM-DD" supaya mudah dibandingkan.

const NAMA_BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const BULAN_SINGKAT = { jan: 1, feb: 2, peb: 2, mar: 3, apr: 4, mei: 5, may: 5, jun: 6, jul: 7, agu: 8, agt: 8, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, nop: 11, des: 12, dec: 12 };

function isoTanggal(y, m, d) {
    y = +y; m = +m; d = +d;
    if (y < 100) y += 2000;
    if (y < 1990 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) return '';
    const dt = new Date(Date.UTC(y, m - 1, d));
    if (dt.getUTCMonth() !== m - 1) return '';            // mis. 31 Februari
    return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

/**
 * Ubah berbagai format tanggal menjadi "YYYY-MM-DD". Kosong ('') kalau tidak dikenali.
 * Dikenali: 01.04.2026, 01/04/26, 1-4-2026, 2026-04-01, 20260401, 1 Apr 2026, 01-Apr-26,
 * 1 April 2026, nomor seri tanggal Excel (mis. 46113), dan objek Date.
 * Format angka ambigu dibaca hari-bulan-tahun (kebiasaan Indonesia), kecuali jelas sebaliknya.
 */
function parseTanggal(v) {
    if (v == null || v === '') return '';
    if (v instanceof Date) return isNaN(v) ? '' : isoTanggal(v.getFullYear(), v.getMonth() + 1, v.getDate());
    if (typeof v === 'number') {
        if (v > 30000 && v < 80000) {                      // seri Excel (1982–2119)
            const dt = new Date(Math.round((v - 25569) * 86400000));
            return isoTanggal(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
        }
        if (v > 19900101 && v < 21001231) return parseTanggal(String(v));
        return '';
    }
    const s = String(v).trim().toLowerCase().replace(/\s+/g, ' ');
    let m;
    if ((m = s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})(?:[ t].*)?$/))) return isoTanggal(m[1], m[2], m[3]);
    if ((m = s.match(/^(\d{4})(\d{2})(\d{2})$/))) return isoTanggal(m[1], m[2], m[3]);
    if ((m = s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2}|\d{4})(?: .*)?$/))) {
        let d = +m[1], mo = +m[2];
        if (mo > 12 && d <= 12) [d, mo] = [mo, d];         // jelas format bulan/hari
        return isoTanggal(m[3], mo, d);
    }
    if ((m = s.match(/^(\d{1,2})[-\/. ]?([a-z]{3,9})\.?[-\/. ,]*(\d{2}|\d{4})$/))) {
        const mo = BULAN_SINGKAT[m[2].slice(0, 3)];
        return mo ? isoTanggal(m[3], mo, m[1]) : '';
    }
    if ((m = s.match(/^([a-z]{3,9})\.? (\d{1,2}),? (\d{4})$/))) {   // "Apr 1, 2026"
        const mo = BULAN_SINGKAT[m[1].slice(0, 3)];
        return mo ? isoTanggal(m[3], mo, m[2]) : '';
    }
    return '';
}

/** Apakah teks ini tampak seperti tanggal (untuk membedakan dari harga "1.250.000"). */
function miripTanggal(v) {
    if (typeof v === 'number') return false;
    return !!parseTanggal(v) && !/^\d{1,3}([.,]\d{3})+$/.test(String(v).trim());
}

/** "2026-04-01" -> "01 April 2026" (atau singkat: "01 Apr 2026"). */
function formatTanggal(iso, singkat) {
    if (!iso) return '-';
    const [y, m, d] = iso.split('-');
    const bln = NAMA_BULAN[+m - 1];
    return `${d} ${singkat ? bln.slice(0, 3) : bln} ${y}`;
}

/** Tanggal hari ini (waktu lokal) dalam format ISO. */
function hariIni() {
    const t = new Date();
    return isoTanggal(t.getFullYear(), t.getMonth() + 1, t.getDate());
}
