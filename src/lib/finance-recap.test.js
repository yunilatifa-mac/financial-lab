import { test, expect } from "bun:test";
import { buildFinanceRecap, financePeriod } from "./finance-recap";
const now = new Date("2026-11-09T04:00:00Z");
const row = (kind, amount, time) => ({ activity_type: kind, metadata: { amount }, created_at: time });
test("setoran dan pengambilan masuk grafik hari yang sama menurut waktu Jakarta", () => {
  const recap = buildFinanceRecap([row("savings_deposit", 5000, "2026-11-08T18:00:00Z"), row("savings_withdrawal", 2000, "2026-11-09T03:00:00Z")], 7, 13000, now);
  expect(recap.days[6]).toMatchObject({ date: "2026-11-09", income: 5000, expense: 2000 });
  expect(recap.totalIncome).toBe(5000); expect(recap.totalExpense).toBe(2000);
  expect(recap.depositCount).toBe(1); expect(recap.withdrawalCount).toBe(1);
});
test("saldo akumulasi tidak direset oleh pilihan periode grafik", () => {
  const rows = [row("savings_deposit", 10000, "2026-10-20T03:00:00Z"), row("savings_deposit", 5000, "2026-11-09T03:00:00Z"), row("savings_withdrawal", 2000, "2026-11-09T03:00:00Z")];
  expect(buildFinanceRecap(rows, 7, 13000, now).savingsBalance).toBe(13000);
  expect(buildFinanceRecap(rows, 30, 13000, now).savingsBalance).toBe(13000);
  expect(buildFinanceRecap(rows, 7, 13000, now).totalIncome).toBe(5000);
  expect(buildFinanceRecap(rows, 30, 13000, now).totalIncome).toBe(15000);
});
test("periode dimulai tengah malam Jakarta", () => {
  expect(financePeriod(7, now).since.toISOString()).toBe("2026-11-02T17:00:00.000Z");
});