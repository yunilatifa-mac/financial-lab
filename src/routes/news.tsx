import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  ExternalLink,
  HeartHandshake,
  Lightbulb,
  Newspaper,
  Play,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import heroNews from "@/assets/news-hero.jpg";
import newsSafety from "@/assets/news-safety.jpg";
import newsPlanning from "@/assets/news-planning.jpg";
import newsDecisions from "@/assets/news-decisions.jpg";
import { AppShell, Footer } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { setLms, tambahXp, useLms } from "@/lib/lms-store";

type Category = "Semua" | "Literasi Keuangan" | "Keamanan Finansial" | "Uang Digital" | "Numerasi" | "Belanja Cerdas" | "Berbagi" | "Inspirasi";

type NewsItem = {
  id: string;
  category: Exclude<Category, "Semua">;
  title: string;
  source: string;
  date: string;
  summary: string;
  focus: string;
  image: string;
  imageAlt: string;
  url: string;
  lessons: { icon: string; title: string; text: string }[];
  chapters: { slug: string; label: string }[];
};

const CATEGORIES: { label: Category; icon: string }[] = [
  { label: "Semua", icon: "✨" },
  { label: "Literasi Keuangan", icon: "💰" },
  { label: "Keamanan Finansial", icon: "🛡️" },
  { label: "Uang Digital", icon: "📱" },
  { label: "Numerasi", icon: "🧮" },
  { label: "Belanja Cerdas", icon: "🛒" },
  { label: "Berbagi", icon: "🤝" },
  { label: "Inspirasi", icon: "🌟" },
];

const NEWS: NewsItem[] = [
  {
    id: "risiko-pinjaman-online",
    category: "Keamanan Finansial",
    title: "Belajar dari Risiko Pinjaman Online",
    source: "Kompas.com",
    date: "17 September 2026",
    summary: "Sebuah kejadian di sekitar kita mengingatkan bahwa layanan keuangan perlu dipahami sebelum digunakan.",
    focus: "Berita ini dapat menjadi bahan belajar tentang pentingnya memahami risiko layanan keuangan dan mempertimbangkan keputusan keuangan dengan hati-hati.",
    image: newsSafety,
    imageAlt: "Ilustrasi perisai ramah anak yang melindungi dompet digital dan koin",
    url: "https://regional.kompas.com/read/2026/09/17/190454978/curi-hp-korban-kecelakaan-jukir-di-padang-ajukan-pinjol-jutaan-rupiah?utm_source=chatgpt.com",
    lessons: [
      { icon: "💡", title: "Pelajaran Finansial", text: "Layanan keuangan harus dipahami sebelum digunakan." },
      { icon: "🛡️", title: "Pelajaran Keamanan", text: "Jaga ponsel, akun, kata sandi, PIN, dan kode OTP." },
      { icon: "🎯", title: "Pelajaran Perencanaan", text: "Pikirkan kemampuan dan akibat sebelum membuat keputusan." },
    ],
    chapters: [
      { slug: "lampu-prioritas", label: "BAB 3 — Menentukan Prioritas" },
      { slug: "bos-uang-saku", label: "BAB 4 — Jadi Bos Uang Sakumu" },
    ],
  },
  {
    id: "bijak-masalah-keuangan",
    category: "Inspirasi",
    title: "Pentingnya Bijak Menghadapi Masalah Keuangan",
    source: "Kompas.com",
    date: "16 September 2026",
    summary: "Saat masalah terasa berat, bercerita kepada orang dewasa yang dipercaya adalah langkah yang berani dan tepat.",
    focus: "Masalah keuangan perlu dibicarakan dengan orang yang dipercaya. Anak-anak tidak perlu menghadapi masalah keuangan sendirian.",
    image: newsPlanning,
    imageAlt: "Ilustrasi celengan ramah anak, kalender rencana, koin, dan target",
    url: "https://surabaya.kompas.com/read/2026/09/16/160036178/pemuda-di-tulungagung-ditemukan-gantung-diri-sempat-bahas-pinjol-saat-video?utm_source=chatgpt.com",
    lessons: [
      { icon: "💡", title: "Pelajaran Finansial", text: "Masalah uang dapat dibicarakan dan dicari jalan keluarnya bersama." },
      { icon: "🫶", title: "Pelajaran Dukungan", text: "Minta bantuan guru, orang tua, atau orang dewasa yang dipercaya." },
      { icon: "🎯", title: "Pelajaran Perencanaan", text: "Rencana sederhana membantu kita merasa lebih siap." },
    ],
    chapters: [
      { slug: "catat-uangmu", label: "BAB 6 — Catat Uangmu" },
      { slug: "belanja-cerdas", label: "BAB 7 — Belanja Cerdas" },
    ],
  },
  {
    id: "risiko-utang",
    category: "Literasi Keuangan",
    title: "Belajar Memahami Risiko Utang",
    source: "Kompas.com",
    date: "26 Agustus 2026",
    summary: "Keputusan memakai uang dapat membawa akibat. Karena itu, rencana dan pertimbangan sangat penting.",
    focus: "Kita perlu memahami bahwa keputusan keuangan memiliki konsekuensi. Belajar merencanakan uang sejak dini dapat membantu kita membangun kebiasaan keuangan yang lebih baik.",
    image: newsDecisions,
    imageAlt: "Ilustrasi timbangan kebutuhan dan keinginan dengan kalkulator dan koin",
    url: "https://denpasar.kompas.com/read/2026/08/26/200649778/sempat-gelisah-dikejar-pinjol-pegawai-minimarket-di-badung-ditemukan-tewas?utm_source=chatgpt.com",
    lessons: [
      { icon: "💡", title: "Pelajaran Finansial", text: "Uang perlu direncanakan dengan baik." },
      { icon: "🛡️", title: "Pelajaran Keamanan", text: "Jangan memberikan informasi keuangan pribadi kepada orang lain." },
      { icon: "🎯", title: "Pelajaran Perencanaan", text: "Pertimbangkan kebutuhan, kemampuan, dan akibatnya." },
    ],
    chapters: [
      { slug: "uang-digital", label: "BAB 8 — Kenalan dengan Uang Digital" },
      { slug: "waspada-penipuan", label: "BAB 9 — Waspada Penipuan" },
    ],
  },
];

