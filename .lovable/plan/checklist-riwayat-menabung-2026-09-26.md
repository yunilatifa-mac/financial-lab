# Checklist Riwayat Menabung

## Tujuan
Menampilkan checklist setiap kali siswa memilih **Isi Celengan**, sehingga jumlah setoran dan berapa kali menabung terlihat jelas di dashboard siswa.

## Yang Akan Dibangun
- Catat setiap setoran sebagai aktivitas menabung, termasuk nominal dan waktu input.
- Tambahkan ringkasan **Sudah menabung X kali** pada panel Saldo Celengan.
- Tampilkan daftar checklist setoran terbaru dengan tanda centang, nominal, dan tanggal/waktu.
- Muat riwayat milik akun siswa saat dashboard dibuka agar tetap tersedia setelah keluar dan masuk kembali.
- Setoran yang baru disimpan langsung muncul tanpa perlu memuat ulang halaman.

## Batasan
- Checklist bertambah hanya saat siswa memilih **Isi Celengan**; pengambilan uang dan penyimpanan target impian tidak dihitung.
- Riwayat lama sebelum fitur ini dibuat tidak dapat dibedakan secara akurat, sehingga hitungan dimulai dari setoran setelah fitur aktif.
- Hanya siswa pemilik akun yang dapat melihat riwayatnya.

## Verifikasi
- Uji satu setoran dan pastikan jumlah berubah menjadi 1 serta satu checklist muncul.
- Uji setoran kedua dan pastikan jumlah menjadi 2 tanpa menghitung pengambilan uang.
- Uji tampilan dashboard pada layar ponsel dan laptop.
- Pastikan halaman tetap berjalan tanpa error.

## Detail Teknis
Gunakan log aktivitas akun yang sudah tersedia untuk menyimpan nominal, saldo setelah setoran, dan waktu. Dashboard membaca log bertipe menabung melalui akses akun siswa yang sudah dilindungi.
