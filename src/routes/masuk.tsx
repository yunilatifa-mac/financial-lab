import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { setLms, useLms, type Periode } from "@/lib/lms-store";

export const Route = createFileRoute("/masuk")({
  head: () => ({
    meta: [
      { title: "Masuk — Cerdas Finansial Sejak Dini" },
      { name: "description", content: "Masuk dan kenalan dulu dengan uang sakumu sebelum memulai misi finansial." },
      { property: "og:title", content: "Masuk — Cerdas Finansial Sejak Dini" },
      { property: "og:description", content: "Masuk dan kenalan dulu dengan uang sakumu." },
    ],
  }),
  component: Masuk,
});

function Masuk() {
  const lms = useLms();
  const navigate = useNavigate();
  const [tahap, setTahap] = useState<1 | 2>(1);
  const [nama, setNama] = useState("");
  const [sandi, setSandi] = useState("");
  const [kelas, setKelas] = useState("VI");
  const [uangSaku, setUangSaku] = useState("");
  const [periode, setPeriode] = useState<Periode>("harian");

  if (lms.masuk) {
    return (
      <AppShell>
        <div className="surface-card mx-auto max-w-md p-8 text-center">
          <div className="text-5xl">👋</div>
          <h1 className="mt-2 text-xl">Halo, {lms.nama}!</h1>
          <p className="mt-2 text-sm text-muted-foreground">Kamu sudah masuk. Lanjut belajar, yuk!</p>
          <button
            onClick={() => navigate({ to: "/dashboard" })}
            className="press mt-5 rounded-2xl bg-gradient-sky px-6 py-3 font-display font-extrabold text-primary-foreground shadow-pop"
          >
            Ke Beranda
          </button>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="surface-card mx-auto max-w-lg p-6 sm:p-8">
        {tahap === 1 ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!nama.trim() || !sandi.trim()) return;
              setTahap(2);
            }}
            className="grid gap-4"
          >
            <div className="text-center">
              <div className="text-5xl">🎒</div>
              <h1 className="mt-2 text-2xl">Masuk Siswa</h1>
              <p className="text-sm text-muted-foreground">Gunakan nama panggilan dan kata sandi kelasmu.</p>
            </div>
            <label className="grid gap-1 text-sm font-bold">
              Nama / username
              <input
                value={nama}
                onChange={(e) => setNama(e.target.value.slice(0, 40))}
                required
                maxLength={40}
                placeholder="Contoh: Raka"
                className="rounded-2xl border border-input bg-background px-4 py-3 font-sans text-base outline-none focus:ring-2 focus:ring-ring"
              />
            </label>
            <label className="grid gap-1 text-sm font-bold">
              Kata sandi
              <input
                type="password"
                value={sandi}
                onChange={(e) => setSandi(e.target.value.slice(0, 40))}
                required
                maxLength={40}
                placeholder="••••••"
                className="rounded-2xl border border-input bg-background px-4 py-3 font-sans text-base outline-none focus:ring-2 focus:ring-ring"
              />
            </label>
            <p className="rounded-2xl bg-mint-soft p-3 text-xs text-secondary-foreground">
              🛡️ Jangan pernah memasukkan PIN, OTP, atau nomor rekening di mana pun.
            </p>
            <button className="press rounded-2xl bg-gradient-mint px-6 py-3 font-display text-lg font-extrabold text-secondary-foreground shadow-pop">
              Masuk
            </button>
          </form>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const saku = Number(uangSaku) || 0;
              setLms({
                masuk: true,
                nama: nama.trim(),
                kelas,
                uangSaku: saku,
                periode,
                saldo: 0,
                xp: 10,
              });
              navigate({ to: "/dashboard" });
            }}
            className="grid gap-4"
          >
            <div className="text-center">
              <div className="text-5xl">🐷</div>
              <h1 className="mt-2 text-2xl">Kenalan dulu dengan uangmu!</h1>
              <p className="text-sm text-muted-foreground">
                Data ini otomatis dipakai di kalkulator, misi, dan rencana keuanganmu.
              </p>
            </div>
            <label className="grid gap-1 text-sm font-bold">
              Kelas
              <input
                value={kelas}
                onChange={(e) => setKelas(e.target.value.slice(0, 10))}
                maxLength={10}
                className="rounded-2xl border border-input bg-background px-4 py-3 font-sans text-base outline-none focus:ring-2 focus:ring-ring"
              />
            </label>
            <label className="grid gap-1 text-sm font-bold">
              Uang saku (Rp)
              <input
                type="number"
                min={0}
                max={10000000}
                value={uangSaku}
                onChange={(e) => setUangSaku(e.target.value)}
                required
                placeholder="Contoh: 10000"
                className="rounded-2xl border border-input bg-background px-4 py-3 font-sans text-base outline-none focus:ring-2 focus:ring-ring"
              />
            </label>
            <div className="grid gap-1 text-sm font-bold">
              Periode uang saku
              <div className="flex gap-2">
                {(["harian", "mingguan"] as Periode[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPeriode(p)}
                    className={`press flex-1 rounded-2xl border px-4 py-3 font-display font-extrabold capitalize ${
                      periode === p ? "border-transparent bg-gradient-sky text-primary-foreground" : "border-input bg-background"
                    }`}
                  >
                    {p === "harian" ? "🌤️ Harian" : "📅 Mingguan"}
                  </button>
                ))}
              </div>
            </div>
            <button className="press rounded-2xl bg-gradient-sunny px-6 py-3 font-display text-lg font-extrabold text-accent-foreground shadow-pop">
              Simpan & Mulai 🚀
            </button>
          </form>
        )}
      </div>
    </AppShell>
  );
}
