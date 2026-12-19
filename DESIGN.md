# AirPassengers — Catatan Atlas

## Filosofi visual

Catatan Atlas mempertemukan ruang kosong yang tenang dengan jejak pengamatan yang presisi. Komposisinya mengacu pada atlas dan publikasi data: garis tipis menandai hubungan, bukan membungkus setiap informasi dalam kartu. Perhatian pada alignment dan ritme membuat angka terlihat sebagai satu bacaan yang utuh.

Permukaan berwarna kertas memberi ruang bagi tinta hijau tua. Warna triwulan berfungsi sebagai penanda data, konsisten antara legenda, grafik, dan tabel. Tidak ada gradasi, bayangan, gambar stok, ataupun ornamen yang bersaing dengan informasi. Kehati-hatian memilih kontras lebih penting daripada menambah efek.

Crimson Pro membawa karakter editorial pada judul dan catatan pengamatan. Instrument Sans menjaga label, kontrol, dan tabel tetap lugas. Keduanya disimpan lokal dengan lisensi SIL OFL; bentuk huruf, angka tabular, dan ukuran sumbu dipilih untuk membantu pembaca membandingkan nilai. Hierarki dibentuk lewat ukuran dan ruang, bukan deretan badge.

Alur membaca dimulai dari komposisi penumpang dan perbandingan bulanan di bagian atas, dilanjutkan tren sepanjang waktu dan rincian bulanan. Kontrol serta statistik disatukan dalam kolom kanan pada desktop; pada ponsel, lensa data mendahului visualisasi. Grafik menjadi isi utama. Interaksi sorot tahun mempertemukan penanda pada garis dengan perbandingan angka 1949 dan tahun pilihan. Ketelitian hubungan visual dan data harus terasa tanpa membutuhkan penjelasan panjang.

Pada layar kecil, struktur mengalir menjadi satu kolom. Navigasi tetap lengkap, kontrol tetap native, dan tabel memiliki area gulir sendiri. Kualitas akhir dinilai dari keterbacaan, ketepatan angka, serta kemampuan memakai seluruh kontrol dengan sentuhan maupun keyboard.

## Kontrak desain

- Mode: Operate / Read; sebuah dashboard pendidikan untuk mengeksplorasi data historis.
- Teknologi: HTML, CSS, JavaScript, Chart.js. Tanpa framework atau proses build.
- Tetap memakai dataset lokal AirPassengers 144 observasi bulanan, 1949–1960.
- Bar, Line, dan Pie Chart tetap hadir dengan label, satuan, tooltip, dan angka alternatif.
- Filter tahun/triwulan, pencarian, pengurutan, pagination, ekspor, dan pemulihan error tetap berfungsi.
- Tidak memakai ilustrasi geografis tanpa data, metrik palsu, atau klaim kondisi terkini.
- Tidak memakai font/CDN eksternal saat aplikasi berjalan.
- Deployment menunggu akun yang akan diberikan pengguna.

## Token

| Fungsi | Nilai |
| --- | --- |
| Kertas | `#f7f4ec` |
| Tinta | `#203b30` |
| Teks sekunder | `#59665c` |
| Aksen | `#285e49` |
| Bidang catatan | `#e9ede2` |
| Pemisah | `#d7d9cc` |
| Lebar baca maksimum | `1280px` |
| Judul | Crimson Pro regular / italic |
| Label dan kontrol | Instrument Sans regular / bold |

## Skill yang digunakan

- `anti-ui-slop`: playbook Operate; struktur mengikuti tugas membaca data.
- `web-design-guidelines`: aturan lokal yang dipaketkan; label, fokus, font, viewport, kontrol native, state.
- `find-skills` dan `skill-installer`: identifikasi sumber serta pemasangan canvas-design resmi.
- `canvas-design`: prinsip komposisi dan filosofi visual; font lokal berlisensi dari paket skill. Karena permintaan utama adalah dashboard, hasil tetap aplikasi web interaktif; PNG aktual tersedia pada folder screenshots.
## Komposisi khusus Jeje

- Header pendek dan navigasi atas; tanpa sidebar navigasi kiri.
- Kolom kanan “Lensa data” memuat filter, ekspor, serta statistik vertikal.
- Area kiri dimulai dengan Pie Chart dan Bar Chart yang berdampingan.
- Line Chart ditempatkan di bawah keduanya, memenuhi lebar area visualisasi.
- Catatan perbandingan menjadi strip horizontal di bawah grafik tren.
- Tabel bulanan memenuhi lebar halaman setelah area eksplorasi.
- Pada ponsel: lensa data → pie → bar → line → catatan → tabel.

Jeje memakai dataset penerbangan AirPassengers. Layout yang disetujui dipertahankan saat dataset diganti; isi data dan perhitungan terpisah dari proyek Rasyid.
