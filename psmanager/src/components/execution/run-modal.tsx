"use client";

import { useEffect, useRef } from "react";
import { X, Play, AlertTriangle } from "lucide-react";

interface RunModalProps {
  script: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function RunModal({ script, onConfirm, onCancel }: RunModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", handleKeyDown);
    dialogRef.current?.focus();
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onCancel]);

  return (
    <div
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Confirm script execution"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="bg-[#0a0a0f] border border-[#ffb800]/30 rounded max-w-2xl w-full max-h-[80vh] flex flex-col shadow-[0_0_30px_rgba(255,184,0,0.1)] outline-none"
      >
        <div className="flex items-center justify-between p-4 border-b border-[#ffb800]/20">
          <div className="flex items-center gap-2 text-[#ffb800]">
            <AlertTriangle size={18} />
            <span className="font-semibold text-sm text-glow-amber">CONFIRM EXECUTION</span>
          </div>
          <button onClick={onCancel} className="text-[#00ff41]/30 hover:text-[#00ff41] transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <p className="text-xs text-[#ffb800]/60 mb-3">
            {"// Review script before executing on local machine:"}
          </p>
          <div className="bg-[#050510] rounded border border-[#00ff41]/10 scanline">
            <pre className="p-4 overflow-x-auto text-sm text-[#00ff41]/80">
              <code>{script}</code>
            </pre>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 p-4 border-t border-[#ffb800]/20">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded text-sm text-[#00ff41]/40 hover:text-[#00ff41] border border-[#00ff41]/10 hover:border-[#00ff41]/30 transition-all"
          >
            CANCEL
          </button>
          <button
            onClick={onConfirm}
            className="flex items-center gap-2 px-4 py-2 rounded border border-[#ffb800]/50 text-[#ffb800] text-sm hover:bg-[#ffb800]/10 hover:border-[#ffb800] hover:shadow-[0_0_15px_rgba(255,184,0,0.2)] transition-all"
          >
            <Play size={14} />
            EXECUTE
          </button>
        </div>
      </div>
    </div>
  );
}
