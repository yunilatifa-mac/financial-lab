# Latihan Akhir Bab dan Penyegaran Identitas

## Ringkasan
Menambahkan latihan singkat pada setiap dari 11 bab agar siswa menguji pemahaman sebelum bab ditandai selesai, menampilkan foto Yuni Latifa sebagai identitas pemilik di bagian bawah Home, serta menyegarkan menu agar lebih ramah anak tanpa kehilangan kesan profesional.

## Yang akan dibangun
- Setiap bab memiliki 3 soal latihan kontekstual sesuai isi bab, terdiri dari konsep dan numerasi sederhana.
- Jawaban langsung mendapat umpan balik positif; siswa perlu menjawab semua soal dan mencapai minimal 70% sebelum menyelesaikan bab.
- Hasil latihan dicatat bersama aktivitas bab agar dapat ditinjau di ruang guru/super admin.
- Bab 11 tetap mempertahankan kuis dan proyek akhirnya, dengan latihan bab sebagai pemeriksaan pemahaman tambahan.
- Foto yang diberikan ditempatkan pada bagian identitas pemilik di bawah halaman Home, dengan nama **YUNI LATIFA** dan keterangan yang selaras dengan identitas FINANCIAL LAB — LENTERA.
- Menu Home dan menu fitur diperbarui dengan ikon yang jelas, warna kategori yang ceria, label mudah dipahami, dan bentuk timbul yang tetap rapi serta profesional di desktop dan ponsel.

## Teknis
- Perluas data materi dengan bank latihan per bab dan tampilkan tahap baru **Latihan** sebelum **Refleksi**.
- Simpan status jawaban selama halaman terbuka dan cegah penyelesaian bab bila nilai belum memenuhi batas.
- Gunakan `student_activity_logs` untuk mencatat hasil latihan tanpa membuat tabel baru.
- Unggah foto owner melalui penyimpanan aset proyek dan gunakan pointer aset pada halaman Home.
- Pertahankan komponen tombol, token warna, navigasi TanStack, serta akses publik Materi dan Misi yang sudah ada.

## Verifikasi
- Uji jawaban benar dan salah, batas nilai, penyelesaian bab, dan bab 11.
- Periksa foto owner dan menu pada desktop serta ponsel.
- Pastikan tidak ada error halaman atau build.
