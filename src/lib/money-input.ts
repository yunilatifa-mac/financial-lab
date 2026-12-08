/** Validate rupiah amounts before any saved mutation; do not silently round input. */
export function parseRupiahInput(value: string | number, maximum: number, minimum = 0): number {
  const amount = typeof value === "string" ? Number(value.trim()) : value;
  if (!Number.isSafeInteger(amount) || amount < minimum || amount > maximum || (minimum > 0 && value === "")) {
    throw new Error(`Masukkan nominal rupiah bulat antara Rp${minimum.toLocaleString("id-ID")} dan Rp${maximum.toLocaleString("id-ID")}.`);
  }
  return amount;
}