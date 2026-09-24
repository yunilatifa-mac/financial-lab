import { createServerFn } from "@tanstack/react-start";
import {
  assessmentSchema,
  assignGroupsSchema,
  createSessionSchema,
  joinSessionSchema,
  studentTokenSchema,
  submissionSchema,
  teacherTokenSchema,
  updateSessionSchema,
  type StudentSnapshot,
  type TeacherSnapshot,
  type LiveValue,
} from "./live-class.schemas";
import type { Database } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function randomCode(length: number) {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
}
function randomToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}
async function hash(value: string) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
async function admin() {
  return (await import("@/integrations/supabase/client.server")).supabaseAdmin;
}
async function teacherSession(teacherToken: string) {
  const client = await admin();
  const { data, error } = await client.from("live_sessions").select("*").eq("teacher_token_hash", await hash(teacherToken)).maybeSingle();
  if (error || !data) throw new Error("Sesi guru tidak ditemukan.");
  return data;
}
async function studentParticipant(studentToken: string) {
  const client = await admin();
  const { data, error } = await client.from("live_participants").select("*").eq("student_token_hash", await hash(studentToken)).maybeSingle();
  if (error || !data) throw new Error("Akses siswa tidak ditemukan. Silakan bergabung kembali.");
  return data;
}
type SessionRow = Database["public"]["Tables"]["live_sessions"]["Row"];
type SessionUpdate = Database["public"]["Tables"]["live_sessions"]["Update"];
function sessionDto(row: SessionRow) {
  return { id: row.id, code: row.code, title: row.title, missionSlug: row.mission_slug, currentStep: row.current_step, sequenceLocked: row.sequence_locked, durationMinutes: row.duration_minutes, status: row.status, teacherJournal: row.teacher_journal, startedAt: row.started_at, createdAt: row.created_at };
}

async function requireAdmin(context: { supabase: { from: (table: "user_roles") => any }; userId: string }) {
  const { data } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
  if (!data) throw new Error("Akses khusus guru dan admin.");
}

export const createLiveSession = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => createSessionSchema.parse(input)).handler(async ({ data, context }) => {
  await requireAdmin(context);
  const client = await admin();
  const teacherToken = randomToken();
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = randomCode(6);
    const { data: row, error } = await client.from("live_sessions").insert({ code, teacher_token_hash: await hash(teacherToken), title: data.title, mission_slug: data.missionSlug, duration_minutes: data.durationMinutes }).select("*").single();
    if (!error && row) return { teacherToken, session: sessionDto(row) };
    if (error?.code !== "23505") throw new Error("Sesi belum dapat dibuat. Coba lagi.");
  }
  throw new Error("Kode kelas belum dapat dibuat. Coba lagi.");
});

export const joinLiveSession = createServerFn({ method: "POST" }).inputValidator((input: unknown) => joinSessionSchema.parse(input)).handler(async ({ data }) => {
  const client = await admin();
  const { data: session, error: sessionError } = await client.from("live_sessions").select("*").eq("code", data.code).neq("status", "finished").maybeSingle();
  if (sessionError || !session) throw new Error("Kode kelas tidak ditemukan atau sesi sudah selesai.");
  const studentToken = randomToken();
  const { data: participant, error } = await client.from("live_participants").insert({ session_id: session.id, student_token_hash: await hash(studentToken), display_name: data.displayName, class_name: data.className, current_step: session.current_step }).select("*").single();
  if (error?.code === "23505") throw new Error("Nama itu sudah dipakai di kelas ini. Tambahkan inisial agar berbeda.");
  if (error || !participant) throw new Error("Belum dapat bergabung. Coba lagi.");
  return { studentToken, session: sessionDto(session), participantId: participant.id };
});

export const getTeacherSnapshot = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => teacherTokenSchema.parse(input)).handler(async ({ data, context }): Promise<TeacherSnapshot> => {
  await requireAdmin(context);
  const client = await admin();
  const session = await teacherSession(data.teacherToken);
  const [{ data: participants, error: pe }, { data: submissions, error: se }, { data: assessments, error: ae }] = await Promise.all([
    client.from("live_participants").select("*").eq("session_id", session.id).order("created_at"),
    client.from("live_submissions").select("*").eq("session_id", session.id).order("submitted_at", { ascending: false }),
    client.from("live_assessments").select("*").eq("session_id", session.id),
  ]);
  if (pe || se || ae) throw new Error("Data kelas belum dapat dimuat.");
  return {
    session: sessionDto(session),
    participants: (participants ?? []).map((p) => ({ id: p.id, displayName: p.display_name, className: p.class_name, groupName: p.group_name, status: p.status, currentStep: p.current_step, lastSeenAt: p.last_seen_at })),
    submissions: (submissions ?? []).map((s) => ({ id: s.id, participantId: s.participant_id, step: s.step, kind: s.kind, content: s.content as { [key: string]: LiveValue }, aiFeedback: s.ai_feedback as { [key: string]: LiveValue } | null, submittedAt: s.submitted_at })),
    assessments: (assessments ?? []).map((a) => ({ participantId: a.participant_id, phase: a.phase, numeracyScore: a.numeracy_score, argumentationScore: a.argumentation_score, decisionScore: a.decision_score, reflectionScore: a.reflection_score, notes: a.notes })),
  };
});

