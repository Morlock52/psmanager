"use client";

import { CodeBlock } from "./code-block";

interface MessageBubbleProps {
  role: "user" | "assistant";
  content: string;
  onRunScript?: (code: string) => void;
  onSaveScript?: (code: string) => void;
}

function parseContent(
  content: string,
  onRun?: (code: string) => void,
  onSave?: (code: string) => void
) {
  const parts: React.ReactNode[] = [];
  const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      parts.push(
        <span key={lastIndex} className="whitespace-pre-wrap">
          {content.slice(lastIndex, match.index)}
        </span>
      );
    }

    const language = match[1] || "text";
    const code = match[2].trim();
    parts.push(
      <CodeBlock
        key={match.index}
        code={code}
        language={language}
        onRun={onRun}
        onSave={onSave}
      />
    );

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    parts.push(
      <span key={lastIndex} className="whitespace-pre-wrap">
        {content.slice(lastIndex)}
      </span>
    );
  }

  return parts;
}

export function MessageBubble({ role, content, onRunScript, onSaveScript }: MessageBubbleProps) {
  const isUser = role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} mb-4`}>
      <div
        className={`max-w-[80%] rounded px-4 py-3 ${
          isUser
            ? "border border-[#00d4ff]/40 bg-[#00d4ff]/5 text-[#00d4ff]"
            : "border-l-2 border-[#00ff41]/40 bg-transparent text-[#e0e0e0]"
        }`}
      >
        {isUser ? (
          <span className="whitespace-pre-wrap">{content}</span>
        ) : (
          parseContent(content, onRunScript, onSaveScript)
        )}
      </div>
    </div>
  );
}
