# Petualangan Materi dan Kuis Berjenjang

## Ringkasan
Ubah menu Materi menjadi petualangan belajar 11 bab yang interaktif, lalu ganti Evaluasi menjadi kuis Level 1–3. Hasil kuis disimpan per siswa dan diringkas di dashboard guru tanpa membuat peringkat berdasarkan jumlah uang.

## Yang akan dibangun

### 1. Materi “Petualangan Pintar Kelola Uang”
- Jadikan halaman Materi sebagai peta petualangan dengan judul dan subjudul baru, progres bab, serta kartu 11 bab.
- Buat halaman detail setiap bab dengan alur konsisten: cerita, pertanyaan pemantik, konsep, contoh, tips, aktivitas, tantangan, refleksi, dan kesimpulan.
- Gunakan interaksi yang sesuai isi bab: kelompokkan kebutuhan/keinginan, Lampu Prioritas, hitung 3 Toples, target tabungan, jurnal uang, detektif iklan, keamanan 3T, benar/salah, dan Tantangan 7 Hari.
- Tambahkan evaluasi akhir materi berupa kuis ringkas, refleksi, komitmen, dan proyek “Jadi Perencana Keuangan Cilik” dengan alokasi Rp100.000.
- Simpan progres materi, jawaban aktivitas, dan proyek siswa di perangkat seperti progres LMS yang sudah ada.

### 2. Kuis Level 1–3
- Ganti label menu “Evaluasi” menjadi “Kuis Berjenjang” dan ubah halaman `/evaluasi` menjadi pengalaman kuis permainan.
- Sediakan 10 soal terverifikasi per level sesuai komposisi literasi, numerasi, dan integrasi yang diminta.
- Terapkan urutan terkunci: Level 2 terbuka setelah nilai Level 1 minimal 70%; Level 3 terbuka setelah nilai Level 2 minimal 70%.
- Tampilkan satu soal per langkah, label kemampuan, progres, umpan balik edukatif, dan variasi soal hitung, prioritas, tabel, serta grafik sederhana.
- Hitung dan tampilkan tiga indikator terpisah: Literasi Keuangan, Numerasi Keuangan, dan Kemampuan Terpadu; sertakan level tertinggi, poin, badge, serta rekomendasi latihan berdasarkan pola kesalahan.
- Tambahkan hasil akhir “Hasil Petualanganmu” dan penguatan positif tanpa ranking uang.

### 3. Penyimpanan dan rekap guru
- Tambahkan tabel hasil percobaan kuis yang menyimpan siswa, level, percobaan, tiga skor, total, jawaban, kelompok kesulitan, dan waktu selesai.
- Lindungi data agar siswa hanya dapat menyimpan dan membaca hasilnya sendiri; guru/admin dapat membaca seluruh hasil setelah perannya diverifikasi.
- Nilai ulang jawaban di server sebelum menyimpan hasil dan tegakkan aturan pembukaan level di server.
- Tambahkan menu “Hasil Kuis” pada dashboard guru dengan tabel nama siswa, literasi, numerasi, integrasi, level tertinggi, jumlah percobaan, kebutuhan latihan, dan riwayat perkembangan.

### 4. Tampilan dan navigasi
- Pertahankan tema ceria yang sudah ada, dengan ilustrasi/ikon petualangan, koin, celengan, target, toko, dan lampu prioritas.
- Gunakan kontrol yang nyaman di HP dan laptop, teks pendek, ukuran baca besar, serta status terkunci/selesai yang jelas.
- Lengkapi metadata halaman baru dan pastikan setiap tautan menuju halaman yang tersedia.

## Detail teknis
- Tambahkan data materi terstruktur dan bank soal terpisah agar konten mudah diperiksa dan dipelihara.
- Buat rute detail bab di bawah Materi; pertahankan URL Evaluasi agar tautan lama tetap berfungsi.
- Tambahkan fungsi server terautentikasi untuk mengambil progres, menilai, dan menyimpan percobaan kuis.
- Tambahkan migrasi database lengkap dengan GRANT, RLS, kebijakan siswa/admin, indeks, serta pemeriksaan nilai dan level.
- Perluas data dashboard admin untuk mengambil ringkasan dan riwayat kuis.

## Verifikasi
- Uji seluruh 30 soal dan perhitungannya, termasuk skor per kategori dan rekomendasi kesalahan.
- Uji siswa tidak dapat membuka Level 2/3 sebelum mencapai 70%, termasuk jika mencoba melewati tampilan.
- Uji hasil siswa tersimpan dan muncul pada rekap guru yang benar.
- Uji alur Materi, proyek akhir, Kuis, dan dashboard guru pada tampilan HP dan laptop.
