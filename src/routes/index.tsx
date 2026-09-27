import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, GraduationCap, Home, Newspaper, Target, UserPlus } from "lucide-react";
import hero from "@/assets/hero-finansial.jpg";
import maskot from "@/assets/maskot-koin.png";
import ownerPhoto from "@/assets/yuni-latifa.jpg.asset.json";
import ownerProfile from "@/assets/yuni-latifa-profile.png.asset.json";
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
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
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

const MENU_UTAMA = [
  { to: "/", label: "Beranda", icon: Home },
  { to: "/news", label: "NEWS", icon: Newspaper },
  { to: "/materi", label: "Materi", icon: BookOpen },
  { to: "/misi", label: "Misi Finansial", icon: Target },
  { to: "/masuk", label: "Registrasi", icon: UserPlus },
  { to: "/admin/login", label: "Area Guru", icon: GraduationCap },
] as const;

function Landing() {
  return (
    <div className="min-h-screen bg-gradient-hero">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
          <Link to="/" className="flex min-w-0 items-center gap-2.5" aria-label="FINANCIAL LAB — LENTERA, kembali ke beranda">
            <img
              src={ownerProfile.url}
              alt="Yuni Latifa"
              width={38}
              height={38}
              className="h-9 w-9 shrink-0 rounded-full object-cover ring-2 ring-primary/30"
            />
            <span className="min-w-0">
              <span className="block truncate font-display text-sm font-extrabold sm:text-base">FINANCIAL LAB — LENTERA</span>
              <span className="hidden text-[11px] font-bold text-muted-foreground sm:block">Laboratorium Literasi &amp; Numerasi Finansial</span>
              <span className="hidden text-[10px] font-semibold text-primary sm:block">by YUNI LATIFA</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-2 md:flex" aria-label="Menu utama">
            {MENU_UTAMA.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                activeOptions={{ exact: to === "/" }}
                className="menu-pill nav-sky inline-flex items-center gap-2 px-3 py-2 text-sm font-bold text-muted-foreground"
                activeProps={{ className: "menu-raised-active text-primary-foreground" }}
              >
                <span className="nav-icon"><Icon aria-hidden="true" /></span>
                {label}
              </Link>
            ))}
          </nav>

          <span className="rounded-full bg-sunny-soft px-3 py-1.5 text-xs font-extrabold text-accent-foreground md:hidden">
            Kelas VI
          </span>
        </div>

        <nav className="grid grid-cols-6 gap-1 border-t border-border/60 px-1.5 pb-2 pt-2 md:hidden" aria-label="Menu utama ponsel">
          {MENU_UTAMA.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: to === "/" }}
              className="menu-pill nav-sky flex min-w-0 flex-col items-center gap-1 px-1 py-1.5 text-[10px] font-bold text-muted-foreground"
              activeProps={{ className: "menu-raised-active text-primary-foreground" }}
            >
              <span className="nav-icon"><Icon aria-hidden="true" /></span>
              <span className="truncate">{label}</span>
            </Link>
          ))}
        </nav>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 lg:grid-cols-2 lg:py-16">
        <div className="min-w-0 animate-gentle-rise">
          <span className="inline-block rounded-full bg-card px-4 py-1.5 text-xs font-extrabold shadow-soft">
            🌟 Financial Lab
          </span>
          <h1 className="mt-4 font-display text-3xl leading-tight sm:text-4xl lg:text-5xl">
            CERDAS FINANSIAL SEJAK DINI
          </h1>
          <p className="mt-2 font-display text-xl text-primary sm:text-2xl">Your Money. Your Choice. Your Future. 🚀💰</p>
          <p className="mt-3 text-lg font-bold">“Kenali uangmu. Atur dengan cerdas. Kejar mimpimu!”</p>
          <p className="mt-2 max-w-xl text-muted-foreground">
            FINANCIAL LAB mengajak siswa belajar literasi dan numerasi finansial melalui situasi nyata:
            mengolah informasi, menghitung, mempertimbangkan pilihan, dan mengambil keputusan dalam mengelola
            uang secara bijak.
          </p>
          <div className="mt-4 border-l-4 border-primary pl-4">
            <p className="font-display text-sm font-extrabold">SD NEGERI 1 AMBALRESMI</p>
            <p className="mt-0.5 text-sm font-semibold text-muted-foreground">Ambalresmi, Ambal, Kebumen</p>
          </div>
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
              <span key={i} className="coin-bob grid h-11 w-11 place-items-center rounded-2xl bg-card shadow-soft">
                {i}
              </span>
            ))}
          </div>
        </div>
        <div className="relative animate-gentle-rise [animation-delay:120ms]">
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
          <img src={maskot} alt="Maskot koin" width={120} height={120} className="mascot-float mx-auto h-28 w-28" loading="lazy" />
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

      <section className="mx-auto max-w-5xl px-4 pb-12" aria-labelledby="owner-title">
        <div className="owner-profile grid overflow-hidden rounded-3xl border bg-card sm:grid-cols-[220px_minmax(0,1fr)]">
          <div className="aspect-[4/5] overflow-hidden bg-blossom-soft sm:aspect-auto">
            <img src={ownerPhoto.url} alt="Yuni Latifa, pemilik FINANCIAL LAB — LENTERA" width={768} height={1024} className="h-full w-full object-cover object-top" loading="lazy" />
          </div>
          <div className="flex flex-col justify-center p-6 sm:p-8">
            <span className="w-fit rounded-full bg-sky-soft px-3 py-1 text-xs font-black text-primary">OWNER &amp; PENDIDIK</span>
            <h2 id="owner-title" className="mt-3 text-2xl sm:text-3xl">YUNI LATIFA</h2>
            <p className="mt-1 font-bold text-primary">Penggagas FINANCIAL LAB — LENTERA</p>
            <p className="mt-4 max-w-xl leading-relaxed text-muted-foreground">Mendampingi siswa belajar literasi dan numerasi finansial melalui pengalaman yang aman, menyenangkan, dan dekat dengan kehidupan sehari-hari.</p>
            <p className="mt-4 font-display text-sm font-extrabold">SD Negeri 1 Ambalresmi</p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
