import { Link, useNavigate } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { levelDari, rupiah, useLms, keluar } from "@/lib/lms-store";
import maskot from "@/assets/maskot-koin.png";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

const NAV = [
  { to: "/dashboard", label: "Beranda", emoji: "🏠" },
  { to: "/materi", label: "Materi", emoji: "📚" },
  { to: "/misi", label: "Misi Finansial", emoji: "🎯" },
  { to: "/kalkulator", label: "Kalkulator", emoji: "🧮" },
  { to: "/rencana", label: "Rencanaku", emoji: "📝" },
  { to: "/portofolio", label: "Portofolioku", emoji: "📁" },
  { to: "/news", label: "News", emoji: "📰" },
  { to: "/kelas", label: "Kelas Langsung", emoji: "🏫" },
  { to: "/evaluasi", label: "Kuis Berjenjang", emoji: "🏆" },
  { to: "/admin/login", label: "Mode Guru", emoji: "👩‍🏫" },
] as const;

const BOTTOM = [
  { to: "/dashboard", label: "Home", emoji: "🏠" },
  { to: "/misi", label: "Misi", emoji: "🎯" },
  { to: "/kalkulator", label: "Hitung", emoji: "🧮" },
  { to: "/rencana", label: "Rencana", emoji: "📝" },
  { to: "/portofolio", label: "Profil", emoji: "👤" },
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
        <nav className="mx-auto hidden max-w-6xl gap-1 overflow-x-auto px-4 pb-2 md:flex">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="rounded-full px-3 py-1.5 text-sm font-bold text-muted-foreground transition-colors hover:bg-sky-soft hover:text-foreground"
              activeProps={{ className: "bg-sky-soft text-foreground" }}
            >
              {n.emoji} {n.label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>

      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-border bg-background/95 backdrop-blur md:hidden">
        <div className="grid grid-cols-5">
          {BOTTOM.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="flex flex-col items-center gap-0.5 py-2 text-[11px] font-bold text-muted-foreground"
              activeProps={{ className: "text-primary" }}
            >
              <span className="text-lg">{n.emoji}</span>
              {n.label}
            </Link>
          ))}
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
    <footer className="border-t border-border/60 bg-background/70 px-4 py-10">
      <div className="mx-auto grid max-w-5xl gap-3 text-center">
        <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 font-display font-extrabold">
          <span>💰 Kenali uangmu</span>
          <span>🧮 Hitung dengan cerdas</span>
          <span>🧠 Pikirkan pilihannya</span>
          <span>🎯 Tentukan keputusanmu</span>
          <span>🌱 Wujudkan mimpimu</span>
        </div>
        <p className="text-sm text-muted-foreground">
          “Belajar mengelola uang hari ini, belajar mengambil keputusan untuk masa depan.”
        </p>
        <p className="mx-auto max-w-2xl rounded-2xl bg-mint-soft p-3 text-xs text-secondary-foreground">
          🛡️ Jaga informasi pribadimu. Jangan membagikan password, PIN, OTP, atau data penting kepada
          orang lain.
        </p>
      </div>
    </footer>
  );
}
