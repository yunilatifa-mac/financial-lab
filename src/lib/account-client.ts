import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { buildFinanceRecap, financePeriod, type FinanceRecap } from "./finance-recap";
import { notifyFinanceUpdated } from "./finance-refresh";
export type { FinanceDay, FinanceRecap } from "./finance-recap";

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
  const { data: rows, count, error } = await supabase
    .from("student_activity_logs")
    .select("id,metadata,created_at", { count: "exact" })
    .eq("user_id", data.user.id)
    .eq("activity_type", "savings_deposit")
    .order("created_at", { ascending: false })
    .limit(5);
  if (error) throw new Error("Riwayat menabung belum dapat dimuat.");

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
  if (!data.user) throw new Error("Masuk dengan akun siswa untuk menyimpan transaksi.");
  const amount = Math.max(0, Math.round(input.depositAmount ?? input.withdrawAmount ?? 0));
  if (amount === 0) {
    const { error } = await supabase.from("profiles").update({
      ...(input.dreamTarget !== undefined ? { dream_target: input.dreamTarget?.slice(0, 60) ?? null } : {}),
      last_active_at: new Date().toISOString(),
    }).eq("user_id", data.user.id);
    if (error) throw new Error("Impian belum dapat disimpan.");
    return null;
  }
  const isDeposit = (input.depositAmount ?? 0) > 0;
  const { data: activity, error } = await supabase
    .rpc("record_savings_transaction", { p_amount: amount, p_kind: isDeposit ? "deposit" : "withdrawal", p_period: input.period })
    .single();
  if (error || !activity) throw new Error(error?.message.includes("INSUFFICIENT_BALANCE") ? "Saldo celenganmu belum cukup." : "Transaksi belum tersimpan. Periksa koneksimu, lalu coba lagi.");
  notifyFinanceUpdated();
  return { id: activity.id, amount: activity.amount, balance: activity.balance, createdAt: activity.created_at } satisfies SavingsEntry;
}

export async function getSavingsBalance(): Promise<number> {
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new Error("Masuk dengan akun siswa untuk melihat saldo.");
  const { data: profile, error } = await supabase.from("profiles").select("savings_balance").eq("user_id", data.user.id).single();
  if (error || !profile) throw new Error("Saldo belum dapat dimuat.");
  return profile.savings_balance;
}

export async function getFinanceRecap(dayCount: 7 | 30): Promise<FinanceRecap> {
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new Error("Masuk dengan akun siswa untuk melihat rekap.");
  const { since } = financePeriod(dayCount);
  const rows = [];
  for (let offset = 0; ; offset += 1000) {
    const { data: page, error } = await supabase
    .from("student_activity_logs")
    .select("activity_type,metadata,created_at")
    .eq("user_id", data.user.id)
    .in("activity_type", ["savings_deposit", "savings_withdrawal"])
    .gte("created_at", since.toISOString())
    .order("created_at", { ascending: true }).order("id", { ascending: true })
    .range(offset, offset + 999);
    if (error) throw new Error("Rekap belum dapat dimuat. Periksa koneksimu.");
    rows.push(...(page ?? []));
    if (!page || page.length < 1000) break;
  }
  return buildFinanceRecap(rows, dayCount, await getSavingsBalance());
}
