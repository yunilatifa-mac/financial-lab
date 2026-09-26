import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { Gate } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { SEMUA_BADGE, levelDari, useLms } from "@/lib/lms-store";
import { recordStudentActivity } from "@/lib/account-client";
import { CHAPTERS } from "@/lib/materi-data";
import { MISI } from "@/lib/misi-data";

export const Route = createFileRoute("/portofolio")({
  head: () => ({ meta: [
    { title: "Portofolioku — Cerdas Finansial" },
    { name: "description", content: "Kumpulan keputusan, refleksi, rencana, dan lencana belajar siswa." },
    { property: "og:title", content: "Portofolioku — Cerdas Finansial" },
    { property: "og:description", content: "Lihat perkembangan keputusan finansial dan karya belajar." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Portfolio,
});

function Portfolio() {
  const l = useLms();
  const lv = levelDari(l.xp);
  const nextChapter = CHAPTERS.find((chapter) => !l.babSelesai.includes(chapter.slug));
  const nextMission = MISI.find((mission) => !l.misiSelesai.includes(mission.slug));
  const incompleteActivities = [
    nextChapter && { icon: "📚", title: `Materi: ${CHAPTERS.length - l.babSelesai.length} bab belum selesai`, detail: `Lanjutkan Bab ${nextChapter.no}: ${nextChapter.title}`, to: "/materi/$slug" as const, params: { slug: nextChapter.slug } },
    nextMission && { icon: "🎯", title: `Misi Finansial: ${MISI.length - l.misiSelesai.length} misi belum selesai`, detail: `Lanjutkan ${nextMission.nomor}: ${nextMission.judul}`, to: "/misi/$slug" as const, params: { slug: nextMission.slug } },
    l.tantangan.length < 7 && { icon: "⭐", title: `Tantangan 7 Hari: ${7 - l.tantangan.length} hari belum dicentang`, detail: "Lanjutkan kebiasaan baikmu hari ini.", to: "/materi/$slug" as const, params: { slug: "tantangan-7-hari" } },
    !l.mimpi && { icon: "🌈", title: "Mimpi Saya belum dibuat", detail: "Tentukan tujuan yang ingin kamu capai.", to: "/rencana" as const },
    l.rencana.length === 0 && { icon: "📝", title: "Rencana Keuanganku belum dibuat", detail: "Atur kebutuhan, tabungan, berbagi, dan keinginanmu.", to: "/rencana" as const },
    !l.proyekAkhir && { icon: "🎓", title: "Proyek akhir belum selesai", detail: "Selesaikan Bab 11 dan jadi Perencana Keuangan Cilik.", to: "/materi/$slug" as const, params: { slug: "tantangan-7-hari" } },
    l.newsProgress.reflections.length === 0 && { icon: "📰", title: "Refleksi NEWS belum diisi", detail: "Baca berita aman dan tuliskan pelajaranmu.", to: "/news" as const },
  ].filter(Boolean) as Array<{ icon: string; title: string; detail: string; to: "/materi/$slug" | "/misi/$slug" | "/rencana" | "/news"; params?: { slug: string } }>;

  useEffect(() => { void recordStudentActivity("portfolio_opened", "Membuka Portofolioku"); }, []);

  return <Gate><section>
    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
      <div><p className="font-bold text-primary">📁 PORTOFOLIO DIGITAL SISWA</p><h1 className="truncate text-3xl">Portofolio {l.nama}</h1><p className="text-muted-foreground">Kelas {l.kelas} • {lv.emoji} {lv.nama}</p></div>
      <div className="rounded-2xl bg-sunny-soft p-4 text-center"><b className="text-2xl">{l.xp}</b><p className="text-xs">XP</p></div>
    </div>

    <h2 className="mt-7 text-xl">🏆 Lencana Hebat</h2>
    <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{SEMUA_BADGE.map((badge) => <div key={badge.id} className={`surface-card p-4 text-center ${l.badge.includes(badge.id) ? "" : "opacity-45 grayscale"}`}><div className="text-3xl">{l.badge.includes(badge.id) ? badge.emoji : "🔒"}</div><p className="mt-2 text-xs font-bold">{badge.nama}</p></div>)}</div>

    <section className="mt-7 rounded-lg border bg-sky-soft p-5" aria-labelledby="unfinished-title">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div><p className="text-xs font-black text-primary">LANGKAH BERIKUTNYA</p><h2 id="unfinished-title" className="mt-1 text-xl">📌 Aktivitas yang Belum Selesai</h2></div>
        <span className="rounded-full bg-card px-3 py-1 text-xs font-black">{incompleteActivities.length} aktivitas</span>
      </div>
      {incompleteActivities.length > 0 ? <div className="mt-4 grid gap-3 sm:grid-cols-2">{incompleteActivities.map((activity) => <article key={activity.title} className="rounded-lg border bg-card p-4">
        <div className="flex gap-3"><span className="text-2xl" aria-hidden="true">{activity.icon}</span><div className="min-w-0"><h3 className="text-sm font-extrabold">{activity.title}</h3><p className="mt-1 text-sm text-muted-foreground">{activity.detail}</p></div></div>
        <Button asChild size="sm" className="mt-3">
          {activity.to === "/materi/$slug" ? <Link to="/materi/$slug" params={{ slug: activity.params?.slug ?? "tantangan-7-hari" }}>Lanjutkan →</Link>
            : activity.to === "/misi/$slug" ? <Link to="/misi/$slug" params={{ slug: activity.params?.slug ?? "diskon-besar" }}>Lanjutkan →</Link>
            : activity.to === "/rencana" ? <Link to="/rencana">Lanjutkan →</Link>
            : <Link to="/news">Lanjutkan →</Link>}
        </Button>
      </article>)}</div> : <div className="mt-4 rounded-lg border bg-mint-soft p-5 text-center"><p className="text-3xl">🎉</p><h3 className="mt-2">Semua aktivitas utama selesai!</h3><p className="mt-1 text-sm text-muted-foreground">Hebat! Terus praktikkan kebiasaan finansial baikmu.</p></div>}
    </section>

    {l.proyekAkhir && <article className="mt-7 rounded-lg border bg-sunny-soft p-5"><p className="text-xs font-black text-accent-foreground">PROYEK AKHIR</p><h2 className="mt-1 text-xl">🎓 Jadi Perencana Keuangan Cilik</h2><div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4"><p><b>Kebutuhan</b><br/>Rp{l.proyekAkhir.kebutuhan.toLocaleString("id-ID")}</p><p><b>Tabungan</b><br/>Rp{l.proyekAkhir.tabungan.toLocaleString("id-ID")}</p><p><b>Berbagi</b><br/>Rp{l.proyekAkhir.berbagi.toLocaleString("id-ID")}</p><p><b>Keinginan</b><br/>Rp{l.proyekAkhir.keinginan.toLocaleString("id-ID")}</p></div><p className="mt-4 text-sm"><b>Tujuan:</b> {l.proyekAkhir.tujuan}</p><p className="text-sm"><b>Komitmen:</b> {l.proyekAkhir.komitmen}</p></article>}

    <div className="mt-7 grid gap-5 lg:grid-cols-2">
      <div><h2 className="text-xl">💳 Kartu Keputusan Finansialku</h2><div className="mt-3 grid gap-3">{l.kartu.length ? l.kartu.map((card, index) => <article key={`${card.tanggal}-${index}`} className="surface-card p-5"><p className="text-xs font-bold text-primary">{new Date(card.tanggal).toLocaleDateString("id-ID")}</p><h3 className="mt-1">{card.misi}</h3><p className="mt-2 text-sm"><b>Keputusan:</b> {card.pilihan}</p><p className="text-sm"><b>Bukti:</b> {card.bukti}</p><p className="text-sm"><b>Refleksi:</b> {card.refleksi}</p></article>) : <p className="surface-card p-5 text-sm text-muted-foreground">Selesaikan satu misi untuk membuat kartu pertamamu.</p>}</div></div>
      <div><h2 className="text-xl">📝 Rencana Tersimpan</h2><div className="mt-3 grid gap-3">{l.rencana.length ? l.rencana.map((plan, index) => <article key={`${plan.tanggal}-${index}`} className="surface-card p-5"><p className="text-sm"><b>Prioritas:</b> {plan.prioritas}</p><p className="text-sm"><b>Janjiku:</b> {plan.janji}</p><p className="mt-2 rounded-xl bg-mint-soft p-2 text-sm">🌱 {plan.refleksi}</p></article>) : <p className="surface-card p-5 text-sm text-muted-foreground">Rencana keuanganmu akan muncul di sini.</p>}</div></div>
    </div>
  </section></Gate>;
}