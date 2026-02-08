export interface AIMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AIStreamChunk {
  type: "text" | "done";
  content: string;
}

export interface AIProvider {
  chat(messages: AIMessage[], systemPrompt: string): AsyncGenerator<AIStreamChunk>;
}
