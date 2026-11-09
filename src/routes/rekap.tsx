import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Gate } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { rupiah } from "@/lib/lms-store";
import { getFinanceRecap, recordStudentActivity, type FinanceRecap } from "@/lib/account-client";
import { watchFinanceUpdates } from "@/lib/finance-refresh";

export const Route = createFileRoute("/rekap")({
  head: () => ({ meta: [
    { title: "Dasbor Rekap Keuangan — Cerdas Finansial" },
    { name: "description", content: "Grafik dan diagram lingkaran pola pemasukan dan pengeluaran siswa untuk evaluasi kebiasaan keuangan mandiri." },
    { property: "og:title", content: "Dasbor Rekap Keuangan — Cerdas Finansial" },
    { property: "og:description", content: "Lihat pola pemasukan dan pengeluaranmu, lalu evaluasi kebiasaan keuanganmu sendiri." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ]}),
  component: RekapPage,
});

function RekapPage() {
  const [recapDays, setRecapDays] = useState<7 | 30>(7);
  const [recap, setRecap] = useState<FinanceRecap>({ days: [], totalIncome: 0, totalExpense: 0, depositCount: 0, withdrawalCount: 0, savingsBalance: 0 });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void recordStudentActivity("rekap_opened", "Membuka Dasbor Rekap Keuangan");
  }, []);

  useEffect(() => {
    let active = true;
    let fetching = false;
    setLoading(true);
    const refresh = async () => {
      if (fetching) return;
      fetching = true;
      try {
        const result = await getFinanceRecap(recapDays);
        if (active) { setRecap(result); setError(""); }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Rekap belum dapat dimuat.");
      } finally { fetching = false; if (active) setLoading(false); }
    };
    void refresh();
    const stop = watchFinanceUpdates(() => { void refresh(); });
    return () => {
      active = false;
      stop();
    };
  }, [recapDays]);

  return <Gate>
    <section className="grid min-w-0 gap-6">
      {error && <p role="alert" className="font-bold text-destructive">{error}</p>}
      {loading ? <p role="status">Memuat rekap keuangan…</p> : <FinanceRecapPanel recap={recap} recapDays={recapDays} onChangeDays={setRecapDays} />}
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
    <section className="dashboard-panel min-w-0 bg-sky-soft p-5 sm:p-6" aria-label="Dasboard Rekap Keuangan">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-extrabold text-primary">📊 DASBOARD REKAP KEUANGAN</p>
          <h1 className="mt-1 font-display text-2xl">Pola Uangmu, Terlihat Jelas!</h1>
          <p className="text-sm font-bold text-foreground/70">Lihat pemasukan dan pengeluaranmu, lalu evaluasi kebiasaan keuanganmu sendiri.</p>
        </div>
        <div className="flex gap-2" role="group" aria-label="Pilih periode">
          {([7, 30] as const).map((days) => (
            <Button key={days} type="button" onClick={() => onChangeDays(days)} className={`dashboard-control h-auto px-4 py-2 font-extrabold text-foreground ${recapDays === days ? "bg-sky hover:bg-sky" : "bg-card hover:bg-card"}`}>{days} Hari</Button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border-2 border-panel-border bg-sunny-soft p-4"><p className="text-xs font-extrabold text-accent-foreground">🐷 SALDO TABUNGAN</p><p className="mt-1 font-display text-2xl font-black">{rupiah(recap.savingsBalance)}</p><p className="text-xs font-bold text-foreground/60">Akumulasi seluruh setoran dikurangi pengambilan</p></div>
        <div className="rounded-xl border-2 border-panel-border bg-mint-soft p-4"><p className="text-xs font-extrabold text-secondary-foreground">🟢 PEMASUKAN (MENABUNG)</p><p className="mt-1 font-display text-2xl font-black">{rupiah(recap.totalIncome)}</p><p className="text-xs font-bold text-foreground/60">{recap.depositCount} kali menabung</p></div>
        <div className="rounded-xl border-2 border-panel-border bg-peach-soft p-4"><p className="text-xs font-extrabold text-foreground">🔵 PENGELUARAN (MENGAMBIL)</p><p className="mt-1 font-display text-2xl font-black">{rupiah(recap.totalExpense)}</p><p className="text-xs font-bold text-foreground/60">{recap.withdrawalCount} kali mengambil</p></div>
        <div className="rounded-xl border-2 border-panel-border bg-card p-4"><p className="text-xs font-extrabold text-foreground">⚖️ SELISIH</p><p className="mt-1 font-display text-2xl font-black">{balance >= 0 ? "+" : "−"}{rupiah(Math.abs(balance))}</p><p className="text-xs font-bold text-foreground/60">{balance >= 0 ? "Tabunganmu bertambah" : "Tabunganmu berkurang"}</p></div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="min-w-0 rounded-xl border-2 border-panel-border bg-card p-4">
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
