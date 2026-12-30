import { getCloudflareContext } from "@opennextjs/cloudflare";

export type WorkersAIMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

type WorkersAI = {
  run(model: string, input: {
    messages: WorkersAIMessage[];
    max_tokens: number;
    temperature: number;
  }): Promise<unknown>;
};

export function getWorkersAI(): WorkersAI {
  const { env } = getCloudflareContext();
  const ai = (env as unknown as { AI?: WorkersAI }).AI;
  if (!ai) throw new Error("Cloudflare Workers AI binding AI is unavailable.");
  return ai;
}
