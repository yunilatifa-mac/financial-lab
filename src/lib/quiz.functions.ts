import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { questionsFor } from "@/lib/quiz-data";
import type { QuizKind, QuizSkill } from "@/lib/quiz-public";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

const levelSchema = z.object({ level: z.number().int().min(1).max(3) });
const submitSchema = z.object({ level: z.number().int().min(1).max(3), answers: z.record(z.string(), z.number().int().min(0).max(3)) });

type Attempt = { level:number; attempt_number:number; literacy_score:number; numeracy_score:number; integration_score:number; total_score:number; passed:boolean; practice_areas:string[]; points:number; completed_at:string };

function summarize(rows: Attempt[]) {
  return [1,2,3].map((level) => {
    const attempts = rows.filter((row) => row.level === level);
    const best = [...attempts].sort((a,b) => b.total_score-a.total_score)[0] ?? null;
    return { level, attempts: attempts.length, best };
  });
}

async function assertUnlocked(admin: SupabaseClient<Database>, userId:string, level:number) {
  if (level === 1) return;
  const { data } = await admin.from("quiz_attempts").select("passed").eq("user_id",userId).eq("level",level-1).eq("passed",true).limit(1);
  if (!data?.length) throw new Error(`Selesaikan Level ${level-1} dengan nilai minimal 70% terlebih dahulu.`);
}

export const getQuizProgress = createServerFn({ method:"GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from("quiz_attempts").select("level,attempt_number,literacy_score,numeracy_score,integration_score,total_score,passed,practice_areas,points,completed_at").eq("user_id",context.userId).order("completed_at",{ascending:false});
  if (error) throw new Error("Progres kuis belum dapat dimuat.");
  return { levels:summarize((data ?? []) as Attempt[]), totalPoints:(data ?? []).reduce((sum,row) => sum+row.points,0) };
});

export const getQuizQuestions = createServerFn({ method:"POST" }).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>levelSchema.parse(input)).handler(async ({ data, context }) => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  await assertUnlocked(supabaseAdmin,context.userId,data.level);
  return questionsFor(data.level).map(({correct,explanation,...question})=>question);
});

export const submitQuizAttempt = createServerFn({ method:"POST" }).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>submitSchema.parse(input)).handler(async ({ data, context }) => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  await assertUnlocked(supabaseAdmin,context.userId,data.level);
  const questions=questionsFor(data.level);
  if (questions.length!==10 || questions.some((item)=>data.answers[item.id]===undefined)) throw new Error("Jawab semua soal sebelum menyelesaikan level.");
  const correct=questions.filter((item)=>data.answers[item.id]===item.correct);
  const scoreFor=(kind:QuizKind)=>{const items=questions.filter((item)=>item.kind===kind);return Math.round(correct.filter((item)=>item.kind===kind).length/items.length*100)};
  const literacyScore=scoreFor("literacy"), numeracyScore=scoreFor("numeracy"), integrationScore=scoreFor("integration");
  const totalScore=correct.length*10, passed=totalScore>=70;
  const labels:Record<QuizSkill,string>={priority:"Prioritas",calculation:"Operasi Hitung",saving:"Menabung",data:"Membaca Data",security:"Keamanan",planning:"Perencanaan"};
  const practiceAreas=Array.from(new Set(questions.filter((item)=>data.answers[item.id]!==item.correct).map((item)=>labels[item.skill]))).slice(0,3);
  const { count }=await supabaseAdmin.from("quiz_attempts").select("id",{count:"exact",head:true}).eq("user_id",context.userId).eq("level",data.level);
  const attemptNumber=(count ?? 0)+1, points=correct.length*5+(passed?25:0);
  const { error }=await supabaseAdmin.from("quiz_attempts").insert({user_id:context.userId,level:data.level,attempt_number:attemptNumber,answers:data.answers,literacy_score:literacyScore,numeracy_score:numeracyScore,integration_score:integrationScore,total_score:totalScore,passed,practice_areas:practiceAreas,points});
  if(error) throw new Error("Hasil kuis belum dapat disimpan.");
  await supabaseAdmin.from("student_activity_logs").insert({user_id:context.userId,activity_type:"quiz_attempt",activity_label:`Kuis Level ${data.level}: ${totalScore}%`,metadata:{level:data.level,totalScore,passed}});
  return {level:data.level,attemptNumber,literacyScore,numeracyScore,integrationScore,totalScore,passed,practiceAreas,points,correctAnswers:Object.fromEntries(questions.map((item)=>[item.id,item.correct])),explanations:Object.fromEntries(questions.map((item)=>[item.id,item.explanation]))};
});