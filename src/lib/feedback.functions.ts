import { createServerFn } from "@tanstack/react-start";
import { NoObjectGeneratedError, Output, streamText } from "ai";
import { z } from "zod";
const feedbackSchema = z.object({
  missionTitle: z.string().min(1).max(200),
  dataContext: z.string().max(2000),
  argument: z.string().max(2000),
  reflection: z.string().max(2000),
});

const feedbackOutput = z.object({
  encouragement: z.string(),
  dataFeedback: z.string(),
  reasoningFeedback: z.string(),
  consequenceFeedback: z.string(),
  reflectionFeedback: z.string(),
  nextQuestion: z.string(),
  scores: z.object({ data: z.number(), reasoning: z.number(), consequence: z.number(), reflection: z.number() }),
});

export type FriendlyFeedback = z.infer<typeof feedbackOutput> & { serviceNotice?: string };

export const getFriendlyFeedback = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => feedbackSchema.parse(input))
  .handler(async ({ data }): Promise<FriendlyFeedback> => {
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) throw new Error("Umpan balik AI belum tersedia.");
    const { createResponsesModel } = await import("./ai-gateway.server");
    const prompt = `Kamu adalah pendamping literasi finansial siswa SD kelas VI. Beri umpan balik dalam Bahasa Indonesia yang hangat, singkat, konkret, tidak menghakimi, dan tidak mengambil keputusan siswa. Jangan pernah meminta PIN, OTP, rekening, alamat, atau data pribadi. Nilai 1-4 untuk penggunaan data, alasan, konsekuensi, dan refleksi. Batas: tiap bagian maksimal 2 kalimat, pertanyaan lanjutan maksimal 1 kalimat.\n\nMisi: ${data.missionTitle}\nData misi: ${data.dataContext}\nArgumentasi siswa: ${data.argument}\nRefleksi siswa: ${data.reflection}`;
    try {
      const result = streamText({
        model: createResponsesModel(key),
        output: Output.object({ schema: feedbackOutput }),
        prompt,
        providerOptions: { openai: { forceReasoning: true, reasoningEffort: "low", reasoningSummary: "auto", store: false, include: ["reasoning.encrypted_content"] } },
      });
      const output = await result.output;
      const normalized = { ...output, scores: { data: clamp(output.scores.data), reasoning: clamp(output.scores.reasoning), consequence: clamp(output.scores.consequence), reflection: clamp(output.scores.reflection) } };
      return normalized;
    } catch (error) {
      if (isPaymentRequired(error)) return createGuidedFallback(data.argument, data.reflection, "Umpan balik AI sedang dijeda karena kredit AI belum tersedia. Untuk sementara, panduan belajar otomatis tetap bisa kamu gunakan.");
      if (NoObjectGeneratedError.isInstance(error) || hasMessage(error, "No output generated")) return createGuidedFallback(data.argument, data.reflection, "Umpan balik AI belum berhasil disusun. Untuk sementara, panduan belajar otomatis tetap bisa kamu gunakan.");
      const message = error instanceof Error ? error.message : "Umpan balik AI sedang tidak tersedia.";
      throw new Error(message);
    }
  });

function clamp(value: number) { return Math.max(1, Math.min(4, Math.round(value))); }

function isPaymentRequired(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;
  const status = "statusCode" in error ? error.statusCode : "status" in error ? error.status : undefined;
  const message = "message" in error && typeof error.message === "string" ? error.message : "";
  if (status === 402 || message.toLowerCase().includes("payment required")) return true;
  return "cause" in error && isPaymentRequired(error.cause);
}

function hasMessage(error: unknown, expected: string): boolean {
  if (typeof error !== "object" || error === null) return false;
  const record = error as Record<string, unknown>;
  const fields = ["message", "text", "responseBody"] as const;
  if (fields.some((field) => typeof record[field] === "string" && record[field].includes(expected))) return true;
  return hasMessage(record["cause"], expected);
}

function createGuidedFallback(argument: string, reflection: string, serviceNotice: string): FriendlyFeedback {
  const hasArgument = argument.replace(/Klaim:|Bukti:|Alasan dan akibat:|\./g, "").trim().length >= 20;
  const hasReflection = !reflection.startsWith("Refleksi belum") && reflection.trim().length >= 12;
  return {
    encouragement: "Hebat, kamu sudah berani menjelaskan keputusanmu!",
    dataFeedback: hasArgument ? "Kamu sudah memakai informasi untuk mendukung pilihanmu." : "Tambahkan satu angka atau fakta dari misi agar pilihanmu lebih kuat.",
    reasoningFeedback: hasArgument ? "Alasanmu sudah menunjukkan hubungan antara pilihan dan kebutuhan." : "Jelaskan mengapa pilihanmu paling sesuai dengan kebutuhan saat ini.",
    consequenceFeedback: "Coba periksa lagi apa yang terjadi pada sisa uang dan tujuan tabunganmu setelah keputusan ini.",
    reflectionFeedback: hasReflection ? "Refleksimu menunjukkan kebiasaan baik yang ingin kamu latih." : "Tuliskan satu kebiasaan kecil yang ingin kamu lakukan mulai hari ini.",
    nextQuestion: "Angka atau fakta apa yang paling menguatkan keputusanmu?",
    scores: { data: hasArgument ? 3 : 2, reasoning: hasArgument ? 3 : 2, consequence: 2, reflection: hasReflection ? 3 : 2 },
    serviceNotice,
  };
}
