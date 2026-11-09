export type FinanceDay = { date: string; label: string; income: number; expense: number };
export type FinanceRecap = { days: FinanceDay[]; totalIncome: number; totalExpense: number; depositCount: number; withdrawalCount: number; savingsBalance: number };
type FinanceActivity = { activity_type: string; metadata: unknown; created_at: string };
const jakartaDate = (date: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);

export function financePeriod(dayCount: 7 | 30, now = new Date()) {
  const end = jakartaDate(now);
  const since = new Date(`${end}T00:00:00+07:00`);
  since.setUTCDate(since.getUTCDate() - dayCount + 1);
  return { since, end };
}

export function buildFinanceRecap(rows: FinanceActivity[], dayCount: 7 | 30, savingsBalance: number, now = new Date()): FinanceRecap {
  const { since } = financePeriod(dayCount, now);
  const days: FinanceDay[] = Array.from({ length: dayCount }, (_, i) => {
    const day = new Date(since.getTime() + i * 86400000);
    return { date: jakartaDate(day), label: new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "short" }).format(day), income: 0, expense: 0 };
  });
  const dayMap = new Map(days.map(day => [day.date, day]));
  const recap: FinanceRecap = { days, savingsBalance, totalIncome: 0, totalExpense: 0, depositCount: 0, withdrawalCount: 0 };
  for (const row of rows) {
    const metadata = row.metadata;
    if (!metadata || typeof metadata !== "object" || !("amount" in metadata)) continue;
    const amount = metadata.amount;
    if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) continue;
    const day = dayMap.get(jakartaDate(new Date(row.created_at)));
    if (!day) continue;
    if (row.activity_type === "savings_deposit") {
      day.income += amount; recap.totalIncome += amount; recap.depositCount++;
    } else if (row.activity_type === "savings_withdrawal") {
      day.expense += amount; recap.totalExpense += amount; recap.withdrawalCount++;
    }
  }
  return recap;
}