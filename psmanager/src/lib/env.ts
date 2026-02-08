export function getRequiredEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export function getAnthropicApiKey(): string {
  return getRequiredEnv("ANTHROPIC_API_KEY");
}
