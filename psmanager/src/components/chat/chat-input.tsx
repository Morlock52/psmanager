"use client";

import { useState, useRef, useEffect } from "react";
import { Send } from "lucide-react";

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  const handleSubmit = () => {
    const trimmed = input.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex items-end gap-2 p-4 border-t border-[#00ff41]/10 bg-[#0a0a0f]">
      <div className="flex-1 relative">
        <span className="absolute left-3 top-3 text-[#00ff41]/40 text-sm pointer-events-none">{">"}</span>
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Enter command..."
          aria-label="Chat message input"
          rows={1}
          disabled={disabled}
          className="w-full resize-none rounded bg-[#050510] border border-[#00ff41]/20 pl-7 pr-4 py-3 text-sm text-[#00ff41] placeholder-[#00ff41]/20 focus:outline-none focus:border-[#00ff41]/50 focus:shadow-[0_0_10px_rgba(0,255,65,0.1)] disabled:opacity-50 transition-all"
        />
      </div>
      <button
        onClick={handleSubmit}
        disabled={disabled || !input.trim()}
        className={`p-3 rounded border transition-all duration-200 ${
          !disabled && input.trim()
            ? "border-[#00ff41] text-[#00ff41] hover:bg-[#00ff41]/10 hover:shadow-[0_0_15px_rgba(0,255,65,0.3)] neon-pulse"
            : "border-[#00ff41]/10 text-[#00ff41]/20"
        }`}
      >
        <Send size={18} />
      </button>
    </div>
  );
}
