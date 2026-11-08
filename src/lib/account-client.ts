import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";

export type SavingsEntry = {
  id: string;
  amount: number;
  balance: number;
  createdAt: string;
};

export type SavingsHistory = {
  entries: SavingsEntry[];
  total: number;
};

export async function recordStudentActivity(activityType: string, activityLabel: string, metadata: Record<string, Json | undefined> = {}) {
  const { data } = await supabase.auth.getUser();
  if (!data.user) return;
  await Promise.all([
    supabase.from("student_activity_logs").insert({ user_id: data.user.id, activity_type: activityType.slice(0, 50), activity_label: activityLabel.slice(0, 120), metadata }),
    supabase.from("profiles").update({ last_active_at: new Date().toISOString() }).eq("user_id", data.user.id),
  ]);
}

export async function syncStudentChapterProgress(chapterSlugs: string[]) {
  const uniqueSlugs = [...new Set(chapterSlugs)].slice(0, 11);
  if (!uniqueSlugs.length) return;
  const { data } = await supabase.auth.getUser();
  if (!data.user) return;
  const { data: rows } = await supabase
    .from("student_activity_logs")
    .select("metadata")
    .eq("user_id", data.user.id)
    .eq("activity_type", "chapter_completed");
  const recorded = new Set((rows ?? []).flatMap((row) => {
    const metadata = row.metadata;
    if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) return [];
    return typeof metadata["chapterSlug"] === "string" ? [metadata["chapterSlug"]] : [];
  }));
  const missing = uniqueSlugs.filter((slug) => !recorded.has(slug));
  if (!missing.length) return;
  await supabase.from("student_activity_logs").insert(missing.map((slug) => ({
    user_id: data.user.id,
    activity_type: "chapter_completed",
    activity_label: `Menyelesaikan materi: ${slug}`,
    metadata: { chapterSlug: slug },
  })));
}

export async function submitChapterToTeacher(input: {
  chapterSlug: string;
  chapterNumber: number;
  chapterTitle: string;
  practiceScore: number;
  practiceTotal: number;
  reflection: string;
}) {
  const { data, error: userError } = await supabase.auth.getUser();
  if (userError || !data.user) return { status: "login_required" as const };
  const { data: rows, error: readError } = await supabase
    .from("student_activity_logs")
    .select("metadata")
    .eq("user_id", data.user.id)
    .eq("activity_type", "chapter_completed");
  if (readError) throw new Error("Progres belum dapat diperiksa.");
  const alreadySubmitted = (rows ?? []).some((row) => {
    const metadata = row.metadata;
    return metadata && typeof metadata === "object" && !Array.isArray(metadata) && metadata["chapterSlug"] === input.chapterSlug;
  });
  if (alreadySubmitted) return { status: "already_submitted" as const };
  const practicePercent = input.practiceTotal > 0 ? Math.round(input.practiceScore / input.practiceTotal * 100) : 0;
  const { error } = await supabase.from("student_activity_logs").insert({
    user_id: data.user.id,
    activity_type: "chapter_completed",
    activity_label: `Menyerahkan Bab ${input.chapterNumber}: ${input.chapterTitle}`,
    metadata: {
      chapterSlug: input.chapterSlug,
      chapterNumber: input.chapterNumber,
      practiceScore: input.practiceScore,
      practiceTotal: input.practiceTotal,
      practicePercent,
      reflection: input.reflection.slice(0, 700),
      submittedToTeacher: true,
    },
  });
  if (error) throw new Error("Progres belum dapat diserahkan kepada guru.");
  await supabase.from("profiles").update({ last_active_at: new Date().toISOString() }).eq("user_id", data.user.id);
  return { status: "submitted" as const };
}

