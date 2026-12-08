import { expect, test } from "bun:test";
import { parseRupiahInput } from "./money-input";

test("nominal uang saku dan transaksi dibaca tanpa mengubah nilainya", () => {
  expect(parseRupiahInput("20000", 10000000)).toBe(20000);
  expect(parseRupiahInput("5000", 10000000, 1)).toBe(5000);
  expect(parseRupiahInput("2000", 10000000, 1)).toBe(2000);
});
test("nominal kosong, negatif, pecahan, tak hingga, dan di atas batas tidak disimpan", () => {
  for (const value of ["", "-1", "1.5", "Infinity", "NaN", "10000001"]) {
    expect(() => parseRupiahInput(value, 10000000, 1)).toThrow();
  }
});
test("harga impian harus positif dan sesuai batas input yang ada", () => {
  expect(parseRupiahInput(50000, 100000000, 1)).toBe(50000);
  expect(() => parseRupiahInput(0, 100000000, 1)).toThrow();
  expect(() => parseRupiahInput(100000001, 100000000, 1)).toThrow();
});