import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { MISI, TAHAP } from "@/lib/misi-data";
import { useLms } from "@/lib/lms-store";
import { recordStudentActivity } from "@/lib/account-client";

export const Route = createFileRoute("/misi/")({
  head: () => ({ meta: [
    { title: "Misi Finansial — Cerdas Finansial" }, { name: "description", content: "Masalah nyata, data nyata, pilihanmu." },
    { property: "og:title", content: "Misi Finansial — Cerdas Finansial" }, { property: "og:description", content: "Gunakan data, hitung, berargumentasi, dan ambil keputusan." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ]}), component: MisiList,
});
function MisiList(){const lms=useLms();return <AppShell><section><p className="font-bold text-primary">🎯 FINANCIAL DECISION LAB</p><h1 className="text-3xl">Misi Finansial</h1><p className="mt-2 text-muted-foreground">Masalah nyata. Data nyata. Pilihanmu.</p><div className="mt-5 flex gap-2 overflow-x-auto pb-2">{TAHAP.map((t,i)=><span key={t.nama} className="shrink-0 rounded-full bg-card px-3 py-2 text-xs font-bold shadow-soft">{i+1} {t.emoji} {t.nama}</span>)}</div><div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{MISI.map((m,i)=><Link key={m.slug} to="/misi/$slug" params={{slug:m.slug}} onClick={()=>void recordStudentActivity("mission_lab",`Masuk laboratorium: ${m.judul}`)} className={`surface-card press p-5 ${i===0?"ring-2 ring-sunny":""}`}><div className="flex items-center justify-between"><span className="text-4xl">{m.emoji}</span><span className="rounded-full bg-mint-soft px-3 py-1 text-xs font-black">{lms.misiSelesai.includes(m.slug)?"✅ SELESAI":m.nomor}</span></div><h2 className="mt-3 text-xl">{m.judul}</h2><p className="mt-2 text-sm text-muted-foreground">{m.pertanyaanBesar}</p><span className="mt-5 inline-block font-bold text-primary">Masuk laboratorium →</span></Link>)}</div></section></AppShell>}