import { supabase } from "@/integrations/supabase/client";

export async function recordStudentActivity(activityType: string, activityLabel: string) {
  const { data } = await supabase.auth.getUser();
  if (!data.user) return;
  await Promise.all([
    supabase.from("student_activity_logs").insert({ user_id: data.user.id, activity_type: activityType.slice(0, 50), activity_label: activityLabel.slice(0, 120) }),
    supabase.from("profiles").update({ last_active_at: new Date().toISOString() }).eq("user_id", data.user.id),
  ]);
}

export async function syncStudentFinance(input: { balance: number; period: "harian" | "mingguan"; dreamTarget?: string | null }) {
  const { data } = await supabase.auth.getUser();
  if (!data.user) return;
  const balance = Math.max(0, Math.round(input.balance));
  await Promise.all([
    supabase.from("profiles").update({ savings_balance: balance, dream_target: input.dreamTarget?.slice(0, 60) ?? null, last_active_at: new Date().toISOString() }).eq("user_id", data.user.id),
    supabase.from("financial_snapshots").insert({ user_id: data.user.id, balance, period: input.period }),
  ]);
}
