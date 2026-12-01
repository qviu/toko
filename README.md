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

### Daftar lengkap vs update sebagian

Di langkah 4 ada tiga pilihan. Halaman impor memilih otomatis berdasarkan perbandingan dengan daftar aktif merek itu:

| Pilihan | Kapan | Yang terjadi |
|---|---|---|
| **Daftar lengkap** | Supplier mengirim seluruh daftar HET | Menjadi daftar aktif. Daftar lama beserta semua file update-nya dipindah ke riwayat. |
| **Update sebagian** | Supplier hanya mengirim barang yang berubah/baru (dipilih otomatis kalau isinya < 60% dari daftar aktif) | Disimpan sebagai `YYMMDD_merek.update.json` di samping daftar lengkap. Kode yang ada di file update memakai harga baru mulai tanggalnya; kode lain tetap dari daftar lengkap. |
| **Arsip riwayat** | Daftar lama, untuk memperpanjang riwayat | Hanya ditambahkan ke `riwayat.json`. |

Pratinjau menampilkan perbandingan dengan daftar aktif (naik / turun / tetap / kode baru) dan kolom **Harga lama**. Kalau "Daftar lengkap" dipilih untuk file yang ternyata tidak lengkap, halaman impor memperingatkan berapa kode yang akan hilang dari pencarian.

### Kode yang tidak ada lagi di daftar baru (harga terakhir + keterangan)

Saat menyimpan **Daftar lengkap**, kode yang ada di daftar aktif tapi tidak ada di file baru **tidak dihapus**. Kode itu tetap tampil di pencarian dengan **HET terakhir** dan keterangan:

| Keterangan | Kapan | Arti |
|---|---|---|
| **Tidak ada stok baru di Indonesia** | Kode hilang dari daftar tanpa keterangan supplier | Masih diproduksi, tapi tidak ada barang baru masuk ke Indonesia |
| **Discontinue** | Tercantum "discontinue" di sheet keterangan supplier | Sudah tidak diproduksi di negara mana pun |
| **Diganti dengan …** | Keterangan "Subtitute to / Change to / Please use …" | Kode pengganti bisa diklik untuk langsung dicari |
| **Dihapus dari daftar** | Keterangan "Deletion" lain (mis. Exclusive T Brand) | Keterangan asli supplier ikut ditampilkan |

- Sheet keterangan (mis. "Part Deletion-Substitusi") dikenali otomatis: tabel berisi kode dan kolom keterangan deletion/discontinue/substitusi.
- Kode di sheet keterangan yang sudah tidak ada di daftar aktif juga ikut disimpan; harga terakhirnya diambil dari riwayat (kalau tidak ada: "Harga tidak tersedia").
- Di cetakan, keterangan ditulis di belakang nama barang, misalnya `(DISCONTINUE)` atau `(diganti D69051-BZ222-001)`.
- Fitur ini bisa dimatikan lewat centang "Kode yang tidak ada lagi di file ini tetap ditampilkan…" di langkah 4.
- Di JSON, barang ini punya field tambahan `status` (`tidak-ada-stok-baru` / `discontinue` / `diganti` / `dihapus`), dan bisa juga `pengganti` serta `catatan`.

### Barang dengan harga normal distributor (belum ada di daftar HET resmi)

Barang yang belum punya daftar HET resmi (mis. dari daftar kampanye distributor) bisa ditambahkan dengan **harga normal distributor**. Caranya: buat file `data/YYMMDD_merek.update.json` yang item-nya memiliki `"sumber": "distributor"`. Di halaman cek harga, barang ini berlabel "Harga normal" dengan keterangan "Harga normal distributor · belum ada di daftar HET resmi". Chip merek yang hanya punya daftar seperti ini ditandai "sebagian". Kalau satu barang punya HET resmi dan harga normal distributor sekaligus, **yang lebih tinggi yang dipakai** (sama tinggi: HET resmi). Di dalam masing-masing sumber, tanggal berlaku terbaru tetap yang menentukan. Saat daftar HET resmi merek itu diimpor sebagai daftar lengkap, barang yang tidak ada di daftar resmi tetap dibawa dengan harga distributornya.

