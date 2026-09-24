export type QuizKind = "literacy" | "numeracy" | "integration";
export type QuizSkill = "priority" | "calculation" | "saving" | "data" | "security" | "planning";

export const LEVEL_INFO = [
  { level: 1 as const, emoji: "🪙", title: "Kenal Uangku", action: "Kenali → Hitung → Pilih" },
  { level: 2 as const, emoji: "🐷", title: "Jago Atur Uang", action: "Pahami → Hitung → Bandingkan → Tentukan" },
  { level: 3 as const, emoji: "🏆", title: "Master Uang Saku", action: "Analisis → Hitung → Evaluasi → Ambil Keputusan" },
];