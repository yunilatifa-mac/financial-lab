import { createFileRoute, Link } from "@tanstack/react-router";
import hero from "@/assets/hero-finansial.jpg";
import maskot from "@/assets/maskot-koin.png";
import { Footer } from "@/components/AppShell";
import { TAHAP } from "@/lib/misi-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Cerdas Finansial Sejak Dini — Uangku, Mimpiku, Masa Depanku" },
      {
        name: "description",
        content:
          "Laboratorium pengambilan keputusan finansial untuk siswa SD: kenali masalahnya, hitung datanya, pikirkan pilihannya, tentukan keputusanmu.",
      },
      { property: "og:title", content: "Cerdas Finansial Sejak Dini" },
      {
        property: "og:description",
        content: "Belajar mengatur uang saku, menabung untuk impian, dan mengambil keputusan finansial.",
      },
    ],
  }),
  component: Landing,
});

const TOMBOL = [
  { to: "/masuk", label: "🟢 Mulai Petualangan", kelas: "bg-gradient-mint text-secondary-foreground" },
  { to: "/rencana", label: "🔵 Rencana Keuanganku", kelas: "bg-gradient-sky text-primary-foreground" },
  { to: "/misi", label: "🟡 Misi Finansial", kelas: "bg-gradient-sunny text-accent-foreground" },
  { to: "/news", label: "📰 Berita & Belajar", kelas: "bg-card text-foreground" },
] as const;

const IKON = ["🐷", "🪙", "👛", "🧮", "🎯", "📈", "⭐", "🏅"];

function Landing() {
  return (
    <div className="min-h-screen bg-gradient-hero">
      <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 lg:grid-cols-2 lg:py-16">
        <div className="min-w-0">
          <span className="inline-block rounded-full bg-card px-4 py-1.5 text-xs font-extrabold shadow-soft">
            🌟 Financial Decision Learning Lab • Siswa SD Kelas VI
          </span>
          <h1 className="mt-4 font-display text-3xl leading-tight sm:text-4xl lg:text-5xl">
            CERDAS FINANSIAL SEJAK DINI
          </h1>
          <p className="mt-2 font-display text-xl text-primary sm:text-2xl">💰 UANGKU, MIMPIKU, MASA DEPANKU</p>
          <p className="mt-3 text-lg font-bold">“Kenali uangmu. Atur dengan cerdas. Kejar mimpimu!”</p>
          <p className="mt-3 max-w-xl text-muted-foreground">
            Yuk, belajar mengatur uang saku, membedakan kebutuhan dan keinginan, menghitung dengan cerdas,
            menabung untuk impian, berbelanja dengan bijak, menjaga keamanan uang, dan berani mengambil
            keputusan.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {TOMBOL.map((t) => (
              <Link
                key={t.to}
                to={t.to}
                className={`press rounded-2xl px-5 py-3 font-display font-extrabold shadow-pop ${t.kelas}`}
              >
                {t.label}
              </Link>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-2 text-2xl">
            {IKON.map((i) => (
              <span key={i} className="grid h-11 w-11 place-items-center rounded-2xl bg-card shadow-soft">
                {i}
              </span>
            ))}
          </div>
        </div>
        <div className="relative">
          <img
            src={hero}
            alt="Dua siswa SD dengan celengan dan kalkulator"
            width={1280}
            height={1024}
            className="w-full rounded-3xl shadow-pop"
          />
          <div className="surface-card absolute -bottom-5 left-4 right-4 p-3 text-center text-sm font-bold sm:left-10 sm:right-10">
            “Kenali masalahnya. Hitung datanya. Pikirkan pilihannya. Tentukan keputusanmu.”
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-center text-2xl">🧠 Laboratorium Pengambilan Keputusan Finansial</h2>
        <p className="mx-auto mt-2 max-w-2xl text-center text-muted-foreground">
          Bukan sekadar materi dan kuis. Di sini kamu menghadapi masalah nyata, membaca data, menghitung,
          berdiskusi, berargumentasi, memutuskan, lalu merefleksikan pilihanmu.
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TAHAP.map((t, i) => (
            <div key={t.nama} className="surface-card p-4">
              <div className="flex items-center gap-2">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sky-soft font-display font-black">
                  {i + 1}
                </span>
                <span className="text-2xl">{t.emoji}</span>
              </div>
              <h3 className="mt-2 text-base">{t.nama}</h3>
              <p className="text-sm text-muted-foreground">{t.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-12">
        <div className="surface-card grid items-center gap-5 p-6 sm:grid-cols-[auto_minmax(0,1fr)]">
          <img src={maskot} alt="Maskot koin" width={120} height={120} className="mx-auto h-28 w-28" loading="lazy" />
          <div className="min-w-0">
            <h2 className="text-xl">Pesan untuk Sahabat Cerdas</h2>
            <p className="mt-2 text-muted-foreground">
              “Tidak perlu memiliki banyak uang untuk belajar mengatur uang. Mulailah dari keputusan kecil
              hari ini.”
            </p>
            <p className="mt-3 rounded-2xl bg-peach-soft p-3 text-sm">
              Cerdas Finansial Sejak Dini mengubah LMS dari sekadar tempat belajar menjadi laboratorium
              pengambilan keputusan finansial.
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
