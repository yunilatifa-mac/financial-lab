import { supabase } from "@/integrations/supabase/client";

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

export async function recordStudentActivity(activityType: string, activityLabel: string) {
  const { data } = await supabase.auth.getUser();
  if (!data.user) return;
  await Promise.all([
    supabase.from("student_activity_logs").insert({ user_id: data.user.id, activity_type: activityType.slice(0, 50), activity_label: activityLabel.slice(0, 120) }),
    supabase.from("profiles").update({ last_active_at: new Date().toISOString() }).eq("user_id", data.user.id),
  ]);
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

export async function syncStudentFinance(input: { balance: number; period: "harian" | "mingguan"; dreamTarget?: string | null; depositAmount?: number }) {
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const balance = Math.max(0, Math.round(input.balance));
  await Promise.all([
    supabase.from("profiles").update({ savings_balance: balance, dream_target: input.dreamTarget?.slice(0, 60) ?? null, last_active_at: new Date().toISOString() }).eq("user_id", data.user.id),
    supabase.from("financial_snapshots").insert({ user_id: data.user.id, balance, period: input.period }),
  ]);
  const amount = Math.max(0, Math.round(input.depositAmount ?? 0));
  if (amount === 0) return null;
  const { data: activity } = await supabase
    .from("student_activity_logs")
    .insert({
      user_id: data.user.id,
      activity_type: "savings_deposit",
      activity_label: `Menabung ${amount.toLocaleString("id-ID")} rupiah`,
      metadata: { amount, balance },
    })
    .select("id,created_at")
    .single();
  if (!activity) return null;
  return { id: activity.id, amount, balance, createdAt: activity.created_at } satisfies SavingsEntry;
}
