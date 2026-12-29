export type Model = { name: string; context: string; speed: string; category: string; badge?: string; pools: number; access: boolean };
export const models: { provider: string; models: Model[] }[] = [
 { provider: "OpenAI", models: [
  { name: "GPT-4.1", context: "1M", speed: "120 t/s", category: "Flagship", badge: "Data licensed", pools: 2, access: true },
  { name: "GPT-4.1 mini", context: "1M", speed: "155 t/s", category: "Coding", pools: 3, access: true },
  { name: "GPT-4.1 nano", context: "1M", speed: "210 t/s", category: "Subagent", pools: 1, access: false }
 ]},
 { provider: "Google", models: [
  { name: "Gemini 2.5 Flash", context: "1M", speed: "180 t/s", category: "Trending", pools: 3, access: true },
  { name: "Gemini 2.0 Flash", context: "1M", speed: "165 t/s", category: "Flagship", pools: 2, access: true },
  { name: "Gemini 2.0 Flash Lite", context: "1M", speed: "190 t/s", category: "Subagent", pools: 2, access: false }
 ]},
 { provider: "DeepSeek", models: [
  { name: "DeepSeek V3", context: "128K", speed: "95 t/s", category: "Flagship", pools: 2, access: true },
  { name: "DeepSeek R1", context: "64K", speed: "75 t/s", category: "Decision", pools: 1, access: false }
 ]},
 { provider: "Alibaba Qwen", models: [
  { name: "Qwen2.5 Coder 32B", context: "128K", speed: "145 t/s", category: "Coding", pools: 2, access: true },
  { name: "Qwen2.5 72B", context: "128K", speed: "110 t/s", category: "Flagship", pools: 1, access: false }
 ]},
 { provider: "Meta", models: [
  { name: "Llama 3.3 70B", context: "128K", speed: "85 t/s", category: "Trending", pools: 2, access: true },
  { name: "Llama 3.1 8B", context: "128K", speed: "220 t/s", category: "Subagent", pools: 4, access: true }
 ]},
 { provider: "Mistral AI", models: [
  { name: "Mistral Small", context: "128K", speed: "130 t/s", category: "Coding", pools: 1, access: false }
 ]}
];