export interface ModelPricing {
  id: string;
  name: string;
  provider: string;
  inputPerMillion: number;
  outputPerMillion: number;
  contextWindow: string;
}

export const MODELS: ModelPricing[] = [
  {
    id: 'claude-sonnet-4',
    name: 'Claude Sonnet 4',
    provider: 'Anthropic',
    inputPerMillion: 3.0,
    outputPerMillion: 15.0,
    contextWindow: '200K',
  },
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    provider: 'OpenAI',
    inputPerMillion: 2.5,
    outputPerMillion: 10.0,
    contextWindow: '128K',
  },
  {
    id: 'gemini-2.5-pro',
    name: 'Gemini 2.5 Pro',
    provider: 'Google',
    inputPerMillion: 1.25,
    outputPerMillion: 10.0,
    contextWindow: '1M',
  },
];

export function estimateTokens(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  const chunks = trimmed.match(/\w+|[^\w\s]/g) ?? [];
  return Math.ceil(chunks.length * 1.25);
}

export function calculateCost(
  inputTokens: number,
  expectedOutputTokens: number,
  model: ModelPricing
): { inputCost: number; outputCost: number; totalCost: number } {
  const inputCost = (inputTokens / 1_000_000) * model.inputPerMillion;
  const outputCost = (expectedOutputTokens / 1_000_000) * model.outputPerMillion;
  return {
    inputCost,
    outputCost,
    totalCost: inputCost + outputCost,
  };
}