### Harga jual toko (bukan HET)

Item dengan `"sumber": "toko"` adalah harga jual yang ditentukan toko sendiri, bukan HET resmi. Di kartunya tertulis "Harga", bukan "HET". Pelumas Pertamina (`260602_pertamina-oil.json`) memakai cara ini, dan tersedia per satuan (`PRD-xxx-S`) maupun per dus (`PRD-xxx`).

### Tanggal berlaku per barang

Kalau supplier mencantumkan tanggal berlaku di setiap baris (mis. barang "Keep Price" masih bertanggal lama, barang "Revise Price" bertanggal baru), kolom itu dideteksi otomatis sebagai **Kolom TANGGAL BERLAKU**. Format yang dikenali antara lain `01.04.2026`, `01/04/26`, `2026-04-01`, `1 Apr 2026`, dan tanggal asli Excel.

- Tiap barang menyimpan tanggalnya sendiri, dan halaman cek harga menampilkan tanggal itu.
- **Tanggal daftar** (untuk nama file) otomatis diisi tanggal terbaru yang sudah berlaku. Baris tanpa tanggal memakai tanggal ini.
- Kalau satu kode punya beberapa harga dengan tanggal berbeda, halaman cek harga memakai harga yang berlaku **hari ini**. Harga bertanggal masa depan tampil sebagai "Mulai <tanggal>: Rp …" dan otomatis aktif pada tanggalnya, tanpa perlu impor ulang.
- Saat dicetak, kalau tanggal dalam satu merek berbeda-beda, ditambahkan kolom "Berlaku".

Opsi "Ganti daftar lama merek yang sama" mengeluarkan file lama merek itu dari `files.json` dan memindahkannya ke `data/riwayat.json`, sehingga harga lamanya tetap muncul di riwayat harga.

## Riwayat harga

Setiap kartu hasil pencarian punya tombol **Riwayat harga**. Tombol ini membuka grafik dan tabel perubahan HET barang itu (tanggal, harga, naik/turun %).

- Sumbernya adalah daftar aktif (`files.json`) ditambah daftar lama yang tercatat di `data/riwayat.json`. File arsip baru diunduh saat riwayat pertama kali dibuka.
- `riwayat.json` berisi nama file (`"260401_daihatsu.json"`) atau objek `{"file": "daihatsu.json", "merek": "DAIHATSU"}` untuk file lama yang namanya tidak memakai format `YYMMDD_merek.json`.
- Halaman impor menambahkan daftar yang diganti ke `riwayat.json` secara otomatis. File lama tidak perlu dihapus dari repo.

### Mengimpor daftar HET lama (untuk memperpanjang riwayat)

1. Buka `impor.html` dan pilih file daftar lama (Excel/PDF/foto).
2. Isi merek dan **tanggal berlaku daftar lama itu** (bukan tanggal hari ini). Kalau tiap baris punya tanggal sendiri, tanggal daftar terisi otomatis.
3. Di langkah 4 pilih **Arsip riwayat (daftar lama)**, lalu simpan.

File disimpan sebagai `data/YYMMDD_merek.json` dan dicatat di `riwayat.json`. Daftar aktif dan hasil pencarian tidak berubah; harga lama itu hanya muncul di panel Riwayat harga. Kalau tanggalnya ternyata sama atau lebih baru dari daftar aktif, halaman impor akan memberi peringatan.

## Membuat token GitHub (sekali saja)

1. GitHub → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → *Generate new token*.
2. Repository access: **Only select repositories** → `qviu/toko`.
3. Permissions → Repository permissions → **Contents: Read and write**.
4. Salin token (`github_pat_…`), lalu tempel di halaman impor. Centang "Ingat token" hanya di komputer pribadi.

## Catatan

