export type Tantangan = {
  soal: string;
  jawaban: number;
  petunjuk: string;
};

export type Misi = {
  slug: string;
  emoji: string;
  nomor: string;
  judul: string;
  pertanyaanBesar: string;
  cerita: string[];
  pemantik: string;
  pemantikPilihan: string[];
  alur: string[];
  data: { kondisi: string; nilai: string }[];
  bukti: { label: string; jenis: "kebutuhan" | "keinginan" }[];
  tantangan: Tantangan[];
  pilihan: { kode: string; emoji: string; teks: string }[];
  alasan: string[];
  refleksi: string[];
};

export const MISI: Misi[] = [
  {
    slug: "gacha-atau-perlengkapan-sekolah",
    emoji: "🎮",
    nomor: "MISI #01",
    judul: "Gacha Langka atau Perlengkapan Sekolah?",
    pertanyaanBesar: "Menghabiskan tabungan untuk hadiah acak atau menjaga tujuan yang sudah direncanakan?",
    cerita: [
      "Budi punya uang tabungan Rp50.000 untuk membeli buku gambar dan pensil warna minggu depan.",
      "Namun, ada event limited edition di game favoritnya.",
      "Budi menggunakan semua uang tabungannya untuk membeli 5 gacha seharga Rp10.000 per gacha demi mendapatkan skin langka.",
      "Sayangnya, Budi hanya mendapatkan barang biasa. Uangnya habis dan ia bingung saat harus membeli perlengkapan sekolah.",
    ],
    pemantik: "Pernahkah kamu ingin membeli hadiah acak di game karena takut event-nya segera berakhir?",
    pemantikPilihan: ["🟢 Pernah", "🟡 Kadang-kadang", "🔵 Belum pernah"],
    alur: ["Tabungan Rp50.000", "5 gacha × Rp10.000", "Sisa Rp0"],
    data: [
      { kondisi: "Tabungan Budi", nilai: "Rp50.000" },
      { kondisi: "Tujuan tabungan", nilai: "Buku gambar dan pensil warna" },
      { kondisi: "Harga satu gacha", nilai: "Rp10.000" },
      { kondisi: "Jumlah gacha yang dibeli", nilai: "5 kali" },
      { kondisi: "Hasil gacha", nilai: "Barang biasa, bukan skin langka" },
    ],
    bukti: [
      { label: "📒 Buku gambar untuk kegiatan sekolah", jenis: "kebutuhan" },
      { label: "🖍️ Pensil warna untuk belajar", jenis: "kebutuhan" },
      { label: "🎁 Gacha untuk mencoba mendapat skin langka", jenis: "keinginan" },
      { label: "⏳ Membeli karena event terbatas", jenis: "keinginan" },
    ],
    tantangan: [
      { soal: "5 × Rp10.000 = ? (total uang untuk gacha)", jawaban: 50000, petunjuk: "jumlah gacha × harga satu gacha" },
      { soal: "Rp50.000 − Rp50.000 = ? (sisa tabungan Budi)", jawaban: 0, petunjuk: "tabungan awal − total gacha" },
      { soal: "Jika Budi kembali menabung Rp5.000 per hari, berapa hari untuk mencapai Rp50.000?", jawaban: 10, petunjuk: "50.000 ÷ 5.000" },
    ],
    pilihan: [
      { kode: "A", emoji: "🎮", teks: "Menghabiskan tabungan untuk mencoba gacha lagi" },
      { kode: "B", emoji: "📚", teks: "Menjaga tabungan untuk membeli perlengkapan sekolah" },
      { kode: "C", emoji: "👨‍👩‍👧", teks: "Berhenti sejenak dan membicarakan pembelian game dengan orang tua" },
    ],
    alasan: [
      "karena perlengkapan sekolah lebih dibutuhkan",
      "karena hadiah gacha tidak dapat dipastikan",
      "karena tabungan dibuat untuk tujuan yang penting",
      "karena event terbatas membuat saya ingin segera membeli",
      "karena saya perlu meminta pertimbangan orang dewasa",
    ],
    refleksi: [
      "Apa yang kamu pelajari dari keputusan Budi?",
      "Mengapa hadiah acak perlu dipikirkan sebelum dibeli?",
      "Apa yang akan kamu lakukan saat keinginan mendadak mengganggu tujuan tabunganmu?",
    ],
  },
  {
    slug: "diskon-besar",
    emoji: "🛍️",
    nomor: "MISI #02",
    judul: "Diskon Besar, Benarkah Hemat?",
    pertanyaanBesar: "Beli karena murah atau tahan karena belum membutuhkan?",
    cerita: [
      "Sebuah toko online menawarkan tas dengan harga awal Rp200.000 dan diskon 70%.",
      "Harga setelah diskon menjadi Rp60.000.",
      "Raka memiliki uang Rp75.000 dan sangat menyukai tas tersebut.",
      "Namun, tas lamanya masih dapat digunakan, dan Raka membutuhkan alat tulis seharga Rp20.000.",
    ],
    pemantik: "Pernahkah kamu melihat tulisan DISKON BESAR dan langsung ingin membeli?",
    pemantikPilihan: ["🟢 Pernah", "🟡 Kadang-kadang", "🔵 Belum pernah"],
    alur: ["Rp200.000", "DISKON 70%", "Rp60.000"],
    data: [
      { kondisi: "Uang tersedia", nilai: "Rp75.000" },
      { kondisi: "Harga tas setelah diskon", nilai: "Rp60.000" },
      { kondisi: "Alat tulis", nilai: "Rp20.000" },
      { kondisi: "Tas lama", nilai: "Masih dapat digunakan" },
    ],
    bukti: [
      { label: "✏️ Alat tulis untuk sekolah", jenis: "kebutuhan" },
      { label: "🛍️ Tas baru yang sedang diskon", jenis: "keinginan" },
      { label: "🎒 Tas lama yang masih bagus", jenis: "kebutuhan" },
      { label: "⭐ Terlihat keren dengan tas baru", jenis: "keinginan" },
    ],
    tantangan: [
      { soal: "Rp200.000 × 70% = ?", jawaban: 140000, petunjuk: "200.000 ÷ 100 × 70" },
      { soal: "Rp200.000 − Rp140.000 = ?", jawaban: 60000, petunjuk: "Harga awal dikurangi diskon" },
      { soal: "Rp75.000 − Rp60.000 = ?", jawaban: 15000, petunjuk: "Uang Raka dikurangi harga tas" },
      {
        soal: "Berapa kekurangan uang untuk alat tulis Rp20.000 jika tas dibeli?",
        jawaban: 5000,
        petunjuk: "20.000 − sisa uang",
      },
    ],
    pilihan: [
      { kode: "A", emoji: "🛍️", teks: "Membeli tas karena sedang diskon" },
      { kode: "B", emoji: "🐷", teks: "Tidak membeli dan menabung" },
      { kode: "C", emoji: "✏️", teks: "Membeli kebutuhan terlebih dahulu" },
    ],
    alasan: [
      "karena kebutuhan lebih penting",
      "karena uang saya terbatas",
      "karena tas lama masih bisa digunakan",
      "karena ingin memanfaatkan diskon",
      "karena ingin menabung untuk impian",
    ],
    refleksi: [
      "Apa yang kamu pelajari dari misi ini?",
      "Mengapa diskon tidak selalu berarti harus membeli?",
      "Apa yang perlu dipikirkan sebelum membeli sesuatu?",
      "Kebiasaan apa yang ingin kamu ubah?",
    ],
  },
  {
    slug: "game-atau-menabung",
    emoji: "🎮",
    nomor: "MISI #03",
    judul: "Game Baru atau Menabung?",
    pertanyaanBesar: "Seru sebentar atau bahagia lebih lama?",
    cerita: [
      "Sebuah game baru dijual Rp50.000.",
      "Dika menabung Rp5.000 setiap hari selama 12 hari untuk membeli sepatu bola Rp90.000.",
      "Jika Dika membeli game, tabungannya berkurang.",
    ],
    pemantik: "Pernahkah kamu ingin membeli sesuatu padahal sedang menabung?",
    pemantikPilihan: ["🟢 Pernah", "🟡 Kadang-kadang", "🔵 Belum pernah"],
    alur: ["Tabungan Rp60.000", "Game Rp50.000", "Sepatu Rp90.000"],
    data: [
      { kondisi: "Tabungan Dika", nilai: "Rp60.000" },
      { kondisi: "Harga game", nilai: "Rp50.000" },
      { kondisi: "Target sepatu bola", nilai: "Rp90.000" },
      { kondisi: "Tabungan per hari", nilai: "Rp5.000" },
    ],
    bukti: [
      { label: "⚽ Sepatu bola untuk latihan rutin", jenis: "kebutuhan" },
      { label: "🎮 Game terbaru yang sedang viral", jenis: "keinginan" },
      { label: "🐷 Menambah tabungan tujuan", jenis: "kebutuhan" },
      { label: "🔥 Ingin sama dengan teman", jenis: "keinginan" },
    ],
    tantangan: [
      { soal: "Rp5.000 × 12 hari = ?", jawaban: 60000, petunjuk: "Tabungan harian × jumlah hari" },
      { soal: "Rp90.000 − Rp60.000 = ?", jawaban: 30000, petunjuk: "Target dikurangi tabungan" },
      { soal: "Berapa hari lagi menabung Rp5.000/hari untuk cukup?", jawaban: 6, petunjuk: "30.000 ÷ 5.000" },
    ],
    pilihan: [
      { kode: "A", emoji: "🎮", teks: "Membeli game sekarang" },
      { kode: "B", emoji: "🐷", teks: "Lanjut menabung untuk sepatu" },
      { kode: "C", emoji: "⚖️", teks: "Menabung dulu, game nanti setelah target tercapai" },
    ],
    alasan: [
      "karena tujuan tabungan lebih penting",
      "karena uang terbatas",
      "karena sabar membuat mimpi tercapai",
      "karena ingin bersenang-senang sekarang",
    ],
    refleksi: [
      "Apa bedanya senang sebentar dan senang lama?",
      "Apa yang membuat menabung terasa sulit?",
      "Apa strategimu agar tabungan tidak terpakai?",
    ],
  },
  {
    slug: "jajan-atau-mimpi",
    emoji: "🍔",
    nomor: "MISI #04",
    judul: "Jajan Sekarang atau Menabung untuk Impian?",
    pertanyaanBesar: "Berapa harga mimpimu dalam jajan harian?",
    cerita: [
      "Nisa jajan Rp5.000 setiap hari sekolah.",
      "Ia ingin sepeda seharga Rp700.000.",
      "Nisa bertanya: berapa lama jika ia menyisihkan setengah uang jajannya?",
    ],
    pemantik: "Berapa kali kamu jajan dalam satu minggu?",
    pemantikPilihan: ["🟢 Setiap hari", "🟡 Kadang-kadang", "🔵 Jarang"],
    alur: ["Jajan Rp5.000/hari", "Sisihkan Rp2.500", "Sepeda Rp700.000"],
    data: [
      { kondisi: "Jajan per hari", nilai: "Rp5.000" },
      { kondisi: "Hari sekolah per minggu", nilai: "5 hari" },
      { kondisi: "Harga sepeda", nilai: "Rp700.000" },
      { kondisi: "Disisihkan per hari", nilai: "Rp2.500" },
    ],
    bukti: [
      { label: "🥪 Bekal makan siang", jenis: "kebutuhan" },
      { label: "🍬 Permen dan camilan tambahan", jenis: "keinginan" },
      { label: "💧 Air minum", jenis: "kebutuhan" },
      { label: "🧸 Mainan kecil di kantin", jenis: "keinginan" },
    ],
    tantangan: [
      { soal: "Rp5.000 × 5 hari = ? (jajan seminggu)", jawaban: 25000, petunjuk: "harian × 5" },
      { soal: "Rp2.500 × 5 hari = ? (tabungan seminggu)", jawaban: 12500, petunjuk: "sisihan × 5" },
      { soal: "Rp700.000 ÷ Rp12.500 = ? (jumlah minggu)", jawaban: 56, petunjuk: "target ÷ tabungan mingguan" },
    ],
    pilihan: [
      { kode: "A", emoji: "🍔", teks: "Tetap jajan seperti biasa" },
      { kode: "B", emoji: "🐷", teks: "Menyisihkan setengah uang jajan" },
      { kode: "C", emoji: "📝", teks: "Membuat rencana jajan dan tabungan" },
    ],
    alasan: [
      "karena mimpi saya penting",
      "karena saya bisa mengurangi jajan",
      "karena saya butuh energi belajar",
      "karena saya ingin mencatat pengeluaran",
    ],
    refleksi: [
      "Apa jajan yang bisa kamu kurangi?",
      "Apa yang kamu rasakan saat tabungan bertambah?",
      "Apa rencana jajanmu minggu ini?",
    ],
  },
  {
    slug: "gratis-atau-risiko",
    emoji: "📱",
    nomor: "MISI #05",
    judul: "Gratis atau Ada Risikonya?",
    pertanyaanBesar: "Apakah semua yang gratis benar-benar tanpa biaya?",
    cerita: [
      "Sebuah pesan masuk: “Klik link ini, dapatkan saldo Rp100.000 GRATIS!”",
      "Pesan meminta nama, nomor HP, dan kode OTP.",
      "Beberapa teman sudah mengklik dan uang di dompet digital orang tuanya hilang.",
    ],
    pemantik: "Pernahkah kamu menerima pesan hadiah gratis?",
    pemantikPilihan: ["🟢 Pernah", "🟡 Kadang-kadang", "🔵 Belum pernah"],
    alur: ["Pesan hadiah", "Minta OTP", "Uang hilang"],
    data: [
      { kondisi: "Janji hadiah", nilai: "Rp100.000" },
      { kondisi: "Data yang diminta", nilai: "Nama, nomor HP, OTP" },
      { kondisi: "Pengirim", nilai: "Nomor tidak dikenal" },
      { kondisi: "Kerugian teman", nilai: "Rp250.000" },
    ],
    bukti: [
      { label: "🛡️ Menjaga kode OTP", jenis: "kebutuhan" },
      { label: "🎁 Hadiah gratis dari nomor asing", jenis: "keinginan" },
      { label: "👨‍👩‍👧 Bertanya kepada orang tua", jenis: "kebutuhan" },
      { label: "⚡ Cepat klik agar tidak kehabisan", jenis: "keinginan" },
    ],
    tantangan: [
      { soal: "Jika 5 teman kehilangan Rp250.000, total kerugian = ?", jawaban: 1250000, petunjuk: "250.000 × 5" },
      { soal: "Berapa hadiah yang benar-benar diterima? (rupiah)", jawaban: 0, petunjuk: "Penipuan tidak memberi hadiah" },
    ],
    pilihan: [
      { kode: "A", emoji: "👆", teks: "Klik link dan isi data" },
      { kode: "B", emoji: "🚫", teks: "Hapus pesan dan tidak membalas" },
      { kode: "C", emoji: "🗣️", teks: "Laporkan ke orang tua atau guru" },
    ],
    alasan: [
      "karena data pribadi harus dijaga",
      "karena hadiah itu tidak wajar",
      "karena saya perlu bantuan orang dewasa",
      "karena saya penasaran",
    ],
    refleksi: [
      "Apa tanda-tanda penipuan online?",
      "Apa yang akan kamu lakukan jika menerima pesan seperti itu?",
      "Data apa saja yang tidak boleh dibagikan?",
    ],
  },
  {
    slug: "bayar-sekarang",
    emoji: "💳",
    nomor: "MISI #06",
    judul: "Bayar Sekarang atau Rencanakan Dahulu?",
    pertanyaanBesar: "Membeli dulu lalu bingung, atau merencanakan dulu lalu tenang?",
    cerita: [
      "Sebuah aplikasi menawarkan “beli sekarang, bayar 3 kali Rp30.000”.",
      "Harga asli barang Rp75.000.",
      "Uang saku Bima Rp10.000 per minggu.",
    ],
    pemantik: "Pernahkah kamu meminjam uang untuk membeli sesuatu?",
    pemantikPilihan: ["🟢 Pernah", "🟡 Kadang-kadang", "🔵 Belum pernah"],
    alur: ["Harga Rp75.000", "3 × Rp30.000", "Total Rp90.000"],
    data: [
      { kondisi: "Harga tunai", nilai: "Rp75.000" },
      { kondisi: "Cicilan", nilai: "3 × Rp30.000" },
      { kondisi: "Uang saku", nilai: "Rp10.000 / minggu" },
      { kondisi: "Tabungan saat ini", nilai: "Rp20.000" },
    ],
    bukti: [
      { label: "📒 Menabung dulu sampai cukup", jenis: "kebutuhan" },
      { label: "⚡ Punya barang lebih cepat", jenis: "keinginan" },
      { label: "🧮 Menghitung total biaya", jenis: "kebutuhan" },
      { label: "😎 Ingin pamer pada teman", jenis: "keinginan" },
    ],
    tantangan: [
      { soal: "3 × Rp30.000 = ?", jawaban: 90000, petunjuk: "cicilan × 3" },
      { soal: "Rp90.000 − Rp75.000 = ? (tambahan biaya)", jawaban: 15000, petunjuk: "total cicilan − harga tunai" },
      { soal: "Rp75.000 − Rp20.000 = ? lalu ÷ Rp10.000 = berapa minggu menabung?", jawaban: 6, petunjuk: "55.000 ÷ 10.000 dibulatkan ke atas" },
    ],
    pilihan: [
      { kode: "A", emoji: "💳", teks: "Ambil cicilan sekarang" },
      { kode: "B", emoji: "🐷", teks: "Menabung dahulu lalu membeli tunai" },
      { kode: "C", emoji: "🙅", teks: "Tidak membeli karena belum dibutuhkan" },
    ],
    alasan: [
      "karena membayar lebih mahal itu merugikan",
      "karena saya belum punya penghasilan",
      "karena barang itu belum dibutuhkan",
      "karena ingin cepat memiliki",
    ],
    refleksi: [
      "Mengapa cicilan bisa lebih mahal?",
      "Apa yang perlu dicek sebelum berhutang?",
      "Apa rencanamu jika ingin barang mahal?",
    ],
  },
  {
    slug: "kata-influencer",
    emoji: "📢",
    nomor: "MISI #07",
    judul: "Influencer Bilang Wajib Punya — Benarkah?",
    pertanyaanBesar: "Siapa yang sebenarnya memutuskan isi dompetmu?",
    cerita: [
      "Seorang influencer berkata botol minum edisi khusus Rp150.000 “wajib punya”.",
      "Botol minum biasa yang bagus harganya Rp35.000.",
      "Uang tabungan Sari Rp160.000 untuk buku dan les.",
    ],
    pemantik: "Pernahkah kamu ingin membeli karena melihat konten di internet?",
    pemantikPilihan: ["🟢 Pernah", "🟡 Kadang-kadang", "🔵 Belum pernah"],
    alur: ["Rp150.000 edisi khusus", "vs", "Rp35.000 botol biasa"],
    data: [
      { kondisi: "Botol edisi khusus", nilai: "Rp150.000" },
      { kondisi: "Botol biasa", nilai: "Rp35.000" },
      { kondisi: "Tabungan Sari", nilai: "Rp160.000" },
      { kondisi: "Kebutuhan buku", nilai: "Rp60.000" },
    ],
    bukti: [
      { label: "💧 Botol minum untuk sekolah", jenis: "kebutuhan" },
      { label: "🌟 Edisi khusus agar terlihat keren", jenis: "keinginan" },
      { label: "📚 Buku pelajaran", jenis: "kebutuhan" },
      { label: "📸 Ingin seperti idola", jenis: "keinginan" },
    ],
    tantangan: [
      { soal: "Rp150.000 − Rp35.000 = ? (selisih harga)", jawaban: 115000, petunjuk: "harga mahal − harga biasa" },
      { soal: "Rp160.000 − Rp35.000 − Rp60.000 = ? (sisa tabungan)", jawaban: 65000, petunjuk: "kurangi dua pengeluaran" },
    ],
    pilihan: [
      { kode: "A", emoji: "🌟", teks: "Membeli botol edisi khusus" },
      { kode: "B", emoji: "💧", teks: "Membeli botol biasa dan menabung sisanya" },
      { kode: "C", emoji: "📚", teks: "Membeli buku dahulu" },
    ],
    alasan: [
      "karena fungsi barang yang utama",
      "karena iklan bukan kebutuhan saya",
      "karena kebutuhan sekolah lebih penting",
      "karena saya menyukai idola itu",
    ],
    refleksi: [
      "Apa tujuan sebuah iklan?",
      "Bagaimana cara memilih barang berdasarkan fungsi?",
      "Apa yang akan kamu lakukan saat melihat promosi berikutnya?",
    ],
  },
];

