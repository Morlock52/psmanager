"use client";

import { Play, Trash2, Tag } from "lucide-react";

interface Script {
  id: string;
  name: string;
  description: string | null;
  content: string;
  tags: string;
  updatedAt: string;
}

interface ScriptCardProps {
  script: Script;
  onRun: (content: string) => void;
  onDelete: (id: string) => void;
  onSelect: (script: Script) => void;
}

export function ScriptCard({ script, onRun, onDelete, onSelect }: ScriptCardProps) {
  let tags: string[] = [];
  try { tags = JSON.parse(script.tags || "[]"); } catch { /* ignore malformed tags */ }

  return (
    <div
      onClick={() => onSelect(script)}
      className="border border-[#00ff41]/10 rounded p-4 hover:border-[#00ff41]/40 hover:shadow-[0_0_10px_rgba(0,255,65,0.05)] transition-all duration-200 cursor-pointer group bg-[#050510]"
    >
      <div className="flex items-start justify-between mb-2">
        <h3 className="text-sm text-[#00ff41] truncate">{script.name}</h3>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => { e.stopPropagation(); onRun(script.content); }}
            className="p-1 text-[#00ff41]/30 hover:text-[#ffb800] hover:drop-shadow-[0_0_4px_#ffb800] transition-all"
            title="Run"
          >
            <Play size={12} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(script.id); }}
            className="p-1 text-[#00ff41]/30 hover:text-[#ff00ff] hover:drop-shadow-[0_0_4px_#ff00ff] transition-all"
            title="Delete"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      {script.description && (
        <p className="text-xs text-[#00ff41]/40 mb-2 line-clamp-2">{script.description}</p>
      )}

      {tags.length > 0 && (
        <div className="flex items-center gap-1 flex-wrap">
          <Tag size={10} className="text-[#00d4ff]/30" />
          {tags.map((tag) => (
            <span key={tag} className="text-[10px] border border-[#00d4ff]/20 text-[#00d4ff]/50 px-1.5 py-0.5 rounded">
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
