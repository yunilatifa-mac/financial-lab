import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Gate } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { saveLiveAssessment } from "@/lib/live-class.functions";
import { liveTokens } from "@/lib/live-client";

export const Route = createFileRoute("/evaluasi")({
  head: () => ({ meta: [
    { title: "Cek Perkembanganku — Cerdas Finansial" },
    { name: "description", content: "Diagnostik dan posttest literasi finansial siswa kelas VI." },
    { property: "og:title", content: "Cek Perkembanganku — Cerdas Finansial" },
    { property: "og:description", content: "Bandingkan perkembangan numerasi, argumentasi, keputusan, dan refleksi." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ]}),
  component: Evaluasi,
});

const questions = [
  ["numeracyScore", "🧮 Numerasi", "Aku dapat menghitung dan memeriksa angka sebelum memilih."],
  ["argumentationScore", "🗣️ Argumentasi", "Aku dapat memakai bukti untuk menjelaskan alasanku."],
  ["decisionScore", "🧭 Keputusan", "Aku mempertimbangkan kebutuhan, pilihan, dan akibatnya."],
  ["reflectionScore", "🌱 Refleksi", "Aku dapat menjelaskan perubahan cara berpikirku."],
] as const;

type Scores = { numeracyScore: number; argumentationScore: number; decisionScore: number; reflectionScore: number };
const initial: Scores = { numeracyScore: 1, argumentationScore: 1, decisionScore: 1, reflectionScore: 1 };

function Evaluasi() {
  const save = useServerFn(saveLiveAssessment);
  const [phase, setPhase] = useState<"diagnostic" | "posttest">("diagnostic");
  const [scores, setScores] = useState(initial);
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const total = Object.values(scores).reduce((a, b) => a + b, 0);
  return <Gate><section className="mx-auto max-w-3xl">
    <p className="font-bold text-primary">📊 CEK PERKEMBANGANKU</p><h1 className="text-3xl">Sebelum dan Sesudah Belajar</h1>
    <p className="mt-2 text-muted-foreground">Bukan nilai uang dan bukan ranking. Jawab jujur agar perkembanganmu terlihat.</p>
    <div className="surface-card mt-6 p-5 sm:p-7">
      <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted p-1">
        <Button variant={phase === "diagnostic" ? "default" : "ghost"} onClick={() => setPhase("diagnostic")}>Sebelum belajar</Button>
        <Button variant={phase === "posttest" ? "default" : "ghost"} onClick={() => setPhase("posttest")}>Sesudah belajar</Button>
      </div>
      <div className="mt-6 grid gap-5">{questions.map(([key, title, text]) => <div key={key}>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3"><div><h2 className="text-lg">{title}</h2><p className="text-sm text-muted-foreground">{text}</p></div><b>{scores[key]} / 4</b></div>
        <div className="mt-3 grid grid-cols-4 gap-2">{[1,2,3,4].map((value) => <Button key={value} variant={scores[key] === value ? "default" : "outline"} onClick={() => setScores((old) => ({ ...old, [key]: value }))}>{value}</Button>)}</div>
      </div>)}</div>
      <Progress className="mt-6" value={(total / 16) * 100} />
      <label className="mt-5 grid gap-2 font-bold">Catatan singkat<textarea value={notes} onChange={(event) => setNotes(event.target.value.slice(0,1000))} maxLength={1000} placeholder="Apa yang terasa mudah atau masih ingin kamu latih?" className="min-h-24 rounded-2xl border bg-background p-4 font-normal" /></label>
      <Button disabled={busy} className="mt-5 w-full" size="lg" onClick={async () => { const studentToken = liveTokens.getStudent(); if (!studentToken) { toast.error("Gabung ke kelas langsung terlebih dahulu."); return; } setBusy(true); try { await save({ data: { studentToken, phase, ...scores, notes } }); toast.success(phase === "diagnostic" ? "Diagnostik tersimpan." : "Posttest tersimpan. Perkembanganmu siap dibandingkan!"); } catch (error) { toast.error(error instanceof Error ? error.message : "Evaluasi belum tersimpan."); } finally { setBusy(false); } }}>Simpan {phase === "diagnostic" ? "Diagnostik" : "Posttest"}</Button>
    </div>
  </section></Gate>;
}
