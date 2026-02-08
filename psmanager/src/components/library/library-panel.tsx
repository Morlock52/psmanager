"use client";

import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import { ScriptCard } from "./script-card";

interface Script {
  id: string;
  name: string;
  description: string | null;
  content: string;
  tags: string;
  updatedAt: string;
}

interface LibraryPanelProps {
  onRunScript: (content: string) => void;
}

export function LibraryPanel({ onRunScript }: LibraryPanelProps) {
  const [scripts, setScripts] = useState<Script[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/scripts")
      .then((res) => res.ok ? res.json() : [])
      .then((data) => { if (!cancelled) setScripts(data); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  const loadScripts = async () => {
    const res = await fetch("/api/scripts");
    setScripts(await res.json());
  };

  const deleteScript = async (id: string) => {
    await fetch(`/api/scripts/${id}`, { method: "DELETE" });
    loadScripts();
  };

  const filtered = scripts.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.content.toLowerCase().includes(search.toLowerCase()) ||
      (s.description || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-[#0a0a0f]">
      <div className="p-4 border-b border-[#00ff41]/10">
        <h1 className="text-sm font-semibold text-[#00ff41] text-glow-green mb-3">{"// SCRIPT_LIBRARY"}</h1>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#00ff41]/30" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="grep -r ..."
            className="w-full pl-9 pr-4 py-2 rounded bg-[#050510] border border-[#00ff41]/15 text-sm text-[#00ff41] placeholder-[#00ff41]/20 focus:outline-none focus:border-[#00ff41]/40 focus:shadow-[0_0_10px_rgba(0,255,65,0.1)] transition-all"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {filtered.length === 0 ? (
          <div className="text-center text-[#00ff41]/30 mt-8 text-sm">
            {scripts.length === 0
              ? "> No scripts in library. Generate one in chat."
              : "> No matches found."}
          </div>
        ) : (
          <div className="grid gap-3">
            {filtered.map((script) => (
              <ScriptCard
                key={script.id}
                script={script}
                onRun={onRunScript}
                onDelete={deleteScript}
                onSelect={() => {}}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
