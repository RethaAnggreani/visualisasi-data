# AirPassengers — Penumpang Penerbangan Internasional

Dashboard visualisasi penumpang penerbangan internasional untuk tugas individu Visualisasi Data Berbasis Web. Dibuat dengan **HTML, CSS, JavaScript murni, dan Chart.js 4.4.8**, tanpa framework. Seluruh aplikasi berada di `Joki/Jeje`.

## Judul dan tujuan

**AirPassengers** membantu pembaca membandingkan penumpang antarbulan, melihat komposisi triwulan, dan menelusuri pertumbuhan penerbangan sepanjang 1949–1960. Dataset Jeje memakai **AirPassengers**, berbeda dari dataset demografi Gapminder yang digunakan proyek Rasyid.

Layout mempertahankan rancangan Jeje yang sudah disetujui: pie dan bar di area kiri atas, kolom filter/statistik di kanan, grafik tren di bawah, catatan perbandingan horizontal, dan tabel selebar halaman. Pada ponsel, kolom kontrol berpindah ke atas. Font lokal Crimson Pro dan Instrument Sans menggunakan lisensi SIL OFL.

## Link pengumpulan

- Repository GitHub: [RethaAnggreani/visualisasi-data](https://github.com/RethaAnggreani/visualisasi-data).
- Deployment Vercel: [AirPassengers — Penumpang Penerbangan Internasional](https://visualisasi-data-jet.vercel.app/?year=1960&quarter=all).
- [Screenshot desktop](screenshots/dashboard-desktop.png).
- [Screenshot smartphone, emulasi browser](screenshots/dashboard-mobile.png).

Source code tersedia melalui repository GitHub di atas. Aplikasi tersedia melalui link Vercel dengan tampilan awal tahun 1960 dan semua triwulan.

## Sumber dan deskripsi dataset

CSV asli berasal dari [flights.csv pada koleksi Seaborn](https://github.com/mwaskom/seaborn-data/blob/master/flights.csv) dan disimpan lokal di [data/flights.csv](data/flights.csv). Deskripsi seri aslinya tersedia pada [dokumentasi AirPassengers di R](https://stat.ethz.ch/R-manual/R-devel/library/datasets/html/AirPassengers.html): data klasik Box & Jenkins berupa total bulanan penumpang penerbangan internasional.

Dataset memuat **144 observasi**, yaitu **12 bulan × 12 tahun (1949–1960)**. Data bersifat historis dan tidak mewakili kondisi penerbangan terkini. Ini merupakan angka agregat; dataset tidak menyediakan identitas orang, rute, maskapai, atau negara, sehingga jumlah penumpang tidak boleh ditafsirkan sebagai jumlah individu unik.

| Kolom CSV asli | Keterangan |
| --- | --- |
| `year` | Tahun pengamatan, 1949–1960 |
| `month` | Nama bulan dalam bahasa Inggris |
| `passengers` | Penumpang dalam **ribuan**, misalnya `622` = 622.000 penumpang |

CSV sumber disimpan tanpa mengubah isi. JavaScript mengonversi `passengers` menjadi jumlah penumpang dengan mengalikan 1.000, memetakan nama bulan ke bahasa Indonesia, dan menurunkan triwulan dari nomor bulan. Total adalah penjumlahan bulan sesuai filter; rata-rata adalah total dibagi jumlah bulan yang dipilih. Pemetaan triwulan:

- Triwulan 1: Januari–Maret.
- Triwulan 2: April–Juni.
- Triwulan 3: Juli–September.
- Triwulan 4: Oktober–Desember.

## Penjelasan visualisasi

| Grafik | Isi dan cara membaca |
| --- | --- |
| **Bar Chart** | Membandingkan penumpang tiap bulan pada tahun dan triwulan pilihan. Sumbu Y berisi nama bulan; sumbu X memakai ribuan penumpang dan dimulai dari nol. Metrik dapat dialihkan menjadi porsi bulanan terhadap total **12 bulan tahun tersebut**, termasuk saat satu triwulan dipilih. Urutan bulan selalu kronologis. |
| **Pie Chart** | Pada pilihan semua triwulan, setiap irisan adalah total satu triwulan terhadap total tahunan. Saat satu triwulan dipilih, tiga irisan menunjukkan bagian tiap bulan terhadap total **triwulan terpilih**. Legenda memuat jumlah dalam ribuan dan persentasenya. |
| **Line Chart** | Menampilkan total penumpang per triwulan sepanjang 1949–1960. Sumbu X adalah tahun; sumbu Y adalah ribuan penumpang. Filter triwulan membatasi seri yang tampil; pilihan tahun menyorot titik dan garis penanda tanpa memotong rentang tren. |

Warna triwulan konsisten di grafik garis, batang, pie semua triwulan, dan tabel. Pie yang menampilkan tiga bulan memakai tiga warna pembeda bulan. Semua grafik mempunyai tooltip, judul, label, dan satuan. Angka alternatif tersedia pada tabel tren/perbandingan dan legenda pie.

## Statistik dan tabel

Ringkasan menampilkan jumlah bulan dalam cakupan, total penumpang, rata-rata bulanan, serta pertumbuhan sejak 1949. Rumus pertumbuhan adalah `(total terpilih / total 1949 pada triwulan yang sama − 1) × 100%`. Jika semua triwulan dipilih, perbandingan memakai total setahun di kedua tahun.

Tabel memuat bulan, triwulan, jumlah penumpang, porsi terhadap total tahunan, dan perubahan **YoY**. YoY membandingkan bulan yang sama dengan tahun sebelumnya, bukan dengan bulan sebelumnya. Nilai tahun 1949 ditandai “—” karena data 1948 tidak tersedia.

Contoh pemeriksaan angka: total 1949 = **1.520.000** penumpang; total 1960 = **5.714.000**; Juli 1960 = **622.000**; Triwulan 3 tahun 1960 = **1.736.000**. Ringkasan menyingkat angka, sedangkan tabel menampilkan jumlah lengkap.

## Fitur

- Filter tahun dan triwulan memperbarui seluruh statistik, grafik, dan tabel.
- Penggeser Sorot tahun mendukung mouse, sentuhan, Home/End, dan tombol panah.
- Tahun, triwulan, dan metrik grafik batang tersimpan pada URL, misalnya `/?year=1955&quarter=Q3`.
- Pencarian bulan/triwulan hanya memfilter tabel; pengurutan dan pagination delapan baris tersedia.
- CSV ekspor mencakup semua bulan dalam filter tahun/triwulan, tanpa dipengaruhi pencarian atau halaman tabel.
- **CSV ekspor mempertahankan skema dan satuan asli ribuan**, sehingga bisa dibaca ulang tanpa konversi ganda.
- Reset mengembalikan tahun 1960, semua triwulan, metrik jumlah penumpang, pencarian kosong, dan urutan bulan awal.
- Label kontrol, fokus keyboard, skip link, region tabel gulir, reduced motion, error/retry, serta kontrol nonaktif saat data dimuat.
- Data, Chart.js, dan font disimpan lokal; tidak memerlukan API/CDN saat dashboard digunakan.

## Menjalankan

Memerlukan Node.js 22 atau lebih baru untuk server pengembangan tanpa dependency. Aplikasi produksi berupa file statis dan tidak memerlukan Node.js pada browser.

```sh
cd Joki/Jeje
npm start
```

Buka **http://localhost:4187**. Jika terminal sudah berada di folder Jeje, langsung jalankan `npm start`. Alternatifnya gunakan Live Server. Membuka `index.html` lewat `file://` tidak didukung karena aplikasi menggunakan modul JavaScript dan fetch CSV.

## Pengujian dan screenshot

```sh
npm ci
npm test
npm run test:browser
npm run screenshot
```

Hasil validasi: **6 pengujian data dan 10 pengujian browser berhasil**.

Dependency npm hanya untuk pengujian. Pengujian browser memakai Playwright dan Google Chrome yang terpasang. Cakupan meliputi validitas 144 observasi, referensi total, konversi satuan, konservasi total pie, YoY, ekspor/baca ulang CSV, filter, pencarian, pagination, keyboard, error/retry, dan layout 320–1440px.

Screenshot dibuat dari server lokal versi Jeje pada desktop 1440 × 1000, emulasi iPhone 13, serta 360 × 800. Emulasi belum menggantikan pemeriksaan pada smartphone fisik; buka URL publik melalui perangkat tersebut sebelum mengumpulkan.

![AirPassengers pada desktop](screenshots/dashboard-desktop.png)

<img src="screenshots/dashboard-mobile.png" alt="AirPassengers pada emulasi smartphone" width="390">

## Upload GitHub dan deployment Vercel

Repository proyek: [RethaAnggreani/visualisasi-data](https://github.com/RethaAnggreani/visualisasi-data).

URL aplikasi: [visualisasi-data-jet.vercel.app](https://visualisasi-data-jet.vercel.app/?year=1960&quarter=all). Panduan berikut dapat digunakan untuk menyiapkan deployment dari repository.

1. Buat repository publik pada akun pengumpulan, misalnya `airpassengers-jeje`.
2. Upload **isi folder Jeje**, termasuk dataset, vendor, font, screenshot, dan README. Jangan upload `node_modules`, `.vercel`, atau kredensial.
3. Pada Vercel, pilih Add New → Project lalu impor repository tersebut.
4. Gunakan Framework Preset **Other**, Root Directory `./`, Build Command kosong (Override), Output Directory `.`, dan Install Command kosong (Override).
5. Jika yang diunggah adalah seluruh repository induk, gunakan Root Directory **Joki/Jeje**.
6. Deploy dan pastikan halaman publik dapat diakses tanpa login. Periksa Deployment Protection jika perlu.
7. Masukkan URL GitHub dan deployment ke bagian Link pengumpulan di README ini.
8. Periksa grafik, filter, tabel, dan unduhan pada desktop serta smartphone fisik.

Konfigurasi statis tersedia di `vercel.json`. Rujukan: [konfigurasi build Vercel](https://vercel.com/docs/builds/configure-a-build).

## Struktur

```text
Jeje/
├── index.html                Halaman dashboard
├── styles.css                Layout responsif
├── app.js                    Interaksi dan Chart.js
├── data.js                   Parser dan agregasi AirPassengers
├── data/flights.csv          CSV sumber, satuan ribuan
├── data/source.json          Asal dan checksum snapshot data
├── assets/fonts/             Font lokal dan lisensi SIL OFL
├── vendor/                   Chart.js dan lisensi MIT
├── screenshots/              Screenshot versi penerbangan
├── scripts/serve.mjs          Server lokal
├── scripts/capture.mjs        Pembuat screenshot
├── tests/                    Pengujian data dan browser
├── DESIGN.md                 Kontrak visual
├── UI_REVIEW.md              Catatan evaluasi
└── vercel.json               Konfigurasi deployment
```

Chart.js berlisensi MIT; lihat [lisensinya](vendor/Chart.js.LICENSE.md). Font Crimson Pro dan Instrument Sans berlisensi SIL Open Font License, disertakan di `assets/fonts`. Atribusi data: AirPassengers (Box & Jenkins), melalui koleksi Seaborn; detail bibliografi terdapat pada dokumentasi R yang ditautkan di atas.