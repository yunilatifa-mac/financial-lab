import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Gate } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { getStudentSnapshot, joinLiveSession, submitLiveWork } from "@/lib/live-class.functions";
import { STEPS, type StudentSnapshot, type SubmissionKind } from "@/lib/live-class.schemas";
import { liveTokens } from "@/lib/live-client";
import { useLms } from "@/lib/lms-store";
import { setLms } from "@/lib/lms-store";

export const Route = createFileRoute("/kelas")({
  head: () => ({ meta: [
    { title: "Kelas Langsung — Cerdas Finansial" },
    { name: "description", content: "Bergabung dan mengikuti aktivitas kelas finansial secara langsung." },
    { property: "og:title", content: "Kelas Langsung — Cerdas Finansial" },
    { property: "og:description", content: "Ikuti tahap Misi SSI yang dibuka guru secara langsung." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ]}),
  component: Kelas,
});

function Kelas() {
  const lms = useLms();
  const join = useServerFn(joinLiveSession);
  const refresh = useServerFn(getStudentSnapshot);
  const submit = useServerFn(submitLiveWork);
  const [code, setCode] = useState(lms.liveSession?.code ?? "");
  const [snapshot, setSnapshot] = useState<StudentSnapshot | null>(null);
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const load = async (quiet = false) => { const token = liveTokens.getStudent(); if (!token) return; try { setSnapshot(await refresh({ data: { studentToken: token } }) as StudentSnapshot); } catch (error) { if (!quiet) toast.error(error instanceof Error ? error.message : "Kelas belum dapat dimuat."); } };
  useEffect(() => { void load(true); const id = window.setInterval(() => void load(true), 2500); return () => window.clearInterval(id); }, []);
  if (!snapshot) return <Gate><section className="mx-auto max-w-lg"><div className="surface-card p-6 sm:p-8"><div className="text-center text-5xl">🏫</div><h1 className="mt-2 text-center text-2xl">Gabung Kelas Langsung</h1><p className="mt-2 text-center text-sm text-muted-foreground">Masukkan kode enam karakter dari guru.</p><label className="mt-6 grid gap-2 font-bold">Kode kelas<input aria-label="Kode kelas" value={code} onChange={(event) => setCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0,6))} maxLength={6} className="rounded-2xl border bg-background px-4 py-4 text-center font-display text-3xl font-black tracking-widest" /></label><Button disabled={busy || code.length !== 6} className="mt-4 w-full" size="lg" onClick={async () => { setBusy(true); try { const result = await join({ data: { code, displayName: lms.nama, className: lms.kelas } }); liveTokens.setStudent(result.studentToken); setLms({ liveSession: { studentToken: result.studentToken, participantId: result.participantId, code } }); await load(); toast.success("Kamu sudah masuk kelas!"); } catch (error) { toast.error(error instanceof Error ? error.message : "Belum dapat bergabung."); } finally { setBusy(false); } }}>Gabung Sekarang</Button></div></section></Gate>;
  const step = snapshot.session.currentStep;
  const kind: SubmissionKind = step === 4 ? "argument" : step === 7 ? "reflection" : step === 5 ? "group_discussion" : "activity";
  const statusLabel = snapshot.session.status === "active" ? "Kelas aktif" : snapshot.session.status === "paused" ? "Kelas dijeda" : snapshot.session.status === "finished" ? "Sesi selesai" : "Menunggu guru";
  return <Gate><section className="mx-auto max-w-4xl">
    <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto]"><div><p className="font-bold text-primary">🔴 KELAS LANGSUNG • {snapshot.session.code}</p><h1 className="text-3xl">{snapshot.session.title}</h1><p className="mt-1 text-muted-foreground">{snapshot.participant.displayName} • {snapshot.participant.groupName ?? "Kelompok belum ditentukan"}</p></div><span className="h-fit rounded-full bg-mint-soft px-4 py-2 text-sm font-black">{statusLabel}</span></div>
    <div className="surface-card mt-6 overflow-hidden"><div className="bg-gradient-sky p-5 text-primary-foreground"><p className="text-sm font-black">TAHAP {step + 1} DARI 8</p><h2 className="text-2xl">{STEPS[step]}</h2></div><div className="p-5 sm:p-7"><Progress value={((step + 1) / 8) * 100} /><p className="mt-5 rounded-2xl bg-sunny-soft p-4 font-bold">Ikuti tahap yang dibuka guru. Halaman ini akan berpindah otomatis saat guru melanjutkan.</p>
      {snapshot.session.status === "active" && <><label className="mt-5 grid gap-2 font-bold">{step === 4 ? "Tuliskan klaim, data pendukung, alasan, dan akibatnya." : step === 7 ? "Apa yang berubah dalam cara berpikirmu, dan apa langkah berikutnya?" : step === 5 ? "Tuliskan hasil diskusi dan keputusan kelompokmu." : "Tuliskan jawaban untuk tahap ini."}<textarea aria-label="Jawaban aktivitas" value={answer} onChange={(event) => setAnswer(event.target.value.slice(0,1200))} maxLength={1200} className="min-h-36 rounded-2xl border bg-background p-4 font-normal" placeholder="Aku berpikir... karena data menunjukkan..." /></label><Button disabled={busy || answer.trim().length < 3} className="mt-4 w-full" size="lg" onClick={async () => { setBusy(true); try { await submit({ data: { studentToken: liveTokens.getStudent(), step, kind, content: { jawaban: answer.trim(), kelompok: snapshot.participant.groupName ?? "" } } }); setAnswer(""); await load(); toast.success("Jawaban terkirim dan guru dapat melihatnya."); } catch (error) { toast.error(error instanceof Error ? error.message : "Jawaban belum terkirim."); } finally { setBusy(false); } }}>Kirim Jawaban</Button></>}
      <div className="mt-5 grid gap-3 sm:grid-cols-2"><Link to="/misi/$slug" params={{ slug: snapshot.session.missionSlug }} className="rounded-xl bg-sky-soft p-3 text-center font-bold">Buka Misi SSI</Link><Link to="/evaluasi" className="rounded-xl bg-peach-soft p-3 text-center font-bold">Buka Kuis Berjenjang</Link></div>
      <p className="mt-5 text-center text-sm text-muted-foreground">Jawaban tersimpan: {snapshot.submissions.length}</p>
    </div></div>
  </section></Gate>;
}
