import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Gate } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { levelDari, rupiah, setLms, useLms } from "@/lib/lms-store";
import { getFinanceRecap, getSavingsHistory, recordStudentActivity, syncStudentFinance, type FinanceRecap, type SavingsHistory } from "@/lib/account-client";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [
    { title: "Beranda Siswa — Cerdas Finansial" },
    { name: "description", content: "Beranda belajar, saldo, mimpi, dan kemajuan siswa." },
    { property: "og:title", content: "Beranda Siswa — Cerdas Finansial" },
    { property: "og:description", content: "Lihat saldo, misi, target impian, dan kemajuan belajar." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ]}),
  component: Dashboard,
});

function Dashboard() {
  const lms = useLms();
  const level = levelDari(lms.xp);
  const [jumlah, setJumlah] = useState("");
  const [mode, setMode] = useState<"isi" | "ambil">("isi");
  const [saving, setSaving] = useState(false);
  const [savingsHistory, setSavingsHistory] = useState<SavingsHistory>({ entries: [], total: 0 });
  const [recapDays, setRecapDays] = useState<7 | 30>(7);
  const [recap, setRecap] = useState<FinanceRecap>({ days: [], totalIncome: 0, totalExpense: 0, depositCount: 0, withdrawalCount: 0 });
  const progress = lms.mimpi ? Math.min(100, Math.round((lms.mimpi.tabungan / lms.mimpi.harga) * 100)) : 0;

  useEffect(() => {
    let active = true;
    void recordStudentActivity("lab_opened", "Membuka Lab Saya");
    void getSavingsHistory().then((history) => {
      if (active) setSavingsHistory(history);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    void getFinanceRecap(recapDays).then((result) => {
      if (active) setRecap(result);
    });
    return () => {
      active = false;
    };
  }, [recapDays]);

  async function saveBalance() {
    const amount = Math.max(0, Number(jumlah) || 0);
    if (!amount || saving) return;
    if (mode === "ambil" && amount > lms.saldo) {
      toast.error("Saldo celenganmu belum cukup.");
      return;
    }
    const next = mode === "isi" ? lms.saldo + amount : lms.saldo - amount;
    setSaving(true);
    setLms({ saldo: next });
    const financeInput = {
      balance: next,
      period: lms.periode,
      dreamTarget: lms.mimpi?.nama ?? null,
      ...(mode === "isi" ? { depositAmount: amount } : { withdrawAmount: amount }),
    };
    const saved = await syncStudentFinance(financeInput);
    if (saved && mode === "isi") {
      setSavingsHistory((current) => ({
        total: current.total + 1,
        entries: [saved, ...current.entries].slice(0, 5),
      }));
    }
    void getFinanceRecap(recapDays).then(setRecap);
    setSaving(false);
    setJumlah("");
    toast.success(mode === "isi" ? "Keren! Setoranmu sudah masuk checklist." : "Sebelum mengambil uang, pikirkan: kebutuhan atau keinginan?");
  }

  return <Gate>
    <section className="grid gap-6">
      <div className="dashboard-panel grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 bg-sunny-soft p-5 sm:p-6">
        <div className="min-w-0"><p className="font-bold text-accent-foreground">👋 Halo, Sahabat Cerdas!</p><h1 className="truncate text-3xl">{lms.nama}</h1><p className="text-sm font-bold text-foreground/70">Kelas {lms.kelas} • {level.emoji} {level.nama}</p></div>
        <Link to="/misi" className="dashboard-control shrink-0 bg-sunny px-4 py-3 font-display font-extrabold text-accent-foreground">🎯 Mulai Misi</Link>
      </div>
      <Link to="/kelas" className="dashboard-panel press grid gap-3 bg-sky p-5 text-primary-foreground sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center"><span className="text-4xl">🏫</span><span><b className="block font-display text-xl">Kelas Langsung</b><span className="text-sm font-bold">Masukkan kode guru, ikuti tahap bersama, dan kirim jawabanmu.</span></span><span className="font-black">Gabung →</span></Link>
      <div className="grid gap-5 lg:grid-cols-2">
        <article className="dashboard-panel overflow-hidden bg-mint-soft p-6">
          <p className="text-sm font-extrabold text-secondary-foreground">💰 SALDO CELENGAN</p><p className="mt-2 font-display text-4xl font-black">{rupiah(lms.saldo)}</p>
          <p className="mt-1 text-sm font-bold text-foreground/70">Uang saku {rupiah(lms.uangSaku)} / {lms.periode}</p>
          <div className="mt-5 flex gap-2">{(["isi","ambil"] as const).map(x => <Button key={x} type="button" onClick={() => setMode(x)} className={`dashboard-control h-auto flex-1 px-3 py-3 font-extrabold text-foreground ${mode===x ? x==="isi" ? "bg-mint hover:bg-mint" : "bg-peach hover:bg-peach" : "bg-card hover:bg-card"}`}>{x==="isi" ? "🟢 Isi Celengan" : "🔵 Ambil Uang"}</Button>)}</div>
          <div className="mt-4 flex gap-3"><input aria-label="Jumlah rupiah" type="number" min="1" max="10000000" value={jumlah} onChange={e=>setJumlah(e.target.value)} placeholder="Jumlah rupiah" className="min-w-0 flex-1 rounded-xl border-2 border-panel-border bg-card px-4 py-3 font-bold shadow-[inset_0_2px_0_var(--color-border)] outline-none focus:ring-4 focus:ring-sky-soft"/><Button type="button" disabled={saving} onClick={saveBalance} className="dashboard-control h-auto bg-primary px-4 font-bold text-primary-foreground hover:bg-primary">{saving ? "Menyimpan…" : "Simpan"}</Button></div>
          <div className="mt-5 border-t-2 border-panel-border/20 pt-4">
            <div className="flex items-center justify-between gap-3">
              <p className="font-display font-extrabold">✅ Checklist Menabung</p>
              <span className="rounded-full border-2 border-panel-border bg-card px-3 py-1 text-xs font-black">{savingsHistory.total} kali</span>
            </div>
            {savingsHistory.entries.length > 0 ? <ul className="mt-3 grid gap-2">
              {savingsHistory.entries.map((entry) => <li key={entry.id} className="flex items-center justify-between gap-3 rounded-lg border-2 border-panel-border/20 bg-card px-3 py-2 text-sm">
                <span className="min-w-0 font-bold">✓ Menabung {rupiah(entry.amount)}</span>
                <time className="shrink-0 text-xs font-bold text-foreground/60" dateTime={entry.createdAt}>{new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(entry.createdAt))}</time>
              </li>)}
            </ul> : <p className="mt-3 text-sm font-bold text-foreground/65">Setoran pertamamu akan muncul di sini.</p>}
          </div>
        </article>
        <article className="dashboard-panel bg-blossom-soft p-6"><p className="text-sm font-extrabold text-foreground">🎯 MIMPI SAYA</p>{lms.mimpi ? <><h2 className="mt-2 text-2xl">{lms.mimpi.emoji} {lms.mimpi.nama}</h2><p className="text-sm font-bold text-foreground/70">{rupiah(lms.mimpi.tabungan)} dari {rupiah(lms.mimpi.harga)}</p><div className="mt-4 h-5 overflow-hidden rounded-full border-2 border-panel-border bg-card"><div className="h-full bg-mint" style={{width:`${progress}%`}}/></div><div className="mt-2 flex justify-between gap-3 text-sm font-bold"><span>{progress}% tercapai</span><span className="text-right">Kurang {rupiah(Math.max(0,lms.mimpi.harga-lms.mimpi.tabungan))}</span></div></> : <><div className="mt-3 text-5xl">🚲</div><h2 className="mt-2 text-xl">Impianmu menunggu!</h2><p className="text-sm font-bold text-foreground/70">Tetapkan target dan lihat langkah kecilmu menjadi besar.</p></>}<Link to="/rencana" className="dashboard-control mt-5 inline-block bg-card px-4 py-2 font-bold">Atur impian →</Link></article>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{([
        ["🎯","Misi selesai",`${lms.misiSelesai.length} dari 6`,`/misi`,"bg-sunny-soft"],
        ["📁","Kartu keputusan",`${lms.kartu.length} tersimpan`,`/portofolio`,"bg-sky-soft"],
        ["🏅","Lencana",`${lms.badge.length} didapat`,`/portofolio`,"bg-peach-soft"],
        ["🧮","Alat berpikir","Hitung pilihanmu","/kalkulator","bg-mint-soft"],
      ] as const).map(x=><Link key={x[1]} to={x[3]} className={`dashboard-panel press p-5 ${x[4]}`}><span className="text-3xl">{x[0]}</span><h3 className="mt-2">{x[1]}</h3><p className="text-sm font-bold text-foreground/70">{x[2]}</p></Link>)}</div>
    </section>
  </Gate>;
}