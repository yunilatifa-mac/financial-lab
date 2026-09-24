import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Gate } from "@/components/AppShell";
import { levelDari, rupiah, setLms, useLms } from "@/lib/lms-store";
import { syncStudentFinance } from "@/lib/account-client";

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
  const progress = lms.mimpi ? Math.min(100, Math.round((lms.mimpi.tabungan / lms.mimpi.harga) * 100)) : 0;
  return <Gate>
    <section className="grid gap-5">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0"><p className="font-bold text-primary">👋 Halo, Sahabat Cerdas!</p><h1 className="truncate text-3xl">{lms.nama}</h1><p className="text-sm text-muted-foreground">Kelas {lms.kelas} • {level.emoji} {level.nama}</p></div>
        <Link to="/misi" className="press shrink-0 rounded-2xl bg-gradient-sunny px-4 py-3 font-display font-extrabold">🎯 Mulai Misi</Link>
      </div>
      <Link to="/kelas" className="surface-card press grid gap-3 bg-gradient-sky p-5 text-primary-foreground sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center"><span className="text-4xl">🏫</span><span><b className="block font-display text-xl">Kelas Langsung</b><span className="text-sm">Masukkan kode guru, ikuti tahap bersama, dan kirim jawabanmu.</span></span><span className="font-black">Gabung →</span></Link>
      <div className="grid gap-5 lg:grid-cols-2">
        <article className="surface-card overflow-hidden p-6">
          <p className="text-sm font-extrabold text-primary">💰 SALDO CELENGAN</p><p className="mt-2 font-display text-4xl font-black">{rupiah(lms.saldo)}</p>
          <p className="mt-1 text-sm text-muted-foreground">Uang saku {rupiah(lms.uangSaku)} / {lms.periode}</p>
          <div className="mt-5 flex gap-2">{(["isi","ambil"] as const).map(x => <button key={x} onClick={() => setMode(x)} className={`press flex-1 rounded-2xl px-4 py-3 font-extrabold ${mode===x ? x==="isi" ? "bg-gradient-mint" : "bg-peach-soft" : "bg-muted"}`}>{x==="isi" ? "🟢 Isi Celengan" : "🔵 Ambil Uang"}</button>)}</div>
          <div className="mt-3 flex gap-2"><input type="number" min="1" max="10000000" value={jumlah} onChange={e=>setJumlah(e.target.value)} placeholder="Jumlah rupiah" className="min-w-0 flex-1 rounded-2xl border bg-background px-4 py-3"/><button onClick={()=>{const n=Math.max(0,Number(jumlah)||0); if(!n)return; if(mode==="ambil"&&n>lms.saldo){toast.error("Saldo celenganmu belum cukup.");return;} const next=mode==="isi"?lms.saldo+n:lms.saldo-n; setLms({saldo:next}); void syncStudentFinance({ balance: next, period: lms.periode, dreamTarget: lms.mimpi?.nama ?? null }); setJumlah(""); toast.success(mode==="isi"?"Keren! Kamu sedang belajar mengelola uang.":"Sebelum mengambil uang, pikirkan: kebutuhan atau keinginan?");}} className="press rounded-2xl bg-primary px-4 font-bold text-primary-foreground">Simpan</button></div>
        </article>
        <article className="surface-card p-6"><p className="text-sm font-extrabold text-primary">🎯 MIMPI SAYA</p>{lms.mimpi ? <><h2 className="mt-2 text-2xl">{lms.mimpi.emoji} {lms.mimpi.nama}</h2><p className="text-sm text-muted-foreground">{rupiah(lms.mimpi.tabungan)} dari {rupiah(lms.mimpi.harga)}</p><div className="mt-4 h-4 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-gradient-mint" style={{width:`${progress}%`}}/></div><div className="mt-2 flex justify-between text-sm font-bold"><span>{progress}% tercapai</span><span>Kurang {rupiah(Math.max(0,lms.mimpi.harga-lms.mimpi.tabungan))}</span></div></> : <><div className="mt-3 text-5xl">🚲</div><h2 className="mt-2 text-xl">Impianmu menunggu!</h2><p className="text-sm text-muted-foreground">Tetapkan target dan lihat langkah kecilmu menjadi besar.</p></>}<Link to="/rencana" className="mt-5 inline-block rounded-xl bg-sky-soft px-4 py-2 font-bold">Atur impian →</Link></article>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{([
        ["🎯","Misi selesai",`${lms.misiSelesai.length} dari 6`,`/misi`],
        ["📁","Kartu keputusan",`${lms.kartu.length} tersimpan`,`/portofolio`],
        ["🏅","Lencana",`${lms.badge.length} didapat`,`/portofolio`],
        ["🧮","Alat berpikir","Hitung pilihanmu","/kalkulator"],
      ] as const).map(x=><Link key={x[1]} to={x[3]} className="surface-card press p-5"><span className="text-3xl">{x[0]}</span><h3 className="mt-2">{x[1]}</h3><p className="text-sm text-muted-foreground">{x[2]}</p></Link>)}</div>
    </section>
  </Gate>;
}