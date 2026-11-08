import { describe, test } from "node:test";
import { deepStrictEqual, strictEqual } from "node:assert";
import { financeChartData, financeEntrySchema, summarizeFinance, type FinanceEntry } from "./finance-ledger";

const entries: FinanceEntry[] = [
  { id: "1", kind: "income", amount: 50000, date: "2026-11-08", description: "Uang saku" },
  { id: "2", kind: "expense", amount: 10000, date: "2026-11-08", description: "Buku gambar" },
  { id: "3", kind: "expense", amount: 5000, date: "2026-11-09", description: "Pensil" },
];

describe("evaluasi pemasukan dan pengeluaran", () => {
  test("menghitung total pemasukan, pengeluaran, dan selisih", () => {
    deepStrictEqual(summarizeFinance(entries), { income: 50000, expense: 15000, difference: 35000 });
  });
  test("grafik harian menggabungkan transaksi tanggal yang sama", () => {
    deepStrictEqual(financeChartData(entries, false), [
      { date: "2026-11-08", income: 50000, expense: 10000 },
      { date: "2026-11-09", income: 0, expense: 5000 },
    ]);
  });
  test("grafik bulanan menggabungkan seluruh transaksi bulan yang sama", () => {
    deepStrictEqual(financeChartData(entries, true), [{ date: "2026-11", income: 50000, expense: 15000 }]);
  });
  test("pengeluaran lebih besar menghasilkan selisih negatif", () => {
    deepStrictEqual(summarizeFinance([{ id: "expense", kind: "expense", amount: 10000, date: "2026-11-08", description: "Buku" }]), { income: 0, expense: 10000, difference: -10000 });
  });
  test("catatan kosong bernilai nol", () => {
    deepStrictEqual(summarizeFinance([]), { income: 0, expense: 0, difference: 0 });
  });
  test("menolak nominal nol, negatif, pecahan, dan tanggal tidak valid", () => {
    for (const amount of [0, -1, 1.5]) strictEqual(financeEntrySchema.safeParse({ ...entries[0], amount }).success, false);
    strictEqual(financeEntrySchema.safeParse({ ...entries[0], date: "2026-02-30" }).success, false);
  });
});