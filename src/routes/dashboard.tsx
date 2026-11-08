import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Gate } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { levelDari, rupiah, setLms, useLms } from "@/lib/lms-store";
import { MISI } from "@/lib/misi-data";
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
      <FinanceRecapPanel recap={recap} recapDays={recapDays} onChangeDays={setRecapDays} />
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
        ["🎯","Misi selesai",`${lms.misiSelesai.length} dari ${MISI.length}`,`/misi`,"bg-sunny-soft"],
        ["📁","Kartu keputusan",`${lms.kartu.length} tersimpan`,`/portofolio`,"bg-sky-soft"],
        ["🏅","Lencana",`${lms.badge.length} didapat`,`/portofolio`,"bg-peach-soft"],
        ["🧮","Alat berpikir","Hitung pilihanmu","/kalkulator","bg-mint-soft"],
      ] as const).map(x=><Link key={x[1]} to={x[3]} className={`dashboard-panel press p-5 ${x[4]}`}><span className="text-3xl">{x[0]}</span><h3 className="mt-2">{x[1]}</h3><p className="text-sm font-bold text-foreground/70">{x[2]}</p></Link>)}</div>
    </section>
  </Gate>;
}

function FinanceRecapPanel({ recap, recapDays, onChangeDays }: { recap: FinanceRecap; recapDays: 7 | 30; onChangeDays: (days: 7 | 30) => void }) {
  const maxValue = Math.max(1, ...recap.days.flatMap((day) => [day.income, day.expense]));
  const total = recap.totalIncome + recap.totalExpense;
  const incomePercent = total > 0 ? Math.round((recap.totalIncome / total) * 100) : 0;
  const pieStyle = total > 0
    ? { background: `conic-gradient(var(--color-mint) 0 ${incomePercent}%, var(--color-peach) ${incomePercent}% 100%)` }
    : undefined;
  const balance = recap.totalIncome - recap.totalExpense;
  const evaluation = total === 0
    ? "Belum ada catatan pada periode ini. Yuk, mulai isi celenganmu supaya grafiknya muncul!"
    : recap.totalExpense === 0
      ? "Hebat! Semua uangmu masuk ke celengan dan belum ada yang diambil. Kebiasaan menabungmu keren!"
      : balance >= 0
        ? "Bagus! Uang yang kamu tabung lebih banyak daripada yang kamu ambil. Pertahankan kebiasaan baik ini!"
        : "Hmm, kamu lebih sering mengambil daripada menabung pada periode ini. Coba pikirkan lagi: kebutuhan atau keinginan?";

  return (
    <section className="dashboard-panel bg-sky-soft p-5 sm:p-6" aria-label="Dasboard Rekap Keuangan">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-extrabold text-primary">📊 DASBOARD REKAP KEUANGAN</p>
          <h2 className="mt-1 font-display text-2xl">Pola Uangmu, Terlihat Jelas!</h2>
          <p className="text-sm font-bold text-foreground/70">Lihat pemasukan dan pengeluaranmu, lalu evaluasi kebiasaan keuanganmu sendiri.</p>
        </div>
        <div className="flex gap-2" role="group" aria-label="Pilih periode">
          {([7, 30] as const).map((days) => (
            <Button key={days} type="button" onClick={() => onChangeDays(days)} className={`dashboard-control h-auto px-4 py-2 font-extrabold text-foreground ${recapDays === days ? "bg-sky hover:bg-sky" : "bg-card hover:bg-card"}`}>{days} Hari</Button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border-2 border-panel-border bg-mint-soft p-4"><p className="text-xs font-extrabold text-secondary-foreground">🟢 PEMASUKAN (MENABUNG)</p><p className="mt-1 font-display text-2xl font-black">{rupiah(recap.totalIncome)}</p><p className="text-xs font-bold text-foreground/60">{recap.depositCount} kali menabung</p></div>
        <div className="rounded-xl border-2 border-panel-border bg-peach-soft p-4"><p className="text-xs font-extrabold text-foreground">🔵 PENGELUARAN (MENGAMBIL)</p><p className="mt-1 font-display text-2xl font-black">{rupiah(recap.totalExpense)}</p><p className="text-xs font-bold text-foreground/60">{recap.withdrawalCount} kali mengambil</p></div>
        <div className="rounded-xl border-2 border-panel-border bg-card p-4"><p className="text-xs font-extrabold text-foreground">⚖️ SELISIH</p><p className="mt-1 font-display text-2xl font-black">{balance >= 0 ? "+" : "−"}{rupiah(Math.abs(balance))}</p><p className="text-xs font-bold text-foreground/60">{balance >= 0 ? "Tabunganmu bertambah" : "Tabunganmu berkurang"}</p></div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="rounded-xl border-2 border-panel-border bg-card p-4">
          <p className="font-display font-extrabold">📈 Grafik Harian</p>
          <div className="mt-2 flex gap-4 text-xs font-bold text-foreground/70"><span className="inline-flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded-sm bg-mint" /> Menabung</span><span className="inline-flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded-sm bg-peach" /> Mengambil</span></div>
          {total === 0 ? <p className="mt-6 text-center text-sm font-bold text-foreground/60">Grafik akan muncul setelah kamu mengisi atau mengambil celengan.</p> : (
            <div className="mt-4 flex h-44 items-end gap-1.5 overflow-x-auto pb-1" role="img" aria-label={`Grafik pemasukan ${rupiah(recap.totalIncome)} dan pengeluaran ${rupiah(recap.totalExpense)} selama ${recapDays} hari`}>
              {recap.days.map((day) => (
                <div key={day.date} className="flex min-w-7 flex-1 flex-col items-center justify-end gap-1" title={`${day.label}: menabung ${rupiah(day.income)}, mengambil ${rupiah(day.expense)}`}>
                  <div className="flex h-32 items-end gap-0.5">
                    <span className="w-3 rounded-t bg-mint" style={{ height: `${Math.max(day.income > 0 ? 6 : 0, (day.income / maxValue) * 100)}%` }} />
                    <span className="w-3 rounded-t bg-peach" style={{ height: `${Math.max(day.expense > 0 ? 6 : 0, (day.expense / maxValue) * 100)}%` }} />
                  </div>
                  <span className="text-[10px] font-bold text-foreground/60">{day.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="rounded-xl border-2 border-panel-border bg-card p-4">
          <p className="font-display font-extrabold">🍩 Diagram Lingkaran</p>
          {total === 0 ? <p className="mt-6 text-center text-sm font-bold text-foreground/60">Diagram akan muncul setelah ada aktivitas celengan.</p> : (
            <div className="mt-4 grid place-items-center gap-4">
              <div className="grid h-36 w-36 place-items-center rounded-full border-2 border-panel-border" style={pieStyle} role="img" aria-label={`Diagram lingkaran: ${incomePercent}% menabung, ${100 - incomePercent}% mengambil`}>
                <div className="grid h-20 w-20 place-items-center rounded-full border-2 border-panel-border bg-card text-center"><span className="font-display text-sm font-black leading-tight">{incomePercent}%<br /><span className="text-[10px] font-bold text-foreground/60">menabung</span></span></div>
              </div>
              <div className="grid w-full gap-1.5 text-xs font-bold">
                <span className="inline-flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded-sm bg-mint" /> Menabung {rupiah(recap.totalIncome)} ({incomePercent}%)</span>
                <span className="inline-flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded-sm bg-peach" /> Mengambil {rupiah(recap.totalExpense)} ({100 - incomePercent}%)</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <p className="mt-5 rounded-xl border-2 border-panel-border bg-sunny-soft p-4 text-sm font-bold text-accent-foreground">💡 <b>Evaluasi untukmu:</b> {evaluation}</p>
    </section>
  );
}