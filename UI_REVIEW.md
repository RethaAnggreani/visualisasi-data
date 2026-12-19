# Evaluasi AirPassengers

## Ruang lingkup

Dataset Jeje diganti menjadi AirPassengers (144 catatan bulanan, 1949–1960), berbeda dari dataset demografi proyek Rasyid. Layout yang telah disetujui dipertahankan: pie/bar di kiri atas, kontrol/statistik di kanan, line chart di bawah, catatan horizontal, lalu tabel selebar halaman.

## Penyesuaian data

- Label benua/negara diganti menjadi triwulan/bulan; kontrol dan atribut aksesibilitas ikut disesuaikan.
- Bar membandingkan bulan, dengan pilihan jumlah penumpang atau porsi terhadap total tahunan.
- Pie mengelompokkan triwulan; saat satu triwulan dipilih, irisan menunjukkan tiga bulan di dalamnya.
- Line menunjukkan total tiap triwulan sepanjang 1949–1960; penanda mengikuti filter tahun.
- Perbandingan baseline memakai 1949 dengan cakupan bulan yang sama, bukan periode berbeda.
- YoY memakai bulan yang sama pada tahun sebelumnya; 1949 menampilkan nilai tidak tersedia.
- Sumber ribuan dikonversi menjadi jumlah penumpang di memori; CSV sumber dan ekspor tetap memakai satuan ribuan.
- Judul, metadata, ikon, penjelasan dataset, dokumentasi, pengujian, dan screenshot diganti ke topik penerbangan.
- CSV lama dan screenshot topik lama sudah dikeluarkan dari folder Jeje.

## Verifikasi

Enam pengujian data dan sepuluh pengujian browser berhasil (lima skenario pada desktop dan emulasi smartphone). Pemeriksaan layout meliputi lebar 320, 360, 390, 540, 768, 1024, dan 1440px. Sumber font dan library tetap lokal, tanpa framework.

Screenshot: [desktop](screenshots/dashboard-desktop.png), [smartphone](screenshots/dashboard-mobile.png), [360px](screenshots/dashboard-360px.png).

Pengujian smartphone fisik dan deployment menunggu pengguna memberikan akun pengumpulan.
