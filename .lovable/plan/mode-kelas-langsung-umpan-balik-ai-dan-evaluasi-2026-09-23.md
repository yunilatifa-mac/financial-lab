# Mode Kelas Langsung, Umpan Balik AI, dan Evaluasi

## Hasil yang dibangun
- Guru dapat membuat sesi kelas, memilih Misi SSI, mengatur durasi, mengunci urutan delapan tahap, dan memindahkan seluruh kelas ke tahap berikutnya.
- Siswa bergabung memakai kode sesi, masuk ke aktivitas yang sedang dibuka guru, serta melihat pemberitahuan ketika tahap berganti.
- Guru melihat daftar siswa, status hadir/aktif/selesai, tahap saat ini, jawaban individual, dan hasil diskusi kelompok yang diperbarui otomatis.
- Guru dapat membentuk kelompok A–D, memindahkan siswa, dan membuka ruang kerja kelompok untuk klaim, bukti, alasan, konsekuensi, serta keputusan.
- Argumentasi dan refleksi pada Misi SSI dapat dikirim untuk memperoleh umpan balik AI ramah anak, spesifik, positif, dan tidak mengambil alih keputusan siswa.
- Diagnostik dan posttest menggunakan rubrik 1–4 untuk numerasi, argumentasi, pengambilan keputusan, dan refleksi; halaman guru memperlihatkan perubahan sebelum–sesudah tanpa ranking uang.
- Laporan dampak kelas dapat diunduh sebagai PDF berisi ringkasan perkembangan, bukti jawaban, hasil diskusi, dan jurnal guru.

## Alur utama
1. Guru masuk ke Mode Guru dan membuat sesi dengan Misi serta pengaturan urutan.
2. Siswa memasukkan kode sesi dari halaman masuk, lalu otomatis mengikuti tahap yang dibuka.
3. Setiap jawaban memperbarui monitor guru tanpa guru atau siswa berpindah halaman.
4. Pada tahap argumentasi dan refleksi, siswa dapat meminta umpan balik AI lalu memperbaiki jawabannya sebelum mengirim.
5. Setelah posttest, guru melihat perbandingan hasil dan mengunduh laporan PDF.

## Teknis
- Tambahkan data sesi, peserta, kelompok, jawaban, diskusi, dan asesmen di Lovable Cloud dengan pembatasan akses serta token sesi yang tidak menampilkan jawaban kepada siswa lain.
- Gunakan akun guru untuk kontrol sesi; alur siswa tetap ringan dengan kode kelas dan identitas belajar lokal yang sudah ada.
- Pembaruan kelas menggunakan sinkronisasi berkala singkat agar aman dengan model akses siswa berbasis kode, tanpa membuka tabel jawaban secara publik.
- Panggilan AI dijalankan di server melalui AI Gateway memakai `openai/gpt-6-astra`, validasi input, riwayat jawaban yang relevan, dan keluaran terstruktur untuk empat aspek rubrik.
- PDF dibuat langsung dari data laporan yang sedang dilihat guru, dengan tata letak cetak khusus dan unduhan satu klik.
- Tambahkan keadaan kosong, koneksi terputus, sesi selesai, kode tidak valid, kegagalan AI, dan percobaan ulang yang aman.

## Verifikasi
- Uji dua konteks browser: guru membuat sesi dan siswa bergabung, lalu perubahan tahap dan jawaban muncul otomatis.
- Uji penguncian tahap, pembentukan kelompok, kirim diskusi, argumentasi/refleksi, dan umpan balik AI nyata.
- Uji diagnostik–posttest dan buka PDF hasil ekspor untuk memeriksa isi serta keterbacaan.
- Periksa tampilan desktop dan ponsel, aksesibilitas kontrol, keamanan data, serta hasil build akhir.
