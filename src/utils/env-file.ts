/**
 * Build .env file content from key-value pairs.
 * Appends a trailing newline.
 */
export function buildEnvContent(vars: Record<string, string>): string {
  return (
    Object.entries(vars)
      .map(([k, v]) => `${k}=${v}`)
      .join("\n") + "\n"
  );
}

/**
 * Build a standard OpenAI-compatible .env file with
 * OPENAI_API_KEY, OPENAI_BASE_URL, and OPENAI_MODEL.
 */
export function buildOpenAiEnv(apiKey: string, baseUrl: string, model: string): string {
  return buildEnvContent({
    OPENAI_API_KEY: apiKey,
    OPENAI_BASE_URL: baseUrl,
    OPENAI_MODEL: model,
  });
}
