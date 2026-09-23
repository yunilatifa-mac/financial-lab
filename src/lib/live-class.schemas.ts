import { z } from "zod";

export type LiveValue = string | number | boolean | null | LiveValue[] | { [key: string]: LiveValue };

export const STEPS = ["Pemantik", "Temukan Isu", "Cari Bukti", "Hitung", "Argumentasi", "Keputusan", "Aksi", "Refleksi"] as const;
export type SubmissionKind = "activity" | "argument" | "reflection" | "group_discussion";
export type AssessmentPhase = "diagnostic" | "posttest";

const token = z.string().min(32).max(160);
const score = z.number().int().min(1).max(4);

export const createSessionSchema = z.object({
  title: z.string().trim().min(1).max(100),
  missionSlug: z.string().trim().min(1).max(80),
  durationMinutes: z.number().int().min(10).max(180),
});
export const teacherTokenSchema = z.object({ teacherToken: token });
export const joinSessionSchema = z.object({
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{6}$/),
  displayName: z.string().trim().min(1).max(40),
  className: z.string().trim().min(1).max(20),
});
export const studentTokenSchema = z.object({ studentToken: token });
export const updateSessionSchema = z.object({
  teacherToken: token,
  currentStep: z.number().int().min(0).max(7).optional(),
  status: z.enum(["waiting", "active", "paused", "finished"]).optional(),
  sequenceLocked: z.boolean().optional(),
  teacherJournal: z.string().max(4000).optional(),
});
export const assignGroupsSchema = z.object({
  teacherToken: token,
  assignments: z.array(z.object({ participantId: z.string().uuid(), groupName: z.string().trim().min(1).max(30) })).max(200),
});
export const submissionSchema = z.object({
  studentToken: token,
  step: z.number().int().min(0).max(7),
  kind: z.enum(["activity", "argument", "reflection", "group_discussion"]),
  content: z.record(z.string(), z.union([z.string().max(1200), z.number(), z.boolean(), z.null()])),
});
export const assessmentSchema = z.object({
  studentToken: token,
  phase: z.enum(["diagnostic", "posttest"]),
  numeracyScore: score,
  argumentationScore: score,
  decisionScore: score,
  reflectionScore: score,
  notes: z.string().max(1000),
});
export const feedbackSchema = z.object({
  argument: z.string().trim().min(5).max(1200),
  reflection: z.string().trim().min(5).max(1200),
  missionTitle: z.string().trim().min(1).max(120),
  dataContext: z.string().trim().max(1800),
  studentToken: token.optional(),
  step: z.number().int().min(0).max(7).optional(),
});

export type TeacherSnapshot = {
  session: { id: string; code: string; title: string; missionSlug: string; currentStep: number; sequenceLocked: boolean; durationMinutes: number; status: string; teacherJournal: string; startedAt: string | null; createdAt: string };
  participants: Array<{ id: string; displayName: string; className: string; groupName: string | null; status: string; currentStep: number; lastSeenAt: string }>;
  submissions: Array<{ id: string; participantId: string; step: number; kind: string; content: { [key: string]: LiveValue }; aiFeedback: { [key: string]: LiveValue } | null; submittedAt: string }>;
  assessments: Array<{ participantId: string; phase: string; numeracyScore: number; argumentationScore: number; decisionScore: number; reflectionScore: number; notes: string }>;
};

export type StudentSnapshot = {
  session: TeacherSnapshot["session"];
  participant: TeacherSnapshot["participants"][number];
  submissions: TeacherSnapshot["submissions"];
};