export const Route = createFileRoute("/news")({
  head: () => ({
    meta: [
      { title: "Berita & Belajar — Cerdas Finansial Sejak Dini" },
      { name: "description", content: "Berita aman untuk siswa kelas VI, aktivitas numerasi, refleksi, dan pelajaran finansial dari kehidupan nyata." },
      { property: "og:title", content: "Berita & Belajar — Cerdas Finansial Sejak Dini" },
      { property: "og:description", content: "Berita hari ini, pelajaran untuk masa depan: baca, pahami, belajar, dan refleksi." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://labfinansial.lovable.app/news" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://labfinansial.lovable.app/news" }],
  }),
  component: NewsPage,
});

function NewsPage() {
  const lms = useLms();
  const progress = lms.newsProgress ?? { readIds: [], learnedIds: [], relatedOpenedIds: [], numeracyDone: false, reflections: [] };
  const [category, setCategory] = useState<Category>("Semua");
  const [openLesson, setOpenLesson] = useState<string | null>(null);
  const [thought, setThought] = useState<number | null>(null);
  const [numeracy, setNumeracy] = useState<number | null>(null);
  const [reflection, setReflection] = useState({ baru: "", alasan: "", kebiasaan: "" });
  const filtered = category === "Semua" ? NEWS : NEWS.filter((item) => item.category === category);
  const completed = progress.readIds.length + progress.learnedIds.length + progress.relatedOpenedIds.length + (progress.numeracyDone ? 1 : 0) + Math.min(progress.reflections.length, 1);
  const totalActivities = 11;

  const rewardOnce = (key: "readIds" | "learnedIds" | "relatedOpenedIds", id: string, xp: number) => {
    if (progress[key].includes(id)) return;
    setLms({ newsProgress: { ...progress, [key]: [...progress[key], id] } });
    tambahXp(xp);
  };

  const saveReflection = () => {
    if (!reflection.baru.trim() || !reflection.alasan.trim() || !reflection.kebiasaan.trim()) {
      toast.error("Lengkapi tiga jawaban refleksimu, ya.");
      return;
    }
    if (!lms.masuk) {
      toast.info("Masuk sebagai siswa agar refleksimu tersimpan ke progres.");
      return;
    }
    const firstReflection = progress.reflections.length === 0;
    setLms({ newsProgress: { ...progress, reflections: [{ ...reflection, tanggal: new Date().toISOString() }, ...progress.reflections] } });
    if (firstReflection) tambahXp(5);
    setReflection({ baru: "", alasan: "", kebiasaan: "" });
    toast.success("Refleksimu tersimpan. Cara berpikirmu semakin kuat!");
  };

  const answerNumeracy = (index: number) => {
    setNumeracy(index);
    if (index !== 1 || progress.numeracyDone) return;
    setLms({ newsProgress: { ...progress, numeracyDone: true } });
    tambahXp(10);
  };

  return (
    <div className="min-h-screen bg-gradient-hero">
      <AppShell>
        <section className="overflow-hidden rounded-lg border bg-card shadow-pop">
          <div className="grid items-center gap-7 p-5 sm:p-8 lg:grid-cols-[minmax(0,.9fr)_minmax(420px,1.1fr)]">
            <div className="animate-gentle-rise">
              <p className="font-display text-sm font-extrabold text-primary">📰 BERITA &amp; BELAJAR</p>
              <h1 className="mt-2 text-3xl leading-tight sm:text-4xl">Berita hari ini, pelajaran untuk masa depan.</h1>
              <p className="mt-4 text-lg font-bold">💡 “Berita bukan hanya untuk dibaca, tetapi untuk dipelajari.”</p>
              <p className="mt-2 text-muted-foreground">Temukan cerita nyata yang membantu kita belajar mengelola uang dengan lebih bijak.</p>
              <div className="mt-5 grid grid-cols-4 gap-2 text-center text-xs font-extrabold">
                {[["📰", "BACA"], ["🧠", "PAHAMI"], ["💡", "BELAJAR"], ["💭", "REFLEKSI"]].map(([icon, label], index) => (
                  <div key={label} className="rounded-md bg-sky-soft px-2 py-3"><span className="block text-xl">{icon}</span>{label}{index < 3 && <span className="ml-1 hidden sm:inline">→</span>}</div>
                ))}
              </div>
            </div>
            <img src={heroNews} alt="Siswa membaca berita bersama maskot celengan, koin, lampu ide, dan perisai keamanan" width={1536} height={1024} className="aspect-[3/2] w-full rounded-lg object-cover" />
          </div>
        </section>

        <section className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div>
            <p className="text-xs font-extrabold text-muted-foreground">PILIH KATEGORI</p>
            <div className="mt-2 flex gap-2 overflow-x-auto pb-2" aria-label="Filter kategori berita">
              {CATEGORIES.map((item) => <Button key={item.label} variant={category === item.label ? "default" : "outline"} size="sm" className="shrink-0" onClick={() => setCategory(item.label)}>{item.icon} {item.label}</Button>)}
            </div>
          </div>
          <aside className="rounded-lg border bg-card p-4">
            <div className="flex items-center justify-between gap-2"><p className="font-display text-sm font-extrabold">⭐ News Explorer Level 1</p><span className="text-xs font-bold">{completed}/{totalActivities}</span></div>
            <Progress value={(completed / totalActivities) * 100} className="mt-3" />
            <p className="mt-2 text-xs text-muted-foreground">Belajar dari berita membuka langkah baru, bukan membandingkan jumlah uang.</p>
          </aside>
        </section>

        <section className="mt-10">
          <p className="font-display text-sm font-extrabold text-primary">🌟 NEWS OF THE WEEK</p>
          <div className="mt-3 grid overflow-hidden rounded-lg border bg-card md:grid-cols-[minmax(280px,.8fr)_minmax(0,1.2fr)]">
            <img src={NEWS[0].image} alt={NEWS[0].imageAlt} width={1024} height={768} className="h-full min-h-64 w-full object-cover" loading="lazy" />
            <div className="p-6 sm:p-8">
              <span className="rounded-md bg-mint-soft px-3 py-1 text-xs font-extrabold text-secondary-foreground">🛡️ {NEWS[0].category}</span>
              <h2 className="mt-4 text-2xl">{NEWS[0].title}</h2>
              <p className="mt-2 text-sm font-bold">{NEWS[0].source} • {NEWS[0].date}</p>
              <p className="mt-3 text-muted-foreground">{NEWS[0].summary}</p>
              <div className="mt-4 rounded-md bg-sunny-soft p-4"><p className="font-bold">💡 Pelajaran minggu ini</p><p className="mt-1 text-sm">{NEWS[0].focus}</p></div>
              <p className="mt-4 text-sm font-bold">Menurutmu, mengapa kita perlu berhenti dan berpikir sebelum memakai layanan keuangan?</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button asChild onClick={() => rewardOnce("readIds", NEWS[0].id, 5)}><a href={NEWS[0].url} target="_blank" rel="noreferrer"><ExternalLink /> Baca Sumber</a></Button>
                <Button variant="secondary" onClick={() => { setOpenLesson(openLesson === NEWS[0].id ? null : NEWS[0].id); rewardOnce("learnedIds", NEWS[0].id, 0); }}><Lightbulb /> Pelajari</Button>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-12">
          <div className="flex items-end justify-between gap-3"><div><p className="font-display text-sm font-extrabold text-primary">🔥 BERITA TERKINI</p><h2 className="mt-1 text-2xl">Yuk, belajar dari kejadian di sekitar kita!</h2></div><span className="hidden text-sm font-bold text-muted-foreground sm:block">{filtered.length} berita aman usia</span></div>
          <div className="mt-5 grid gap-5 lg:grid-cols-3">
            {filtered.map((item) => (
              <article key={item.id} className="flex overflow-hidden rounded-lg border bg-card shadow-soft lg:flex-col">
                <img src={item.image} alt={item.imageAlt} width={1024} height={768} className="hidden aspect-[4/3] w-full object-cover sm:block sm:w-44 lg:w-full" loading="lazy" />
                <div className="flex min-w-0 flex-1 flex-col p-5">
                  <span className="w-fit rounded-md bg-sky-soft px-2 py-1 text-xs font-extrabold">{item.category}</span>
                  <h3 className="mt-3 text-lg">{item.title}</h3>
                  <p className="mt-1 text-xs font-bold text-muted-foreground">{item.source} • {item.date}</p>
                  <p className="mt-3 text-sm text-muted-foreground">{item.summary}</p>
                  <div className="mt-auto flex flex-col gap-2 pt-5">
                    <Button asChild variant="outline" onClick={() => rewardOnce("readIds", item.id, 5)}><a href={item.url} target="_blank" rel="noreferrer"><ExternalLink /> Baca Sumber</a></Button>
                    <Button variant="secondary" onClick={() => { setOpenLesson(openLesson === item.id ? null : item.id); rewardOnce("learnedIds", item.id, 0); }}><Lightbulb /> Apa yang Bisa Dipelajari?</Button>
                  </div>
                </div>
                {openLesson === item.id && <LessonPanel item={item} onRelated={(slug) => rewardOnce("relatedOpenedIds", `${item.id}-${slug}`, 5)} />}
              </article>
            ))}
          </div>
          {filtered.length === 0 && <div className="mt-5 rounded-lg border bg-card p-8 text-center"><Newspaper className="mx-auto h-8 w-8 text-primary"/><p className="mt-3 font-bold">Kategori ini akan segera diisi berita aman berikutnya.</p></div>}
        </section>

        <aside className="mt-10 grid items-center gap-5 rounded-lg border bg-sunny-soft p-5 sm:grid-cols-[110px_minmax(0,1fr)] sm:p-7">
          <img src={newsPlanning} alt="Celengan dan koin untuk belajar menabung" width={1024} height={768} className="aspect-square w-28 rounded-md object-cover" loading="lazy" />
          <div><p className="font-display text-sm font-extrabold text-accent-foreground">💡 TAHUKAH KAMU?</p><p className="mt-2 text-lg font-bold">Menabung bukan hanya menyimpan uang.</p><p className="mt-1 text-muted-foreground">Menabung berarti belajar memiliki tujuan dan mengatur penggunaan uang.</p></div>
        </aside>

        <section className="mt-12 grid gap-5 lg:grid-cols-2">
          <div className="overflow-hidden rounded-lg border bg-card">
            <div className="aspect-video bg-muted">
              <iframe className="h-full w-full" src="https://www.youtube-nocookie.com/embed/e537Hcw636I" title="Pentingnya Literasi Keuangan" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
            </div>
            <div className="p-5"><p className="font-display text-sm font-extrabold text-primary">🎥 TONTON &amp; BELAJAR</p><h2 className="mt-1 text-2xl">Pentingnya Literasi Keuangan</h2><p className="mt-2 text-muted-foreground">Setelah menonton, coba ceritakan satu hal baru yang kamu pelajari.</p><Button asChild variant="outline" className="mt-4"><a href="https://www.youtube.com/watch?v=e537Hcw636I&utm_source=chatgpt.com" target="_blank" rel="noreferrer"><Play /> Tonton di YouTube</a></Button></div>
          </div>

          <div className="rounded-lg border bg-card p-5 sm:p-6">
            <p className="font-display text-sm font-extrabold text-primary">🤔 COBA PIKIRKAN</p>
            <h2 className="mt-1 text-xl">Sebelum menggunakan uang, apa yang sebaiknya kita lakukan?</h2>
            <div className="mt-4 grid gap-2">{[
              "🔴 Menggunakan semua uang untuk membeli keinginan",
              "🟡 Memikirkan kebutuhan dan prioritas terlebih dahulu",
              "🟢 Mengikuti apa yang dilakukan teman",
            ].map((option, index) => <Button key={option} variant={thought === index ? "default" : "outline"} className="h-auto min-h-11 justify-start whitespace-normal py-3 text-left" onClick={() => setThought(index)}>{option}</Button>)}</div>
            {thought !== null && <p className={`mt-4 rounded-md p-3 text-sm font-bold ${thought === 1 ? "bg-mint-soft" : "bg-peach-soft"}`}>{thought === 1 ? "🎉 Hebat! Memikirkan kebutuhan dan prioritas membantu kita memilih dengan bijak." : "💡 Coba pikirkan lagi. Keputusan yang baik dimulai dengan kebutuhan dan prioritas."}</p>}
          </div>
        </section>

        <section className="mt-5 grid gap-5 lg:grid-cols-[.8fr_1.2fr]">
          <div className="rounded-lg border bg-card p-5 sm:p-6">
            <p className="font-display text-sm font-extrabold text-primary">🧮 MINI NUMERASI</p>
            <h2 className="mt-1 text-xl">Hitung untuk Membuat Keputusan</h2>
            <p className="mt-3 font-bold">Jika kamu mempunyai Rp20.000 dan menabung Rp5.000, berapa uang yang masih dapat kamu gunakan?</p>
            <div className="mt-4 grid grid-cols-2 gap-2">{["Rp10.000", "Rp15.000", "Rp20.000", "Rp25.000"].map((option, index) => <Button key={option} variant={numeracy === index ? "default" : "outline"} onClick={() => answerNumeracy(index)}>{String.fromCharCode(65 + index)}. {option}</Button>)}</div>
            {numeracy !== null && <p className={`mt-4 rounded-md p-3 text-sm font-bold ${numeracy === 1 ? "bg-mint-soft" : "bg-peach-soft"}`}>{numeracy === 1 ? "🧮 Hebat! Kamu menggunakan matematika untuk membantu mengatur uang. +10 XP" : "💡 Coba lagi! Hitung Rp20.000 dikurangi Rp5.000."}</p>}
          </div>

          <div className="rounded-lg border bg-card p-5 sm:p-6">
            <p className="font-display text-sm font-extrabold text-primary">💭 REFLEKSIKU</p>
            <h2 className="mt-1 text-xl">Apa yang berubah dalam cara berpikirmu?</h2>
            <div className="mt-4 grid gap-3">
              <ReflectionField label="1. Apa hal baru yang kamu pelajari?" value={reflection.baru} onChange={(value) => setReflection({ ...reflection, baru: value })} />
              <ReflectionField label="2. Mengapa kita perlu belajar mengatur uang sejak kecil?" value={reflection.alasan} onChange={(value) => setReflection({ ...reflection, alasan: value })} />
              <ReflectionField label="3. Kebiasaan keuangan baik apa yang ingin kamu lakukan?" value={reflection.kebiasaan} onChange={(value) => setReflection({ ...reflection, kebiasaan: value })} />
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3"><Button onClick={saveReflection}><CheckCircle2 /> Simpan Refleksi</Button>{!lms.masuk && <Link to="/masuk" className="text-sm font-bold text-primary">Masuk siswa agar tersimpan →</Link>}</div>
          </div>
        </section>

        <aside className="mt-8 rounded-lg border border-destructive/30 bg-peach-soft p-5">
          <div className="flex gap-3"><ShieldAlert className="h-6 w-6 shrink-0 text-destructive" /><div><p className="font-display font-extrabold">Perhatian</p><p className="mt-1 text-sm">Sumber berita dapat memuat topik untuk pembaca dewasa. Pada LMS ini, kita mengambil pelajaran literasi keuangan tanpa menampilkan bagian yang tidak sesuai untuk siswa.</p><p className="mt-3 text-sm font-bold">🫶 Jika sebuah berita membuatmu tidak nyaman, kamu boleh melewatinya dan berbicara dengan guru atau orang dewasa yang kamu percaya.</p></div></div>
        </aside>

        <section className="py-14 text-center">
          <Sparkles className="mx-auto h-8 w-8 text-accent-foreground" />
          <h2 className="mx-auto mt-3 max-w-3xl text-2xl">“Berita membantu kita melihat dunia. Literasi keuangan membantu kita membuat keputusan dengan bijak.”</h2>
          <div className="mx-auto mt-6 grid max-w-2xl grid-cols-2 gap-2 sm:grid-cols-4">{[["📰", "BACA"], ["🧠", "PAHAMI"], ["💰", "KELOLA"], ["🎯", "WUJUDKAN MIMPI"]].map(([icon, label]) => <div key={label} className="rounded-md bg-card p-3 font-display text-sm font-extrabold shadow-soft"><span className="mr-1">{icon}</span>{label}</div>)}</div>
        </section>
      </AppShell>
      <Footer />
    </div>
  );
}

function LessonPanel({ item, onRelated }: { item: NewsItem; onRelated: (slug: string) => void }) {
  return <div className="border-t bg-muted/50 p-5 lg:border-t">
    <p className="font-display text-sm font-extrabold text-primary">🧠 APA YANG BISA KITA PELAJARI?</p>
    <div className="mt-3 grid gap-2">{item.lessons.map((lesson) => <div key={lesson.title} className="rounded-md bg-card p-3"><p className="text-sm font-bold">{lesson.icon} {lesson.title}</p><p className="mt-1 text-xs text-muted-foreground">{lesson.text}</p></div>)}</div>
    <div className="mt-4"><p className="text-xs font-extrabold">📚 TERKAIT MATERI</p><div className="mt-2 grid gap-2">{item.chapters.map((chapter) => <Button key={chapter.slug} asChild variant="outline" className="h-auto justify-start whitespace-normal py-2 text-left" onClick={() => onRelated(chapter.slug)}><Link to="/materi/$slug" params={{ slug: chapter.slug }}><BookOpen /> {chapter.label}</Link></Button>)}</div></div>
    <div className="mt-4 rounded-md bg-sunny-soft p-3"><p className="text-xs font-extrabold">FOKUS BELAJAR</p><p className="mt-1 text-sm">{item.focus}</p></div>
  </div>;
}

function ReflectionField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label className="grid gap-1 text-sm font-bold">{label}<textarea value={value} onChange={(event) => onChange(event.target.value.slice(0, 400))} maxLength={400} className="min-h-20 rounded-md border bg-background p-3 font-normal" placeholder="Tuliskan jawabanmu..." /></label>;
}