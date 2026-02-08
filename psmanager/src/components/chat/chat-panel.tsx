"use client";

import { useRef, useEffect, useState } from "react";
import { MessageBubble } from "./message-bubble";
import { ChatInput } from "./chat-input";
import { MatrixRain } from "@/components/effects/matrix-rain";
import { GlitchText } from "@/components/effects/glitch-text";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface ChatPanelProps {
  messages: Message[];
  isLoading: boolean;
  onSend: (message: string) => void;
  onRunScript: (code: string) => void;
  onSaveScript: (code: string) => void;
}

const BOOT_LINES = [
  "> Initializing AI PowerShell interface...",
  "> Loading neural networks... OK",
  "> Connecting to script engine... OK",
  "> System ready.",
];

function WelcomeScreen({ onQuickAction }: { onQuickAction: (prompt: string) => void }) {
  const [visibleLines, setVisibleLines] = useState<number>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setVisibleLines((prev) => {
        if (prev >= BOOT_LINES.length) {
          clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, 400);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative flex items-center justify-center h-full overflow-hidden">
      <MatrixRain />
      <div className="relative z-10 text-center px-4">
        <pre className="text-[#00ff41] text-xs sm:text-sm mb-4 leading-relaxed">
{`
 ██████╗ ███████╗    ███╗   ███╗ ██████╗ ██████╗
 ██╔══██╗██╔════╝    ████╗ ████║██╔════╝ ██╔══██╗
 ██████╔╝███████╗    ██╔████╔██║██║  ███╗██████╔╝
 ██╔═══╝ ╚════██║    ██║╚██╔╝██║██║   ██║██╔══██╗
 ██║     ███████║    ██║ ╚═╝ ██║╚██████╔╝██║  ██║
 ╚═╝     ╚══════╝    ╚═╝     ╚═╝ ╚═════╝ ╚═╝  ╚═╝
`}
        </pre>

        <GlitchText
          text="POWERSHELL SCRIPT MANAGER"
          as="h1"
          className="text-lg sm:text-xl font-bold text-[#00ff41] text-glow-green mb-6"
        />

        <div className="mb-8 text-left inline-block font-mono text-sm">
          {BOOT_LINES.slice(0, visibleLines).map((line, i) => (
            <div
              key={i}
              className="text-[#00ff41]/70 slide-in-glitch"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              {line}
            </div>
          ))}
          {visibleLines < BOOT_LINES.length && (
            <span className="cursor-blink text-[#00ff41]" />
          )}
        </div>

        {visibleLines >= BOOT_LINES.length && (
          <div className="flex gap-3 justify-center flex-wrap">
            {[
              { label: "Generate", prompt: "Write a PowerShell script that " },
              { label: "Debug", prompt: "Debug this PowerShell script:\n```powershell\n\n```" },
              { label: "Explain", prompt: "Explain this PowerShell script:\n```powershell\n\n```" },
            ].map((action) => (
              <button
                key={action.label}
                onClick={() => onQuickAction(action.prompt)}
                className="px-4 py-2 border border-[#00ff41]/30 rounded text-[#00ff41] text-sm hover:border-[#00ff41] hover:glow-green transition-all duration-200"
              >
                {">"} {action.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function ChatPanel({ messages, isLoading, onSend, onRunScript, onSaveScript }: ChatPanelProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex flex-col h-full bg-[#0a0a0f]">
      <div className="flex-1 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <WelcomeScreen onQuickAction={onSend} />
        ) : (
          <>
            {messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                role={msg.role}
                content={msg.content}
                onRunScript={onRunScript}
                onSaveScript={onSaveScript}
              />
            ))}
            {isLoading && (
              <div className="flex justify-start mb-4">
                <span className="cursor-blink text-[#00ff41] text-sm" />
              </div>
            )}
            <div ref={bottomRef} />
          </>
        )}
      </div>
      <ChatInput onSend={onSend} disabled={isLoading} />
    </div>
  );
}
