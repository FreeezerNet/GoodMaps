import 'dotenv/config';

/**
 * Centralised runtime configuration, read once from environment variables.
 * Secrets (the API key) never leave the server: the browser only talks to /api.
 */
const config = Object.freeze({
  port: Number.parseInt(process.env.PORT ?? '3000', 10),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  anthropicApiKey: process.env.ANTHROPIC_API_KEY ?? '',
  model: process.env.ANTHROPIC_MODEL ?? 'claude-opus-5-5',
  // "mock" forces the offline demo data, "ai" forces Claude, "auto" uses Claude when a key is set.
  suggestionMode: (process.env.SUGGESTION_MODE ?? 'auto').toLowerCase(),
  rateLimitPerMinute: Number.parseInt(process.env.RATE_LIMIT_PER_MINUTE ?? '10', 10),
});

export function useAi() {
  if (config.suggestionMode === 'mock') return false;
  if (config.suggestionMode === 'ai') return true;
  return config.anthropicApiKey.length > 0;
}

export default config;
