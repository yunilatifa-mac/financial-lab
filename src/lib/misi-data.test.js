import { describe, expect, test } from "bun:test";
import { MISI } from "./misi-data";

describe("Misi tanggung jawab dan berbagi", () => {
  test("misi meminjam uang berada di urutan kedelapan", () => {
    expect(MISI[7]?.slug).toBe("meminjam-atau-meminjamkan-uang");
    expect(MISI[7]?.nomor).toBe("MISI #08");
  });

  test("misi berbagi berada di urutan kesembilan", () => {
    expect(MISI[8]?.slug).toBe("berbagi-atau-keinginan-pribadi");
    expect(MISI[8]?.nomor).toBe("MISI #09");
  });

  test("hitungan pinjaman menjaga kebutuhan dan menghitung waktu pengembalian", () => {
    expect(MISI[7]?.tantangan.map((item) => item.jawaban)).toEqual([
      10000 + 5000,
      20000 - (10000 + 5000),
      5000 / 2500,
    ]);
  });

  test("hitungan berbagi membandingkan kebutuhan, tabungan, dan kekurangan", () => {
    expect(MISI[8]?.tantangan.map((item) => item.jawaban)).toEqual([
      30000 - 10000,
      30000 - 10000 - 10000,
      10000 + 15000 + 10000 - 30000,
    ]);
  });
});