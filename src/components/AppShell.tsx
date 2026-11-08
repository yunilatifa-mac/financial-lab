import { Link, useNavigate } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { levelDari, rupiah, useLms, keluar } from "@/lib/lms-store";
import maskot from "@/assets/maskot-koin.png";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { BookOpen, Calculator, ChartPie, ClipboardCheck, FlaskConical, FolderHeart, GraduationCap, House, Music2, Newspaper, NotebookPen, ShieldCheck, Sparkles, Target, Trophy } from "lucide-react";

const NAV = [
  { to: "/", label: "Home", icon: House, accent: "nav-sky" },
  { to: "/news", label: "NEWS", icon: Newspaper, accent: "nav-blossom" },
  { to: "/materi", label: "Materi", icon: BookOpen, accent: "nav-sunny" },
  { to: "/misi", label: "Misi Finansial", icon: Target, accent: "nav-mint" },
  { to: "/dashboard", label: "Lab Saya", icon: FlaskConical, accent: "nav-sky" },
  { to: "/rekap", label: "Rekap Keuangan", icon: ChartPie, accent: "nav-blossom" },
  { to: "/evaluasi", label: "Kuis Berjenjang", icon: Trophy, accent: "nav-sunny" },
  { to: "/kalkulator", label: "Kalkulator", icon: Calculator, accent: "nav-sunny" },
  { to: "/rencana", label: "Rencanaku", icon: NotebookPen, accent: "nav-mint" },
  { to: "/portofolio", label: "Portofolioku", icon: FolderHeart, accent: "nav-blossom" },
  { to: "/admin/login", label: "Mode Guru", icon: GraduationCap, accent: "nav-mint" },
] as const;

const BOTTOM = [
  { to: "/", label: "Home", icon: House, accent: "nav-sky" },
  { to: "/news", label: "NEWS", icon: Newspaper, accent: "nav-blossom" },
  { to: "/materi", label: "Materi", icon: BookOpen, accent: "nav-sunny" },
  { to: "/misi", label: "Misi", icon: Target, accent: "nav-mint" },
  { to: "/dashboard", label: "Lab Saya", icon: FlaskConical, accent: "nav-sky" },
  { to: "/rekap", label: "Rekap", icon: ChartPie, accent: "nav-blossom" },
  { to: "/evaluasi", label: "Kuis", icon: Trophy, accent: "nav-sunny" },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const lms = useLms();
  const level = levelDari(lms.xp);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-hero pb-24 md:pb-10">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/85 backdrop-blur">
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:flex sm:justify-between">
          <Link to="/" className="flex min-w-0 items-center gap-2">
            <img src={maskot} alt="Maskot koin" width={40} height={40} className="h-10 w-10 shrink-0" loading="lazy" />
            <span className="min-w-0">
              <span className="block truncate font-display text-base font-extrabold leading-tight">
                Cerdas Finansial Sejak Dini
              </span>
              <span className="block truncate text-xs text-muted-foreground">
                Uangku, Mimpiku, Masa Depanku
              </span>
            </span>
          </Link>
          <div className="flex shrink-0 items-center gap-2">
            <span className="rounded-full bg-sunny-soft px-3 py-1 text-xs font-bold text-accent-foreground">
              ⭐ {lms.xp} XP
            </span>
            <span className="hidden rounded-full bg-mint-soft px-3 py-1 text-xs font-bold text-secondary-foreground sm:inline">
              {level.emoji} {level.nama}
            </span>
            {lms.masuk && <Button size="sm" variant="outline" onClick={async () => { await supabase.auth.signOut(); keluar(); await navigate({ to: "/masuk", replace: true }); }}>Keluar</Button>}
          </div>
        </div>
        <nav className="mx-auto hidden max-w-6xl gap-2 overflow-x-auto px-4 pb-3 pt-1 md:flex" aria-label="Menu fitur">
          {NAV.map((n) => { const Icon=n.icon; return (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              className={`menu-pill ${n.accent} shrink-0 px-3 py-2 text-sm font-bold text-muted-foreground`}
              activeProps={{ className: "menu-raised-active text-primary-foreground" }}
            >
              <span className="nav-icon"><Icon aria-hidden="true" /></span>{n.label}
            </Link>
          )})}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>

      <nav className="fixed bottom-0 left-0 right-0 z-30 bg-background/95 px-2 pb-2 pt-2 shadow-pop backdrop-blur md:hidden" aria-label="Menu fitur ponsel">
        <div className="grid grid-cols-7 gap-1">
          {BOTTOM.map((n) => { const Icon=n.icon; return (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              className={`menu-pill ${n.accent} flex min-w-0 flex-col items-center gap-0.5 px-1 py-1.5 text-[10px] font-bold text-muted-foreground`}
              activeProps={{ className: "menu-raised-active text-primary-foreground" }}
            >
              <span className="nav-icon"><Icon aria-hidden="true" /></span>
              <span className="max-w-full truncate">{n.label}</span>
            </Link>
          )})}
        </div>
      </nav>
    </div>
  );
}

