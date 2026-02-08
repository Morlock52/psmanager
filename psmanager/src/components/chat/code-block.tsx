"use client";

import { useState } from "react";
import { Copy, Play, Save, Check } from "lucide-react";

interface CodeBlockProps {
  code: string;
  language: string;
  onRun?: (code: string) => void;
  onSave?: (code: string) => void;
}

export function CodeBlock({ code, language, onRun, onSave }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded border border-[#00ff41]/20 bg-[#050510] my-3 overflow-hidden scanline">
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#0a0a1a] border-b border-[#00ff41]/10 text-xs">
        <span className="text-[#00ff41]/60">[{language}]</span>
        <div className="flex gap-2">
          <button
            onClick={handleCopy}
            className="p-1 text-[#00ff41]/40 hover:text-[#00ff41] transition-colors"
            title="Copy"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
          </button>
          {language === "powershell" && onRun && (
            <button
              onClick={() => onRun(code)}
              className="p-1 text-[#00ff41]/40 hover:text-[#ffb800] hover:drop-shadow-[0_0_4px_#ffb800] transition-all"
              title="Run"
            >
              <Play size={14} />
            </button>
          )}
          {language === "powershell" && onSave && (
            <button
              onClick={() => onSave(code)}
              className="p-1 text-[#00ff41]/40 hover:text-[#00d4ff] hover:drop-shadow-[0_0_4px_#00d4ff] transition-all"
              title="Save to Library"
            >
              <Save size={14} />
            </button>
          )}
        </div>
      </div>
      <div className="relative">
        <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-[#00ff41]/30" />
        <pre className="p-3 pl-4 overflow-x-auto text-sm">
          <code className="text-[#00ff41]/90">{code}</code>
        </pre>
      </div>
    </div>
  );
}
