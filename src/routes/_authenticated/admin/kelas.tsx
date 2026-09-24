import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useRef, useState } from "react";
import { BarChart3, ChevronLeft, ChevronRight, Download, Lock, Pause, Play, RefreshCw, Shuffle, Unlock } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { assignLiveGroups, createLiveSession, getTeacherSnapshot, updateLiveSession } from "@/lib/live-class.functions";
import { STEPS, type TeacherSnapshot } from "@/lib/live-class.schemas";
import { contentText, liveTokens } from "@/lib/live-client";
import { MISI } from "@/lib/misi-data";
import { setLms } from "@/lib/lms-store";

export const Route = createFileRoute("/_authenticated/admin/kelas")({
  head: () => ({ meta: [
    { title: "Kelas Langsung — Dashboard Guru" },
    { name: "description", content: "Kontrol kelas langsung, pantau jawaban, dan bandingkan perkembangan kompetensi siswa." },
    { property: "og:title", content: "Dampak Pembelajaran — Mode Guru" },
    { property: "og:description", content: "Pantau perkembangan kompetensi finansial siswa tanpa ranking uang." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ]}), component: Guru,
});

const competencies = [["numeracyScore", "Numerasi"], ["argumentationScore", "Argumentasi"], ["decisionScore", "Keputusan"], ["reflectionScore", "Refleksi"]] as const;

function Guru() {
  const create = useServerFn(createLiveSession);
  const refresh = useServerFn(getTeacherSnapshot);
  const update = useServerFn(updateLiveSession);
  const assign = useServerFn(assignLiveGroups);
  const [snapshot, setSnapshot] = useState<TeacherSnapshot | null>(null);
  const [title, setTitle] = useState("Kelas VI • Misi Finansial");
  const [missionSlug, setMissionSlug] = useState(MISI[0]?.slug ?? "diskon-besar");
  const [duration, setDuration] = useState(70);
  const [busy, setBusy] = useState(false);
  const journalRef = useRef<HTMLTextAreaElement>(null);
  const load = async (quiet = false) => { const token = liveTokens.getTeacher(); if (!token) return; try { setSnapshot(await refresh({ data: { teacherToken: token } })); } catch (error) { if (!quiet) toast.error(error instanceof Error ? error.message : "Kelas belum dapat dimuat."); } };
  useEffect(() => { void load(true); const id = window.setInterval(() => void load(true), 2500); return () => window.clearInterval(id); }, []);
  const averages = useMemo(() => {
    if (!snapshot) return [];
    return competencies.map(([key, label]) => {
      const before = snapshot.assessments.filter((a) => a.phase === "diagnostic").map((a) => a[key]);
      const after = snapshot.assessments.filter((a) => a.phase === "posttest").map((a) => a[key]);
      const avg = (values: number[]) => values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
      return { label, before: avg(before), after: avg(after) };
    });
  }, [snapshot]);
  const mutate = async (patch: { currentStep?: number; status?: "waiting"|"active"|"paused"|"finished"; sequenceLocked?: boolean; teacherJournal?: string }) => { if (!snapshot) return; setBusy(true); try { await update({ data: { teacherToken: liveTokens.getTeacher(), ...patch } }); await load(); } catch (error) { toast.error(error instanceof Error ? error.message : "Perubahan belum tersimpan."); } finally { setBusy(false); } };
  const exportPdf = async () => {
    if (!snapshot) return;
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF(); let y = 18;
    const clean = (value: string) => value.normalize("NFKD").replace(/[^\w\s.,:;()|/\-]/g, "");
    const line = (text: string, size = 10, gap = 7) => { doc.setFont("helvetica", size >= 14 ? "bold" : "normal"); doc.setFontSize(size); const rows = doc.splitTextToSize(clean(text), 178); if (y + rows.length * 5 > 280) { doc.addPage(); y = 18; } doc.text(rows, 16, y); y += rows.length * 5 + gap; };
    line("LAPORAN DAMPAK PEMBELAJARAN", 17, 4); line(`${snapshot.session.title} | Kode ${snapshot.session.code}`, 11, 8); line(`Siswa: ${snapshot.participants.length} | Misi: ${snapshot.session.missionSlug} | Status: ${snapshot.session.status}`);
    line("PERKEMBANGAN KOMPETENSI", 14, 4); averages.forEach((item) => line(`${item.label}: ${item.before.toFixed(1)} menjadi ${item.after.toFixed(1)} (perubahan ${(item.after-item.before).toFixed(1)})`, 10, 2));
    line("BUKTI JAWABAN DAN DISKUSI", 14, 4); snapshot.participants.forEach((person) => { line(`${person.displayName} - ${person.groupName ?? "Belum berkelompok"}`, 11, 2); snapshot.submissions.filter((s) => s.participantId === person.id).slice(0,6).forEach((s) => line(`${STEPS[s.step]}: ${contentText(s.content)}`, 9, 2)); });
    line("JURNAL GURU", 14, 4); line(journalRef.current?.value.trim() || snapshot.session.teacherJournal || "Belum ada catatan.");
    line("Catatan: Laporan menampilkan perkembangan kompetensi, bukan peringkat jumlah uang.", 9);
    doc.save(`laporan-dampak-${snapshot.session.code}.pdf`);
  };
  if (!snapshot) return <AppShell><section className="mx-auto max-w-2xl"><p className="font-bold text-primary">👩‍🏫 MODE GURU</p><h1 className="text-3xl">Mulai Kelas Langsung</h1><p className="mt-2 text-muted-foreground">Buka satu ruang bersama, lalu pantau seluruh aktivitas tanpa berpindah halaman.</p><div className="surface-card mt-6 grid gap-4 p-6"><label className="grid gap-1 font-bold">Nama sesi<input value={title} onChange={(e) => setTitle(e.target.value.slice(0,100))} maxLength={100} className="rounded-xl border bg-background px-4 py-3 font-normal" /></label><label className="grid gap-1 font-bold">Misi SSI<select value={missionSlug} onChange={(e) => setMissionSlug(e.target.value)} className="rounded-xl border bg-background px-4 py-3 font-normal">{MISI.map((m) => <option key={m.slug} value={m.slug}>{m.nomor} • {m.judul}</option>)}</select></label><label className="grid gap-1 font-bold">Durasi<input type="number" min={10} max={180} value={duration} onChange={(e) => setDuration(Math.max(10, Math.min(180, Number(e.target.value) || 70)))} className="rounded-xl border bg-background px-4 py-3 font-normal" /></label><Button disabled={busy} size="lg" onClick={async () => { setBusy(true); try { const result = await create({ data: { title, missionSlug, durationMinutes: duration } }); liveTokens.setTeacher(result.teacherToken); setLms({ liveSession: { teacherToken: result.teacherToken, code: result.session.code } }); setSnapshot({ session: result.session, participants: [], submissions: [], assessments: [] }); toast.success("Sesi siap. Bagikan kode kepada siswa."); } catch (error) { toast.error(error instanceof Error ? error.message : "Sesi belum dibuat."); } finally { setBusy(false); } }}>Buat Sesi Kelas</Button></div></section></AppShell>;
  const submitted = snapshot.participants.filter((p) => snapshot.submissions.some((s) => s.participantId === p.id && s.step === snapshot.session.currentStep)).length;
  return <AppShell><section>
    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-4"><div className="min-w-0"><p className="font-bold text-primary">🔴 KELAS LANGSUNG</p><h1 className="truncate text-3xl">{snapshot.session.title}</h1><p className="mt-1 text-muted-foreground">Kode siswa: <b className="font-display text-xl text-foreground">{snapshot.session.code}</b> • {snapshot.session.durationMinutes} menit</p></div><Button variant="outline" size="icon" aria-label="Segarkan kelas" onClick={() => void load()}><RefreshCw /></Button></div>
    <div className="surface-card mt-5 p-5"><div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto]"><div><div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3"><h2>Tahap {snapshot.session.currentStep + 1}: {STEPS[snapshot.session.currentStep]}</h2><b>{submitted}/{snapshot.participants.length} mengirim</b></div><Progress className="mt-3" value={snapshot.participants.length ? submitted/snapshot.participants.length*100 : 0} /></div><div className="flex flex-wrap gap-2"><Button variant="outline" size="icon" aria-label="Tahap sebelumnya" disabled={busy || snapshot.session.currentStep === 0} onClick={() => void mutate({ currentStep: snapshot.session.currentStep - 1 })}><ChevronLeft /></Button><Button onClick={() => void mutate({ status: snapshot.session.status === "active" ? "paused" : "active" })}>{snapshot.session.status === "active" ? <><Pause /> Jeda</> : <><Play /> Mulai</>}</Button><Button variant="outline" onClick={() => void mutate({ sequenceLocked: !snapshot.session.sequenceLocked })}>{snapshot.session.sequenceLocked ? <><Lock /> Terkunci</> : <><Unlock /> Bebas</>}</Button><Button variant="outline" size="icon" aria-label="Tahap berikutnya" disabled={busy || snapshot.session.currentStep === 7} onClick={() => void mutate({ currentStep: snapshot.session.currentStep + 1 })}><ChevronRight /></Button></div></div></div>
    <Tabs defaultValue="monitor" className="mt-6"><TabsList className="grid h-auto w-full grid-cols-2 sm:grid-cols-4"><TabsTrigger value="monitor">Monitor</TabsTrigger><TabsTrigger value="groups">Kelompok</TabsTrigger><TabsTrigger value="impact">Dampak</TabsTrigger><TabsTrigger value="report">Laporan</TabsTrigger></TabsList>
      <TabsContent value="monitor" className="mt-4"><div className="grid gap-3 md:grid-cols-2">{snapshot.participants.length === 0 ? <Empty text="Belum ada siswa. Bagikan kode kelas di atas." /> : snapshot.participants.map((person) => { const latest = snapshot.submissions.find((s) => s.participantId === person.id); return <article key={person.id} className="surface-card p-4"><div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2"><div><h3>{person.displayName}</h3><p className="text-xs text-muted-foreground">{person.className} • {person.groupName ?? "Belum berkelompok"}</p></div><span className="rounded-full bg-mint-soft px-2 py-1 text-xs font-bold">{latest?.step === snapshot.session.currentStep ? "Sudah mengirim" : person.status}</span></div>{latest && <div className="mt-3 rounded-xl bg-muted p-3"><p className="text-xs font-bold text-primary">{STEPS[latest.step]} • {latest.kind}</p><p className="mt-1 text-sm">{contentText(latest.content)}</p>{latest.aiFeedback && <p className="mt-2 text-xs font-bold text-secondary-foreground">AI: {String(latest.aiFeedback["encouragement"] ?? "Umpan balik tersedia")}</p>}</div>}</article>; })}</div></TabsContent>
      <TabsContent value="groups" className="mt-4"><div className="surface-card p-5"><div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3"><div><h2>Kelompok A–D</h2><p className="text-sm text-muted-foreground">Pembagian merata berdasarkan urutan siswa bergabung.</p></div><Button disabled={!snapshot.participants.length || busy} onClick={async () => { const names=["Kelompok A","Kelompok B","Kelompok C","Kelompok D"]; await assign({ data: { teacherToken: liveTokens.getTeacher(), assignments: snapshot.participants.map((p,i) => ({ participantId:p.id, groupName:names[i%4] ?? "Kelompok A" })) } }); await load(); toast.success("Kelompok terbentuk."); }}><Shuffle /> Bentuk Otomatis</Button></div><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{["Kelompok A","Kelompok B","Kelompok C","Kelompok D"].map((group) => <div key={group} className="rounded-xl bg-sky-soft p-4"><h3>{group}</h3>{snapshot.participants.filter((p) => p.groupName===group).map((p) => <p key={p.id} className="mt-2 text-sm font-bold">• {p.displayName}</p>)}{!snapshot.participants.some((p) => p.groupName===group) && <p className="mt-2 text-xs text-muted-foreground">Belum ada anggota</p>}</div>)}</div></div></TabsContent>
      <TabsContent value="impact" className="mt-4"><div className="grid gap-4 lg:grid-cols-2"><article className="surface-card p-5"><h2 className="flex items-center gap-2"><BarChart3 /> Perkembangan Kelas</h2><div className="mt-5 grid gap-4">{averages.map((item) => <div key={item.label}><div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 text-sm"><b>{item.label}</b><span>{item.before.toFixed(1)} → {item.after.toFixed(1)}</span></div><div className="mt-2 grid gap-1"><Progress value={item.before/4*100} /><Progress value={item.after/4*100} className="[&>div]:bg-secondary" /></div></div>)}</div><p className="mt-5 text-xs text-muted-foreground">Batang pertama: diagnostik. Batang kedua: posttest. Tidak ada peringkat jumlah uang.</p></article><article className="surface-card p-5"><h2>Bukti Dampak</h2><div className="mt-4 grid grid-cols-2 gap-3">{[["Siswa aktif",snapshot.participants.length],["Jawaban",snapshot.submissions.length],["Diagnostik",snapshot.assessments.filter(a=>a.phase==="diagnostic").length],["Posttest",snapshot.assessments.filter(a=>a.phase==="posttest").length]].map(([label,value]) => <div key={label as string} className="rounded-xl bg-mint-soft p-4"><p className="text-xs font-bold text-muted-foreground">{label}</p><p className="text-2xl font-black">{value}</p></div>)}</div></article></div></TabsContent>
      <TabsContent value="report" className="mt-4"><div className="surface-card p-5"><h2>Jurnal & Laporan PDF</h2><p className="text-sm text-muted-foreground">Catatan ini ikut masuk ke laporan perkembangan kelas.</p><textarea ref={journalRef} defaultValue={snapshot.session.teacherJournal} onBlur={(e) => void mutate({ teacherJournal: e.target.value.slice(0,4000) })} maxLength={4000} className="mt-4 min-h-40 w-full rounded-2xl border bg-background p-4" placeholder="Temuan pembelajaran, respons siswa, perubahan, dan tindak lanjut..." /><div className="mt-4 flex flex-wrap gap-2"><Button onClick={() => void exportPdf()}><Download /> Unduh PDF</Button><Button variant="outline" onClick={() => void mutate({ status: "finished" })}>Selesaikan Sesi</Button></div></div></TabsContent>
    </Tabs>
  </section></AppShell>;
}
function Empty({ text }: { text: string }) { return <div className="surface-card col-span-full p-8 text-center text-muted-foreground">{text}</div>; }