export const getStudentSnapshot = createServerFn({ method: "POST" }).inputValidator((input: unknown) => studentTokenSchema.parse(input)).handler(async ({ data }): Promise<StudentSnapshot> => {
  const client = await admin();
  const participant = await studentParticipant(data.studentToken);
  const { data: session, error } = await client.from("live_sessions").select("*").eq("id", participant.session_id).single();
  if (error || !session) throw new Error("Sesi kelas tidak tersedia.");
  await client.from("live_participants").update({ last_seen_at: new Date().toISOString(), status: session.status === "active" ? "active" : "waiting", current_step: session.current_step }).eq("id", participant.id);
  const { data: submissions } = await client.from("live_submissions").select("*").eq("participant_id", participant.id).order("submitted_at", { ascending: false });
  return {
    session: sessionDto(session),
    participant: { id: participant.id, displayName: participant.display_name, className: participant.class_name, groupName: participant.group_name, status: participant.status, currentStep: session.current_step, lastSeenAt: participant.last_seen_at },
    submissions: (submissions ?? []).map((s) => ({ id: s.id, participantId: s.participant_id, step: s.step, kind: s.kind, content: s.content as { [key: string]: LiveValue }, aiFeedback: s.ai_feedback as { [key: string]: LiveValue } | null, submittedAt: s.submitted_at })),
  };
});

export const updateLiveSession = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => updateSessionSchema.parse(input)).handler(async ({ data, context }) => {
  await requireAdmin(context);
  const client = await admin();
  const session = await teacherSession(data.teacherToken);
  const patch: SessionUpdate = {};
  if (data.currentStep !== undefined) patch.current_step = data.currentStep;
  if (data.sequenceLocked !== undefined) patch.sequence_locked = data.sequenceLocked;
  if (data.teacherJournal !== undefined) patch.teacher_journal = data.teacherJournal;
  if (data.status !== undefined) { patch.status = data.status; if (data.status === "active" && !session.started_at) patch.started_at = new Date().toISOString(); if (data.status === "finished") patch.finished_at = new Date().toISOString(); }
  const { error } = await client.from("live_sessions").update(patch).eq("id", session.id);
  if (error) throw new Error("Kontrol kelas belum tersimpan.");
  return { ok: true };
});

export const assignLiveGroups = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => assignGroupsSchema.parse(input)).handler(async ({ data, context }) => {
  await requireAdmin(context);
  const client = await admin();
  const session = await teacherSession(data.teacherToken);
  await Promise.all(data.assignments.map(async (item) => {
    const { error } = await client.from("live_participants").update({ group_name: item.groupName }).eq("id", item.participantId).eq("session_id", session.id);
    if (error) throw error;
  }));
  return { ok: true };
});

export const submitLiveWork = createServerFn({ method: "POST" }).inputValidator((input: unknown) => submissionSchema.parse(input)).handler(async ({ data }) => {
  const client = await admin();
  const participant = await studentParticipant(data.studentToken);
  const { data: session } = await client.from("live_sessions").select("current_step,sequence_locked,status").eq("id", participant.session_id).single();
  if (!session || session.status !== "active") throw new Error("Guru belum membuka aktivitas ini.");
  if (session.sequence_locked && data.step !== session.current_step) throw new Error("Ikuti tahap yang sedang dibuka guru, ya.");
  const { error } = await client.from("live_submissions").upsert({ session_id: participant.session_id, participant_id: participant.id, step: data.step, kind: data.kind, content: data.content, submitted_at: new Date().toISOString() }, { onConflict: "participant_id,step,kind" });
  if (error) throw new Error("Jawaban belum tersimpan. Coba lagi.");
  await client.from("live_participants").update({ status: "submitted", current_step: data.step, last_seen_at: new Date().toISOString() }).eq("id", participant.id);
  return { ok: true };
});

export const saveLiveAssessment = createServerFn({ method: "POST" }).inputValidator((input: unknown) => assessmentSchema.parse(input)).handler(async ({ data }) => {
  const client = await admin();
  const participant = await studentParticipant(data.studentToken);
  const { error } = await client.from("live_assessments").upsert({ session_id: participant.session_id, participant_id: participant.id, phase: data.phase, numeracy_score: data.numeracyScore, argumentation_score: data.argumentationScore, decision_score: data.decisionScore, reflection_score: data.reflectionScore, notes: data.notes }, { onConflict: "participant_id,phase" });
  if (error) throw new Error("Evaluasi belum tersimpan. Coba lagi.");
  return { ok: true };
});
