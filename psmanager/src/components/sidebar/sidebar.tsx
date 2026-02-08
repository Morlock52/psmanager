"use client";

import { useState, useEffect } from "react";
import { Plus, MessageSquare, FolderCode, Settings, Trash2 } from "lucide-react";

interface Conversation {
  id: string;
  title: string;
  updatedAt: string;
}

interface SidebarProps {
  activeConversationId: string | null;
  onNewChat: () => void;
  onSelectConversation: (id: string) => void;
  onNavigate: (view: "chat" | "library" | "settings") => void;
  activeView: string;
}

export function Sidebar({
  activeConversationId,
  onNewChat,
  onSelectConversation,
  onNavigate,
  activeView,
}: SidebarProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/conversations")
      .then((res) => res.ok ? res.json() : [])
      .then((data) => { if (!cancelled) setConversations(data); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [activeConversationId]);

  const loadConversations = async () => {
    try {
      const res = await fetch("/api/conversations");
      if (res.ok) setConversations(await res.json());
    } catch { /* ignore */ }
  };

  const handleDeleteClick = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setPendingDeleteId(id);
  };

  const confirmDelete = async () => {
    if (!pendingDeleteId) return;
    const id = pendingDeleteId;
    setPendingDeleteId(null);
    await fetch(`/api/conversations/${id}`, { method: "DELETE" });
    loadConversations();
    if (activeConversationId === id) onNewChat();
  };

  return (
    <div className="w-64 h-full bg-[#0a0a0f] border-r border-[#00ff41]/10 flex flex-col">
      <div className="p-3">
        <button
          onClick={onNewChat}
          className="w-full flex items-center gap-2 px-3 py-2 rounded border border-[#00ff41]/40 text-[#00ff41] text-sm hover:bg-[#00ff41]/10 hover:border-[#00ff41] hover:shadow-[0_0_15px_rgba(0,255,65,0.2)] transition-all duration-200"
        >
          <Plus size={16} />
          NEW_CHAT
        </button>
      </div>

      <nav className="px-3 mb-2">
        {[
          { view: "chat" as const, icon: MessageSquare, label: "CHAT" },
          { view: "library" as const, icon: FolderCode, label: "LIBRARY" },
          { view: "settings" as const, icon: Settings, label: "CONFIG" },
        ].map(({ view, icon: Icon, label }) => (
          <button
            key={view}
            onClick={() => onNavigate(view)}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded text-sm transition-all duration-200 ${
              activeView === view
                ? "text-[#00ff41] bg-[#00ff41]/5 border-l-2 border-[#00ff41] breathe"
                : "text-[#00ff41]/40 hover:text-[#00ff41]/80 hover:bg-[#00ff41]/5"
            }`}
          >
            <Icon size={14} />
            {activeView === view ? `> ${label}` : `  ${label}`}
          </button>
        ))}
      </nav>

      <div className="flex-1 overflow-y-auto px-3">
        <p className="text-xs text-[#00ff41]/30 px-3 py-1 font-mono">{"// RECENT"}</p>
        {conversations.map((conv, index) => (
          <div
            key={conv.id}
            role="button"
            tabIndex={0}
            onClick={() => onSelectConversation(conv.id)}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onSelectConversation(conv.id); }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded text-sm transition-all duration-200 group slide-in-glitch cursor-pointer ${
              activeConversationId === conv.id
                ? "text-[#00ff41] bg-[#00ff41]/5 border-l-2 border-[#00ff41]"
                : "text-[#00ff41]/40 hover:text-[#00ff41]/70 hover:bg-[#00ff41]/5"
            }`}
            style={{ animationDelay: `${index * 0.05}s` }}
          >
            <span className="truncate text-xs">{conv.title}</span>
            {pendingDeleteId === conv.id ? (
              <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={confirmDelete}
                  className="text-[8px] px-1.5 py-0.5 border border-[#ff00ff]/50 text-[#ff00ff] rounded hover:bg-[#ff00ff]/10 transition-all"
                >
                  DEL
                </button>
                <button
                  onClick={() => setPendingDeleteId(null)}
                  className="text-[8px] px-1.5 py-0.5 border border-[#00ff41]/30 text-[#00ff41]/50 rounded hover:bg-[#00ff41]/10 transition-all"
                >
                  NO
                </button>
              </div>
            ) : (
              <button
                onClick={(e) => handleDeleteClick(conv.id, e)}
                className="opacity-0 group-hover:opacity-100 p-1 text-[#ff00ff]/40 hover:text-[#ff00ff] transition-all"
              >
                <Trash2 size={12} />
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="p-3 border-t border-[#00ff41]/10">
        <div className="text-[10px] text-[#00ff41]/20 font-mono">
          PS_MGR v1.0 // CYBERPUNK_MODE
        </div>
      </div>
    </div>
  );
}
