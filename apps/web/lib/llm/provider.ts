import OpenAI from "openai";

export type LlmProvider = {
  embed(texts: string[]): Promise<number[][]>;
  complete(input: { system: string; user: string }): Promise<string>;
};

const EMBEDDING_MODEL = "text-embedding-3-small";
const EMBEDDING_DIMENSIONS = 1536;
const COMPLETION_MODEL = process.env.OPENAI_CHAT_MODEL ?? "gpt-4o-mini";

/**
 * Lazily builds the OpenAI SDK client, throwing only once a method is
 * actually invoked (not at provider construction time). This lets
 * `createLlmProvider()` be called eagerly at module scope — e.g. in a route
 * handler shared across requests — without requiring `OPENAI_API_KEY` to be
 * present at import time, while still refusing to silently fabricate
 * embeddings or completions when the key is missing.
 */
function requireOpenAiClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "OPENAI_API_KEY is not configured; the OpenAI LLM provider cannot embed or complete without it."
    );
  }
  return new OpenAI({ apiKey });
}

class OpenAiProvider implements LlmProvider {
  async embed(texts: string[]): Promise<number[][]> {
    if (texts.length === 0) return [];
    const client = requireOpenAiClient();
    const response = await client.embeddings.create({
      model: EMBEDDING_MODEL,
      input: texts,
    });
    return response.data.map((item, i) => {
      const embedding = item.embedding;
      if (!embedding || embedding.length !== EMBEDDING_DIMENSIONS) {
        throw new Error(
          `Unexpected embedding shape from OpenAI at index ${i} (got ${embedding?.length ?? 0} dims, expected ${EMBEDDING_DIMENSIONS})`
        );
      }
      return embedding;
    });
  }

  async complete(input: { system: string; user: string }): Promise<string> {
    const client = requireOpenAiClient();
    const response = await client.chat.completions.create({
      model: COMPLETION_MODEL,
      temperature: 0.2,
      messages: [
        { role: "system", content: input.system },
        { role: "user", content: input.user },
      ],
    });
    return response.choices[0]?.message?.content?.trim() ?? "";
  }
}

export function createLlmProvider(): LlmProvider {
  return new OpenAiProvider();
}
