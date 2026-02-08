"use client";

import { useState, useEffect, useRef } from "react";
import { X, Save } from "lucide-react";

interface SaveModalProps {
  onSave: (name: string, description: string) => void;
  onCancel: () => void;
}

export function SaveModal({ onSave, onCancel }: SaveModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", handleKeyDown);
    inputRef.current?.focus();
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onCancel]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave(name.trim(), description.trim());
  };

  return (
    <div
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Save script to library"
    >
      <div className="bg-[#0a0a0f] border border-[#00d4ff]/30 rounded max-w-md w-full shadow-[0_0_30px_rgba(0,212,255,0.1)]">
        <div className="flex items-center justify-between p-4 border-b border-[#00d4ff]/20">
          <div className="flex items-center gap-2 text-[#00d4ff]">
            <Save size={18} />
            <span className="font-semibold text-sm text-glow-cyan">SAVE TO LIBRARY</span>
          </div>
          <button onClick={onCancel} className="text-[#00ff41]/30 hover:text-[#00ff41] transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-xs text-[#00d4ff]/60 mb-1">{"// SCRIPT_NAME *"}</label>
            <input
              ref={inputRef}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Get-ServiceStatus"
              className="w-full px-3 py-2 rounded bg-[#050510] border border-[#00d4ff]/20 text-sm text-[#00d4ff] placeholder-[#00d4ff]/20 focus:outline-none focus:border-[#00d4ff]/50 transition-all"
              required
            />
          </div>

          <div>
            <label className="block text-xs text-[#00d4ff]/60 mb-1">{"// DESCRIPTION"}</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What does this script do?"
              rows={2}
              className="w-full px-3 py-2 rounded bg-[#050510] border border-[#00d4ff]/20 text-sm text-[#00d4ff] placeholder-[#00d4ff]/20 focus:outline-none focus:border-[#00d4ff]/50 resize-none transition-all"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 rounded text-sm text-[#00ff41]/40 hover:text-[#00ff41] border border-[#00ff41]/10 hover:border-[#00ff41]/30 transition-all"
            >
              CANCEL
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="flex items-center gap-2 px-4 py-2 rounded border border-[#00d4ff]/50 text-[#00d4ff] text-sm hover:bg-[#00d4ff]/10 hover:border-[#00d4ff] hover:shadow-[0_0_15px_rgba(0,212,255,0.2)] transition-all disabled:opacity-30 disabled:hover:bg-transparent"
            >
              <Save size={14} />
              SAVE
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
