export type QuizKind = "literacy" | "numeracy" | "integration";
export type QuizSkill = "priority" | "calculation" | "saving" | "data" | "security" | "planning";
export type QuizQuestion = {
  id: string;
  level: 1 | 2 | 3;
  kind: QuizKind;
  skill: QuizSkill;
  prompt: string;
  options: string[];
  correct: number;
  explanation: string;
  context?: { label: string; value: string }[];
};

const q = (level: 1 | 2 | 3, rows: Omit<QuizQuestion, "level">[]): QuizQuestion[] => rows.map((row) => ({ ...row, level }));

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  ...q(1, [
    { id:"l1q1",kind:"literacy",skill:"priority",prompt:"Pensil Rara habis, tetapi ia juga ingin gantungan kunci baru. Mana yang perlu didahulukan?",options:["Gantungan kunci","Pensil","Keduanya harus dibeli","Tidak perlu memilih"],correct:1,explanation:"Pensil dibutuhkan untuk belajar, jadi termasuk kebutuhan yang diprioritaskan." },
    { id:"l1q2",kind:"literacy",skill:"saving",prompt:"Apa langkah terbaik saat menerima uang saku?",options:["Habiskan hari itu juga","Sisihkan tabungan lebih dulu","Pinjam uang teman","Beli karena sedang tren"],correct:1,explanation:"Menyisihkan tabungan sejak awal membantu tujuanmu tercapai." },
    { id:"l1q3",kind:"literacy",skill:"security",prompt:"Pesan hadiah meminta kode OTP. Apa yang harus kamu lakukan?",options:["Kirim agar cepat","Klik semua tautan","Jangan kirim dan tanya orang dewasa","Teruskan ke teman"],correct:2,explanation:"STOP — JANGAN KLIK — TANYA ORANG DEWASA. OTP harus dirahasiakan." },
    { id:"l1q4",kind:"literacy",skill:"priority",prompt:"Manakah yang termasuk keinginan?",options:["Buku untuk tugas","Obat saat sakit","Mainan yang sedang tren","Air minum"],correct:2,explanation:"Mainan tren menyenangkan, tetapi bukan kebutuhan utama." },
    { id:"l1q5",kind:"numeracy",skill:"calculation",prompt:"Rani punya Rp10.000 dan membeli pensil Rp3.000. Berapa sisanya?",options:["Rp5.000","Rp6.000","Rp7.000","Rp8.000"],correct:2,explanation:"Rp10.000 − Rp3.000 = Rp7.000." },
    { id:"l1q6",kind:"numeracy",skill:"calculation",prompt:"Harga buku Rp5.000 dan penghapus Rp2.000. Berapa totalnya?",options:["Rp3.000","Rp6.000","Rp7.000","Rp8.000"],correct:2,explanation:"Rp5.000 + Rp2.000 = Rp7.000." },
    { id:"l1q7",kind:"numeracy",skill:"calculation",prompt:"Buku A Rp8.000 dan Buku B Rp10.000. Berapa selisih harganya?",options:["Rp1.000","Rp2.000","Rp3.000","Rp18.000"],correct:1,explanation:"Rp10.000 − Rp8.000 = Rp2.000." },
    { id:"l1q8",kind:"numeracy",skill:"saving",prompt:"Target tabungan Rp20.000. Tabunganmu Rp12.000. Berapa kekurangannya?",options:["Rp6.000","Rp8.000","Rp10.000","Rp32.000"],correct:1,explanation:"Rp20.000 − Rp12.000 = Rp8.000." },
    { id:"l1q9",kind:"integration",skill:"priority",prompt:"Uangmu Rp15.000. Kamu perlu buku Rp9.000 dan ingin stiker Rp8.000. Pilihan bijak dan sisanya?",options:["Beli stiker, sisa Rp7.000","Beli buku, sisa Rp6.000","Beli keduanya, sisa Rp2.000","Tidak membeli buku"],correct:1,explanation:"Buku adalah kebutuhan. Rp15.000 − Rp9.000 = Rp6.000." },
    { id:"l1q10",kind:"integration",skill:"planning",prompt:"Dari Rp20.000, Edo menabung Rp5.000 dan membeli makan Rp8.000. Berapa sisa yang dapat direncanakan?",options:["Rp7.000","Rp8.000","Rp12.000","Rp13.000"],correct:0,explanation:"Rp20.000 − Rp5.000 − Rp8.000 = Rp7.000." },
  ]),
  ...q(2, [
    { id:"l2q1",kind:"literacy",skill:"priority",prompt:"Dalam Lampu Prioritas, buku tugas yang harus dibawa besok masuk warna apa?",options:["Merah—tunda","Kuning—pikirkan","Hijau—prioritaskan","Semua warna"],correct:2,explanation:"Kebutuhan belajar yang mendesak masuk hijau." },
    { id:"l2q2",kind:"literacy",skill:"planning",prompt:"Apa fungsi 3 Toples?",options:["Menyembunyikan uang","Membagi uang untuk belanja, tabungan, dan berbagi","Menghabiskan uang lebih cepat","Menghitung hadiah"],correct:1,explanation:"3 Toples membantu uang memiliki tujuan yang jelas." },
    { id:"l2q3",kind:"literacy",skill:"saving",prompt:"Mengapa tujuan tabungan perlu ditulis?",options:["Agar terlihat mahal","Agar mudah dipamerkan","Agar tahu target dan tetap termotivasi","Agar uang cepat habis"],correct:2,explanation:"Tujuan yang jelas membantu kita menjaga kebiasaan menabung." },
    { id:"l2q4",kind:"numeracy",skill:"calculation",prompt:"Bima punya Rp25.000. Ia membeli makan Rp8.000 dan alat tulis Rp3.000. Berapa sisanya?",options:["Rp9.000","Rp12.000","Rp14.000","Rp20.000"],correct:2,explanation:"Rp25.000 − Rp8.000 − Rp3.000 = Rp14.000." },
    { id:"l2q5",kind:"numeracy",skill:"saving",prompt:"Nina menabung Rp4.000 setiap minggu selama 5 minggu. Berapa tabungannya?",options:["Rp9.000","Rp16.000","Rp20.000","Rp25.000"],correct:2,explanation:"Rp4.000 × 5 = Rp20.000." },
    { id:"l2q6",kind:"numeracy",skill:"data",prompt:"Catatan: Senin menabung Rp4.000, Selasa Rp3.000, Rabu Rp5.000. Berapa total tabungan?",options:["Rp8.000","Rp10.000","Rp12.000","Rp15.000"],correct:2,explanation:"Rp4.000 + Rp3.000 + Rp5.000 = Rp12.000.",context:[{label:"Senin",value:"Rp4.000"},{label:"Selasa",value:"Rp3.000"},{label:"Rabu",value:"Rp5.000"}] },
    { id:"l2q7",kind:"integration",skill:"planning",prompt:"Lina punya Rp30.000. Rp15.000 untuk kebutuhan dan Rp10.000 untuk tabungan. Berapa untuk berbagi?",options:["Rp5.000","Rp10.000","Rp15.000","Rp25.000"],correct:0,explanation:"Rp30.000 − Rp15.000 − Rp10.000 = Rp5.000." },
    { id:"l2q8",kind:"integration",skill:"saving",prompt:"Target bola Rp50.000. Tabungan Rp20.000. Jika menabung Rp5.000 per minggu, perlu berapa minggu lagi?",options:["5 minggu","6 minggu","7 minggu","10 minggu"],correct:1,explanation:"Kekurangan Rp30.000. Rp30.000 ÷ Rp5.000 = 6 minggu." },
    { id:"l2q9",kind:"integration",skill:"priority",prompt:"Dito punya Rp20.000. Buku tugas Rp8.000 dan makan Rp5.000. Jika keduanya diprioritaskan, berapa sisa uang?",options:["Rp5.000","Rp7.000","Rp8.000","Rp13.000"],correct:1,explanation:"Rp20.000 − Rp8.000 − Rp5.000 = Rp7.000." },
    { id:"l2q10",kind:"integration",skill:"calculation",prompt:"Toko A menjual pensil Rp3.000, Toko B Rp2.000. Jika membeli 3 pensil di Toko B, berapa hemat dibanding Toko A?",options:["Rp1.000","Rp2.000","Rp3.000","Rp6.000"],correct:2,explanation:"Selisih Rp1.000 per pensil. Untuk 3 pensil, hemat Rp3.000." },
  ]),
  ...q(3, [
    { id:"l3q1",kind:"literacy",skill:"priority",prompt:"Iklan berkata “wajib punya hari ini”. Apa keputusan paling bijak?",options:["Langsung membeli","Pinjam uang","Tunggu, cek kebutuhan dan bandingkan harga","Berikan data pribadi"],correct:2,explanation:"Aturan tunggu membantu kita lepas dari tekanan FOMO." },
    { id:"l3q2",kind:"literacy",skill:"security",prompt:"Mana informasi yang aman dibagikan kepada penjual tepercaya saat didampingi orang dewasa?",options:["Kode OTP","PIN dompet digital","Kata sandi","Pilihan warna barang"],correct:3,explanation:"PIN, kata sandi, dan OTP tidak boleh dibagikan. Pilihan warna bukan data rahasia." },
    { id:"l3q3",kind:"numeracy",skill:"saving",prompt:"Target buku Rp40.000, tabungan Rp16.000, dan tabungan harian Rp4.000. Berapa hari lagi?",options:["4 hari","5 hari","6 hari","10 hari"],correct:2,explanation:"Kekurangan Rp24.000. Rp24.000 ÷ Rp4.000 = 6 hari." },
    { id:"l3q4",kind:"numeracy",skill:"calculation",prompt:"Tas Rp50.000 mendapat diskon 20%. Berapa harga setelah diskon?",options:["Rp10.000","Rp30.000","Rp40.000","Rp48.000"],correct:2,explanation:"Diskon 20% × Rp50.000 = Rp10.000. Harga akhir Rp40.000." },
    { id:"l3q5",kind:"numeracy",skill:"data",prompt:"Tabungan Senin Rp4.000, Selasa Rp3.000, Rabu Rp5.000. Berapa bagian tabungan Rabu dari total?",options:["1/4","1/3","5/12","1/2"],correct:2,explanation:"Total Rp12.000. Bagian Rabu Rp5.000, yaitu 5/12." },
    { id:"l3q6",kind:"integration",skill:"planning",prompt:"Uang Rp100.000 dibagi: kebutuhan Rp45.000, tabungan Rp30.000, berbagi Rp10.000. Berapa untuk keinginan?",options:["Rp10.000","Rp15.000","Rp20.000","Rp25.000"],correct:1,explanation:"Rp100.000 − Rp45.000 − Rp30.000 − Rp10.000 = Rp15.000." },
    { id:"l3q7",kind:"integration",skill:"priority",prompt:"Sari punya Rp60.000. Buku wajib Rp25.000, makan Rp10.000, mainan Rp30.000. Keputusan yang menjaga kebutuhan dan menyisakan uang adalah...",options:["Beli mainan, sisa Rp30.000","Beli buku dan makan, sisa Rp25.000","Beli semuanya","Beli mainan dan makan"],correct:1,explanation:"Buku dan makan adalah kebutuhan. Sisanya Rp60.000 − Rp35.000 = Rp25.000." },
    { id:"l3q8",kind:"integration",skill:"saving",prompt:"Target sepeda Rp90.000. Tabungan Rp30.000. Raka menabung Rp10.000 per minggu, tetapi minggu ketiga memakai Rp5.000. Setelah 4 minggu, berapa kekurangannya?",options:["Rp15.000","Rp20.000","Rp25.000","Rp35.000"],correct:2,explanation:"Tabungan akhir Rp30.000 + Rp40.000 − Rp5.000 = Rp65.000. Kekurangan Rp25.000." },
    { id:"l3q9",kind:"integration",skill:"data",prompt:"Jurnal menunjukkan pemasukan Rp50.000, kebutuhan Rp22.000, keinginan Rp18.000, tabungan Rp10.000. Apa evaluasi terbaik?",options:["Catatan tidak seimbang","Semua uang sudah direncanakan, tetapi keinginan dapat dikurangi untuk menambah tabungan","Tabungan harus nol","Belanja harus ditambah"],correct:1,explanation:"Total alokasi tepat Rp50.000. Mengurangi keinginan dapat memperkuat tujuan tabungan." },
    { id:"l3q10",kind:"integration",skill:"calculation",prompt:"Toko A: 2 buku @Rp12.000. Toko B: 2 buku total Rp26.000 dengan hadiah stiker. Jika buku dibutuhkan, pilihan hemat adalah...",options:["Toko A, hemat Rp2.000","Toko B, hemat Rp2.000","Sama saja","Beli keduanya"],correct:0,explanation:"Toko A total Rp24.000, jadi lebih hemat Rp2.000. Hadiah tidak membuat harga lebih murah." },
  ]),
];

export const LEVEL_INFO = [
  { level: 1 as const, emoji: "🪙", title: "Kenal Uangku", action: "Kenali → Hitung → Pilih" },
  { level: 2 as const, emoji: "🐷", title: "Jago Atur Uang", action: "Pahami → Hitung → Bandingkan → Tentukan" },
  { level: 3 as const, emoji: "🏆", title: "Master Uang Saku", action: "Analisis → Hitung → Evaluasi → Ambil Keputusan" },
];

export function questionsFor(level: number) { return QUIZ_QUESTIONS.filter((item) => item.level === level); }
