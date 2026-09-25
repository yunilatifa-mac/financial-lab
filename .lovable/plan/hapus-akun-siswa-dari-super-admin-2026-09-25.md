# Hapus Akun Siswa dari Super Admin

## Hasil yang dibangun
- Tambahkan kolom aksi pada menu **Data Siswa** dengan tombol ikon hapus untuk setiap peserta.
- Tampilkan konfirmasi yang menyebut nama dan username siswa sebelum penghapusan permanen.
- Setelah berhasil, tutup konfirmasi, tampilkan pemberitahuan, lalu segarkan seluruh ringkasan admin.

## Keamanan dan data
- Penghapusan hanya dapat dijalankan oleh pengguna yang sudah masuk dan memiliki peran admin yang diverifikasi di server.
- Admin tidak dapat menghapus akunnya sendiri atau akun yang memiliki peran admin.
- Hapus data siswa terkait—profil, peran, aktivitas, catatan saldo, permintaan tarik dana, dan hasil kuis—sebelum menghapus akun masuknya agar tidak menyisakan data peserta.
- Jika salah satu langkah gagal, tampilkan pesan kegagalan dan jangan menyatakan penghapusan berhasil.

## Verifikasi
- Pastikan aplikasi tetap berhasil dibangun.
- Uji tampilan tombol dan dialog konfirmasi pada daftar siswa.
- Uji pembatalan dialog serta satu penghapusan akun siswa uji bila akun uji yang aman tersedia.
