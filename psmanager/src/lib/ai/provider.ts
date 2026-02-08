import { AIProvider } from "./types";
import { ClaudeProvider } from "./claude-provider";

export type ProviderType = "claude";

export function createProvider(type: ProviderType, apiKey: string): AIProvider {
  switch (type) {
    case "claude":
      return new ClaudeProvider(apiKey);
    default:
      throw new Error(`Unknown provider: ${type}`);
  }
}
