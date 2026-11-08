import { supabase } from "@/integrations/supabase/client";
import { financeEntrySchema, type FinanceEntry, type FinanceEntryInput } from "@/lib/finance-ledger";

export async function getFinanceEntries(): Promise<FinanceEntry[]> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw new Error("Masuk ke akun siswa untuk melihat catatan keuangan.");
  const entries: FinanceEntry[] = [];
  for (let offset = 0; ; offset += 500) {
    const { data: rows, error: readError } = await supabase.from("student_activity_logs")
      .select("id,metadata").eq("user_id", data.user.id).eq("activity_type", "finance_entry")
      .order("created_at", { ascending: false }).order("id", { ascending: false }).range(offset, offset + 499);
    if (readError) throw new Error("Catatan keuangan belum bisa dibuka. Coba lagi.");
    for (const row of rows ?? []) {
      const parsed = financeEntrySchema.safeParse(row.metadata);
      if (parsed.success) entries.push({ id: row.id, ...parsed.data });
    }
    if (!rows || rows.length < 500) break;
  }
  return entries.sort((a, b) => b.date.localeCompare(a.date));
}

export async function saveFinanceEntry(input: FinanceEntryInput): Promise<FinanceEntry> {
  const entry = financeEntrySchema.parse(input);
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw new Error("Masuk ke akun siswa untuk menyimpan catatan.");
  const { data: row, error: saveError } = await supabase.from("student_activity_logs").insert({
    user_id: data.user.id,
    activity_type: "finance_entry",
    activity_label: `${entry.kind === "income" ? "Pemasukan" : "Pengeluaran"}: ${entry.description}`.slice(0, 120),
    metadata: entry,
  }).select("id").single();
  if (saveError || !row) throw new Error("Catatan belum tersimpan. Coba lagi.");
  return { id: row.id, ...entry };
}