export async function getSavingsHistory(): Promise<SavingsHistory> {
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { entries: [], total: 0 };
  const { data: rows, count } = await supabase
    .from("student_activity_logs")
    .select("id,metadata,created_at", { count: "exact" })
    .eq("user_id", data.user.id)
    .eq("activity_type", "savings_deposit")
    .order("created_at", { ascending: false })
    .limit(5);

  const entries = (rows ?? []).flatMap((row) => {
    const metadata = row.metadata;
    if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) return [];
    const amount = metadata["amount"];
    const balance = metadata["balance"];
    if (typeof amount !== "number" || typeof balance !== "number") return [];
    return [{ id: row.id, amount, balance, createdAt: row.created_at }];
  });
  return { entries, total: count ?? entries.length };
}

export async function syncStudentFinance(input: { balance: number; period: "harian" | "mingguan"; dreamTarget?: string | null; depositAmount?: number; withdrawAmount?: number }) {
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const balance = Math.max(0, Math.round(input.balance));
  await Promise.all([
    supabase.from("profiles").update({ savings_balance: balance, dream_target: input.dreamTarget?.slice(0, 60) ?? null, last_active_at: new Date().toISOString() }).eq("user_id", data.user.id),
    supabase.from("financial_snapshots").insert({ user_id: data.user.id, balance, period: input.period }),
  ]);
  const amount = Math.max(0, Math.round(input.depositAmount ?? input.withdrawAmount ?? 0));
  if (amount === 0) return null;
  const isDeposit = (input.depositAmount ?? 0) > 0;
  const { data: activity } = await supabase
    .from("student_activity_logs")
    .insert({
      user_id: data.user.id,
      activity_type: isDeposit ? "savings_deposit" : "savings_withdrawal",
      activity_label: isDeposit ? `Menabung ${amount.toLocaleString("id-ID")} rupiah` : `Mengambil ${amount.toLocaleString("id-ID")} rupiah`,
      metadata: { amount, balance },
    })
    .select("id,created_at")
    .single();
  if (!activity) return null;
  return { id: activity.id, amount, balance, createdAt: activity.created_at } satisfies SavingsEntry;
}

export type FinanceDay = {
  date: string;
  label: string;
  income: number;
  expense: number;
};

export type FinanceRecap = {
  days: FinanceDay[];
  totalIncome: number;
  totalExpense: number;
  depositCount: number;
  withdrawalCount: number;
};

export async function getFinanceRecap(dayCount: 7 | 30): Promise<FinanceRecap> {
  const empty: FinanceRecap = { days: [], totalIncome: 0, totalExpense: 0, depositCount: 0, withdrawalCount: 0 };
  const { data } = await supabase.auth.getUser();
  if (!data.user) return empty;
  const since = new Date();
  since.setHours(0, 0, 0, 0);
  since.setDate(since.getDate() - (dayCount - 1));
  const { data: rows } = await supabase
    .from("student_activity_logs")
    .select("activity_type,metadata,created_at")
    .eq("user_id", data.user.id)
    .in("activity_type", ["savings_deposit", "savings_withdrawal"])
    .gte("created_at", since.toISOString())
    .order("created_at", { ascending: true })
    .limit(500);

  const dayMap = new Map<string, FinanceDay>();
  for (let i = 0; i < dayCount; i++) {
    const day = new Date(since);
    day.setDate(since.getDate() + i);
    const key = day.toISOString().slice(0, 10);
    dayMap.set(key, {
      date: key,
      label: new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short" }).format(day),
      income: 0,
      expense: 0,
    });
  }

  const recap: FinanceRecap = { ...empty, days: [] };
  for (const row of rows ?? []) {
    const metadata = row.metadata;
    if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) continue;
    const amount = metadata["amount"];
    if (typeof amount !== "number") continue;
    const key = row.created_at.slice(0, 10);
    const day = dayMap.get(key);
    if (!day) continue;
    if (row.activity_type === "savings_deposit") {
      day.income += amount;
      recap.totalIncome += amount;
      recap.depositCount += 1;
    } else {
      day.expense += amount;
      recap.totalExpense += amount;
      recap.withdrawalCount += 1;
    }
  }
  recap.days = [...dayMap.values()];
  return recap;
}