- Semua proses berjalan di browser; file supplier tidak dikirim ke server mana pun (kecuali hasil JSON saat disimpan ke GitHub).
- OCR foto paling akurat untuk foto lurus, terang, dan tajam. Kalau supplier punya versi Excel/PDF asli, pakai itu.
- Format JSON: `[{"kode": "...", "nama": "...", "harga": 123000, "berlaku": "2026-04-01"}]` (`berlaku` opsional; kalau tidak ada, tanggal diambil dari nama file `YYMMDD_merek.json` atau `YYMMDD_merek.update.json`). Kalau satu kode muncul di beberapa file aktif, yang dipakai adalah tanggal berlaku terbaru yang sudah lewat; kalau tanggalnya sama, file yang lebih baru menang.

## Cetak bolak-balik untuk dijilid/distapler

Jendela **Cetak daftar** punya pilihan **"Bolak-balik + margin jilid"**. Kalau dicentang, margin dalamnya dibuat lebar (25 mm) dan bergantian sisi: kiri di halaman ganjil, kanan di halaman genap. Setelah dicetak bolak-balik, semua margin lebar berkumpul di tepi yang distapler, seperti buku.

Jendela **Dot matrix** juga punya pilihan margin jilid 0,75":
- **Kertas lembaran (A4, F4):** "Bolak-balik + margin jilid", bergantian kiri/kanan seperti di atas. Kalau printer tidak bisa bolak-balik otomatis, cetak halaman ganjil dulu, balik tumpukan kertas, lalu cetak halaman genap.
- **Continuous form:** "Margin jilid kiri" di semua halaman, karena selalu dicetak satu sisi.

Kertas **F4 (215 × 330 mm)** tersedia di Cetak daftar maupun Dot matrix.

- Untuk cetak daftar bolak-balik, pilih **Two-sided / Cetak bolak-balik (flip on long edge)** di jendela cetak browser dan matikan **Headers and footers**.
- Cetak biasa diberi nomor halaman di bawah tengah.
- Pilihan ini diingat oleh browser.
- Untuk dot matrix, ukuran huruf otomatis dikecilkan kalau 80/136 kolom tidak muat di lebar kertas (mis. A4). Margin jilid tidak berlaku untuk file `.txt`.

## Cetak ke printer dot matrix

Di halaman cek harga, klik **Dot matrix** (di sebelah "Cetak daftar"):

- Pilih kertas: continuous form 9,5" × 11", setengah (9,5" × 5,5"), atau A4. Pilih lebar 80 kolom (normal) atau 136 kolom (condensed). Pilihan ini diingat oleh browser.
- **Cetak**: di jendela cetak, matikan *Headers and footers* dan pakai skala 100%. Ukuran kertas harus sama dengan setelan printer.
- **Unduh .txt** (paling cepat & tajam): cetak file .txt itu ke printer yang memakai driver **Generic / Text Only**, sehingga printer memakai font bawaannya. Antarhalaman sudah diberi *form feed*.
  Cara menambah driver di Windows: Settings → Printers → Add printer → *The printer that I want isn't listed* → Add a local printer → pilih port printer dot matrix (mis. USB001/LPT1) → Manufacturer **Generic** → **Generic / Text Only**.

## Kampanye & diskon supplier (khusus pemilik, terenkripsi)

Program diskon khusus dari supplier untuk toko (produk pilihan, periode tertentu) **tidak tampil di publik**.

**Menyimpan kampanye** (halaman `impor.html`):
1. Pilih file kampanye dari supplier (Excel/PDF/foto) dan isi merek.
2. Di langkah 4 pilih **🔒 Kampanye pemilik**. Isi **supplier/distributor** pemberi kampanye, nama kampanye, periode mulai–selesai, dan jenis potongan: harga khusus (Rp), diskon % per barang, atau diskon % yang sama untuk semua barang. Kolom diskon (%) terdeteksi otomatis. Catatan/syarat (mis. "min. 5 pcs") opsional.
3. Isi **password pemilik**. Saat pertama kali, isi juga "Ulangi password". Pakai password panjang (min. 12 karakter) yang tidak dipakai di tempat lain.
4. Simpan ke GitHub atau unduh `kampanye.enc.json` lalu upload ke folder `data/`.

Tombol **Lihat kampanye tersimpan** menampilkan daftar kampanye beserta tombol hapus.

