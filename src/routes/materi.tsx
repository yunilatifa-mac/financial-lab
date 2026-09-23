import { createFileRoute, Link } from "@tanstack/react-router";
import { Gate } from "@/components/AppShell";
import { BAB, TANTANGAN_7HARI } from "@/lib/misi-data";
import { setLms, tambahXp, useLms } from "@/lib/lms-store";
import { toast } from "sonner";

export const Route = createFileRoute("/materi")({
  head: () => ({ meta: [
    { title: "Materi — Cerdas Finansial" }, { name: "description", content: "Sebelas bab singkat literasi finansial untuk siswa kelas VI." },
    { property: "og:title", content: "Materi — Cerdas Finansial" }, { property: "og:description", content: "Cerita, pilihan, dan tantangan finansial singkat." },
  ]}), component: Materi,
});

function Materi(){const lms=useLms();return <Gate><section><p className="font-bold text-primary">📚 BELAJAR DENGAN CERITA</p><h1 className="text-3xl">Materi Finansial</h1><p className="mt-2 text-muted-foreground">Sedikit teks, banyak aksi. Pilih satu kartu untuk mulai berpikir.</p><div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{BAB.map((b,i)=><article key={b.no} className={`surface-card p-5 ${i%3===0?"bg-sky-soft":i%3===1?"bg-mint-soft":"bg-sunny-soft"}`}><div className="flex items-start justify-between"><span className="text-4xl">{b.emoji}</span><span className="rounded-full bg-card px-3 py-1 text-xs font-black">BAB {b.no}</span></div><h2 className="mt-3 text-xl">{b.judul}</h2><p className="mt-1 text-sm text-muted-foreground">{b.inti}</p>{b.no===11?<div className="mt-4 grid gap-2">{TANTANGAN_7HARI.map((t,d)=><button key={t} onClick={()=>{if(lms.tantangan.includes(d+1))return;setLms({tantangan:[...lms.tantangan,d+1]});tambahXp(5,d===6?"menabung7":undefined);toast.success(`Hari ${d+1} selesai!`);}} className={`rounded-xl p-2 text-left text-xs font-bold ${lms.tantangan.includes(d+1)?"bg-mint":"bg-card"}`}>{lms.tantangan.includes(d+1)?"✅":"○"} Hari {d+1}: {t}</button>)}</div>:<Link to="/misi" className="mt-4 inline-block rounded-xl bg-card px-3 py-2 text-sm font-bold">Coba lewat misi →</Link>}</article>)}</div></section></Gate>}