export const TAHAP = [
  { emoji: "🔎", nama: "Identify", label: "Apa masalahnya?" },
  { emoji: "💡", nama: "Question", label: "Apa yang ingin kita ketahui?" },
  { emoji: "📊", nama: "Investigate", label: "Data apa yang kita punya?" },
  { emoji: "🧮", nama: "Calculate", label: "Apa hasil perhitungannya?" },
  { emoji: "🗣️", nama: "Argue", label: "Apa pendapatmu dan buktinya?" },
  { emoji: "⚖️", nama: "Decide", label: "Keputusan apa yang kamu pilih?" },
  { emoji: "🚀", nama: "Act", label: "Apa yang akan kamu lakukan?" },
  { emoji: "🌱", nama: "Reflect", label: "Apa yang kamu pelajari?" },
];

export const BAB = [
  { no: 1, emoji: "🌳", judul: "Uang Tidak Tumbuh di Pohon", inti: "Dari mana uang datang dan mengapa jumlahnya terbatas." },
  { no: 2, emoji: "⚖️", judul: "Kebutuhan atau Keinginan?", inti: "Melatih memisahkan yang harus dan yang ingin." },
  { no: 3, emoji: "🥇", judul: "Menentukan Prioritas", inti: "Mana yang didahulukan saat uang terbatas." },
  { no: 4, emoji: "👑", judul: "Jadi Bos Uang Sakumu", inti: "Membagi uang saku dengan rencana sederhana." },
  { no: 5, emoji: "🎯", judul: "Menabung untuk Sebuah Tujuan", inti: "Target, waktu, dan jumlah tabungan." },
  { no: 6, emoji: "📒", judul: "Catat Uangmu, Kenali Kebiasaanmu", inti: "Mencatat agar tahu kebiasaan sendiri." },
  { no: 7, emoji: "🛒", judul: "Belanja Cerdas", inti: "Bandingkan harga, kualitas, dan kebutuhan." },
  { no: 8, emoji: "📱", judul: "Kenalan dengan Uang Digital", inti: "Uang yang tidak terlihat tetap harus dihitung." },
  { no: 9, emoji: "🛡️", judul: "Waspada Penipuan", inti: "Tanda penipuan dan cara melindungi diri." },
  { no: 10, emoji: "💝", judul: "Berbagi Itu Keren", inti: "Menyisihkan untuk orang lain." },
  { no: 11, emoji: "🌟", judul: "Tantangan 7 Hari Cerdas Keuangan", inti: "Kebiasaan baru selama satu minggu." },
];

export const TANTANGAN_7HARI = [
  "Catat satu penggunaan uang.",
  "Bedakan kebutuhan dan keinginan.",
  "Bandingkan dua harga.",
  "Sisihkan uang untuk tujuan.",
  "Temukan satu iklan dan analisis.",
  "Lakukan satu tindakan berbagi.",
  "Refleksikan kebiasaanmu.",
];
