"use client";

import { useState } from "react";
import { AppStateProvider, useAppState } from "@/contexts/app-state";
import { ErrorBoundary } from "@/components/error-boundary";
import { Sidebar } from "@/components/sidebar/sidebar";
import { ChatPanel } from "@/components/chat/chat-panel";
import { LibraryPanel } from "@/components/library/library-panel";
import { OutputPanel } from "@/components/execution/output-panel";
import { RunModal } from "@/components/execution/run-modal";
import { SaveModal } from "@/components/library/save-modal";
import { useChat } from "@/hooks/use-chat";
import { useExecution } from "@/hooks/use-execution";

function AppContent() {
  const chat = useChat();
  const execution = useExecution();
  const { setMode } = useAppState();
  const [activeView, setActiveView] = useState<"chat" | "library" | "settings">("chat");
  const [pendingScript, setPendingScript] = useState<string | null>(null);
  const [savingScript, setSavingScript] = useState<string | null>(null);

  const handleRunScript = (code: string) => {
    setPendingScript(code);
  };

  const handleConfirmRun = () => {
    if (pendingScript) {
      execution.execute(pendingScript);
      setPendingScript(null);
    }
  };

  const handleSaveScript = (code: string) => {
    setSavingScript(code);
  };

  const handleConfirmSave = async (name: string, description: string) => {
    if (!savingScript) return;
    try {
      await fetch("/api/scripts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description: description || null,
          content: savingScript,
          conversationId: chat.conversationId,
        }),
      });
    } catch {
      // Save failed silently
    }
    setSavingScript(null);
  };

  const handleSend = async (message: string) => {
    setMode("streaming");
    try {
      await chat.sendMessage(message);
    } finally {
      setMode("idle");
    }
  };

  return (
    <div className="flex h-screen bg-[#0a0a0f]">
      <Sidebar
        activeConversationId={chat.conversationId}
        onNewChat={chat.newChat}
        onSelectConversation={chat.loadConversation}
        onNavigate={setActiveView}
        activeView={activeView}
      />

      <main className="flex-1 flex overflow-hidden">
        <div className={`flex-1 ${execution.result ? "border-r border-[#00ff41]/10" : ""}`}>
          <ErrorBoundary>
            {activeView === "chat" && (
              <ChatPanel
                messages={chat.messages}
                isLoading={chat.isLoading}
                onSend={handleSend}
                onRunScript={handleRunScript}
                onSaveScript={handleSaveScript}
              />
            )}
            {activeView === "library" && (
              <LibraryPanel onRunScript={handleRunScript} />
            )}
            {activeView === "settings" && (
              <div className="flex items-center justify-center h-full text-[#00ff41]/30 text-sm">
                {">"} Settings module coming soon...
              </div>
            )}
          </ErrorBoundary>
        </div>

        {execution.result && (
          <div className="w-96">
            <OutputPanel
              stdout={execution.result.stdout}
              stderr={execution.result.stderr}
              exitCode={execution.result.exitCode}
              duration={execution.result.duration}
              running={execution.result.running}
              onKill={execution.kill}
              onClose={execution.clear}
            />
          </div>
        )}
      </main>

      {pendingScript && (
        <RunModal
          script={pendingScript}
          onConfirm={handleConfirmRun}
          onCancel={() => setPendingScript(null)}
        />
      )}

      {savingScript && (
        <SaveModal
          onSave={handleConfirmSave}
          onCancel={() => setSavingScript(null)}
        />
      )}
    </div>
  );
}

export default function Home() {
  return (
    <AppStateProvider>
      <ErrorBoundary>
        <AppContent />
      </ErrorBoundary>
    </AppStateProvider>
  );
}
