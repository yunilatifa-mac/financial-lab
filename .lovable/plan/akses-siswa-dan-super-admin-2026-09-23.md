# Akses Siswa dan Super Admin

## Hasil yang dibangun
- Ubah halaman masuk menjadi pilihan **Login Siswa** dan **Login Guru / Super Admin**.
- Siswa memakai username + password. Karena tanpa email, akun menggunakan alamat internal dan tidak memiliki pemulihan kata sandi lewat email.
- Guru/admin memakai gerbang khusus di `/admin/login`, dengan akun `buniedu`; kata sandi disimpan sebagai rahasia server dan tidak ditanam di kode/browser.
- Setelah berhasil masuk, admin diarahkan ke dashboard profesional yang tetap senada dengan tampilan siswa serta memiliki tombol kembali ke Home dan keluar.

## Data dan keamanan
- Tambahkan profil siswa untuk nama, username unik, kelas, uang saku, periode, target “Mimpi Saya”, dan waktu aktivitas terakhir.
- Tambahkan tabel peran terpisah untuk `admin` dan `student`; pemeriksaan admin selalu dilakukan di server.
- Tambahkan catatan aktivitas siswa untuk registrasi, masuk aplikasi, dan aktivitas laboratorium misi.
- Terapkan pembatasan akses agar siswa hanya melihat/mengubah datanya sendiri; hanya admin dapat membaca daftar seluruh siswa dan statistik.
- Aktifkan masuk username/password dengan konfirmasi otomatis karena alamat internal tidak dapat menerima email.
- Buat akun admin secara aman saat kredensial resmi pertama kali digunakan, lalu tetapkan peran super admin.

## Dashboard Admin
- Sidebar responsif: Beranda, Data Siswa, Persetujuan Tarik Dana, Log Aktivitas, Pengaturan.
- Ringkasan: total siswa terdaftar, siswa yang telah masuk laboratorium misi, dan pemberitahuan registrasi/aktivitas terbaru.
- Pencarian siswa berdasarkan nama atau username.
- Grafik tren menabung harian/mingguan dan statistik target “Mimpi Saya” terpopuler.
- Tampilan kosong yang jelas untuk data yang belum tersedia, termasuk persetujuan tarik dana.

## Integrasi aplikasi siswa
- Registrasi awal menyimpan profil ke backend dan tetap mengisi data belajar yang sudah dipakai kalkulator, misi, dan rencana.
- Aktivitas utama siswa dicatat tanpa menyimpan PIN, OTP, atau nomor rekening.
- Navigasi “Mode Guru” tidak lagi membuka dashboard langsung; selalu menuju gerbang admin.
- Status masuk, tombol masuk/keluar, dan pengalihan halaman mengikuti sesi akun secara konsisten.

## Teknis
- Gunakan rute terlindungi TanStack untuk halaman admin dan fungsi server dengan validasi peran.
- Gunakan komponen UI yang sudah ada, Tailwind, ikon Lucide, dan font Lexend/Quicksand melalui kepala dokumen.
- Data grafik diambil dari backend; tidak memakai angka siswa palsu.
- Uji alur registrasi siswa, login admin, penolakan password salah, pencarian, tampilan ponsel/laptop, keluar akun, serta pemeriksaan keamanan dan build.
