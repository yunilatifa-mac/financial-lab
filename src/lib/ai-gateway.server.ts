import { createOpenAI } from "@ai-sdk/openai";

export function createResponsesModel(apiKey: string) {
  const openai = createOpenAI({
    baseURL: "https://ai.gateway.lovable.dev/v1",
    apiKey,
    headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
  });
  return openai.responses("openai/gpt-6-astra");
}
