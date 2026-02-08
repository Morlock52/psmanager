"use client";

import { useEffect } from "react";
import { X, Square, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { useAppState } from "@/contexts/app-state";

interface OutputPanelProps {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  duration: number | null;
  running: boolean;
  onKill: () => void;
  onClose: () => void;
}

export function OutputPanel({
  stdout,
  stderr,
  exitCode,
  duration,
  running,
  onKill,
  onClose,
}: OutputPanelProps) {
  const { setMode, flashSuccess, flashError } = useAppState();

  useEffect(() => {
    if (running) {
      setMode("running");
    } else if (exitCode === 0) {
      flashSuccess();
    } else if (exitCode !== null) {
      flashError();
    }
  }, [running, exitCode, setMode, flashSuccess, flashError]);

  return (
    <div className="h-full flex flex-col bg-[#050510] border-l border-[#00ff41]/10">
      {/* Terminal title bar */}
      <div className="flex items-center justify-between px-3 py-2 bg-[#0a0a1a] border-b border-[#00ff41]/10">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-[#ff00ff]/60" />
            <div className="w-2.5 h-2.5 rounded-full bg-[#ffb800]/60" />
            <div className="w-2.5 h-2.5 rounded-full bg-[#00ff41]/60" />
          </div>
          <span className="text-[10px] text-[#00ff41]/40 ml-2">pwsh -- execution</span>
        </div>
        <div className="flex items-center gap-1">
          {running && (
            <button
              onClick={onKill}
              className="p-1 text-[#ff00ff]/60 hover:text-[#ff00ff] hover:drop-shadow-[0_0_4px_#ff00ff] transition-all"
              title="Kill process"
            >
              <Square size={14} />
            </button>
          )}
          <button onClick={onClose} className="p-1 text-[#00ff41]/30 hover:text-[#00ff41] transition-colors">
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Status bar */}
      <div className="px-3 py-1.5 border-b border-[#00ff41]/5 text-xs">
        {running ? (
          <div className="flex items-center gap-2 text-[#ffb800]">
            <Loader2 size={12} className="animate-spin" />
            <span className="text-glow-amber">EXECUTING...</span>
          </div>
        ) : exitCode === 0 ? (
          <div className="flex items-center gap-2 text-[#00ff41] success-burst">
            <CheckCircle size={12} />
            <span className="text-glow-green">[EXIT 0] OK -- {duration}ms</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-[#ff00ff] error-shake">
            <XCircle size={12} />
            <span className="text-glow-magenta">[EXIT {exitCode}] FAIL</span>
          </div>
        )}
      </div>

      {/* Output */}
      <div className="flex-1 overflow-y-auto p-3 font-mono text-xs scanline" role="log" aria-live="polite" aria-label="Script execution output">
        {stdout && <pre className="text-[#00ff41]/80 whitespace-pre-wrap">{stdout}</pre>}
        {stderr && <pre className="text-[#ff00ff]/80 whitespace-pre-wrap mt-2">{stderr}</pre>}
        {!stdout && !stderr && !running && (
          <span className="text-[#00ff41]/20">No output</span>
        )}
        {running && <span className="cursor-blink text-[#00ff41]" />}
      </div>
    </div>
  );
}