**Melihat kampanye** (halaman cek harga): klik **Pemilik** di kanan bawah lalu masukkan password. Kartu barang yang ikut kampanye aktif/akan datang menampilkan harga kampanye, potongan (%), periode, dan syaratnya. **Acuan harga kampanye:** kalau daftar distributor mencantumkan harga kampanye (net), **harga yang tertulis itulah yang dipakai**. Kolom diskon % dianggap informasi saja, karena bisa salah tulis. Persen yang tampil di kartu dihitung ulang dari HET. Diskon % hanya dipakai untuk baris yang harga kampanyenya kosong.

Satu daftar kampanye boleh berisi beberapa merek. Kolom **Merek**, **Kode Supplier** (kode internal supplier, mis. `M-D04111-BZ945-000`), **Harga Normal** (Sales) dan **Qty** dikenali otomatis dan ikut ditampilkan. Barang kampanye yang tidak ada di daftar HET (mis. merek yang belum punya daftar HET) tetap bisa dicari di mode pemilik, dengan potongan dihitung dari harga normal supplier. Kartu barang seperti itu hilang lagi saat mode pemilik dikunci, dan tidak ikut dicetak. Barang yang sama bisa punya kampanye dari beberapa supplier: setiap kampanye menampilkan nama suppliernya, kampanye aktif diurutkan dari harga termurah, dan kalau ada lebih dari satu supplier, yang termurah diberi tanda **Termurah**. Dari dialog pemilik, tombol "Lihat … barang" menampilkan semua barang dalam satu kampanye. Kampanye yang sudah lewat tidak ditampilkan. Cetakan untuk pelanggan tidak memuat info kampanye.

**Harus lewat https://.** Browser hanya mengizinkan enkripsi di halaman https://. Kalau halaman dibuka lewat `http://`, muncul peringatan dan tautan ke versi https. Supaya selalu otomatis, aktifkan **Enforce HTTPS** di GitHub: repo → Settings → Pages.

**Cetak HET satu merek:** di dialog mode pemilik, pilih merek lalu klik **Cetak daftar** atau **Dot matrix** untuk mencetak HET seluruh barang merek itu, urut kode. Isinya hanya HET katalog, tanpa harga beli dan kampanye. Pilihan kertas (A4/F4/continuous form) dan margin jilid tersedia seperti biasa. Untuk merek besar, jumlah halamannya ditampilkan dulu sebelum dicetak.

**Keamanan:** repo dan situs ini publik, jadi data kampanye disimpan di `data/kampanye.enc.json` dalam keadaan **terenkripsi** (AES-256-GCM, kunci dari password lewat PBKDF2-SHA256 600.000 iterasi). Enkripsi dan dekripsi terjadi di browser, dan password tidak pernah dikirim ke mana pun. Tanpa password, isi file hanya berupa data acak. Pesan commit juga sengaja umum ("Perbarui data terenkripsi pemilik"). **Password tidak bisa dipulihkan kalau lupa**, dan semua kampanye memakai satu password yang sama. "Ingat di perangkat ini" menyimpan password di browser tersebut, jadi pakai hanya di perangkat pribadi.

## Harga beli (khusus pemilik, terenkripsi)

Harga beli/tebus toko bisa disimpan dan **hanya terlihat di mode pemilik**, dengan enkripsi dan password yang sama seperti kampanye (`data/kampanye.enc.json`).

- **Menyimpan:** di `impor.html`, pilih file berisi kode + harga beli, isi merek (harus sama dengan merek di katalog) dan tanggal. Di langkah 4 pilih **🔒 Harga beli (rahasia)**, isi supplier (opsional) dan password pemilik, lalu simpan. Pratinjau menampilkan harga jual katalog di sebelahnya.
- **Melihat:** buka mode pemilik di halaman cek harga. Kartu barang menampilkan harga beli, untung/rugi terhadap harga jual (Rp dan % dari harga beli), supplier, dan tanggalnya. Tidak tampil di publik dan tidak ikut dicetak.
- Kalau ada beberapa supplier, masing-masing ditampilkan, dimulai dari yang termurah. Daftar harga beli bisa dilihat dan dihapus lewat tombol "Lihat harga beli tersimpan".
- **Jangan** mengunggah file harga beli yang belum terenkripsi ke repo.

