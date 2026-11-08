import { useEffect, useMemo, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, ChartColumn, Plus, RotateCcw } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getFinanceEntries, saveFinanceEntry } from "@/lib/finance-ledger-client";
import { financeChartData, localDate, summarizeFinance, type FinanceEntry } from "@/lib/finance-ledger";
import { rupiah } from "@/lib/lms-store";

const fieldClass = "min-w-0 w-full rounded-lg border-2 border-panel-border/30 bg-card p-3 font-bold outline-none focus:ring-2 focus:ring-ring";
const dateLabel = (date: string) => new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${date}T00:00:00`));
const monthLabel = (month: string) => new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" }).format(new Date(`${month}-01T00:00:00`));

export function FinanceEvaluation({ signedIn }: { signedIn: boolean }) {
  const [entries, setEntries] = useState<FinanceEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [kind, setKind] = useState<"income" | "expense">("income");
  const [date, setDate] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [month, setMonth] = useState("all");
  const [page, setPage] = useState(0);

  useEffect(() => {
    setDate(localDate());
    if (!signedIn) return;
    let active = true;
    setLoading(true);
    setError("");
    void getFinanceEntries().then((rows) => {
      if (active) setEntries(rows);
    }).catch((reason: unknown) => {
      if (active) setError(reason instanceof Error ? reason.message : "Catatan belum bisa dibuka.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [signedIn, retry]);

  const months = [...new Set(entries.map((entry) => entry.date.slice(0, 7)))].sort().reverse();
  const filtered = useMemo(() => entries.filter((entry) => month === "all" || entry.date.startsWith(month)), [entries, month]);
  const totals = summarizeFinance(filtered);
  const chart = financeChartData(filtered, month === "all");
  const maxPage = Math.max(0, Math.ceil(filtered.length / 10) - 1);
  const currentPage = Math.min(page, maxPage);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || loading || error) return;
    setSaving(true);
    try {
      const entry = await saveFinanceEntry({ kind, date, amount: Number(amount), description });
      setEntries((current) => [entry, ...current].sort((a, b) => b.date.localeCompare(a.date)));
      setAmount("");
      setDescription("");
      setMonth("all");
      setPage(0);
      toast.success("Catatan keuangan tersimpan ke akunmu!");
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Catatan belum tersimpan. Coba lagi.");
    } finally { setSaving(false); }
  }

  return <section aria-labelledby="finance-heading" className="min-w-0 border-t-2 border-panel-border/20 pt-6">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="mb-1 flex items-center gap-2 text-sm font-extrabold text-primary"><ChartColumn size={18} /> PEMASUKAN &amp; PENGELUARAN</p><h2 id="finance-heading" className="text-2xl">Dasboard Rekap Keuangan</h2></div>
      <label className="grid gap-1 text-sm font-bold">Periode evaluasi<select value={month} onChange={(event) => { setMonth(event.target.value); setPage(0); }} className={fieldClass}><option value="all">Semua waktu</option>{months.map((value) => <option key={value} value={value}>{monthLabel(value)}</option>)}</select></label>
    </div>

    <form onSubmit={submit} className="mt-5 grid gap-4 border-y border-border py-5">
      <div className="flex flex-wrap gap-3" role="group" aria-label="Jenis catatan">
        <Button type="button" aria-pressed={kind === "income"} onClick={() => setKind("income")} className={`dashboard-control text-foreground ${kind === "income" ? "bg-mint hover:bg-mint" : "bg-card hover:bg-muted"}`}><ArrowDownLeft size={18} /> Pemasukan</Button>
        <Button type="button" aria-pressed={kind === "expense"} onClick={() => setKind("expense")} className={`dashboard-control text-foreground ${kind === "expense" ? "bg-peach hover:bg-peach" : "bg-card hover:bg-muted"}`}><ArrowUpRight size={18} /> Pengeluaran</Button>
      </div>
      <div className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[.9fr_.9fr_1.4fr_auto]">
        <label className="grid min-w-0 gap-1 text-sm font-bold">Tanggal<input required type="date" value={date} onChange={(event) => setDate(event.target.value)} className={fieldClass} /></label>
        <label className="grid min-w-0 gap-1 text-sm font-bold">Nominal (Rp)<input required type="number" min="1" step="1" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="10000" className={fieldClass} /></label>
        <label className="grid min-w-0 gap-1 text-sm font-bold">Keterangan<input required maxLength={120} value={description} onChange={(event) => setDescription(event.target.value)} placeholder={kind === "income" ? "Uang saku" : "Beli alat tulis"} className={fieldClass} /></label>
        <Button disabled={saving || loading || Boolean(error)} className="dashboard-control h-12 bg-primary font-bold text-primary-foreground hover:bg-primary"><Plus size={18} />{saving ? "Menyimpan…" : "Simpan Catatan"}</Button>
      </div>
    </form>

    {loading ? <p role="status" className="py-8 text-center font-bold text-muted-foreground">Memuat catatan keuangan…</p> : error ? <div role="alert" className="flex flex-wrap items-center gap-3 py-6"><p className="font-bold text-destructive">{error}</p><Button variant="outline" onClick={() => setRetry((value) => value + 1)}><RotateCcw size={16} /> Coba Lagi</Button></div> : <>
      <div className="grid gap-4 py-5 sm:grid-cols-3">
        {([
          ["Total pemasukan", totals.income, "bg-mint-soft", "↙"],
          ["Total pengeluaran", totals.expense, "bg-peach-soft", "↗"],
          ["Selisih catatan", totals.difference, "bg-sky-soft", "="],
        ] as const).map(([label, value, color, icon]) => <article key={label} className={`min-w-0 rounded-lg border border-border p-4 ${color}`}><p className="text-sm font-bold">{icon} {label}</p><p className="mt-2 break-words font-display text-2xl font-extrabold">{rupiah(value)}</p>{label === "Selisih catatan" && <p className="mt-1 text-xs font-bold text-muted-foreground">Pemasukan − pengeluaran</p>}</article>)}
      </div>
      {filtered.length > 0 && <p className="mb-5 border-l-4 border-primary pl-3 text-sm font-bold">{totals.difference > 0 ? `Pemasukanmu lebih besar ${rupiah(totals.difference)}. Pertimbangkan sisanya untuk kebutuhan dan tabungan.` : totals.difference < 0 ? `Pengeluaranmu lebih besar ${rupiah(-totals.difference)}. Yuk, periksa kembali prioritas belanjamu.` : "Pemasukan dan pengeluaranmu seimbang. Yuk, rencanakan bagian untuk menabung."}</p>}
      <div className="min-w-0 border-b border-border pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="text-lg">Grafik {month === "all" ? "Bulanan" : "Harian"}</h3><div className="flex gap-4 text-xs font-bold"><span className="flex items-center gap-2"><i className="h-3 w-3 rounded-sm bg-mint" />Pemasukan</span><span className="flex items-center gap-2"><i className="h-3 w-3 rounded-sm bg-peach" />Pengeluaran</span></div></div>
        {chart.length ? <div className="mt-4 h-72 w-full min-w-0 overflow-hidden" role="img" aria-label={`Grafik pemasukan ${rupiah(totals.income)} dan pengeluaran ${rupiah(totals.expense)}. Rincian tersedia di tabel.`}>
          <ResponsiveContainer width="100%" height="100%"><BarChart data={chart} margin={{ top: 10, right: 5, left: 0, bottom: 5 }} accessibilityLayer>
            <CartesianGrid stroke="var(--color-border)" vertical={false} />
            <XAxis dataKey="date" tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} tickFormatter={(value: string) => month === "all" ? monthLabel(value) : value.slice(8)} />
            <YAxis width={55} tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} tickFormatter={(value: number) => value >= 1000 ? `${value / 1000}rb` : `${value}`} />
            <Tooltip formatter={(value: number) => rupiah(value)} labelFormatter={(value) => month === "all" ? monthLabel(String(value)) : dateLabel(String(value))} />
            <Bar dataKey="income" name="Pemasukan" fill="var(--color-mint)" radius={[4, 4, 0, 0]} maxBarSize={48} isAnimationActive={false} />
            <Bar dataKey="expense" name="Pengeluaran" fill="var(--color-peach)" radius={[4, 4, 0, 0]} maxBarSize={48} isAnimationActive={false} />
          </BarChart></ResponsiveContainer>
        </div> : <div className="grid h-48 place-items-center text-center font-bold text-muted-foreground">Belum ada catatan keuangan{month !== "all" ? " bulan ini" : ""}.</div>}
      </div>
      <h3 className="mt-5 text-lg">Tabel Catatan Keuangan</h3>
      <div className="mt-3 overflow-x-auto rounded-lg border border-border">
        <table className="w-full min-w-[560px] text-left text-sm"><caption className="sr-only">Rincian pemasukan dan pengeluaran {month === "all" ? "semua waktu" : monthLabel(month)}</caption>
          <thead className="bg-sky-soft"><tr>{["Tanggal", "Keterangan", "Pemasukan", "Pengeluaran"].map((label) => <th key={label} scope="col" className="p-3 font-extrabold">{label}</th>)}</tr></thead>
          <tbody>{filtered.length ? filtered.slice(currentPage * 10, currentPage * 10 + 10).map((entry) => <tr key={entry.id} className="border-t border-border"><td className="whitespace-nowrap p-3">{dateLabel(entry.date)}</td><td className="max-w-64 break-words p-3 font-bold">{entry.description}</td><td className="whitespace-nowrap p-3">{entry.kind === "income" ? rupiah(entry.amount) : "—"}</td><td className="whitespace-nowrap p-3">{entry.kind === "expense" ? rupiah(entry.amount) : "—"}</td></tr>) : <tr><td colSpan={4} className="p-6 text-center text-muted-foreground">Belum ada catatan.</td></tr>}</tbody>
          <tfoot className="border-t-2 border-border bg-muted"><tr><th colSpan={2} className="p-3">Total periode</th><td className="p-3 font-extrabold">{rupiah(totals.income)}</td><td className="p-3 font-extrabold">{rupiah(totals.expense)}</td></tr></tfoot>
        </table>
      </div>
      {maxPage > 0 && <div className="mt-3 flex items-center justify-between gap-2 text-sm font-bold"><Button variant="outline" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}>Sebelumnya</Button><span>{currentPage + 1} / {maxPage + 1}</span><Button variant="outline" disabled={currentPage === maxPage} onClick={() => setPage(currentPage + 1)}>Berikutnya</Button></div>}
      <p className="mt-3 text-xs font-bold text-muted-foreground">Catatan evaluasi terpisah dari Saldo Celengan.</p>
    </>}
  </section>;
}