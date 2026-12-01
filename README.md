# toko.info — Cek Harga Suku Cadang

- `index.html` — halaman cek harga (membaca `data/files.json` lalu semua file JSON yang terdaftar di sana).
- `impor.html` — **impor daftar HET baru** langsung dari file supplier: Excel (.xls/.xlsx), .csv, PDF (termasuk PDF hasil scan), atau foto (.jpg/.png).

## Cara impor HET baru

1. Buka `https://www.toko.info/impor.html`.
2. Pilih file dari supplier, isi **Merek** dan **Tanggal mulai berlaku**.
3. Periksa tebakan kolom (Kode / Nama / Harga). Kalau ada kolom "HET Lama" dan "HET Baru", yang dipilih otomatis adalah yang baru.
4. Cek pratinjau. Untuk foto/scan, baris yang perlu dicek ditandai kuning; klik sel untuk memperbaikinya.
5. Simpan:
   - **Langsung ke GitHub**: file `data/YYMMDD_merek.json` dibuat dan `data/files.json` diperbarui otomatis. Situs akan ter-update dalam 1–2 menit.
   - **Unduh**: unduh 2 file lalu upload manual ke folder `data/` di GitHub.

Opsi "Ganti daftar lama merek yang sama" mengeluarkan file lama merek itu dari `files.json`. File lamanya tetap tersimpan di repo sebagai arsip.

## Membuat token GitHub (sekali saja)

1. GitHub → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → *Generate new token*.
2. Repository access: **Only select repositories** → `qviu/toko`.
3. Permissions → Repository permissions → **Contents: Read and write**.
4. Salin token (`github_pat_…`), lalu tempel di halaman impor. Centang "Ingat token" hanya di komputer pribadi.

## Catatan

- Semua proses berjalan di browser; file supplier tidak dikirim ke server mana pun (kecuali hasil JSON saat disimpan ke GitHub).
- OCR foto paling akurat untuk foto lurus, terang, dan tajam. Kalau supplier punya versi Excel/PDF asli, pakai itu.
- Format JSON: `[{"kode": "...", "nama": "...", "harga": 123000}]`, dengan nama file `YYMMDD_merek.json`.

## Cetak ke printer dot matrix

Di halaman cek harga, klik **Dot matrix** (di sebelah "Cetak daftar"):

- Pilih kertas: continuous form 9,5" × 11", setengah (9,5" × 5,5"), atau A4. Pilih lebar 80 kolom (normal) atau 136 kolom (condensed). Pilihan ini diingat oleh browser.
- **Cetak**: di jendela cetak, matikan *Headers and footers* dan pakai skala 100%. Ukuran kertas harus sama dengan setelan printer.
- **Unduh .txt** (paling cepat & tajam): cetak file .txt itu ke printer yang memakai driver **Generic / Text Only**, sehingga printer memakai font bawaannya. Antarhalaman sudah diberi *form feed*.
  Cara menambah driver di Windows: Settings → Printers → Add printer → *The printer that I want isn't listed* → Add a local printer → pilih port printer dot matrix (mis. USB001/LPT1) → Manufacturer **Generic** → **Generic / Text Only**.
