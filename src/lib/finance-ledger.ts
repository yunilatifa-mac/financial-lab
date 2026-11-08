import { z } from "zod";

export const financeEntrySchema = z.object({
  kind: z.enum(["income", "expense"]),
  amount: z.number().int().positive("Nominal harus lebih dari nol."),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal belum benar.").refine((value) => {
    const parsed = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  }, "Tanggal belum benar."),
  description: z.string().trim().min(1, "Isi keterangan terlebih dahulu.").max(120),
});

export type FinanceEntryInput = z.infer<typeof financeEntrySchema>;
export type FinanceEntry = FinanceEntryInput & { id: string };

export function summarizeFinance(entries: FinanceEntry[]) {
  const income = entries.filter((entry) => entry.kind === "income").reduce((sum, entry) => sum + entry.amount, 0);
  const expense = entries.filter((entry) => entry.kind === "expense").reduce((sum, entry) => sum + entry.amount, 0);
  return { income, expense, difference: income - expense };
}

export function financeChartData(entries: FinanceEntry[], monthly: boolean) {
  const groups = new Map<string, { date: string; income: number; expense: number }>();
  for (const entry of entries) {
    const date = monthly ? entry.date.slice(0, 7) : entry.date;
    const group = groups.get(date) ?? { date, income: 0, expense: 0 };
    group[entry.kind] += entry.amount;
    groups.set(date, group);
  }
  return [...groups.values()].sort((a, b) => a.date.localeCompare(b.date));
}

export function localDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}