export function Gate({ children }: { children: ReactNode }) {
  const lms = useLms();
  if (!lms.masuk) {
    return (
      <AppShell>
        <div className="surface-card mx-auto max-w-md p-8 text-center">
          <div className="text-5xl">🔐</div>
          <h2 className="mt-3 text-xl">Masuk dulu, yuk!</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Kenalan dulu dengan uangmu supaya semua aktivitas bisa dihitung otomatis.
          </p>
          <Link
            to="/masuk"
            className="press mt-5 inline-block rounded-2xl bg-gradient-mint px-6 py-3 font-display font-extrabold text-secondary-foreground shadow-pop"
          >
            🟢 Mulai Petualangan
          </Link>
        </div>
      </AppShell>
    );
  }
  return <AppShell>{children}</AppShell>;
}

export function Saldo() {
  const lms = useLms();
  return <span className="font-display text-2xl font-black">{rupiah(lms.saldo)}</span>;
}

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-border/60 bg-background/85 px-4 py-10 sm:py-12">
      <div className="footer-sparkle pointer-events-none absolute right-[8%] top-8 text-2xl" aria-hidden="true">✦</div>
      <div className="footer-sparkle pointer-events-none absolute bottom-12 left-[7%] text-lg [animation-delay:700ms]" aria-hidden="true">●</div>

      <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-[1.15fr_.8fr_1fr]">
        <div className="text-center md:text-left">
          <div className="flex items-center justify-center gap-3 md:justify-start">
            <img src={maskot} alt="Maskot koin FINANCIAL LAB — LENTERA" width={56} height={56} className="mascot-float h-14 w-14 shrink-0" loading="lazy" />
            <div>
              <p className="font-display text-lg font-extrabold">FINANCIAL LAB — LENTERA</p>
              <p className="text-xs font-bold text-muted-foreground">Laboratorium Literasi &amp; Numerasi Finansial</p>
              <p className="mt-0.5 text-[11px] font-bold text-primary">by YUNI LATIFA</p>
            </div>
          </div>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted-foreground md:mx-0">
            Belajar mengelola uang hari ini, belajar mengambil keputusan untuk masa depan.
          </p>
        </div>

        <nav className="text-center md:text-left" aria-label="Tautan bagian bawah">
          <p className="font-display text-sm font-extrabold">Jelajahi</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2 md:flex-col md:items-start">
             <Link to="/" className="footer-link"><House className="h-4 w-4" /> Home</Link>
             <Link to="/news" className="footer-link"><Newspaper className="h-4 w-4" /> NEWS</Link>
             <Link to="/materi" className="footer-link"><BookOpen className="h-4 w-4" /> Materi</Link>
            <Link to="/admin/login" className="footer-link"><GraduationCap className="h-4 w-4" /> Area Guru</Link>
          </div>
        </nav>

        <div className="text-center md:text-left">
          <p className="font-display text-sm font-extrabold">Terhubung dengan YUNI LATIFA</p>
          <a
            href="https://www.tiktok.com/@buni_edu"
            target="_blank"
            rel="noreferrer"
            className="press mx-auto mt-3 inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 font-display text-sm font-extrabold shadow-soft md:mx-0"
            aria-label="Buka TikTok BUNIEDU @buni_edu"
          >
            <Music2 className="h-4 w-4 text-primary" aria-hidden="true" />
            @buni_edu
          </a>
          <p className="mt-3 inline-flex items-start justify-center gap-2 text-xs leading-relaxed text-muted-foreground md:justify-start">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-secondary-foreground" aria-hidden="true" />
            Jangan pernah membagikan kata sandi, PIN, OTP, atau data pribadi.
          </p>
        </div>
      </div>

      <div className="mx-auto mt-8 flex max-w-6xl flex-col items-center justify-between gap-3 border-t border-border/70 pt-5 text-center text-xs text-muted-foreground sm:flex-row sm:text-left">
        <p>© 2026 BUNIEDU. Pendidikan finansial yang ramah anak.</p>
        <p className="inline-flex items-center gap-1.5 font-bold text-foreground">
          <Sparkles className="h-3.5 w-3.5 text-accent-foreground" aria-hidden="true" />
          Bijak • Aman • Bertanggung jawab
        </p>
      </div>
    </footer>
  );
}
