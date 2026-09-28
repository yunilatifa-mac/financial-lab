import { createServerFn } from "@tanstack/react-start";
import { NoObjectGeneratedError, Output, streamText } from "ai";
import { z } from "zod";
import { feedbackSchema } from "./live-class.schemas";

const feedbackOutput = z.object({
  encouragement: z.string(),
  dataFeedback: z.string(),
  reasoningFeedback: z.string(),
  consequenceFeedback: z.string(),
  reflectionFeedback: z.string(),
  nextQuestion: z.string(),
  scores: z.object({ data: z.number(), reasoning: z.number(), consequence: z.number(), reflection: z.number() }),
});

export type FriendlyFeedback = z.infer<typeof feedbackOutput>;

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
      if (data.studentToken && data.step !== undefined) {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const tokenHash = await hash(data.studentToken);
        const { data: participant } = await supabaseAdmin.from("live_participants").select("id,session_id").eq("student_token_hash", tokenHash).maybeSingle();
        if (participant) await supabaseAdmin.from("live_submissions").upsert({ session_id: participant.session_id, participant_id: participant.id, step: data.step, kind: data.step === 7 ? "reflection" : "argument", content: { argument: data.argument, reflection: data.reflection }, ai_feedback: normalized }, { onConflict: "participant_id,step,kind" });
      }
      return normalized;
    } catch (error) {
      if (isPaymentRequired(error)) throw new Error("Umpan balik AI sedang dijeda karena kredit AI workspace habis. Jawabanmu tetap aman; minta guru atau pengelola mengisi kredit terlebih dahulu.");
      if (NoObjectGeneratedError.isInstance(error) || hasMessage(error, "No output generated")) throw new Error("Umpan balik belum berhasil disusun. Jawabanmu tetap aman; silakan coba lagi.");
      const message = error instanceof Error ? error.message : "Umpan balik AI sedang tidak tersedia.";
      throw new Error(message);
    }
  });

function clamp(value: number) { return Math.max(1, Math.min(4, Math.round(value))); }
async function hash(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function isPaymentRequired(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;
  const status = "statusCode" in error ? error.statusCode : "status" in error ? error.status : undefined;
  const message = "message" in error && typeof error.message === "string" ? error.message : "";
  if (status === 402 || message.toLowerCase().includes("payment required")) return true;
  return "cause" in error && isPaymentRequired(error.cause);
}

function hasMessage(error: unknown, expected: string) {
  return typeof error === "object" && error !== null && "message" in error && typeof error.message === "string" && error.message.includes(expected);
}
