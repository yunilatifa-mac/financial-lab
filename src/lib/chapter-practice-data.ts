export type ChapterPracticeQuestion = {
  skill: "Literasi" | "Numerasi" | "Keputusan";
  question: string;
  options: string[];
  correct: number;
  explanation: string;
};

export const CHAPTER_PRACTICE: Record<string, ChapterPracticeQuestion[]> = {
  "uang-tidak-tumbuh": [
    { skill: "Literasi", question: "Mengapa uang perlu digunakan dengan hati-hati?", options: ["Karena uang berasal dari usaha", "Karena uang selalu bertambah sendiri", "Karena semua barang harus dibeli"], correct: 0, explanation: "Uang membawa waktu dan tenaga orang yang mendapatkannya." },
    { skill: "Numerasi", question: "Enam kotak kue dijual Rp5.000 per kotak. Berapa pemasukan kotornya?", options: ["Rp11.000", "Rp25.000", "Rp30.000"], correct: 2, explanation: "6 × Rp5.000 = Rp30.000." },
    { skill: "Keputusan", question: "Saat menerima uang saku, tindakan paling bijak adalah...", options: ["Menghabiskannya saat itu juga", "Berterima kasih lalu membuat rencana", "Memamerkannya kepada teman"], correct: 1, explanation: "Rasa syukur dan rencana membantu kita menghargai usaha pemberi uang." },
  ],
  "kebutuhan-keinginan": [
    { skill: "Literasi", question: "Manakah kebutuhan untuk belajar?", options: ["Pensil untuk mengerjakan tugas", "Mainan yang sedang tren", "Stiker baru"], correct: 0, explanation: "Pensil diperlukan agar tugas dapat dikerjakan." },
    { skill: "Numerasi", question: "Uang Riko Rp15.000. Ia membeli nasi Rp10.000. Berapa sisanya?", options: ["Rp5.000", "Rp10.000", "Rp25.000"], correct: 0, explanation: "Rp15.000 − Rp10.000 = Rp5.000." },
    { skill: "Keputusan", question: "Bekal tertinggal dan uang terbatas. Mana yang didahulukan?", options: ["Makanan", "Mainan", "Aksesori"], correct: 0, explanation: "Makanan adalah kebutuhan penting pada situasi ini." },
  ],
  "lampu-prioritas": [
    { skill: "Literasi", question: "Pada Lampu Prioritas, warna hijau berarti...", options: ["Tunda dahulu", "Kebutuhan penting", "Pikirkan lagi"], correct: 1, explanation: "Hijau dipakai untuk kebutuhan penting yang perlu didahulukan." },
    { skill: "Numerasi", question: "Dari Rp20.000 dibeli buku Rp8.000 dan makan Rp5.000. Berapa sisa uang?", options: ["Rp7.000", "Rp12.000", "Rp17.000"], correct: 0, explanation: "Rp20.000 − Rp8.000 − Rp5.000 = Rp7.000." },
    { skill: "Keputusan", question: "Mainan tren Rp15.000 saat buku tugas belum dibeli masuk warna...", options: ["Hijau", "Kuning", "Merah"], correct: 2, explanation: "Mainan dapat ditunda saat ada kebutuhan belajar yang lebih penting." },
  ],
  "bos-uang-saku": [
    { skill: "Literasi", question: "Apa isi 3 Toples?", options: ["Belanja, Tabungan, Berbagi", "Tunai, Kartu, QR", "Pagi, Siang, Malam"], correct: 0, explanation: "3 Toples memberi tugas untuk belanja, tabungan, dan berbagi." },
    { skill: "Numerasi", question: "Rp50.000 dibagi Rp25.000 untuk kebutuhan dan Rp15.000 untuk tabungan. Berapa sisanya?", options: ["Rp10.000", "Rp15.000", "Rp20.000"], correct: 0, explanation: "Rp50.000 − Rp25.000 − Rp15.000 = Rp10.000." },
    { skill: "Keputusan", question: "Kapan sebaiknya anggaran dibuat?", options: ["Sebelum uang digunakan", "Setelah uang habis", "Hanya saat mendapat hadiah"], correct: 0, explanation: "Rencana dibuat sebelum belanja agar setiap rupiah punya tugas." },
  ],
  "tujuan-tabungan": [
    { skill: "Literasi", question: "Tujuan tabungan yang baik memiliki...", options: ["Nama tujuan dan target harga", "Keinginan tanpa batas", "Harga yang dirahasiakan"], correct: 0, explanation: "Tujuan dan harga yang jelas membuat kemajuan mudah diukur." },
    { skill: "Numerasi", question: "Target Rp50.000, sudah ada Rp20.000. Berapa kekurangannya?", options: ["Rp20.000", "Rp30.000", "Rp70.000"], correct: 1, explanation: "Rp50.000 − Rp20.000 = Rp30.000." },
    { skill: "Keputusan", question: "Kekurangan Rp30.000 dan menabung Rp5.000 per minggu. Butuh berapa minggu?", options: ["5 minggu", "6 minggu", "7 minggu"], correct: 1, explanation: "Rp30.000 ÷ Rp5.000 = 6 minggu." },
  ],
  "jurnal-uang": [
    { skill: "Literasi", question: "Pengeluaran adalah...", options: ["Uang yang diterima", "Uang yang digunakan", "Uang yang ditemukan"], correct: 1, explanation: "Pengeluaran adalah uang yang kita gunakan." },
    { skill: "Numerasi", question: "Pemasukan tiga hari Rp30.000 dan pengeluaran Rp18.000. Berapa saldo?", options: ["Rp12.000", "Rp18.000", "Rp48.000"], correct: 0, explanation: "Saldo = Rp30.000 − Rp18.000 = Rp12.000." },
    { skill: "Keputusan", question: "Apa manfaat jurnal uang?", options: ["Mengetahui kebiasaan penggunaan uang", "Membuat uang bertambah sendiri", "Menyembunyikan pengeluaran"], correct: 0, explanation: "Catatan membantu kita melihat kebiasaan dan memperbaikinya." },
  ],
  "belanja-cerdas": [
    { skill: "Literasi", question: "Apa yang perlu dibandingkan sebelum membeli?", options: ["Harga, kualitas, dan kebutuhan", "Warna iklan saja", "Hadiah saja"], correct: 0, explanation: "Belanja cerdas melihat manfaat dan kemampuan, bukan sekadar iklan." },
    { skill: "Numerasi", question: "Barang Rp50.000 mendapat diskon 20%. Berapa potongannya?", options: ["Rp5.000", "Rp10.000", "Rp20.000"], correct: 1, explanation: "20% dari Rp50.000 adalah Rp10.000." },
    { skill: "Keputusan", question: "Kamu tertarik barang karena tren, tetapi tidak mendesak. Sebaiknya...", options: ["Beli cepat", "Gunakan aturan tunggu", "Pinjam uang teman"], correct: 1, explanation: "Menunggu memberi waktu untuk memeriksa apakah barang benar-benar diperlukan." },
  ],
  "uang-digital": [
    { skill: "Literasi", question: "Saat membayar dengan QR, apa yang terjadi?", options: ["Saldo tetap", "Saldo berkurang", "Uang menjadi gratis"], correct: 1, explanation: "Walau tidak terlihat, nilai uang tetap berkurang saat dibelanjakan." },
    { skill: "Numerasi", question: "Saldo Rp75.000 dipakai Rp20.000 dan Rp15.000. Berapa saldo akhir?", options: ["Rp35.000", "Rp40.000", "Rp50.000"], correct: 1, explanation: "Rp75.000 − Rp20.000 − Rp15.000 = Rp40.000." },
    { skill: "Keputusan", question: "Sebelum menyetujui pembayaran digital, kita perlu...", options: ["Memeriksa jumlah dan meminta pendampingan", "Menutup mata", "Membagikan kata sandi"], correct: 0, explanation: "Periksa jumlah dan gunakan dengan izin orang dewasa." },
  ],
  "waspada-penipuan": [
    { skill: "Literasi", question: "Apa arti 3T?", options: ["Tahan, Teliti, Tanya", "Terima, Tekan, Transfer", "Tulis, Tebak, Tutup"], correct: 0, explanation: "3T membantu kita berhenti, memeriksa, dan meminta bantuan." },
    { skill: "Numerasi", question: "Pesan memberi waktu 5 menit untuk mengirim OTP. Ini merupakan tanda...", options: ["Tekanan waktu yang mencurigakan", "Hadiah yang pasti aman", "Tugas matematika"], correct: 0, explanation: "Tekanan waktu sering digunakan agar kita bertindak tanpa berpikir." },
    { skill: "Keputusan", question: "Jika diminta OTP melalui chat, lakukan...", options: ["Kirim segera", "STOP — JANGAN KLIK — TANYA ORANG DEWASA", "Teruskan ke teman"], correct: 1, explanation: "OTP bersifat rahasia dan tidak boleh dibagikan kepada siapa pun." },
  ],
  "berbagi-keren": [
    { skill: "Literasi", question: "Berbagi dapat berupa...", options: ["Uang saja", "Waktu, tenaga, ilmu, atau uang", "Barang mahal saja"], correct: 1, explanation: "Banyak bentuk berbagi yang bermanfaat dan tidak harus memakai uang." },
    { skill: "Numerasi", question: "Empat siswa masing-masing berbagi Rp2.000. Berapa jumlahnya?", options: ["Rp6.000", "Rp8.000", "Rp10.000"], correct: 1, explanation: "4 × Rp2.000 = Rp8.000." },
    { skill: "Keputusan", question: "Cara berbagi yang bijak adalah...", options: ["Sesuai kemampuan dan ikhlas", "Karena dipaksa", "Sampai kebutuhan sendiri tidak terpenuhi"], correct: 0, explanation: "Berbagi dilakukan dengan aman, ikhlas, dan sesuai kemampuan." },
  ],
  "tantangan-7-hari": [
    { skill: "Literasi", question: "Apa tujuan Tantangan 7 Hari?", options: ["Melatih kebiasaan kecil yang bijak", "Mengumpulkan uang terbanyak", "Bersaing dengan teman"], correct: 0, explanation: "Tantangan ini menumbuhkan kebiasaan, bukan membandingkan jumlah uang." },
    { skill: "Numerasi", question: "Menabung Rp2.000 setiap hari selama 7 hari menghasilkan...", options: ["Rp9.000", "Rp12.000", "Rp14.000"], correct: 2, explanation: "7 × Rp2.000 = Rp14.000." },
    { skill: "Keputusan", question: "Jika satu hari lupa mencatat, apa yang sebaiknya dilakukan?", options: ["Menyerah", "Jujur lalu mencoba lagi", "Mengarang catatan"], correct: 1, explanation: "Tidak harus sempurna. Jujur dan mencoba lagi adalah bagian belajar." },
  ],
};