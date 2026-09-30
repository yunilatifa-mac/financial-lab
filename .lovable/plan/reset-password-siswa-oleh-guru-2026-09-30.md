# Reset Password Siswa oleh Guru

## Hasil
- Tambahkan tombol reset password pada setiap siswa di menu Data Siswa.
- Guru/super admin dapat menetapkan password sementara baru.
- Password sementara ditampilkan hanya saat dibuat; password lama tetap tidak dapat dilihat demi keamanan.
- Catat tindakan reset pada log aktivitas tanpa menyimpan password.

## Teknis
- Tambahkan fungsi server terautentikasi yang memverifikasi peran admin, memastikan target adalah siswa, lalu memperbarui kredensial akun.
- Tambahkan dialog konfirmasi dan kolom password sementara dengan validasi minimal 6 karakter.
- Uji reset dan login siswa memakai password baru, serta pastikan akses tanpa admin ditolak.
